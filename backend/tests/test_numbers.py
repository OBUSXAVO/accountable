import pytest
from sqlalchemy import update

from backend.db import company_settings, counters, get_engine
from backend.services.numbers import take


@pytest.fixture
def conn(client):
    with get_engine().connect() as conn:
        yield conn


def test_quotes_and_invoices_count_apart(conn):
    assert [take(conn, "quote"), take(conn, "quote"), take(conn, "invoice")] == ["QT-0001", "QT-0002", "INV-0001"]


def test_the_count_goes_past_four_figures_and_survives_a_new_prefix(conn):
    conn.execute(update(counters).values(last=9998))
    assert take(conn, "quote") == "QT-9999"
    conn.execute(update(company_settings).values(quote_prefix="P"))
    assert take(conn, "quote") == "P10000"


def test_a_save_that_fails_uses_no_number(conn):
    take(conn, "invoice")
    conn.commit()
    take(conn, "invoice")
    conn.rollback()
    assert take(conn, "invoice") == "INV-0002"
