def test_health(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_unknown_api_route_is_404(client):
    assert client.get("/api/nothing").status_code == 404


def test_today_comes_from_the_server(client):
    assert client.get("/api/today").json() == {"today": "2026-12-18"}
