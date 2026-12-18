from sqlalchemy import func, select

from backend.db import activities, contacts, deals, get_engine, organizations


def counts():
    with get_engine().connect() as conn:
        return {
            t.name: conn.execute(select(func.count()).select_from(t)).scalar()
            for t in (organizations, contacts, deals, activities)
        }


def build(make):
    """Acme with 2 contacts, 2 deals and 4 activities; Other with 1 of each."""
    acme = make.org("Acme")
    ana = make.contact("Ana", organization_id=acme["id"])
    bea = make.contact("Bea", organization_id=acme["id"])
    d1 = make.deal(org=acme, contact=ana)
    d2 = make.deal(org=acme, contact=bea)
    make.activity(contact_id=ana["id"])
    make.activity(contact_id=bea["id"])
    make.activity(deal_id=d1["id"])
    make.activity(deal_id=d2["id"])

    other = make.org("Otra")
    luis = make.contact("Luis", organization_id=other["id"])
    d3 = make.deal(org=other, contact=luis)
    make.activity(deal_id=d3["id"])
    return acme, ana, d1


def test_foreign_keys_are_enforced(client):
    with get_engine().connect() as conn:
        assert conn.exec_driver_sql("PRAGMA foreign_keys").scalar() == 1


def test_deleting_an_organization_cascades(client, make):
    acme, _, _ = build(make)
    before = counts()
    impact = client.get(f"/api/organizations/{acme['id']}/delete-impact").json()
    assert impact == {"contacts": 2, "deals": 2, "activities": 4}

    client.delete(f"/api/organizations/{acme['id']}")
    after = counts()
    assert before["contacts"] - after["contacts"] == impact["contacts"]
    assert before["deals"] - after["deals"] == impact["deals"]
    assert before["activities"] - after["activities"] == impact["activities"]
    assert after == {"organizations": 1, "contacts": 1, "deals": 1, "activities": 1}


def test_deleting_a_contact_cascades_to_its_deals(client, make):
    _, ana, d1 = build(make)
    before = counts()
    impact = client.get(f"/api/contacts/{ana['id']}/delete-impact").json()
    # Ana's own activity, plus the activity on her deal.
    assert impact == {"contacts": 0, "deals": 1, "activities": 2}

    client.delete(f"/api/contacts/{ana['id']}")
    after = counts()
    assert before["deals"] - after["deals"] == 1
    assert before["activities"] - after["activities"] == 2
    assert client.get(f"/api/deals/{d1['id']}").status_code == 404


def test_deleting_a_deal_removes_its_activities(client, make):
    _, _, d1 = build(make)
    client.post(f"/api/deals/{d1['id']}/move", json={"stage": "qualified"})
    impact = client.get(f"/api/deals/{d1['id']}/delete-impact").json()
    assert impact == {"contacts": 0, "deals": 0, "activities": 2}
    before = counts()
    client.delete(f"/api/deals/{d1['id']}")
    assert before["activities"] - counts()["activities"] == 2


def test_impact_counts_deals_of_a_contact_that_moved_organization(client, make):
    acme = make.org("Acme")
    other = make.org("Otra")
    ana = make.contact("Ana", organization_id=acme["id"])
    make.deal(org=acme, contact=ana)
    client.put(f"/api/contacts/{ana['id']}", json={"first_name": "Ana", "organization_id": other["id"]})

    impact = client.get(f"/api/organizations/{other['id']}/delete-impact").json()
    before = counts()
    client.delete(f"/api/organizations/{other['id']}")
    after = counts()
    assert impact["deals"] == before["deals"] - after["deals"] == 1
