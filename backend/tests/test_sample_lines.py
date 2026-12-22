import pytest
from sqlalchemy import select

from backend.db import deals, get_engine, products
from backend.sample_lines import lines_for
from backend.services.lines import totals


@pytest.fixture
def rows(seeded_client):
    with get_engine().connect() as conn:
        with_documents = select(deals).where(deals.c.stage.in_(("proposal", "negotiation", "won")))
        yield list(conn.execute(with_documents).mappings()), list(conn.execute(select(products)).mappings())


def test_the_sample_lines_add_up_to_each_deal(rows):
    deal_rows, price_list = rows
    active = {p["id"] for p in price_list if p["active"]}
    assert len(deal_rows) > 15
    for deal in deal_rows:
        for variant in range(8):
            lines = lines_for(deal["value"], price_list, variant)
            assert totals([line.model_dump() for line in lines], 0)["subtotal_cents"] == deal["value"] * 100
            assert 2 <= len(lines) <= 5
            assert {line.product_id for line in lines} <= active
            assert min(line.unit_price_cents for line in lines) > 0


def test_the_same_deal_always_gets_the_same_lines(rows):
    _, price_list = rows
    assert lines_for(45000, price_list, 1) == lines_for(45000, price_list, 1)
    assert lines_for(45000, price_list, 1) != lines_for(45000, price_list, 2)
