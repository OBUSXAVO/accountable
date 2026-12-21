"""No test reaches Supabase: every test gets its own temporary SQLite database
and a fixed "today" (2026-12-18).
"""

import shutil

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine

from backend.db import dispose_engines
from backend.main import app
from backend.migrate import upgrade

TODAY = "2026-12-18"


@pytest.fixture(autouse=True)
def isolated_env(tmp_path, monkeypatch):
    monkeypatch.setenv("DATABASE_URL", f"sqlite:///{tmp_path / 'test.db'}")
    monkeypatch.setenv("ACCOUNTABLE_TODAY", TODAY)
    monkeypatch.setenv("ACCOUNTABLE_FRONTEND_DIST", str(tmp_path / "dist"))
    yield
    dispose_engines()


@pytest.fixture(scope="session")
def empty_db(tmp_path_factory):
    """A migrated database without data, made once and copied for each test."""
    path = tmp_path_factory.mktemp("template") / "empty.db"
    engine = create_engine(f"sqlite:///{path}")
    with engine.begin() as conn:
        upgrade(conn)
    engine.dispose()
    return path


@pytest.fixture
def client(empty_db, tmp_path):
    """An empty database: it is already migrated, so the app does not seed it."""
    path = tmp_path / "test.db"
    if not path.exists():  # seeded_client may have made it already
        shutil.copy(empty_db, path)
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def seeded_client():
    """A brand new database, which the app fills with the sample data on startup."""
    with TestClient(app) as test_client:
        yield test_client


class Factory:
    """Small helpers to create records through the API."""

    def __init__(self, client: TestClient):
        self.client = client

    def org(self, name="Acme", **extra):
        response = self.client.post("/api/organizations", json={"name": name, **extra})
        assert response.status_code == 201, response.text
        return response.json()

    def contact(self, first_name="Ana", organization_id=None, **extra):
        body = {"first_name": first_name, "organization_id": organization_id, **extra}
        response = self.client.post("/api/contacts", json=body)
        assert response.status_code == 201, response.text
        return response.json()

    def deal(self, org=None, contact=None, **extra):
        if org is None:
            org = self.org()
        if contact is None:
            contact = self.contact(organization_id=org["id"])
        body = {
            "name": "Licencias",
            "organization_id": org["id"],
            "contact_id": contact["id"],
            "stage": "new",
            "value": 10000,
            "close_date": "2027-01-31",
            **extra,
        }
        response = self.client.post("/api/deals", json=body)
        assert response.status_code == 201, response.text
        return response.json()

    def deal_body(self, deal, **changes):
        keys = ("name", "organization_id", "contact_id", "stage", "value", "probability", "close_date")
        return {**{k: deal[k] for k in keys}, **changes}

    def activity(self, **body):
        body = {"type": "note", "description": "Nota", **body}
        response = self.client.post("/api/activities", json=body)
        assert response.status_code == 201, response.text
        return response.json()


@pytest.fixture
def make(client):
    return Factory(client)
