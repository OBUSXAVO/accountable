import pytest


def test_activity_on_a_deal_keeps_the_main_contact(client, make):
    deal = make.deal()
    activity = make.activity(deal_id=deal["id"], type="call", description="Llamada")
    assert activity["contact_id"] == deal["contact_id"]
    assert activity["deal_name"] == deal["name"]


def test_activity_on_a_contact_has_no_deal(client, make):
    contact = make.contact()
    activity = make.activity(contact_id=contact["id"])
    assert activity["deal_id"] is None and activity["contact_name"] == "Ana"


def test_activity_needs_a_contact_or_a_deal(client):
    response = client.post("/api/activities", json={"type": "note", "description": "x"})
    assert response.status_code == 422
    assert response.json()["detail"] == [{"field": "contact_id", "message": "Indica un contacto o un acuerdo"}]


def test_activity_type_must_be_note_call_or_email(client, make):
    contact = make.contact()
    response = client.post(
        "/api/activities", json={"type": "stage_change", "description": "x", "contact_id": contact["id"]}
    )
    assert response.status_code == 422


def test_timelines_are_newest_first_and_contact_includes_deal_activities(client, make):
    deal = make.deal()
    contact_id = deal["contact_id"]
    old = make.activity(contact_id=contact_id, description="Antigua", occurred_at="2026-11-01T10:00:00")
    middle = make.activity(deal_id=deal["id"], description="Del acuerdo", occurred_at="2026-12-01T10:00:00")
    new = make.activity(contact_id=contact_id, description="Nueva", occurred_at="2026-12-15T10:00:00")

    contact_timeline = client.get(f"/api/contacts/{contact_id}").json()["timeline"]
    assert [a["id"] for a in contact_timeline] == [new["id"], middle["id"], old["id"]]
    deal_timeline = client.get(f"/api/deals/{deal['id']}").json()["timeline"]
    assert [a["id"] for a in deal_timeline] == [middle["id"]]


def test_date_only_activity_is_stored_on_that_day(client, make):
    contact = make.contact()
    today = make.activity(contact_id=contact["id"], occurred_at="2026-12-18")
    past = make.activity(contact_id=contact["id"], occurred_at="2026-12-02")
    assert today["occurred_at"].startswith("2026-12-18")
    assert past["occurred_at"] == "2026-12-02T12:00:00"


def test_edit_mark_done_and_delete(client, make):
    contact = make.contact()
    activity = make.activity(contact_id=contact["id"], follow_up_date="2026-12-20")
    assert activity["follow_up_status"] == "upcoming"

    edited = client.put(f"/api/activities/{activity['id']}", json={"description": "Editada", "type": "call"}).json()
    assert edited["description"] == "Editada" and edited["type"] == "call"
    assert edited["follow_up_date"] == "2026-12-20"

    done = client.put(f"/api/activities/{activity['id']}", json={"done": True}).json()
    assert done["done"] is True and done["follow_up_status"] == "done"

    assert client.delete(f"/api/activities/{activity['id']}").status_code == 204
    assert client.get(f"/api/contacts/{contact['id']}").json()["timeline"] == []


def test_stage_change_entries_cannot_be_edited(client, make):
    deal = make.deal()
    client.post(f"/api/deals/{deal['id']}/move", json={"stage": "qualified"})
    entry = client.get(f"/api/deals/{deal['id']}").json()["timeline"][0]
    response = client.put(f"/api/activities/{entry['id']}", json={"description": "x"})
    assert response.status_code == 422


@pytest.mark.parametrize(
    ("follow_up", "done", "status"),
    [
        ("2026-12-17", False, "overdue"),
        ("2026-12-18", False, "upcoming"),
        ("2026-12-25", False, "upcoming"),
        ("2026-12-26", False, "later"),
        ("2026-12-01", True, "done"),
        (None, False, None),
    ],
)
def test_follow_up_status_with_fixed_today(make, follow_up, done, status):
    contact = make.contact()
    activity = make.activity(contact_id=contact["id"], follow_up_date=follow_up, done=done)
    assert activity["follow_up_status"] == status
