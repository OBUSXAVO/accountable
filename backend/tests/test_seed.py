import pytest
from fastapi.testclient import TestClient
from sqlalchemy import delete, func, select

from backend.db import activities, company_settings, contacts, deals, get_engine, organizations, products
from backend.main import app
from backend.seed import main, reset


def counts():
    with get_engine().connect() as conn:
        return {
            t.name: conn.execute(select(func.count()).select_from(t)).scalar()
            for t in (organizations, contacts, deals, activities, products)
        }


def test_new_database_is_seeded_on_startup(seeded_client):
    numbers = counts()
    assert numbers["organizations"] == 12
    assert numbers["contacts"] == 40
    assert numbers["deals"] == 35
    assert numbers["activities"] >= 90
    assert numbers["products"] == 12


def test_the_sample_price_list_has_archived_products_and_no_author(seeded_client):
    products_list = seeded_client.get("/api/products").json()
    assert [p["name"] for p in products_list if not p["active"]] == [
        "Impresora de etiquetas",
        "Paquete inicial de telefonía",
    ]
    by_name = {p["name"]: p for p in products_list}
    assert by_name["Usuario adicional, por mes"]["unit_price_cents"] == 4950
    assert by_name["Instalación y configuración"]["description"] is None
    assert {p["created_by"] for p in products_list} == {None}
    assert max(p["created_at"] for p in products_list) < "2026-12-18"


def test_the_sample_company_fits_the_sample_deals_and_nobody_saved_it(seeded_client):
    assert seeded_client.get("/api/settings").json() == {
        "company_name": "Nogal Azul Sistemas",
        "address": "Avenida de Ejemplo 120, piso 4\nColonia Centro\n06000 Ciudad de México",
        "email": "facturacion@nogalazul.example",
        "phone": "+52 55 0000 0000",
        "tax_label": "IVA",
        "tax_rate_thousandths": 16000,
        "payment_terms_days": 30,
        "quote_prefix": "QT-",
        "invoice_prefix": "INV-",
        "updated_at": None,
        "updated_by_name": None,
    }


def test_existing_database_is_not_seeded_again(seeded_client):
    with get_engine().begin() as conn:
        conn.execute(delete(organizations))
    with TestClient(app):
        pass
    assert counts()["organizations"] == 0


def test_sample_data_covers_every_screen(seeded_client):
    deals_list = seeded_client.get("/api/deals").json()
    stages = {d["stage"] for d in deals_list}
    assert stages == {"new", "qualified", "proposal", "negotiation", "won", "lost"}
    assert sum(d["is_late"] for d in deals_list) == 4
    statuses = {c["status"] for c in seeded_client.get("/api/contacts").json()}
    assert statuses == {"lead", "qualified", "customer"}
    dashboard = seeded_client.get("/api/dashboard").json()
    assert dashboard["overdue_followups"] == 5
    assert sum(f["follow_up_status"] == "upcoming" for f in dashboard["followups"]) == 5
    pipeline = {c["stage"]: c["deals"] for c in seeded_client.get("/api/pipeline").json()["columns"]}
    assert len(pipeline["won"]) >= 2 and len(pipeline["lost"]) >= 2


def test_stage_history_matches_current_stage(seeded_client):
    for deal in seeded_client.get("/api/deals").json():
        timeline = seeded_client.get(f"/api/deals/{deal['id']}").json()["timeline"]
        changes = [a for a in timeline if a["type"] == "stage_change"]
        if deal["stage"] == "new":
            assert changes == []
        else:
            assert changes[0]["to_stage"] == deal["stage"]


def dump():
    with get_engine().connect() as conn:
        return {
            t.name: conn.execute(select(t).order_by(t.c.id)).all()
            for t in (organizations, contacts, deals, activities, products, company_settings)
        }


def test_reset_restores_the_same_data(seeded_client, make):
    first = dump()
    make.org("Nueva")
    company = {**seeded_client.get("/api/settings").json(), "company_name": "Otra"}
    assert seeded_client.put("/api/settings", json=company).status_code == 200
    reset()
    assert dump() == first


@pytest.mark.parametrize(("terminal", "answer"), [(True, "no"), (True, ""), (False, "si")])
def test_reset_without_a_yes_erases_nothing(seeded_client, make, monkeypatch, terminal, answer):
    make.org("Nueva")
    before = dump()
    monkeypatch.setattr("sys.stdin.isatty", lambda: terminal, raising=False)
    monkeypatch.setattr("builtins.input", lambda _prompt: answer)
    assert main([]) == 1
    assert dump() == before


def test_reset_says_that_the_company_settings_go_too(monkeypatch, capsys):
    monkeypatch.setattr("sys.stdin.isatty", lambda: False, raising=False)
    assert main([]) == 1
    assert "Esto borra los datos y los ajustes de empresa de todo el equipo en SQLite" in capsys.readouterr().out


def test_reset_goes_on_with_a_yes(seeded_client, make, monkeypatch):
    make.org("Nueva")
    monkeypatch.setattr("sys.stdin.isatty", lambda: True, raising=False)
    monkeypatch.setattr("builtins.input", lambda _prompt: "si")
    assert main([]) == 0
    assert counts()["organizations"] == 12
