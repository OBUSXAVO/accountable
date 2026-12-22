"""No test reaches Supabase: every test gets its own temporary SQLite database
and a fixed "today" (2026-12-18).
"""

import json
import os
import shutil
import time

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import ec
from fastapi.testclient import TestClient
from jwt.algorithms import ECAlgorithm
from sqlalchemy import Engine, create_engine, event

from backend.db import dispose_engines
from backend.main import app
from backend.migrate import upgrade

TODAY = "2026-12-18"
AUTH_URL = "https://auth.test"
ANA = {"sub": "11111111-1111-1111-1111-111111111111", "email": "ana@example.com"}
LUIS = {
    "sub": "22222222-2222-2222-2222-222222222222",
    "email": "luis@example.com",
    "user_metadata": {"full_name": "Luis Vega"},
}
SIGNING_KEY = ec.generate_private_key(ec.SECP256R1())


def sign(claims: dict, key=SIGNING_KEY, **changes) -> str:
    """A token like the ones Supabase Auth gives, signed with the tests' own key."""
    standard = {"iss": f"{AUTH_URL}/auth/v1", "aud": "authenticated", "exp": int(time.time()) + 3600}
    return jwt.encode({**standard, **claims, **changes}, key, algorithm="ES256", headers={"kid": "test"})


def bearer(claims: dict, **changes) -> dict[str, str]:
    return {"Authorization": f"Bearer {sign(claims, **changes)}"}


@event.listens_for(Engine, "connect")
def do_not_wait_for_the_disk(dbapi_connection, _record) -> None:
    """These databases are thrown away, and waiting on every commit took most of each test."""
    dbapi_connection.execute("PRAGMA synchronous = OFF")


@pytest.hookimpl(wrapper=True)
def pytest_runtest_makereport(item, call):
    """Every unit test takes less than a second here; the CI machine is much slower."""
    report = yield
    if report.passed and call.duration >= 1 and not os.environ.get("CI"):
        report.outcome = "failed"
        report.longrepr = f"{item.nodeid} ({call.when}) tardó {call.duration:.2f} s; el límite es 1 s"
    return report


@pytest.fixture(autouse=True)
def isolated_env(tmp_path, monkeypatch):
    monkeypatch.setenv("DATABASE_URL", f"sqlite:///{tmp_path / 'test.db'}")
    monkeypatch.setenv("ACCOUNTABLE_TODAY", TODAY)
    monkeypatch.setenv("ACCOUNTABLE_FRONTEND_DIST", str(tmp_path / "dist"))
    monkeypatch.setenv("SUPABASE_URL", AUTH_URL)
    monkeypatch.setenv("SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test")
    # The tests' public key, in place of the request to Supabase.
    public = json.loads(ECAlgorithm.to_jwk(SIGNING_KEY.public_key()))
    monkeypatch.setattr(jwt.PyJWKClient, "fetch_data", lambda _self: {"keys": [{**public, "kid": "test"}]})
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
    with TestClient(app, headers=bearer(ANA)) as test_client:
        yield test_client


@pytest.fixture
def seeded_client():
    """A brand new database, which the app fills with the sample data on startup."""
    with TestClient(app, headers=bearer(ANA)) as test_client:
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

    def product(self, name="Licencia", unit_price_cents=4950, **extra):
        body = {"name": name, "unit_price_cents": unit_price_cents, **extra}
        response = self.client.post("/api/products", json=body)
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
