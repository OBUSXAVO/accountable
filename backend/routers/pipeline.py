from fastapi import APIRouter, Depends
from sqlalchemy import Connection

from backend.db import get_conn
from backend.services import deals as service

router = APIRouter(tags=["pipeline"])


@router.get("/pipeline")
def get_pipeline(conn: Connection = Depends(get_conn)):
    return service.pipeline(conn)
