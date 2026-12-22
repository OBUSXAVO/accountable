"""The kinds of document (quotes, invoices, bills), which keep what they depend on from being deleted."""

from dataclasses import dataclass

from sqlalchemy import Connection, Table, delete, func, or_, select
from sqlalchemy.exc import IntegrityError

from backend.errors import Blocked


@dataclass(frozen=True)
class Document:
    """One kind of document. Its table has a deal_id, an organization_id, or both.

    Those foreign keys go without ON DELETE, so the database refuses the delete as well.
    """

    table: Table
    one: str
    many: str


# Each kind adds itself here.
DOCUMENTS: list[Document] = []


def _count(conn: Connection, table: Table, deal_ids: list[int], organization_id: int | None) -> int:
    ties = []
    if "deal_id" in table.c:
        ties.append(table.c.deal_id.in_(deal_ids))
    if organization_id is not None and "organization_id" in table.c:
        ties.append(table.c.organization_id == organization_id)
    return conn.execute(select(func.count()).select_from(table).where(or_(False, *ties))).scalar_one()


def blocked(conn: Connection, deal_ids: list[int], organization_id: int | None = None) -> str | None:
    """Why these deals, or this organization, cannot be deleted. None if they can."""
    counts = [(_count(conn, d.table, deal_ids, organization_id), d) for d in DOCUMENTS]
    parts = [f"{count} {d.one if count == 1 else d.many}" for count, d in counts if count]
    if not parts:
        return None
    listed = " y ".join(filter(None, [", ".join(parts[:-1]), parts[-1]]))
    return f"No se puede eliminar: tiene {listed}."


def with_blocked(impact: dict[str, int], reason: str | None) -> dict[str, int | str]:
    return {**impact, "blocked": reason} if reason else {**impact}


def delete_row(conn: Connection, table: Table, row_id: int, reason: str | None) -> None:
    """Delete a record, and what goes with it through ON DELETE CASCADE, unless there is a reason not to."""
    if reason:
        raise Blocked(reason)
    try:
        conn.execute(delete(table).where(table.c.id == row_id))
    except IntegrityError:
        raise Blocked("No se puede eliminar: alguien acaba de añadirle un documento.") from None
