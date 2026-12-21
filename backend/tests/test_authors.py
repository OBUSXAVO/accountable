"""Every record says who added it and who changed it last."""

from backend.tests.conftest import ANA, LUIS, bearer


def authors(record):
    return record["created_by_name"], record["updated_by_name"]


def test_records_keep_who_added_them_and_who_changed_them(client, make):
    deal = make.deal()
    org = client.get(f"/api/organizations/{deal['organization_id']}").json()
    contact = client.get(f"/api/contacts/{deal['contact_id']}").json()
    assert authors(deal) == authors(org) == authors(contact) == (ANA["email"], ANA["email"])

    luis = bearer(LUIS)
    changes = [
        (f"/api/organizations/{org['id']}", {"name": "Otra"}),
        (f"/api/contacts/{contact['id']}", {"first_name": "Eva", "organization_id": org["id"]}),
        (f"/api/deals/{deal['id']}", make.deal_body(deal, name="Otro")),
    ]
    for path, body in changes:
        assert authors(client.put(path, json=body, headers=luis).json()) == (ANA["email"], "Luis Vega")


def test_moving_a_card_signs_the_deal_and_its_timeline_entry(client, make):
    deal = make.deal()
    body = {"stage": "won", "before_id": None, "after_id": None}
    client.post(f"/api/deals/{deal['id']}/move", json=body, headers=bearer(LUIS))
    moved = client.get(f"/api/deals/{deal['id']}").json()
    assert authors(moved) == (ANA["email"], "Luis Vega")
    assert moved["timeline"][0]["created_by_name"] == "Luis Vega"


def test_an_activity_keeps_its_author_when_someone_else_edits_it(client, make):
    note = make.activity(contact_id=make.contact()["id"])
    edited = client.put(f"/api/activities/{note['id']}", json={"done": True}, headers=bearer(LUIS)).json()
    assert edited["created_by_name"] == ANA["email"]
    assert (edited["created_by"], edited["updated_by"]) == (ANA["sub"], LUIS["sub"])


def test_an_author_sent_in_the_request_is_ignored(client):
    org = client.post("/api/organizations", json={"name": "Acme", "created_by": LUIS["sub"]}).json()
    assert org["created_by"] == ANA["sub"]


def test_a_new_name_shows_on_older_records(client, make):
    org = make.org()
    renamed = {**ANA, "user_metadata": {"full_name": "Ana Ruiz"}}
    client.post("/api/organizations", json={"name": "Otra"}, headers=bearer(renamed))
    assert client.get(f"/api/organizations/{org['id']}").json()["created_by_name"] == "Ana Ruiz"


def test_the_sample_data_has_no_author(seeded_client):
    assert authors(seeded_client.get("/api/deals/1").json()) == (None, None)
