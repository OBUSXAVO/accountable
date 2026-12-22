"""Products: the price list. They are archived, never deleted."""

import unicodedata
from collections.abc import Generator
from contextlib import contextmanager
from typing import Any

from sqlalchemy import Connection, select, update
from sqlalchemy.exc import IntegrityError

from backend.db import insert_id, products
from backend.errors import FieldError
from backend.schemas import ProductIn
from backend.services.common import get_row, stamps
from backend.services.users import add_names

NOT_FOUND = "Producto no encontrado"


def name_key(name: str) -> str:
    """What two products cannot share: the name, whatever its capitals and spaces."""
    return " ".join(unicodedata.normalize("NFC", name).split()).casefold()


@contextmanager
def _unique_name() -> Generator[None]:
    # The unique index decides, so two people saving the same name at once are told apart too.
    try:
        yield
    except IntegrityError:
        raise FieldError("name", "Ya hay un producto con ese nombre") from None


def list_all(conn: Connection) -> list[dict[str, Any]]:
    return [dict(r) for r in conn.execute(select(products).order_by(products.c.name_key)).mappings()]


def get(conn: Connection, product_id: int) -> dict[str, Any]:
    return add_names(conn, get_row(conn, products, product_id, NOT_FOUND))


def create(conn: Connection, data: ProductIn, author: str) -> dict[str, Any]:
    with _unique_name():
        new_id = insert_id(
            conn, products, **data.model_dump(), name_key=name_key(data.name), active=True, **stamps(author)
        )
    return get(conn, new_id)


def update_one(conn: Connection, product_id: int, data: ProductIn, author: str) -> dict[str, Any]:
    get_row(conn, products, product_id, NOT_FOUND)
    with _unique_name():
        conn.execute(
            update(products)
            .where(products.c.id == product_id)
            .values(**data.model_dump(), name_key=name_key(data.name), **stamps(author, created=False))
        )
    return get(conn, product_id)


def set_active(conn: Connection, product_id: int, active: bool, author: str) -> dict[str, Any]:
    get_row(conn, products, product_id, NOT_FOUND)
    # Archiving an archived product changes nothing, not even who changed it last.
    conn.execute(
        update(products)
        .where(products.c.id == product_id, products.c.active.is_not(active))
        .values(active=active, **stamps(author, created=False))
    )
    return get(conn, product_id)
