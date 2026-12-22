"""Contacts: list, detail, create, update, delete and delete impact."""

from typing import Any

from sqlalchemy import Connection, func, select, update

from backend.db import contacts, deals, insert_id, organizations
from backend.errors import FieldError
from backend.schemas import ContactIn
from backend.services import activities as activity_service
from backend.services import deals as deal_service
from backend.services import documents
from backend.services.common import exists, full_name, get_row, stamps
from backend.services.users import add_names

NOT_FOUND = "Contacto no encontrado"


def _with_names(row: dict[str, Any]) -> dict[str, Any]:
    row["name"] = full_name(row["first_name"], row["last_name"])
    return row


def list_all(conn: Connection, organization_id: int | None = None) -> list[dict[str, Any]]:
    deal_count = select(func.count()).where(deals.c.contact_id == contacts.c.id).scalar_subquery()
    query = (
        select(contacts, organizations.c.name.label("organization_name"), deal_count.label("deal_count"))
        .select_from(contacts.outerjoin(organizations, contacts.c.organization_id == organizations.c.id))
        .order_by(contacts.c.first_name, contacts.c.last_name)
    )
    if organization_id is not None:
        query = query.where(contacts.c.organization_id == organization_id)
    return [_with_names(dict(r)) for r in conn.execute(query).mappings()]


def get(conn: Connection, contact_id: int) -> dict[str, Any]:
    contact = add_names(conn, _with_names(get_row(conn, contacts, contact_id, NOT_FOUND)))
    org = None
    if contact["organization_id"] is not None:
        org = (
            conn.execute(
                select(organizations.c.id, organizations.c.name).where(organizations.c.id == contact["organization_id"])
            )
            .mappings()
            .first()
        )
    contact["organization"] = dict(org) if org else None
    contact["organization_name"] = org["name"] if org else None
    contact["deals"] = deal_service.list_all(conn, contact_id=contact_id)
    contact["timeline"] = activity_service.timeline(conn, contact_id=contact_id)
    return contact


def _check(conn: Connection, data: ContactIn) -> None:
    if data.organization_id is not None and not exists(conn, organizations, data.organization_id):
        raise FieldError("organization_id", "La organización no existe")


def create(conn: Connection, data: ContactIn, author: str) -> dict[str, Any]:
    _check(conn, data)
    new_id = insert_id(conn, contacts, **data.model_dump(), **stamps(author))
    return get(conn, new_id)


def update_one(conn: Connection, contact_id: int, data: ContactIn, author: str) -> dict[str, Any]:
    old = get_row(conn, contacts, contact_id, NOT_FOUND)
    _check(conn, data)
    if data.organization_id != old["organization_id"]:
        # The main contact of a deal must belong to the deal's organization.
        owned = conn.execute(select(func.count()).select_from(deals).where(deals.c.contact_id == contact_id)).scalar()
        if owned:
            noun = "acuerdo" if owned == 1 else "acuerdos"
            target = "ese acuerdo" if owned == 1 else "esos acuerdos"
            raise FieldError(
                "organization_id",
                f"Es el contacto principal de {owned} {noun} de su organización. Cambia antes el contacto de {target}",
            )
    conn.execute(
        update(contacts).where(contacts.c.id == contact_id).values(**data.model_dump(), **stamps(author, created=False))
    )
    return get(conn, contact_id)


def _deal_ids(conn: Connection, contact_id: int) -> list[int]:
    return list(conn.execute(select(deals.c.id).where(deals.c.contact_id == contact_id)).scalars())


def delete_impact(conn: Connection, contact_id: int) -> dict[str, int | str]:
    get_row(conn, contacts, contact_id, NOT_FOUND)
    deal_ids = _deal_ids(conn, contact_id)
    impact = {
        "contacts": 0,
        "deals": len(deal_ids),
        "activities": activity_service.count_linked(conn, [contact_id], deal_ids),
    }
    return documents.with_blocked(impact, documents.blocked(conn, deal_ids))


def delete_one(conn: Connection, contact_id: int) -> None:
    get_row(conn, contacts, contact_id, NOT_FOUND)
    documents.delete_row(conn, contacts, contact_id, documents.blocked(conn, _deal_ids(conn, contact_id)))
