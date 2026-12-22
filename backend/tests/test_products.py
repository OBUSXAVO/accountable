import pytest

from backend.tests.conftest import ANA, LUIS, bearer

PRICE_RANGE = "El precio debe estar entre US$ 0,00 y US$ 10.000.000,00"


def errors(response):
    assert response.status_code == 422, response.text
    return {e["field"]: e["message"] for e in response.json()["detail"]}


def body(**changes):
    return {"name": "Licencia", "unit_price_cents": 4950, **changes}


def test_a_product_can_be_added_read_and_edited(client, make):
    product = make.product(description="  Por usuario  ")
    assert product["unit_price_cents"] == 4950
    assert product["active"] is True
    assert product["description"] == "Por usuario"
    assert client.get(f"/api/products/{product['id']}").json() == product

    changed = client.put(f"/api/products/{product['id']}", json=body(name="Soporte", unit_price_cents=360000)).json()
    assert (changed["name"], changed["unit_price_cents"], changed["description"]) == ("Soporte", 360000, None)
    assert [p["name"] for p in client.get("/api/products").json()] == ["Soporte"]


def test_a_missing_product_is_a_404(client):
    for method, path in (("GET", ""), ("PUT", ""), ("POST", "/archive"), ("POST", "/restore")):
        response = client.request(method, f"/api/products/99{path}", json=body() if method == "PUT" else None)
        assert response.status_code == 404
        assert response.json() == {"detail": "Producto no encontrado"}


@pytest.mark.parametrize("name", ["licencia  anual", "  LICENCIA ANUAL "])
@pytest.mark.parametrize("archived", [False, True])
def test_two_products_cannot_share_a_name(client, make, name, archived):
    first = make.product("Licencia anual")
    other = make.product("Soporte")
    if archived:
        client.post(f"/api/products/{first['id']}/archive")
    taken = {"name": "Ya hay un producto con ese nombre"}
    assert errors(client.post("/api/products", json=body(name=name))) == taken
    assert errors(client.put(f"/api/products/{other['id']}", json=body(name=name))) == taken
    assert client.get(f"/api/products/{other['id']}").json()["name"] == "Soporte"


def test_accents_tell_names_apart_however_they_are_typed(client, make):
    make.product("Formación")
    make.product("Formacion")
    # The same letters, with the accent as a separate character.
    assert "name" in errors(client.post("/api/products", json=body(name="Formacio\u0301n")))


def test_a_product_can_keep_its_name(client, make):
    product = make.product()
    saved = client.put(f"/api/products/{product['id']}", json=body(unit_price_cents=0))
    assert saved.status_code == 200
    assert saved.json()["unit_price_cents"] == 0


@pytest.mark.parametrize("price", [-1, 1_000_000_001])
def test_a_price_out_of_range_is_refused(client, price):
    assert errors(client.post("/api/products", json=body(unit_price_cents=price))) == {"unit_price_cents": PRICE_RANGE}


@pytest.mark.parametrize("price", [49.5, True, "4950", None])
def test_a_price_is_a_whole_number_of_cents(client, price):
    assert "unit_price_cents" in errors(client.post("/api/products", json=body(unit_price_cents=price)))


@pytest.mark.parametrize("name", ["   ", "x" * 201])
def test_a_name_is_required_and_not_too_long(client, name):
    assert "name" in errors(client.post("/api/products", json=body(name=name)))


def test_archiving_and_restoring_are_signed_only_when_something_changes(client, make):
    product = make.product()
    path = f"/api/products/{product['id']}"
    luis = bearer(LUIS)

    archived = client.post(f"{path}/archive", headers=luis).json()
    assert (archived["active"], archived["created_by_name"], archived["updated_by_name"]) == (
        False,
        ANA["email"],
        "Luis Vega",
    )
    # Someone else archiving it again changes nothing.
    assert client.post(f"{path}/archive").json() == archived

    edited = client.put(path, json=body(name="Otra")).json()
    assert (edited["active"], edited["updated_by_name"]) == (False, ANA["email"])
    assert client.post(f"{path}/restore").json()["active"] is True


def test_products_cannot_be_deleted(client, make):
    product = make.product()
    assert client.delete(f"/api/products/{product['id']}").status_code == 405
    assert client.get(f"/api/products/{product['id']}").status_code == 200
