from fastapi import APIRouter, Depends
from sqlalchemy import Connection

from backend.db import get_conn
from backend.schemas import ActivityIn, ActivityUpdate
from backend.services import activities as service

router = APIRouter(prefix="/activities", tags=["activities"])


@router.post("", status_code=201)
def create_activity(data: ActivityIn, conn: Connection = Depends(get_conn)):
    return service.create(conn, data)


@router.put("/{activity_id}")
def update_activity(activity_id: int, data: ActivityUpdate, conn: Connection = Depends(get_conn)):
    return service.update_one(conn, activity_id, data)


@router.delete("/{activity_id}", status_code=204)
def delete_activity(activity_id: int, conn: Connection = Depends(get_conn)):
    service.delete_one(conn, activity_id)
