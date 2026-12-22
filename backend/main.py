"""FastAPI entry point: the JSON API under /api and the built frontend at /."""

from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import APIRouter, Depends, FastAPI
from fastapi.responses import FileResponse, JSONResponse

from backend import config, errors
from backend.auth import User, current_user
from backend.db import get_engine
from backend.migrate import upgrade
from backend.routers import activities, contacts, dashboard, deals, organizations, pipeline, products, search, settings
from backend.routers.deps import CurrentUser
from backend.seed import fill


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # One transaction, so a failure never leaves a new database half filled.
    with get_engine().begin() as conn:
        if upgrade(conn):
            fill(conn)
    yield


# Without the generated docs pages, which would be open to anyone.
app = FastAPI(title="Accountable", lifespan=lifespan, openapi_url=None)
errors.install(app)

# The only two routes that answer without a session.
public = APIRouter(prefix="/api")
api = APIRouter(prefix="/api", dependencies=[Depends(current_user)])


@public.get("/health")
def health() -> dict:
    return {"status": "ok"}


@public.get("/config")
def browser_config() -> dict:
    """What the browser needs to sign in, given at run time so one build works everywhere."""
    return {"supabase_url": config.supabase_url(), "supabase_publishable_key": config.supabase_publishable_key()}


@api.get("/me")
def me(user: CurrentUser) -> User:
    return user


@api.get("/today")
def today() -> dict:
    """The server's date: the frontend never reads its own clock."""
    return {"today": config.today()}


for module in (organizations, contacts, deals, activities, pipeline, dashboard, search, products, settings):
    api.include_router(module.router)
app.include_router(public)
app.include_router(api)


@app.get("/{path:path}", include_in_schema=False)
def frontend(path: str):
    """Serve the built React app; unknown paths fall back to index.html for React Router."""
    if path == "api" or path.startswith("api/"):
        return JSONResponse(status_code=404, content={"detail": "Ruta no encontrada"})
    dist = config.frontend_dist().resolve()
    index = dist / "index.html"
    if not index.exists():
        return JSONResponse(
            status_code=404,
            content={"detail": "El frontend no está construido. Ejecuta npm run build o usa npm run dev."},
        )
    candidate = (dist / path).resolve()
    if path and candidate.is_file() and Path(dist) in candidate.parents:
        return FileResponse(candidate)
    return FileResponse(index)
