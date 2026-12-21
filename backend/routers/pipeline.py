from fastapi import APIRouter

from backend.routers.deps import Conn
from backend.services import deals as service

router = APIRouter(tags=["pipeline"])


@router.get("/pipeline")
def get_pipeline(conn: Conn):
    return service.pipeline(conn)
