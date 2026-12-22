"""Activities: log, edit, delete, timelines and follow-up status."""

from datetime import date, datetime, time, timedelta
from typing import Any

from sqlalchemy import Connection, delete, func, or_, select, update

from backend import config
from backend.db import activities, contacts, deals, insert_id, users
from backend.errors import FieldError, NotFound
from backend.schemas import ActivityIn, ActivityUpdate
from backend.services.common import full_name, get_row, stamps

NOT_FOUND = "Actividad no encontrada"
UPCOMING_DAYS = 7


def follow_up_status(follow_up: date | None, done: bool, today: date) -> str | None:
    """overdue, upcoming (today to 7 days ahead), later, done, or None without a follow-up."""
    if follow_up is None:
        return None
    if done:
        return "done"
    if follow_up < today:
        return "overdue"
    if follow_up <= today + timedelta(days=UPCOMING_DAYS):
        return "upcoming"
    return "later"


def _query():
    return select(
        activities,
        contacts.c.first_name.label("contact_first"),
        contacts.c.last_name.label("contact_last"),
        deals.c.name.label("deal_name"),
        users.c.name.label("created_by_name"),
    ).select_from(
        activities.outerjoin(contacts, activities.c.contact_id == contacts.c.id)
        .outerjoin(deals, activities.c.deal_id == deals.c.id)
        .outerjoin(users, activities.c.created_by == users.c.id)
    )


def decorate(row: dict[str, Any], today: date | None = None) -> dict[str, Any]:
    today = today or config.today()
    first, last = row.pop("contact_first"), row.pop("contact_last")
    row["contact_name"] = full_name(first, last) if first else None
    row["follow_up_status"] = follow_up_status(row["follow_up_date"], row["done"], today)
    return row


def newest_first(query):
    return query.order_by(activities.c.occurred_at.desc(), activities.c.id.desc())


def timeline(conn: Connection, contact_id: int | None = None, deal_id: int | None = None) -> list[dict[str, Any]]:
    query = _query()
    if contact_id is not None:
        query = query.where(activities.c.contact_id == contact_id)
    if deal_id is not None:
        query = query.where(activities.c.deal_id == deal_id)
    today = config.today()
    return [decorate(dict(r), today) for r in conn.execute(newest_first(query)).mappings()]


def get(conn: Connection, activity_id: int) -> dict[str, Any]:
    row = conn.execute(_query().where(activities.c.id == activity_id)).mappings().first()
    if row is None:
        raise NotFound(NOT_FOUND)
    return decorate(dict(row))


def _when(value: datetime | date | None) -> datetime:
    """A date alone becomes now if it is today, or midday otherwise."""
    if value is None:
        return config.now()
    if isinstance(value, datetime):
        return value.replace(tzinfo=None)
    if value == config.today():
        return config.now()
    return datetime.combine(value, time(12, 0))


def create(conn: Connection, data: ActivityIn, author: str) -> dict[str, Any]:
    contact_id = data.contact_id
    if data.deal_id is not None:
        deal = conn.execute(select(deals.c.contact_id).where(deals.c.id == data.deal_id)).first()
        if deal is None:
            raise FieldError("deal_id", "El acuerdo no existe")
        # An activity on a deal is also linked to the deal's main contact.
        contact_id = deal[0]
    elif contact_id is None:
        raise FieldError("contact_id", "Indica un contacto o un acuerdo")
    elif not conn.execute(select(contacts.c.id).where(contacts.c.id == contact_id)).first():
        raise FieldError("contact_id", "El contacto no existe")

    new_id = insert_id(
        conn,
        activities,
        type=data.type,
        description=data.description,
        contact_id=contact_id,
        deal_id=data.deal_id,
        occurred_at=_when(data.occurred_at),
        follow_up_date=data.follow_up_date,
        done=data.done,
        **stamps(author),
    )
    return get(conn, new_id)


def update_one(conn: Connection, activity_id: int, data: ActivityUpdate, author: str) -> dict[str, Any]:
    old = get_row(conn, activities, activity_id, NOT_FOUND)
    if old["type"] == "stage_change":
        raise FieldError("type", "Los cambios de etapa no se pueden editar")
    values = data.model_dump(exclude_unset=True)
    if "occurred_at" in values:
        if values["occurred_at"] is None:
            values.pop("occurred_at")
        elif not isinstance(values["occurred_at"], datetime) and values["occurred_at"] == old["occurred_at"].date():
            values.pop("occurred_at")  # same day: keep the original time
        else:
            values["occurred_at"] = _when(values["occurred_at"])
    for field in ("type", "description", "done"):
        if field in values and values[field] is None:
            values.pop(field)
    conn.execute(
        update(activities).where(activities.c.id == activity_id).values(**values, **stamps(author, created=False))
    )
    return get(conn, activity_id)


def delete_one(conn: Connection, activity_id: int) -> None:
    get_row(conn, activities, activity_id, NOT_FOUND)
    conn.execute(delete(activities).where(activities.c.id == activity_id))


def count_linked(conn: Connection, contact_ids: list[int], deal_ids: list[int]) -> int:
    conditions = []
    if contact_ids:
        conditions.append(activities.c.contact_id.in_(contact_ids))
    if deal_ids:
        conditions.append(activities.c.deal_id.in_(deal_ids))
    if not conditions:
        return 0
    return conn.execute(select(func.count()).select_from(activities).where(or_(*conditions))).scalar() or 0
