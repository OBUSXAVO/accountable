from fastapi import APIRouter

from backend.routers.deps import Conn
from backend.schemas import ActivityIn, ActivityUpdate
from backend.services import activities as service

router = APIRouter(prefix="/activities", tags=["activities"])


@router.post("", status_code=201)
def create_activity(data: ActivityIn, conn: Conn):
    return service.create(conn, data)


@router.put("/{activity_id}")
def update_activity(activity_id: int, data: ActivityUpdate, conn: Conn):
    return service.update_one(conn, activity_id, data)


@router.delete("/{activity_id}", status_code=204)
def delete_activity(activity_id: int, conn: Conn):
    service.delete_one(conn, activity_id)
