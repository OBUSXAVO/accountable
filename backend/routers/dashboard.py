from fastapi import APIRouter, Depends
from sqlalchemy import Connection

from backend.db import get_conn
from backend.services import dashboard as service

router = APIRouter(tags=["dashboard"])


@router.get("/dashboard")
def get_dashboard(conn: Connection = Depends(get_conn)):
    return service.summary(conn)
