from fastapi import APIRouter

from backend.routers.deps import Conn
from backend.services import search as service

router = APIRouter(tags=["search"])


@router.get("/search")
def search(conn: Conn, q: str = ""):
    return service.search(conn, q)
