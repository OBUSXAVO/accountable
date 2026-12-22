import pytest


def names(client, q):
    found = client.get("/api/search", params={"q": q}).json()
    return {kind: [r["name"] for r in rows] for kind, rows in found.items() if rows}


@pytest.fixture
def records(make):
    org = make.org("Energía Ñandú")
    contact = make.contact("Ángela", organization_id=org["id"], last_name="Muñoz")
    make.contact("Solo")
    make.deal(org, contact, name="ÉXITO 100% renovable")


@pytest.mark.parametrize(
    ("q", "expected"),
    [
        ("ENERGÍA", {"organizations": ["Energía Ñandú"]}),
        ("nandu", {"organizations": ["Energía Ñandú"]}),
        ("ángela mu", {"contacts": ["Ángela Muñoz"]}),
        ("  ANGELA   MUNOZ ", {"contacts": ["Ángela Muñoz"]}),
        ("éxito", {"deals": ["ÉXITO 100% renovable"]}),
        ("0%", {"deals": ["ÉXITO 100% renovable"]}),
        ("%", {"deals": ["ÉXITO 100% renovable"]}),
        ("_", {}),
        ("", {}),
        ("   ", {}),
    ],
)
def test_finds_part_of_a_name_whatever_the_case_or_accents(client, records, q, expected):
    assert names(client, q) == expected


def test_results_say_the_organization(client, records):
    found = client.get("/api/search", params={"q": "o"}).json()
    assert [(c["name"], c["organization_name"]) for c in found["contacts"]] == [
        ("Ángela Muñoz", "Energía Ñandú"),
        ("Solo", None),
    ]


def test_at_most_five_of_each_with_the_closest_first(client, make):
    for name in ("Gran Sol", "Solaris", "Sol 1", "Sol 2", "Sol 3", "Sol 4"):
        make.org(name)
    assert names(client, "sol")["organizations"] == ["Sol 1", "Sol 2", "Sol 3", "Sol 4", "Solaris"]


def test_finds_active_products_only(client, make):
    product = make.product("Formación básica")
    found = client.get("/api/search", params={"q": "formacion"}).json()["products"]
    assert found == [{"id": product["id"], "name": "Formación básica"}]
    client.post(f"/api/products/{product['id']}/archive")
    assert names(client, "formacion") == {}
    assert client.get("/api/search", params={"q": ""}).json()["products"] == []
