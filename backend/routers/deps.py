"""Dependencies shared by the routers."""

from typing import Annotated

from fastapi import Depends
from sqlalchemy import Connection

from backend.db import get_conn

# One transaction per request, the way FastAPI recommends declaring it.
Conn = Annotated[Connection, Depends(get_conn)]
