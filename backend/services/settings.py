"""The company settings: one row, which the migration adds, shared by the whole team."""

from typing import Any

from sqlalchemy import Connection, select, update

from backend.db import company_settings, users
from backend.errors import FieldError
from backend.schemas import SettingsIn
from backend.services.common import stamps


def _clash(one: str, other: str) -> bool:
    """Whether a quote and an invoice could end up with the same number."""
    one, other = one.lower(), other.lower()
    return one.startswith(other) or other.startswith(one)


def get(conn: Connection) -> dict[str, Any]:
    columns = [c for c in company_settings.c if c.name not in ("id", "updated_by")]
    query = select(*columns, users.c.name.label("updated_by_name")).select_from(company_settings.outerjoin(users))
    return dict(conn.execute(query).mappings().one())


def save(conn: Connection, data: SettingsIn, author: str) -> dict[str, Any]:
    if _clash(data.quote_prefix, data.invoice_prefix):
        raise FieldError("invoice_prefix", "Choca con el prefijo de presupuesto: ninguno puede empezar por el otro")
    conn.execute(update(company_settings).values(**data.model_dump(), **stamps(author, created=False)))
    return get(conn)
