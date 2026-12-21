from fastapi import APIRouter, Depends
from sqlalchemy import Connection

from backend.db import get_conn
from backend.schemas import ContactIn
from backend.services import contacts as service

router = APIRouter(prefix="/contacts", tags=["contacts"])


@router.get("")
def list_contacts(conn: Connection = Depends(get_conn)):
    return service.list_all(conn)


@router.post("", status_code=201)
def create_contact(data: ContactIn, conn: Connection = Depends(get_conn)):
    return service.create(conn, data)


@router.get("/{contact_id}")
def get_contact(contact_id: int, conn: Connection = Depends(get_conn)):
    return service.get(conn, contact_id)


@router.put("/{contact_id}")
def update_contact(contact_id: int, data: ContactIn, conn: Connection = Depends(get_conn)):
    return service.update_one(conn, contact_id, data)


@router.delete("/{contact_id}", status_code=204)
def delete_contact(contact_id: int, conn: Connection = Depends(get_conn)):
    service.delete_one(conn, contact_id)


@router.get("/{contact_id}/delete-impact")
def contact_delete_impact(contact_id: int, conn: Connection = Depends(get_conn)):
    return service.delete_impact(conn, contact_id)
