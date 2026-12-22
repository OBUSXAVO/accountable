"""Search every organization, contact, deal and active product by part of its name."""

import unicodedata
from typing import Any

from sqlalchemy import Connection, select

from backend.db import contacts, deals, organizations, products
from backend.services.common import full_name

LIMIT = 5


def normalize(text: str) -> str:
    """Lowercase and without accents, like the search box of each table."""
    return "".join(c for c in unicodedata.normalize("NFD", text.lower()) if not unicodedata.combining(c))


def _best(rows: list[dict[str, Any]], term: str) -> list[dict[str, Any]]:
    """The first few matches: names that start with the term, then the rest, in alphabetical order."""
    found = [(normalize(row["name"]), row) for row in rows]
    found = [(name, row) for name, row in found if term in name]
    found.sort(key=lambda match: (not match[0].startswith(term), match[0], match[1]["id"]))
    return [row for _, row in found[:LIMIT]]


def search(conn: Connection, text: str) -> dict[str, list[dict[str, Any]]]:
    # Compared here and not in the database: SQLite only lowercases ASCII, and with a few
    # hundred records reading the names is fast.
    term = normalize(" ".join(text.split()))
    if not term:
        return {"organizations": [], "contacts": [], "deals": [], "products": []}

    org_rows = conn.execute(select(organizations.c.id, organizations.c.name)).mappings()
    contact_rows = conn.execute(
        select(
            contacts.c.id,
            contacts.c.first_name,
            contacts.c.last_name,
            organizations.c.name.label("organization_name"),
        ).select_from(contacts.outerjoin(organizations, contacts.c.organization_id == organizations.c.id))
    )
    deal_rows = conn.execute(
        select(deals.c.id, deals.c.name, organizations.c.name.label("organization_name")).select_from(
            deals.join(organizations, deals.c.organization_id == organizations.c.id)
        )
    ).mappings()
    product_rows = conn.execute(select(products.c.id, products.c.name).where(products.c.active)).mappings()
    people = [
        {"id": r.id, "name": full_name(r.first_name, r.last_name), "organization_name": r.organization_name}
        for r in contact_rows
    ]
    return {
        "organizations": _best([dict(r) for r in org_rows], term),
        "contacts": _best(people, term),
        "deals": _best([dict(r) for r in deal_rows], term),
        "products": _best([dict(r) for r in product_rows], term),
    }
