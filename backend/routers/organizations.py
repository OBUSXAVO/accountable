from fastapi import APIRouter, Depends
from sqlalchemy import Connection

from backend.db import get_conn
from backend.schemas import OrganizationIn
from backend.services import organizations as service

router = APIRouter(prefix="/organizations", tags=["organizations"])


@router.get("")
def list_organizations(conn: Connection = Depends(get_conn)):
    return service.list_all(conn)


@router.post("", status_code=201)
def create_organization(data: OrganizationIn, conn: Connection = Depends(get_conn)):
    return service.create(conn, data)


@router.get("/{org_id}")
def get_organization(org_id: int, conn: Connection = Depends(get_conn)):
    return service.get(conn, org_id)


@router.put("/{org_id}")
def update_organization(org_id: int, data: OrganizationIn, conn: Connection = Depends(get_conn)):
    return service.update_one(conn, org_id, data)


@router.delete("/{org_id}", status_code=204)
def delete_organization(org_id: int, conn: Connection = Depends(get_conn)):
    service.delete_one(conn, org_id)


@router.get("/{org_id}/delete-impact")
def organization_delete_impact(org_id: int, conn: Connection = Depends(get_conn)):
    return service.delete_impact(conn, org_id)
