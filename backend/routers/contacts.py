from fastapi import APIRouter

from backend.routers.deps import Author, Conn
from backend.schemas import ContactIn
from backend.services import contacts as service

router = APIRouter(prefix="/contacts", tags=["contacts"])


@router.get("")
def list_contacts(conn: Conn):
    return service.list_all(conn)


@router.post("", status_code=201)
def create_contact(data: ContactIn, conn: Conn, author: Author):
    return service.create(conn, data, author)


@router.get("/{contact_id}")
def get_contact(contact_id: int, conn: Conn):
    return service.get(conn, contact_id)


@router.put("/{contact_id}")
def update_contact(contact_id: int, data: ContactIn, conn: Conn, author: Author):
    return service.update_one(conn, contact_id, data, author)


@router.delete("/{contact_id}", status_code=204)
def delete_contact(contact_id: int, conn: Conn):
    service.delete_one(conn, contact_id)


@router.get("/{contact_id}/delete-impact")
def contact_delete_impact(contact_id: int, conn: Conn):
    return service.delete_impact(conn, contact_id)
