from fastapi import APIRouter

from backend.routers.deps import Author, Conn
from backend.schemas import ActivityIn, ActivityUpdate
from backend.services import activities as service

router = APIRouter(prefix="/activities", tags=["activities"])


@router.post("", status_code=201)
def create_activity(data: ActivityIn, conn: Conn, author: Author):
    return service.create(conn, data, author)


@router.put("/{activity_id}")
def update_activity(activity_id: int, data: ActivityUpdate, conn: Conn, author: Author):
    return service.update_one(conn, activity_id, data, author)


@router.delete("/{activity_id}", status_code=204)
def delete_activity(activity_id: int, conn: Conn):
    service.delete_one(conn, activity_id)
