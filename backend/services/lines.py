"""The lines of a quote or an invoice, and what they add up to. Every amount is a whole number of cents."""

from collections.abc import Mapping, Sequence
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


def _check(conn: Connection, table: Table, document_id: int, lines: list[LineIn]) -> None:
    ids = {line.product_id for line in lines}
    query = select(products.c.id, products.c.active).where(products.c.id.in_(ids))
    active = {row.id: row.active for row in conn.execute(query)}
    already = set(conn.execute(select(table.c.product_id).where(table.c.document_id == document_id)).scalars())
    for index, line in enumerate(lines):
        if line.product_id not in active:
            raise FieldError(f"lines.{index}.product_id", "Elige un producto")
        if not active[line.product_id] and line.product_id not in already:
            raise FieldError(f"lines.{index}.product_id", "Este producto está archivado")
    if totals([line.model_dump() for line in lines], 0)["subtotal_cents"] > MAX_PRICE_CENTS:
        raise FieldError("lines", "El subtotal no puede pasar de US$ 10.000.000,00")


def replace(conn: Connection, table: Table, document_id: int, lines: list[LineIn]) -> None:
    """Save these lines, in this order, in place of the ones the document had."""
    _check(conn, table, document_id, lines)
    conn.execute(delete(table).where(table.c.document_id == document_id))
    rows = [{**line.model_dump(), "document_id": document_id, "position": n} for n, line in enumerate(lines)]
    if rows:
        conn.execute(insert(table), rows)
