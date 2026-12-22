from fastapi import APIRouter

from backend.routers.deps import Author, Conn
from backend.schemas import SettingsIn
from backend.services import settings as service

router = APIRouter(prefix="/settings", tags=["settings"])


@router.get("")
def get_settings(conn: Conn):
    return service.get(conn)


@router.put("")
def save_settings(data: SettingsIn, conn: Conn, author: Author):
    return service.save(conn, data, author)
