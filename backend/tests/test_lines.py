"""The lines that quotes and invoices share. There are no quotes yet, so these tests bring a table of their own."""

import pytest
from pydantic import TypeAdapter, ValidationError
from sqlalchemy import Column, Integer, MetaData, Table, insert

from backend.db import get_engine
from backend.errors import FieldError
from backend.schemas import MAX_LINES, Lines
from backend.services import lines as service

metadata = MetaData()
papers = Table("test_papers", metadata, Column("id", Integer, primary_key=True))
paper_lines = Table("test_paper_lines", metadata, *service.columns(papers))

QUANTITY = "La cantidad debe estar entre 0,01 y 99.999,99"
PRICE = "El precio debe estar entre US$ 0,00 y US$ 10.000.000,00"


def line(product_id=1, **changes):
    base = {"product_id": product_id, "description": "Hora", "quantity_hundredths": 100, "unit_price_cents": 5000}
    return {**base, **changes}


def parse(*items):
    return TypeAdapter(Lines).validate_python(list(items))


@pytest.fixture
def conn(client):
    with get_engine().connect() as conn:
        metadata.create_all(conn)
        conn.execute(insert(papers).values(id=1))
        conn.commit()
        yield conn


def test_an_amount_rounds_half_a_cent_up():
    assert service.amount(150, 12500) == 18750
    assert service.amount(1, 50) == 1
    assert service.amount(1, 49) == 0


def test_totals_add_rounded_lines_and_round_the_tax_once():
    lines = [
        {"quantity_hundredths": 150, "unit_price_cents": 12500},
        {"quantity_hundredths": 300, "unit_price_cents": 4950},
        {"quantity_hundredths": 33, "unit_price_cents": 999},
    ]
    assert service.totals(lines, 8875) == {"subtotal_cents": 33930, "tax_cents": 3011, "total_cents": 36941}
    assert service.totals([], 16000) == {"subtotal_cents": 0, "tax_cents": 0, "total_cents": 0}
    # Exactly half a cent of tax.
    assert service.totals([{"quantity_hundredths": 100, "unit_price_cents": 50}], 1000)["tax_cents"] == 1


@pytest.mark.parametrize(
    ("field", "good", "bad", "message"),
    [
        ("quantity_hundredths", 1, 0, QUANTITY),
        ("quantity_hundredths", 9_999_999, 10_000_000, QUANTITY),
        ("unit_price_cents", 0, -1, PRICE),
        ("unit_price_cents", 1_000_000_000, 1_000_000_001, PRICE),
    ],
)
def test_the_limits_of_a_line(field, good, bad, message):
    assert getattr(parse(line(**{field: good}))[0], field) == good
    with pytest.raises(ValidationError) as caught:
        parse(line(), line(**{field: bad}))
    (error,) = caught.value.errors()
    assert error["loc"] == (1, field)
    assert message in error["msg"]


@pytest.mark.parametrize(
    "wrong",
    [{"description": "  "}, {"description": "x" * 501}, {"quantity_hundredths": 1.5}, {"unit_price_cents": "5"}],
)
def test_a_line_needs_a_description_and_whole_numbers(wrong):
    with pytest.raises(ValidationError):
        parse(line(**wrong))


def test_a_document_has_a_limit_of_lines():
    assert len(parse(*[line()] * MAX_LINES)) == 100
    with pytest.raises(ValidationError, match="Un documento tiene como máximo 100 líneas"):
        parse(*[line()] * (MAX_LINES + 1))


def test_lines_keep_their_order_and_what_they_said(conn, client, make):
    first, second = make.product("Hora")["id"], make.product("Licencia")["id"]
    service.replace(conn, paper_lines, 1, parse(line(first), line(first)))
    service.replace(
        conn, paper_lines, 1, parse(line(second, description="Con descuento", quantity_hundredths=150), line(first))
    )
    conn.commit()
    client.put(f"/api/products/{second}", json={"name": "Otra", "unit_price_cents": 1})
    saved = service.read(conn, paper_lines, 1)
    assert [(s["product_id"], s["description"], s["amount_cents"]) for s in saved] == [
        (second, "Con descuento", 7500),
        (first, "Hora", 5000),
    ]


def test_only_an_archived_product_that_was_already_there_can_stay(conn, client, make):
    old, active = make.product("Vieja")["id"], make.product("Nueva")["id"]
    service.replace(conn, paper_lines, 1, parse(line(old)))
    conn.commit()
    client.post(f"/api/products/{old}/archive")
    service.replace(conn, paper_lines, 1, parse(line(active), line(old)))
    conn.commit()

    service.replace(conn, paper_lines, 1, parse(line(active)))
    with pytest.raises(FieldError) as caught:
        service.replace(conn, paper_lines, 1, parse(line(active), line(old)))
    assert (caught.value.field, caught.value.message) == ("lines.1.product_id", "Este producto está archivado")


def test_a_missing_product_and_a_subtotal_too_high_are_refused(conn, make):
    with pytest.raises(FieldError) as caught:
        service.replace(conn, paper_lines, 1, parse(line(99)))
    assert (caught.value.field, caught.value.message) == ("lines.0.product_id", "Elige un producto")

    product = make.product()["id"]
    most = line(product, unit_price_cents=1_000_000_000)
    service.replace(conn, paper_lines, 1, parse(most))
    with pytest.raises(FieldError) as caught:
        service.replace(conn, paper_lines, 1, parse(most, line(product, unit_price_cents=1)))
    assert (caught.value.field, caught.value.message) == (
        "lines",
        "El subtotal no puede pasar de US$ 10.000.000,00",
    )


@pytest.mark.parametrize("product_id", [0, -1, 2_147_483_648, 10**20])
def test_a_product_number_that_cannot_exist_is_explained(product_id):
    with pytest.raises(ValidationError, match="Elige un producto"):
        parse(line(product_id))


def test_a_description_is_one_line_of_text():
    assert parse(line(description=" Una\n\ndos\x00\ttres "))[0].description == "Una dos tres"
    with pytest.raises(ValidationError):
        parse(line(description="\x00\n"))


def test_unsaved_lines_are_checked_and_priced_like_saved_ones(conn, client, make):
    product = make.product()["id"]
    lines = parse(line(product, quantity_hundredths=150))
    service.replace(conn, paper_lines, 1, lines)
    assert service.price(conn, lines) == service.read(conn, paper_lines, 1)
    conn.commit()

    client.post(f"/api/products/{product}/archive")
    with pytest.raises(FieldError):
        service.price(conn, lines)
    kept = service.product_ids(conn, paper_lines, 1)
    assert service.price(conn, lines, kept)[0]["amount_cents"] == 7500


def test_a_copy_has_the_same_lines_even_with_archived_products(conn, client, make):
    product = make.product()["id"]
    service.replace(conn, paper_lines, 1, parse(line(product, description="Una"), line(product, description="Otra")))
    conn.execute(insert(papers).values(id=2))
    conn.commit()
    client.post(f"/api/products/{product}/archive")
    service.copy(conn, paper_lines, 1, 2)
    assert service.read(conn, paper_lines, 2) == service.read(conn, paper_lines, 1)
