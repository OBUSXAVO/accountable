"""What a document depends on cannot be deleted. There are no documents yet, so these tests bring two of their own."""

import pytest
from sqlalchemy import Column, ForeignKey, Integer, MetaData, Table, insert

from backend.db import deals, get_engine, organizations
from backend.services import documents
from backend.services.documents import Document
from backend.tests.test_cascade import build, counts

# Apart from the real schema.
metadata = MetaData()
quotes = Table(
    "test_quotes",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("deal_id", Integer, ForeignKey(deals.c.id), nullable=False),
)
invoices = Table(
    "test_invoices",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("deal_id", Integer, ForeignKey(deals.c.id)),
    Column("organization_id", Integer, ForeignKey(organizations.c.id)),
)


@pytest.fixture(autouse=True)
def test_documents(client, monkeypatch):
    metadata.create_all(get_engine())
    kinds = [Document(quotes, "presupuesto", "presupuestos"), Document(invoices, "factura", "facturas")]
    monkeypatch.setattr(documents, "DOCUMENTS", kinds)


def add(table, **values):
    with get_engine().begin() as conn:
        conn.execute(insert(table).values(**values))


def paths(acme, ana, deal):
    return [f"/api/deals/{deal['id']}", f"/api/contacts/{ana['id']}", f"/api/organizations/{acme['id']}"]


def test_a_document_blocks_its_deal_and_whatever_would_take_the_deal_along(client, make):
    records = build(make)
    add(quotes, deal_id=records[2]["id"])
    before = counts()
    reason = "No se puede eliminar: tiene 1 presupuesto."
    for path in paths(*records):
        assert client.get(f"{path}/delete-impact").json()["blocked"] == reason
        response = client.delete(path)
        assert (response.status_code, response.json()) == (409, {"detail": reason})
    assert counts() == before


def test_records_without_documents_are_deleted_as_always(client, make):
    _, _, deal = build(make)
    add(quotes, deal_id=deal["id"])
    bea = next(c for c in client.get("/api/contacts").json() if c["first_name"] == "Bea")
    other = next(o for o in client.get("/api/organizations").json() if o["name"] == "Otra")
    for path in (f"/api/contacts/{bea['id']}", f"/api/organizations/{other['id']}"):
        assert "blocked" not in client.get(f"{path}/delete-impact").json()
        assert client.delete(path).status_code == 204


def test_a_document_of_the_organization_alone_does_not_block_its_deals(client, make):
    acme, ana, deal = build(make)
    add(invoices, organization_id=acme["id"])
    assert client.delete(f"/api/deals/{deal['id']}").status_code == 204
    assert client.delete(f"/api/contacts/{ana['id']}").status_code == 204
    response = client.delete(f"/api/organizations/{acme['id']}")
    assert (response.status_code, response.json()["detail"]) == (409, "No se puede eliminar: tiene 1 factura.")


def test_each_document_counts_once_and_the_kinds_are_listed(client, make):
    acme, _, deal = build(make)
    add(quotes, deal_id=deal["id"])
    add(quotes, deal_id=deal["id"])
    add(invoices, deal_id=deal["id"], organization_id=acme["id"])
    impact = client.get(f"/api/organizations/{acme['id']}/delete-impact").json()
    assert impact["blocked"] == "No se puede eliminar: tiene 2 presupuestos y 1 factura."


def test_a_document_added_at_the_last_moment_is_a_409_too(client, make, monkeypatch):
    records = build(make)
    add(quotes, deal_id=records[2]["id"])
    monkeypatch.setattr(documents, "blocked", lambda *_args, **_kwargs: None)
    before = counts()
    for path in paths(*records):
        response = client.delete(path)
        assert response.status_code == 409
        assert response.json()["detail"] == "No se puede eliminar: alguien acaba de añadirle un documento."
    assert counts() == before
