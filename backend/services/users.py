"""The people behind created_by and updated_by."""

from typing import Any

from sqlalchemy import Connection, insert, select, update

from backend.auth import User
from backend.db import users


def remember(conn: Connection, user: User) -> str:
    """Keep the user's current name and email, and return their id for the record they are saving."""
    values = {"email": user.email, "name": user.name}
    if conn.execute(update(users).where(users.c.id == user.id).values(**values)).rowcount == 0:
        conn.execute(insert(users).values(id=user.id, **values))
    return user.id


def add_names(conn: Connection, row: dict[str, Any]) -> dict[str, Any]:
    """Who added the record and who changed it last. None for the sample data."""
    ids = {row["created_by"], row["updated_by"]} - {None}
    query = select(users.c.id, users.c.name).where(users.c.id.in_(ids))
    names = {r.id: r.name for r in conn.execute(query)} if ids else {}
    row["created_by_name"] = names.get(row["created_by"])
    row["updated_by_name"] = names.get(row["updated_by"])
    return row
