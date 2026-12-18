from fastapi import APIRouter, Depends
from sqlalchemy import Connection

from backend.db import get_conn
from backend.schemas import DealIn, DealMove
from backend.services import deals as service

router = APIRouter(prefix="/deals", tags=["deals"])


@router.get("")
def list_deals(conn: Connection = Depends(get_conn)):
    return service.list_all(conn)


@router.post("", status_code=201)
def create_deal(data: DealIn, conn: Connection = Depends(get_conn)):
    return service.create(conn, data)


@router.get("/{deal_id}")
def get_deal(deal_id: int, conn: Connection = Depends(get_conn)):
    return service.get(conn, deal_id)


@router.put("/{deal_id}")
def update_deal(deal_id: int, data: DealIn, conn: Connection = Depends(get_conn)):
    return service.update_one(conn, deal_id, data)


@router.delete("/{deal_id}", status_code=204)
def delete_deal(deal_id: int, conn: Connection = Depends(get_conn)):
    service.delete_one(conn, deal_id)


@router.get("/{deal_id}/delete-impact")
def deal_delete_impact(deal_id: int, conn: Connection = Depends(get_conn)):
    return service.delete_impact(conn, deal_id)


@router.post("/{deal_id}/move")
def move_deal(deal_id: int, data: DealMove, conn: Connection = Depends(get_conn)):
    return service.move(conn, deal_id, data)
