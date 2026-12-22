"""The numbers of quotes and invoices, like QT-0001: one after another, without gaps."""

from typing import Literal

from sqlalchemy import Connection, select, update

from backend.db import company_settings, counters

PREFIXES = {"quote": company_settings.c.quote_prefix, "invoice": company_settings.c.invoice_prefix}


def take(conn: Connection, kind: Literal["quote", "invoice"]) -> str:
    """The next number. Take it in the transaction that saves the document.

    The update locks the counter until that transaction ends. So two people never get the
    same number, and a save that fails gives its number back.
    """
    count = update(counters).where(counters.c.kind == kind).values(last=counters.c.last + 1)
    last = conn.execute(count.returning(counters.c.last)).scalar_one()
    prefix = conn.execute(select(PREFIXES[kind])).scalar_one()
    return f"{prefix}{last:04d}"
