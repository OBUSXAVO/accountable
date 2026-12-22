"""Deals: list, detail, create, update, move on the board, delete and delete impact."""

from datetime import timedelta
from typing import Any

from sqlalchemy import Connection, func, insert, select, update

from backend import config
from backend.db import activities, contacts, deals, insert_id, organizations
from backend.errors import FieldError, NotFound
from backend.schemas import DealIn, DealMove
from backend.services import activities as activity_service
from backend.services import documents
from backend.services.common import full_name, get_row, stamps
from backend.services.users import add_names
from backend.stages import CLOSED_STAGES, OPEN_STAGES, PROBABILITY, STAGES, is_open, stage_change_text

NOT_FOUND = "Acuerdo no encontrado"
STEP = 1024.0
MIN_GAP = 1e-6


def _query():
    return select(
        deals,
        organizations.c.name.label("organization_name"),
        contacts.c.first_name.label("contact_first"),
        contacts.c.last_name.label("contact_last"),
    ).select_from(
        deals.join(organizations, deals.c.organization_id == organizations.c.id).join(
            contacts, deals.c.contact_id == contacts.c.id
        )
    )


def decorate(row: dict[str, Any]) -> dict[str, Any]:
    """Add the fields that depend on today, so the frontend never has to compute them."""
    today = config.today()
    row["contact_name"] = full_name(row.pop("contact_first"), row.pop("contact_last"))
    row["expected"] = row["value"] * row["probability"] / 100
    row["is_open"] = is_open(row["stage"])
    row["is_late"] = row["is_open"] and row["close_date"] < today
    return row


def list_all(
    conn: Connection,
    organization_id: int | None = None,
    contact_id: int | None = None,
) -> list[dict[str, Any]]:
    query = _query().order_by(deals.c.close_date, deals.c.id)
    if organization_id is not None:
        query = query.where(deals.c.organization_id == organization_id)
    if contact_id is not None:
        query = query.where(deals.c.contact_id == contact_id)
    return [decorate(dict(r)) for r in conn.execute(query).mappings()]


def get_plain(conn: Connection, deal_id: int) -> dict[str, Any]:
    row = conn.execute(_query().where(deals.c.id == deal_id)).mappings().first()
    if row is None:
        raise NotFound(NOT_FOUND)
    return decorate(dict(row))


def get(conn: Connection, deal_id: int) -> dict[str, Any]:
    deal = add_names(conn, get_plain(conn, deal_id))
    deal["timeline"] = activity_service.timeline(conn, deal_id=deal_id)
    return deal


def pipeline(conn: Connection) -> dict[str, Any]:
    """Open deals, plus won and lost deals closed in the last 30 days, by column."""
    today = config.today()
    since = today - timedelta(days=30)
    query = (
        _query()
        .where(deals.c.stage.in_(OPEN_STAGES) | (deals.c.stage.in_(CLOSED_STAGES) & (deals.c.close_date >= since)))
        .order_by(deals.c.position, deals.c.id)
    )
    by_stage: dict[str, list] = {s: [] for s in STAGES}
    for row in conn.execute(query).mappings():
        deal = decorate(dict(row))
        by_stage[deal["stage"]].append(deal)
    return {
        "today": today,
        "closed_since": since,
        "columns": [{"stage": s, "deals": by_stage[s]} for s in STAGES],
    }


def _check_links(conn: Connection, organization_id: int, contact_id: int) -> None:
    if not conn.execute(select(organizations.c.id).where(organizations.c.id == organization_id)).first():
        raise FieldError("organization_id", "La organización no existe")
    contact_org = conn.execute(select(contacts.c.organization_id).where(contacts.c.id == contact_id)).first()
    if contact_org is None:
        raise FieldError("contact_id", "El contacto no existe")
    if contact_org[0] != organization_id:
        raise FieldError("contact_id", "El contacto debe pertenecer a la organización del acuerdo")


def _end_position(conn: Connection, stage: str, exclude_id: int | None = None) -> float:
    query = select(func.max(deals.c.position)).where(deals.c.stage == stage)
    if exclude_id is not None:
        query = query.where(deals.c.id != exclude_id)
    current = conn.execute(query).scalar()
    return (current or 0.0) + STEP


def _log_stage_change(conn: Connection, deal: dict[str, Any], to_stage: str, author: str) -> None:
    conn.execute(
        insert(activities).values(
            type="stage_change",
            deal_id=deal["id"],
            contact_id=deal["contact_id"],
            description=stage_change_text(deal["stage"], to_stage),
            occurred_at=config.now(),
            done=False,
            from_stage=deal["stage"],
            to_stage=to_stage,
            **stamps(author),
        )
    )


