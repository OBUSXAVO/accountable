"""Small helpers shared by the services."""

from typing import Any

from sqlalchemy import Connection, Table, func, select

from backend import config
from backend.errors import NotFound


def stamps(author: str, created: bool = True) -> dict[str, Any]:
    changed = {"updated_at": config.now(), "updated_by": author}
    return {**changed, "created_at": changed["updated_at"], "created_by": author} if created else changed


def get_row(conn: Connection, table: Table, row_id: int, message: str) -> dict[str, Any]:
    row = conn.execute(select(table).where(table.c.id == row_id)).mappings().first()
    if row is None:
        raise NotFound(message)
    return dict(row)


def exists(conn: Connection, table: Table, row_id: int) -> bool:
    return bool(conn.execute(select(func.count()).select_from(table).where(table.c.id == row_id)).scalar())


def full_name(first: str | None, last: str | None) -> str:
    return " ".join(p for p in (first, last) if p)
