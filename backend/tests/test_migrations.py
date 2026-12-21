import pytest
from alembic.autogenerate import compare_metadata
from alembic.runtime.migration import MigrationContext

from backend import config
from backend.db import get_engine, make_engine, metadata
from backend.migrate import upgrade


def test_migrations_build_the_schema_the_code_uses():
    with get_engine().begin() as conn:
        assert upgrade(conn) is True
        assert compare_metadata(MigrationContext.configure(conn), metadata) == []
        assert upgrade(conn) is False


@pytest.mark.parametrize("scheme", ["postgres", "postgresql"])
def test_supabase_addresses_open_with_psycopg(scheme):
    engine = make_engine(f"{scheme}://user:secret@db.example:5432/postgres")
    assert engine.url.drivername == "postgresql+psycopg"


def test_a_missing_database_address_is_explained(monkeypatch):
    monkeypatch.delenv("DATABASE_URL")
    with pytest.raises(RuntimeError, match="DATABASE_URL"):
        config.database_url()
