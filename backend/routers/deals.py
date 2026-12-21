from fastapi import APIRouter

from backend.routers.deps import Author, Conn
from backend.schemas import DealIn, DealMove
from backend.services import deals as service

router = APIRouter(prefix="/deals", tags=["deals"])


@router.get("")
def list_deals(conn: Conn):
    return service.list_all(conn)


@router.post("", status_code=201)
def create_deal(data: DealIn, conn: Conn, author: Author):
    return service.create(conn, data, author)


@router.get("/{deal_id}")
def get_deal(deal_id: int, conn: Conn):
    return service.get(conn, deal_id)


@router.put("/{deal_id}")
def update_deal(deal_id: int, data: DealIn, conn: Conn, author: Author):
    return service.update_one(conn, deal_id, data, author)


@router.delete("/{deal_id}", status_code=204)
def delete_deal(deal_id: int, conn: Conn):
    service.delete_one(conn, deal_id)


@router.get("/{deal_id}/delete-impact")
def deal_delete_impact(deal_id: int, conn: Conn):
    return service.delete_impact(conn, deal_id)


@router.post("/{deal_id}/move")
def move_deal(deal_id: int, data: DealMove, conn: Conn, author: Author):
    return service.move(conn, deal_id, data, author)
