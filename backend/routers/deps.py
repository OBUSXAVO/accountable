"""Dependencies shared by the routers."""

from typing import Annotated

from fastapi import Depends
from sqlalchemy import Connection

from backend.auth import User, current_user
from backend.db import get_conn
from backend.services import users

# One transaction per request, the way FastAPI recommends declaring it.
Conn = Annotated[Connection, Depends(get_conn)]
CurrentUser = Annotated[User, Depends(current_user)]


def _author(conn: Conn, user: CurrentUser) -> str:
    return users.remember(conn, user)


# The id to sign a new or changed record with.
Author = Annotated[str, Depends(_author)]
