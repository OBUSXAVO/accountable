from sqlalchemy import update

from backend.db import deals, get_engine


def column(client, stage):
    columns = client.get("/api/pipeline").json()["columns"]
    return [d["id"] for d in next(c for c in columns if c["stage"] == stage)["deals"]]


def position(client, deal_id):
    return client.get(f"/api/deals/{deal_id}").json()["position"]


def move(client, deal_id, stage, before_id=None, after_id=None):
    response = client.post(
        f"/api/deals/{deal_id}/move", json={"stage": stage, "before_id": before_id, "after_id": after_id}
    )
    assert response.status_code == 200, response.text
    return response.json()


def setup_column(make, n=3, stage="proposal"):
    org = make.org()
    contact = make.contact(organization_id=org["id"])
    return [make.deal(org=org, contact=contact, name=f"D{i}", stage=stage)["id"] for i in range(n)]


def test_new_deal_goes_to_the_end_of_its_column(client, make):
    ids = setup_column(make)
    assert column(client, "proposal") == ids


def test_move_between_two_neighbours_lands_in_the_middle(client, make):
    a, b, c = setup_column(make)
    move(client, c, "proposal", before_id=a, after_id=b)
    assert column(client, "proposal") == [a, c, b]
    assert position(client, a) < position(client, c) < position(client, b)


def test_move_to_the_top_and_to_the_bottom(client, make):
    a, b, c = setup_column(make)
    move(client, c, "proposal", after_id=a)
    assert column(client, "proposal") == [c, a, b]
    move(client, c, "proposal", before_id=b)
    assert column(client, "proposal") == [a, b, c]


def test_move_to_an_empty_column(client, make):
    a, _, _ = setup_column(make)
    deal = move(client, a, "negotiation")
    assert column(client, "negotiation") == [a]
    assert deal["stage"] == "negotiation" and deal["probability"] == 75


def test_move_within_a_column_keeps_stage_and_logs_nothing(client, make):
    a, b, _ = setup_column(make)
    client.put(f"/api/deals/{a}", json={**_body(client, a), "probability": 33})
    move(client, a, "proposal", before_id=b)
    deal = client.get(f"/api/deals/{a}").json()
    assert deal["probability"] == 33
    assert deal["timeline"] == []


def _body(client, deal_id):
    deal = client.get(f"/api/deals/{deal_id}").json()
    keys = ("name", "organization_id", "contact_id", "stage", "value", "probability", "close_date")
    return {k: deal[k] for k in keys}


def test_tiny_gap_renumbers_the_column(client, make):
    a, b, c = setup_column(make)
    with get_engine().begin() as conn:
        conn.execute(update(deals).where(deals.c.id == a).values(position=1.0))
        conn.execute(update(deals).where(deals.c.id == b).values(position=1.0 + 1e-9))
    move(client, c, "proposal", before_id=a, after_id=b)
    assert column(client, "proposal") == [a, c, b]
    positions = [position(client, i) for i in (a, c, b)]
    assert positions[1] - positions[0] > 1 and positions[2] - positions[1] > 1


def test_neighbour_from_another_column_is_rejected(client, make):
    a, b, _ = setup_column(make)
    response = client.post(f"/api/deals/{a}/move", json={"stage": "negotiation", "before_id": b})
    assert response.status_code == 422


def test_cross_column_move_logs_stage_change(client, make):
    a, _, _ = setup_column(make)
    move(client, a, "negotiation")
    timeline = client.get(f"/api/deals/{a}").json()["timeline"]
    assert timeline[0]["description"] == "Movido de Propuesta a Negociación"


def test_pipeline_shows_open_deals_and_recently_closed_only(client, make):
    org = make.org()
    contact = make.contact(organization_id=org["id"])
    open_deal = make.deal(org=org, contact=contact, stage="qualified")
    recent_win = make.deal(org=org, contact=contact, stage="won", close_date="2026-11-18")
    old_win = make.deal(org=org, contact=contact, stage="won", close_date="2026-11-17")
    old_loss = make.deal(org=org, contact=contact, stage="lost", close_date="2026-06-01")
    assert column(client, "qualified") == [open_deal["id"]]
    assert column(client, "won") == [recent_win["id"]]
    assert column(client, "lost") == []
    all_ids = {d["id"] for d in client.get("/api/deals").json()}
    assert {old_win["id"], old_loss["id"]} <= all_ids
