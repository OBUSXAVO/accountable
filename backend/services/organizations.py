"""Organizations: list, detail, create, update, delete and delete impact."""

from typing import Any

from sqlalchemy import Connection, func, select, update

from backend.db import contacts, deals, insert_id, organizations
from backend.schemas import OrganizationIn
from backend.services import activities as activity_service
from backend.services import contacts as contact_service
from backend.services import deals as deal_service
from backend.services import documents
from backend.services.common import get_row, stamps
from backend.services.users import add_names
from backend.stages import OPEN_STAGES

NOT_FOUND = "Organización no encontrada"


def list_all(conn: Connection) -> list[dict[str, Any]]:
    contact_count = select(func.count()).where(contacts.c.organization_id == organizations.c.id).scalar_subquery()
    open_deal_count = (
        select(func.count())
        .where(deals.c.organization_id == organizations.c.id, deals.c.stage.in_(OPEN_STAGES))
        .scalar_subquery()
    )
    query = select(
        organizations,
        contact_count.label("contact_count"),
        open_deal_count.label("open_deal_count"),
    ).order_by(organizations.c.name)
    return [dict(r) for r in conn.execute(query).mappings()]


def get(conn: Connection, org_id: int) -> dict[str, Any]:
    org = add_names(conn, get_row(conn, organizations, org_id, NOT_FOUND))
    org["contacts"] = contact_service.list_all(conn, organization_id=org_id)
    org["deals"] = deal_service.list_all(conn, organization_id=org_id)
    return org


def create(conn: Connection, data: OrganizationIn, author: str) -> dict[str, Any]:
    new_id = insert_id(conn, organizations, **data.model_dump(), **stamps(author))
    return get(conn, new_id)


def update_one(conn: Connection, org_id: int, data: OrganizationIn, author: str) -> dict[str, Any]:
    get_row(conn, organizations, org_id, NOT_FOUND)
    conn.execute(
        update(organizations)
        .where(organizations.c.id == org_id)
        .values(**data.model_dump(), **stamps(author, created=False))
    )
    return get(conn, org_id)


def _doomed_ids(conn: Connection, org_id: int) -> tuple[list[int], list[int]]:
    contact_ids = list(conn.execute(select(contacts.c.id).where(contacts.c.organization_id == org_id)).scalars())
    # Deals go with the organization, and also with any of its contacts.
    deal_ids = list(
        conn.execute(
            select(deals.c.id).where((deals.c.organization_id == org_id) | deals.c.contact_id.in_(contact_ids))
        ).scalars()
    )
    return contact_ids, deal_ids


def delete_impact(conn: Connection, org_id: int) -> dict[str, int | str]:
    get_row(conn, organizations, org_id, NOT_FOUND)
    contact_ids, deal_ids = _doomed_ids(conn, org_id)
    impact = {
        "contacts": len(contact_ids),
        "deals": len(deal_ids),
        "activities": activity_service.count_linked(conn, contact_ids, deal_ids),
    }
    return documents.with_blocked(impact, documents.blocked(conn, deal_ids, org_id))


def delete_one(conn: Connection, org_id: int) -> None:
    get_row(conn, organizations, org_id, NOT_FOUND)
    _, deal_ids = _doomed_ids(conn, org_id)
    documents.delete_row(conn, organizations, org_id, documents.blocked(conn, deal_ids, org_id))
