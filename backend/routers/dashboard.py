from fastapi import APIRouter

from backend.routers.deps import Conn
from backend.services import dashboard as service

router = APIRouter(tags=["dashboard"])


@router.get("/dashboard")
def get_dashboard(conn: Conn):
    return service.summary(conn)
