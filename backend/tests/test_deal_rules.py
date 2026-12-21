import pytest

from backend.tests.conftest import TODAY

MESSAGE = "La probabilidad debe ser un número entero entre 0 y 100"


@pytest.mark.parametrize(
    ("stage", "probability"),
    [("new", 10), ("qualified", 25), ("proposal", 50), ("negotiation", 75), ("won", 100), ("lost", 0)],
)
def test_new_deal_takes_its_stage_probability(make, stage, probability):
    assert make.deal(stage=stage)["probability"] == probability


def put(client, make, deal, **changes):
    response = client.put(f"/api/deals/{deal['id']}", json=make.deal_body(deal, **changes))
    assert response.status_code == 200, response.text
    return response.json()


def test_stage_change_sets_the_new_stage_probability(client, make):
    deal = make.deal(stage="proposal")
    deal = put(client, make, deal, stage="negotiation")
    assert deal["probability"] == 75


def test_manual_probability_without_stage_change_is_kept(client, make):
    deal = make.deal(stage="proposal")
    deal = put(client, make, deal, probability=63)
    assert deal["probability"] == 63
    deal = put(client, make, deal, name="Otro nombre")
    assert deal["probability"] == 63
    # The manual value lasts until the stage changes.
    deal = put(client, make, deal, stage="negotiation")
    assert deal["probability"] == 75


def test_typed_probability_wins_when_stage_changes_in_the_same_save(client, make):
    deal = make.deal(stage="proposal")
    deal = put(client, make, deal, stage="negotiation", probability=40)
    assert deal["probability"] == 40


@pytest.mark.parametrize("value", [0, 100])
def test_probability_limits_are_accepted(client, make, value):
    deal = make.deal()
    assert put(client, make, deal, probability=value)["probability"] == value


@pytest.mark.parametrize("value", [-1, 101, 50.5, "abc", "inf", "nan", True])
def test_probability_out_of_range_or_decimal_is_rejected(client, make, value):
    deal = make.deal()
    response = client.put(f"/api/deals/{deal['id']}", json=make.deal_body(deal, probability=value))
    assert response.status_code == 422
    assert response.json()["detail"] == [{"field": "probability", "message": MESSAGE}]


def test_stage_change_logs_an_activity_on_deal_and_contact(client, make):
    deal = make.deal(stage="proposal")
    put(client, make, deal, stage="negotiation")
    timeline = client.get(f"/api/deals/{deal['id']}").json()["timeline"]
    assert len(timeline) == 1
    entry = timeline[0]
    assert entry["type"] == "stage_change"
    assert entry["description"] == "Movido de Propuesta a Negociación"
    assert (entry["from_stage"], entry["to_stage"]) == ("proposal", "negotiation")
    assert entry["contact_id"] == deal["contact_id"]
    contact_timeline = client.get(f"/api/contacts/{deal['contact_id']}").json()["timeline"]
    assert [a["id"] for a in contact_timeline] == [entry["id"]]


def test_closing_sets_close_date_to_today_and_reopening_keeps_it(client, make):
    deal = make.deal(stage="negotiation", close_date="2027-03-01")
    won = put(client, make, deal, stage="won")
    assert won["close_date"] == TODAY
    reopened = put(client, make, won, stage="proposal")
    assert reopened["close_date"] == TODAY

    moved = client.post(f"/api/deals/{deal['id']}/move", json={"stage": "lost"}).json()
    assert moved["close_date"] == TODAY and moved["probability"] == 0


def test_edited_close_date_is_kept_when_closing_in_the_same_save(client, make):
    deal = make.deal(stage="negotiation", close_date="2027-03-01")
    won = put(client, make, deal, stage="won", close_date="2026-12-10")
    assert won["close_date"] == "2026-12-10"


@pytest.mark.parametrize(
    ("close_date", "stage", "late"),
    [
        ("2026-12-17", "proposal", True),
        ("2026-12-18", "proposal", False),
        ("2026-12-19", "proposal", False),
        ("2026-12-01", "won", False),
        ("2026-12-01", "lost", False),
    ],
)
def test_late_flag(make, close_date, stage, late):
    assert make.deal(close_date=close_date, stage=stage)["is_late"] is late