def create(conn: Connection, data: DealIn, author: str) -> dict[str, Any]:
    _check_links(conn, data.organization_id, data.contact_id)
    values = data.model_dump()
    if values["probability"] is None:
        values["probability"] = PROBABILITY[data.stage]
    values["position"] = _end_position(conn, data.stage)
    new_id = insert_id(conn, deals, **values, **stamps(author))
    return get(conn, new_id)


def update_one(conn: Connection, deal_id: int, data: DealIn, author: str) -> dict[str, Any]:
    old = get_row(conn, deals, deal_id, NOT_FOUND)
    _check_links(conn, data.organization_id, data.contact_id)
    values = data.model_dump()
    stage_changed = data.stage != old["stage"]

    if stage_changed:
        # A new stage brings its usual probability, unless the user also typed
        # a different probability in the same save.
        if values["probability"] is None or values["probability"] == old["probability"]:
            values["probability"] = PROBABILITY[data.stage]
        # Closing sets the real close date to today, unless it was edited too.
        if data.stage in CLOSED_STAGES and data.close_date == old["close_date"]:
            values["close_date"] = config.today()
        values["position"] = _end_position(conn, data.stage, exclude_id=deal_id)
        _log_stage_change(conn, {**old, "contact_id": data.contact_id}, data.stage, author)
    elif values["probability"] is None:
        values["probability"] = old["probability"]

    conn.execute(update(deals).where(deals.c.id == deal_id).values(**values, **stamps(author, created=False)))
    return get(conn, deal_id)


def _column(conn: Connection, stage: str, exclude_id: int) -> list[tuple[int, float]]:
    rows = conn.execute(
        select(deals.c.id, deals.c.position)
        .where(deals.c.stage == stage, deals.c.id != exclude_id)
        .order_by(deals.c.position, deals.c.id)
    )
    return [(r.id, r.position) for r in rows]


def _renumber(conn: Connection, column: list[tuple[int, float]]) -> dict[int, float]:
    positions = {}
    for index, (deal_id, _) in enumerate(column, start=1):
        positions[deal_id] = index * STEP
        conn.execute(update(deals).where(deals.c.id == deal_id).values(position=index * STEP))
    return positions


def _position_between(conn: Connection, stage: str, deal_id: int, before_id: int | None, after_id: int | None) -> float:
    column = _column(conn, stage, deal_id)
    positions = dict(column)
    for field, neighbour in (("before_id", before_id), ("after_id", after_id)):
        if neighbour is not None and neighbour not in positions:
            raise FieldError(field, "La tarjeta vecina no está en esa columna")

    if before_id is not None and after_id is not None:
        low, high = positions[before_id], positions[after_id]
        if high - low < MIN_GAP:
            positions = _renumber(conn, column)
            low, high = positions[before_id], positions[after_id]
        return (low + high) / 2
    if before_id is not None:
        return positions[before_id] + STEP
    if after_id is not None:
        return positions[after_id] - STEP
    return STEP


def move(conn: Connection, deal_id: int, data: DealMove, author: str) -> dict[str, Any]:
    """Drop a card in a column, between two neighbours (either may be missing)."""
    old = get_row(conn, deals, deal_id, NOT_FOUND)
    values: dict[str, Any] = {
        "position": _position_between(conn, data.stage, deal_id, data.before_id, data.after_id),
        "stage": data.stage,
    }
    if data.stage != old["stage"]:
        values["probability"] = PROBABILITY[data.stage]
        if data.stage in CLOSED_STAGES:
            values["close_date"] = config.today()
        _log_stage_change(conn, old, data.stage, author)
    conn.execute(update(deals).where(deals.c.id == deal_id).values(**values, **stamps(author, created=False)))
    return get_plain(conn, deal_id)


def delete_impact(conn: Connection, deal_id: int) -> dict[str, int | str]:
    get_row(conn, deals, deal_id, NOT_FOUND)
    impact = {"contacts": 0, "deals": 0, "activities": activity_service.count_linked(conn, [], [deal_id])}
    return documents.with_blocked(impact, documents.blocked(conn, [deal_id]))


def delete_one(conn: Connection, deal_id: int) -> None:
    get_row(conn, deals, deal_id, NOT_FOUND)
    documents.delete_row(conn, deals, deal_id, documents.blocked(conn, [deal_id]))
