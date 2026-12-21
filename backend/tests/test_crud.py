def test_organization_crud(client, make):
    org = make.org("Acme", website="https://acme.com", industry="Software", notes="Cliente grande")
    assert org["name"] == "Acme" and org["contacts"] == [] and org["deals"] == []

    response = client.put(f"/api/organizations/{org['id']}", json={"name": "Acme SA", "industry": "Retail"})
    assert response.status_code == 200
    assert response.json()["name"] == "Acme SA"
    assert response.json()["website"] is None

    listed = client.get("/api/organizations").json()
    assert [o["name"] for o in listed] == ["Acme SA"]
    assert listed[0]["contact_count"] == 0

    assert client.delete(f"/api/organizations/{org['id']}").status_code == 204
    assert client.get(f"/api/organizations/{org['id']}").status_code == 404


def test_404_messages_are_in_spanish(client):
    assert client.get("/api/organizations/99").json() == {"detail": "Organización no encontrada"}
    assert client.get("/api/contacts/99").json() == {"detail": "Contacto no encontrado"}
    assert client.get("/api/deals/99").json() == {"detail": "Acuerdo no encontrado"}
    assert client.put("/api/activities/99", json={}).json() == {"detail": "Actividad no encontrada"}
    assert client.delete("/api/deals/99").status_code == 404


def test_validation_messages_are_in_spanish(client):
    response = client.post("/api/organizations", json={"name": "", "website": "no es web", "industry": "Minería"})
    assert response.status_code == 422
    errors = {e["field"]: e["message"] for e in response.json()["detail"]}
    assert errors["name"] == "Este campo es obligatorio"
    assert errors["website"].startswith("Escribe una dirección web válida")
    assert errors["industry"] == "Elige un sector de la lista"

    response = client.post("/api/contacts", json={"email": "ana@"})
    errors = {e["field"]: e["message"] for e in response.json()["detail"]}
    assert errors == {
        "first_name": "Este campo es obligatorio",
        "email": "Escribe un email válido, por ejemplo ana@empresa.com",
    }


def test_contact_crud_and_organization_name(client, make):
    org = make.org("Acme")
    contact = make.contact("Ana", last_name="López", organization_id=org["id"], status="qualified")
    assert contact["name"] == "Ana López"
    assert contact["organization"] == {"id": org["id"], "name": "Acme"}

    listed = client.get("/api/contacts").json()
    assert listed[0]["organization_name"] == "Acme"

    body = {"first_name": "Ana", "last_name": "López", "status": "customer", "organization_id": None}
    updated = client.put(f"/api/contacts/{contact['id']}", json=body).json()
    assert updated["status"] == "customer" and updated["organization"] is None

    response = client.post("/api/contacts", json={"first_name": "Bea", "organization_id": 999})
    assert response.status_code == 422
    assert response.json()["detail"] == [{"field": "organization_id", "message": "La organización no existe"}]


def test_deal_crud(client, make):
    deal = make.deal(name="Portal", value=12500)
    assert deal["organization_name"] == "Acme"
    assert deal["contact_name"] == "Ana"
    assert deal["expected"] == 1250

    body = make.deal_body(deal, name="Portal web", value=20000)
    updated = client.put(f"/api/deals/{deal['id']}", json=body).json()
    assert updated["name"] == "Portal web" and updated["value"] == 20000

    assert client.delete(f"/api/deals/{deal['id']}").status_code == 204
    assert client.get("/api/deals").json() == []


def test_deal_value_must_be_positive_integer(client, make):
    org = make.org()
    contact = make.contact(organization_id=org["id"])
    body = {
        "name": "X",
        "organization_id": org["id"],
        "contact_id": contact["id"],
        "value": -5,
        "close_date": "2027-01-01",
    }
    errors = {e["field"]: e["message"] for e in client.post("/api/deals", json=body).json()["detail"]}
    assert errors == {"value": "Debe ser mayor o igual que 0"}


def test_main_contact_must_belong_to_the_deal_organization(client, make):
    acme = make.org("Acme")
    other = make.org("Otra")
    outsider = make.contact("Luis", organization_id=other["id"])
    body = {
        "name": "X",
        "organization_id": acme["id"],
        "contact_id": outsider["id"],
        "value": 100,
        "close_date": "2027-01-01",
    }
    response = client.post("/api/deals", json=body)
    assert response.status_code == 422
    assert response.json()["detail"] == [
        {"field": "contact_id", "message": "El contacto debe pertenecer a la organización del acuerdo"}
    ]


def test_ids_of_deleted_records_are_not_reused(client, make):
    first = make.org("Uno")
    client.delete(f"/api/organizations/{first['id']}")
    assert make.org("Dos")["id"] > first["id"]


def test_main_contact_of_a_deal_cannot_leave_its_organization(client, make):
    acme = make.org("Acme")
    other = make.org("Otra")
    ana = make.contact("Ana", organization_id=acme["id"])
    make.deal(org=acme, contact=ana)
    message = "Es el contacto principal de 1 acuerdo de su organización. Cambia antes el contacto de ese acuerdo"

    for organization_id in (other["id"], None):
        response = client.put(
            f"/api/contacts/{ana['id']}", json={"first_name": "Ana", "organization_id": organization_id}
        )
        assert response.status_code == 422
        assert response.json()["detail"] == [{"field": "organization_id", "message": message}]
    assert client.get(f"/api/contacts/{ana['id']}").json()["organization_id"] == acme["id"]

    # Other edits that keep the organization still work.
    body = {"first_name": "Ana", "organization_id": acme["id"], "status": "customer"}
    assert client.put(f"/api/contacts/{ana['id']}", json=body).json()["status"] == "customer"
