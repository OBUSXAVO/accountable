"""Every test gets its own temporary database and a fixed "today" (2026-12-18)."""

import pytest
from fastapi.testclient import TestClient

from backend.db import create_schema, dispose_engines, get_engine

TODAY = "2026-12-18"


@pytest.fixture(autouse=True)
def isolated_env(tmp_path, monkeypatch):
    monkeypatch.setenv("ACCOUNTABLE_DB_PATH", str(tmp_path / "test.db"))
    monkeypatch.setenv("ACCOUNTABLE_TODAY", TODAY)
    monkeypatch.setenv("ACCOUNTABLE_FRONTEND_DIST", str(tmp_path / "dist"))
    yield
    dispose_engines()


@pytest.fixture
def client():
    """An empty database: the schema exists, so the app does not seed it."""
    create_schema(get_engine())
    from backend.main import app

    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def seeded_client():
    """A brand new database, which the app fills with the sample data on startup."""
    from backend.main import app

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
