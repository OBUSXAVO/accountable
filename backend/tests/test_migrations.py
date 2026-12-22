import pytest
from alembic import command
from alembic.autogenerate import compare_metadata
from alembic.runtime.migration import MigrationContext
from fastapi.testclient import TestClient

from backend import config
from backend.db import get_engine, make_engine, metadata
from backend.main import app
from backend.migrate import _config, upgrade
from backend.tests.conftest import ANA, bearer


def test_migrations_build_the_schema_the_code_uses():
    with get_engine().begin() as conn:
        assert upgrade(conn) is True
        assert compare_metadata(MigrationContext.configure(conn), metadata) == []
        assert upgrade(conn) is False


def test_an_existing_database_gets_an_empty_price_list():
    with get_engine().begin() as conn:
        command.upgrade(_config(conn), "0001")
    with TestClient(app, headers=bearer(ANA)) as client:
        assert client.get("/api/products").json() == []
        assert client.get("/api/organizations").json() == []


def test_an_existing_database_never_gets_the_sample_company():
    with get_engine().begin() as conn:
        command.upgrade(_config(conn), "0002")
    with TestClient(app, headers=bearer(ANA)) as client:
        settings = client.get("/api/settings").json()
    assert (settings["company_name"], settings["address"], settings["updated_at"]) == (None, None, None)
    assert (settings["tax_label"], settings["tax_rate_thousandths"], settings["payment_terms_days"]) == ("IVA", 0, 30)
    assert (settings["quote_prefix"], settings["invoice_prefix"]) == ("QT-", "INV-")


@pytest.mark.parametrize("scheme", ["postgres", "postgresql"])
def test_supabase_addresses_open_with_psycopg(scheme):
    engine = make_engine(f"{scheme}://user:secret@db.example:5432/postgres")
    assert engine.url.drivername == "postgresql+psycopg"


def test_a_missing_database_address_is_explained(monkeypatch):
    monkeypatch.delenv("DATABASE_URL")
    with pytest.raises(RuntimeError, match="DATABASE_URL"):
        config.database_url()
