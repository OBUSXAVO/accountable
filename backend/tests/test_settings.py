import pytest

from backend.tests.conftest import ANA, LUIS, bearer

RATE = "La tasa debe estar entre 0 y 100 %, con hasta tres decimales"
DAYS = "Escribe un número entero de días, de 0 a 365"
PREFIX = "Usa de 1 a 10 letras sin acentos, cifras o guiones"
CLASH = "Choca con el prefijo de presupuesto: ninguno puede empezar por el otro"

COMPANY = {
    "company_name": "Acme",
    "address": "Calle Uno 1\nCiudad de México",
    "email": "hola@acme.example",
    "phone": "55 0000 0000",
    "tax_label": "IVA",
    "tax_rate_thousandths": 16000,
    "payment_terms_days": 30,
    "quote_prefix": "QT-",
    "invoice_prefix": "INV-",
}


def save(client, headers=None, **changes):
    return client.put("/api/settings", json={**COMPANY, **changes}, headers=headers)


def errors(response):
    assert response.status_code == 422, response.text
    return {e["field"]: e["message"] for e in response.json()["detail"]}


def test_a_new_schema_starts_without_company_details(client):
    assert client.get("/api/settings").json() == {
        "company_name": None,
        "address": None,
        "email": None,
        "phone": None,
        "tax_label": "IVA",
        "tax_rate_thousandths": 0,
        "payment_terms_days": 30,
        "quote_prefix": "QT-",
        "invoice_prefix": "INV-",
        "updated_at": None,
        "updated_by_name": None,
    }


def test_everyone_sees_what_was_saved_and_who_saved_it(client):
    saved = save(client, headers=bearer(LUIS)).json()
    assert saved == {**COMPANY, "updated_at": saved["updated_at"], "updated_by_name": "Luis Vega"}
    assert saved["updated_at"] is not None
    assert client.get("/api/settings").json() == saved
    assert save(client).json()["updated_by_name"] == ANA["email"]


def test_the_optional_details_can_be_left_empty(client):
    blank = {"address": "  ", "email": "", "phone": "", "tax_label": " "}
    saved = save(client, **blank).json()
    assert {saved[field] for field in blank} == {None}


@pytest.mark.parametrize("rate", [0, 8875, 100000])
def test_the_tax_rate_is_kept_exactly(client, rate):
    assert save(client, tax_rate_thousandths=rate).json()["tax_rate_thousandths"] == rate


@pytest.mark.parametrize("rate", [150000, 100001, -1, 8.5, True, "16000", None])
def test_a_wrong_tax_rate_is_refused(client, rate):
    assert errors(save(client, tax_rate_thousandths=rate)) == {"tax_rate_thousandths": RATE}


@pytest.mark.parametrize("days", [0, 365])
def test_payment_terms_reach_both_ends(client, days):
    assert save(client, payment_terms_days=days).json()["payment_terms_days"] == days


@pytest.mark.parametrize("days", [400, 366, -1, 30.5, True])
def test_wrong_payment_terms_are_refused(client, days):
    assert errors(save(client, payment_terms_days=days)) == {"payment_terms_days": DAYS}


@pytest.mark.parametrize(("quote", "invoice"), [("INV-", "inv-"), ("QT-", "qt-2"), ("A1", "A")])
def test_prefixes_that_could_give_the_same_number_are_refused(client, quote, invoice):
    before = client.get("/api/settings").json()
    assert errors(save(client, quote_prefix=quote, invoice_prefix=invoice)) == {"invoice_prefix": CLASH}
    assert client.get("/api/settings").json() == before


@pytest.mark.parametrize("prefix", ["", "QT_", "Ñ-", "A" * 11])
@pytest.mark.parametrize("field", ["quote_prefix", "invoice_prefix"])
def test_a_wrong_prefix_is_refused(client, field, prefix):
    assert errors(save(client, **{field: prefix})) == {field: PREFIX}


def test_a_prefix_keeps_its_capitals(client):
    assert save(client, quote_prefix="Qt-").json()["quote_prefix"] == "Qt-"


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("company_name", "   "),
        ("company_name", None),
        ("company_name", "x" * 201),
        ("address", "x" * 501),
        ("email", "no es un email"),
        ("email", f"{'x' * 200}@acme.example"),
        ("phone", "5" * 51),
        ("tax_label", "x" * 51),
    ],
)
def test_a_wrong_text_is_explained_under_its_field(client, field, value):
    assert list(errors(save(client, **{field: value}))) == [field]


@pytest.mark.parametrize(
    "field", ["company_name", "tax_rate_thousandths", "payment_terms_days", "quote_prefix", "invoice_prefix"]
)
def test_the_required_fields_must_be_sent(client, field):
    body = {k: v for k, v in COMPANY.items() if k != field}
    assert errors(client.put("/api/settings", json=body)) == {field: "Este campo es obligatorio"}
