"""FastAPI entry point: the JSON API under /api and the built frontend at /."""

from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import APIRouter, FastAPI
from fastapi.responses import FileResponse, JSONResponse

from backend import config, errors
from backend.db import get_engine
from backend.migrate import upgrade
from backend.routers import activities, contacts, dashboard, deals, organizations, pipeline
from backend.seed import fill


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # One transaction, so a failure never leaves a new database half filled.
    with get_engine().begin() as conn:
        if upgrade(conn):
            fill(conn)
    yield


app = FastAPI(title="Accountable", lifespan=lifespan)
errors.install(app)

api = APIRouter(prefix="/api")


@api.get("/health")
def health() -> dict:
    return {"status": "ok"}


@api.get("/today")
def today() -> dict:
    """The server's date: the frontend never reads its own clock."""
    return {"today": config.today()}


for module in (organizations, contacts, deals, activities, pipeline, dashboard):
    api.include_router(module.router)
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
