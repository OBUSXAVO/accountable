"""The lines of a quote or an invoice, and what they add up to. Every amount is a whole number of cents."""

from collections.abc import Collection, Mapping, Sequence
from typing import Any

from sqlalchemy import Column, Connection, ForeignKey, Integer, Table, Text, delete, insert, select

from backend.db import products
from backend.errors import FieldError
from backend.schemas import MAX_PRICE_CENTS, LineIn


def columns(document: Table) -> list[Column]:
    """The columns of the table with the lines of these documents. The lines go when their document goes."""
    return [
        Column("id", Integer, primary_key=True, autoincrement=True),
        Column("document_id", Integer, ForeignKey(document.c.id, ondelete="CASCADE"), nullable=False, index=True),
        Column("position", Integer, nullable=False),
        Column("product_id", Integer, ForeignKey(products.c.id), nullable=False),
        # Its own text and price: changing the product later does not change the document.
        Column("description", Text, nullable=False),
        Column("quantity_hundredths", Integer, nullable=False),
        Column("unit_price_cents", Integer, nullable=False),
    ]


def amount(quantity_hundredths: int, unit_price_cents: int) -> int:
    """Rounded to the nearest cent, half a cent up."""
    return (quantity_hundredths * unit_price_cents + 50) // 100


def totals(lines: Sequence[Mapping[str, Any]], tax_rate_thousandths: int) -> dict[str, int]:
    """The amounts are rounded before adding them, so the client can check the sum. The tax is rounded once."""
    subtotal = sum(amount(line["quantity_hundredths"], line["unit_price_cents"]) for line in lines)
    tax = (subtotal * tax_rate_thousandths + 50_000) // 100_000
    return {"subtotal_cents": subtotal, "tax_cents": tax, "total_cents": subtotal + tax}


def read(conn: Connection, table: Table, document_id: int) -> list[dict[str, Any]]:
    query = (
        select(table.c.product_id, table.c.description, table.c.quantity_hundredths, table.c.unit_price_cents)
        .where(table.c.document_id == document_id)
        .order_by(table.c.position)
    )
    rows = conn.execute(query).mappings()
    return [{**row, "amount_cents": amount(row["quantity_hundredths"], row["unit_price_cents"])} for row in rows]


def product_ids(conn: Connection, table: Table, document_id: int) -> set[int]:
    """The products a document already has. It keeps them even when they are archived later."""
    return set(conn.execute(select(table.c.product_id).where(table.c.document_id == document_id)).scalars())


def price(conn: Connection, lines: list[LineIn], kept: Collection[int] = ()) -> list[dict[str, Any]]:
    """Check lines that may not be saved yet, and give them as `read` does. `kept` may be archived."""
    query = select(products.c.id, products.c.active).where(products.c.id.in_({line.product_id for line in lines}))
    active = {row.id: row.active for row in conn.execute(query)}
    for index, line in enumerate(lines):
        if line.product_id not in active:
            raise FieldError(f"lines.{index}.product_id", "Elige un producto")
        if not active[line.product_id] and line.product_id not in kept:
            raise FieldError(f"lines.{index}.product_id", "Este producto está archivado")
    priced = [
        {**line.model_dump(), "amount_cents": amount(line.quantity_hundredths, line.unit_price_cents)} for line in lines
    ]
    if totals(priced, 0)["subtotal_cents"] > MAX_PRICE_CENTS:
        raise FieldError("lines", "El subtotal no puede pasar de US$ 10.000.000,00")
    return priced


def _insert(conn: Connection, table: Table, document_id: int, lines: list[dict[str, Any]]) -> None:
    rows = [
        {
            "document_id": document_id,
            "position": position,
            **{name: value for name, value in line.items() if name != "amount_cents"},
        }
        for position, line in enumerate(lines)
    ]
    if rows:
        conn.execute(insert(table), rows)


def replace(conn: Connection, table: Table, document_id: int, lines: list[LineIn]) -> None:
    """Save these lines, in this order, in place of the ones the document had."""
    # Two people saving at once take turns; otherwise neither would see, nor delete, the other's new lines.
    (key,) = table.c.document_id.foreign_keys
    conn.execute(select(key.column).where(key.column == document_id).with_for_update())
    priced = price(conn, lines, product_ids(conn, table, document_id))
    conn.execute(delete(table).where(table.c.document_id == document_id))
    _insert(conn, table, document_id, priced)


def copy(conn: Connection, table: Table, source_id: int, new_id: int) -> None:
    """Give a new document the lines of another one just as they are, archived products too."""
    _insert(conn, table, new_id, read(conn, table, source_id))
