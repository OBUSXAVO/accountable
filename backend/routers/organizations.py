from fastapi import APIRouter

from backend.routers.deps import Author, Conn
from backend.schemas import OrganizationIn
from backend.services import organizations as service

router = APIRouter(prefix="/organizations", tags=["organizations"])


@router.get("")
def list_organizations(conn: Conn):
    return service.list_all(conn)


@router.post("", status_code=201)
def create_organization(data: OrganizationIn, conn: Conn, author: Author):
    return service.create(conn, data, author)


@router.get("/{org_id}")
def get_organization(org_id: int, conn: Conn):
    return service.get(conn, org_id)


@router.put("/{org_id}")
def update_organization(org_id: int, data: OrganizationIn, conn: Conn, author: Author):
    return service.update_one(conn, org_id, data, author)


@router.delete("/{org_id}", status_code=204)
def delete_organization(org_id: int, conn: Conn):
    service.delete_one(conn, org_id)


@router.get("/{org_id}/delete-impact")
def organization_delete_impact(org_id: int, conn: Conn):
    return service.delete_impact(conn, org_id)
