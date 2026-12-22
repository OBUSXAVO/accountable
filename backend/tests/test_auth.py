import re
import time

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import ec

from backend.main import app
from backend.tests.conftest import ANA, LUIS, bearer, sign

PUBLIC = {"/api/health", "/api/config"}
# From the schema, so a route added later is checked too.
ROUTES = [
    (method.upper(), path)
    for path, methods in app.openapi()["paths"].items()
    if path not in PUBLIC
    for method in methods
]


def test_the_list_of_routes_is_not_empty():
    assert ("GET", "/api/dashboard") in ROUTES
    assert ("POST", "/api/deals/{deal_id}/move") in ROUTES


@pytest.mark.parametrize(("method", "path"), ROUTES)
def test_every_route_needs_a_session(client, method, path):
    del client.headers["Authorization"]
    url = re.sub(r"{\w+}", "1", path)
    response = client.request(method, url)
    assert response.status_code == 401
    assert response.json() == {"detail": "Inicia sesión para continuar."}


def test_only_health_and_config_are_public(client):
    del client.headers["Authorization"]
    assert client.get("/api/health").status_code == 200
    assert client.get("/api/config").json() == {
        "supabase_url": "https://auth.test",
        "supabase_publishable_key": "sb_publishable_test",
    }
    assert client.get("/openapi.json").status_code == 404


@pytest.mark.parametrize(
    "token",
    [
        "not-a-token",
        sign(ANA, exp=int(time.time()) - 3600),
        sign(ANA, iss="https://other.supabase.co/auth/v1"),
        sign(ANA, aud="anon"),
        sign(ANA, key=ec.generate_private_key(ec.SECP256R1())),
        jwt.encode(ANA, "a shared secret that is long enough to sign", algorithm="HS256", headers={"kid": "test"}),
    ],
    ids=["garbage", "expired", "other project", "other audience", "other key", "other algorithm"],
)
def test_a_bad_token_is_rejected(client, token):
    response = client.get("/api/deals", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 401


def test_when_supabase_does_not_answer_the_session_is_not_called_invalid(client, monkeypatch):
    def unreachable(_self, _token):
        raise jwt.PyJWKClientConnectionError("timed out")

    monkeypatch.setattr(jwt.PyJWKClient, "get_signing_key_from_jwt", unreachable)
    assert client.get("/api/deals").status_code == 503


def test_me_uses_the_full_name_or_else_the_email(client):
    assert client.get("/api/me").json() == {"id": ANA["sub"], "email": ANA["email"], "name": ANA["email"]}
    assert client.get("/api/me", headers=bearer(LUIS)).json()["name"] == "Luis Vega"
