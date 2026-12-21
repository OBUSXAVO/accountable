from backend.services.dashboard import add_months, month_starts


def dashboard(client):
    return client.get("/api/dashboard").json()


def known_data(client, make):
    org = make.org()
    contact = make.contact(organization_id=org["id"])

    def deal(**extra):
        return make.deal(org=org, contact=contact, **extra)

    # Open: 10.000 at 50 % and 20.000 at 75 % (late).
    proposal = deal(stage="proposal", value=10000, close_date="2027-01-15")
    deal(stage="negotiation", value=20000, close_date="2026-12-10")
    # Closed in the window.
    deal(stage="won", value=5000, close_date="2026-12-05")
    deal(stage="won", value=7000, close_date="2026-03-20")
    deal(stage="lost", value=3000, close_date="2026-06-02")
    # Closed before the window: ignored by the charts.
    deal(stage="won", value=99000, close_date="2025-11-30")
    return contact, proposal


def test_month_helpers():
    assert add_months(month_starts(__import__("datetime").date(2026, 12, 18))[0], 0).isoformat() == "2026-01-01"
    starts = month_starts(__import__("datetime").date(2026, 3, 1))
    assert starts[0].isoformat() == "2025-04-01" and starts[-1].isoformat() == "2026-03-01"


def test_headline_figures(client, make):
    known_data(client, make)
    data = dashboard(client)
    assert data["today"] == "2026-12-18"
    assert data["open_count"] == 2
    assert data["open_value"] == 30000
    assert data["open_expected"] == 20000  # 5.000 + 15.000
    assert data["won_this_month"] == 5000
    assert data["won_this_month_count"] == 1
    assert data["win_rate"] == 67  # 2 won, 1 lost
    assert data["late_deals"] == 1


def test_twelve_month_series(client, make):
    known_data(client, make)
    months = dashboard(client)["months"]
    assert [m["month"] for m in months][:2] == ["2026-01-01", "2026-02-01"]
    assert len(months) == 12 and months[-1]["month"] == "2026-12-01"
    by_month = {m["month"]: m for m in months}
    assert by_month["2026-12-01"]["won_value"] == 5000
    assert by_month["2026-03-01"]["won_count"] == 1
    assert by_month["2026-06-01"]["lost_count"] == 1
    assert sum(m["won_value"] for m in months) == 12000


def test_funnel_uses_history_and_lost_deals_count_to_their_furthest_stage(client, make):
    org = make.org()
    contact = make.contact(organization_id=org["id"])
    walker = make.deal(org=org, contact=contact, value=1000)
    for stage in ("qualified", "proposal", "negotiation", "won"):
        client.post(f"/api/deals/{walker['id']}/move", json={"stage": stage})
    loser = make.deal(org=org, contact=contact, value=500)
    for stage in ("qualified", "proposal", "lost"):
        client.post(f"/api/deals/{loser['id']}/move", json={"stage": stage})
    make.deal(org=org, contact=contact, value=200, stage="qualified")

    funnel = {f["stage"]: (f["count"], f["value"]) for f in dashboard(client)["funnel"]}
    assert funnel == {
        "new": (3, 1700),
        "qualified": (3, 1700),
        "proposal": (2, 1500),
        "negotiation": (1, 1000),
        "won": (1, 1000),
    }


def test_followups_and_recent_activity(client, make):
    contact, deal = known_data(client, make)
    overdue = make.activity(contact_id=contact["id"], description="Vencido", follow_up_date="2026-12-10")
    upcoming = make.activity(deal_id=deal["id"], description="Próximo", follow_up_date="2026-12-25")
    make.activity(contact_id=contact["id"], description="Lejano", follow_up_date="2027-01-30")
    make.activity(contact_id=contact["id"], description="Hecho", follow_up_date="2026-12-01", done=True)

    data = dashboard(client)
    assert [f["description"] for f in data["followups"]] == ["Vencido", "Próximo"]
    assert data["overdue_followups"] == 1
    assert data["followups"][1]["deal_name"] == deal["name"]
    assert data["recent_activity"][0]["description"] == "Hecho"
    assert upcoming["id"] in [a["id"] for a in data["recent_activity"]]
    assert len(data["recent_activity"]) <= 10

    client.put(f"/api/activities/{overdue['id']}", json={"done": True})
    data = dashboard(client)
    assert [f["description"] for f in data["followups"]] == ["Próximo"]
    assert data["overdue_followups"] == 0


def test_winning_a_deal_changes_the_figures(client, make):
    _, proposal = known_data(client, make)
    before = dashboard(client)
    client.post(f"/api/deals/{proposal['id']}/move", json={"stage": "won"})
    after = dashboard(client)
    assert after["won_this_month"] == before["won_this_month"] + 10000
    assert after["open_value"] == before["open_value"] - 10000
    assert after["recent_activity"][0]["description"] == "Movido de Propuesta a Ganado"


def test_recent_activity_is_capped_at_ten(client, make):
    contact = make.contact()
    for i in range(12):
        make.activity(contact_id=contact["id"], description=f"N{i}")
    assert len(dashboard(client)["recent_activity"]) == 10
