"""Settings read from the environment: the database and the current date."""

import os
from datetime import date, datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def _required(name: str) -> str:
    value = os.environ.get(name, "").strip()
    if not value:
        raise RuntimeError(f"Falta la variable de entorno {name}.")
    return value


def database_url() -> str:
    return _required("DATABASE_URL")


def supabase_url() -> str:
    return _required("SUPABASE_URL").rstrip("/")


def supabase_publishable_key() -> str:
    """The one key that may reach the browser."""
    return _required("SUPABASE_PUBLISHABLE_KEY")


def today() -> date:
    """The only source of "today" for the whole app.

    Tests pin it with ACCOUNTABLE_TODAY. Otherwise it is the local date, which
    follows the TZ environment variable (set in docker-compose.yml).
    """
    fixed = os.environ.get("ACCOUNTABLE_TODAY")
    if fixed:
        return date.fromisoformat(fixed)
    return date.today()


def now() -> datetime:
    """Current timestamp, kept consistent with today() when it is pinned."""
    current = datetime.now().replace(microsecond=0)
    fixed = os.environ.get("ACCOUNTABLE_TODAY")
    if fixed:
        return datetime.combine(date.fromisoformat(fixed), current.time())
    return current


def frontend_dist() -> Path:
    return Path(os.environ.get("ACCOUNTABLE_FRONTEND_DIST", ROOT / "frontend" / "dist"))
