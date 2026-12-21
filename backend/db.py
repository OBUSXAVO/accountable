"""SQLite schema (SQLAlchemy Core) and the engine."""

from collections.abc import Iterator
from pathlib import Path
from typing import Any

from sqlalchemy import (
    Boolean,
    Column,
    Connection,
    Date,
    DateTime,
    Engine,
    Float,
    ForeignKey,
    Integer,
    MetaData,
    String,
    Table,
    Text,
    create_engine,
    event,
    insert,
    inspect,
)

from backend import config

metadata = MetaData()


def _timestamps() -> list[Column]:
    return [
        Column("created_at", DateTime, nullable=False),
        Column("updated_at", DateTime, nullable=False),
    ]


organizations = Table(
    "organizations",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("name", String(200), nullable=False),
    Column("website", String(300)),
    Column("industry", String(50)),
    Column("notes", Text),
    *_timestamps(),
    sqlite_autoincrement=True,
)

contacts = Table(
    "contacts",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("first_name", String(100), nullable=False),
    Column("last_name", String(100)),
    Column("email", String(200)),
    Column("phone", String(50)),
    Column("job_title", String(150)),
    Column(
        "organization_id",
        Integer,
        ForeignKey("organizations.id", ondelete="CASCADE"),
        index=True,
    ),
    Column("status", String(20), nullable=False, default="lead"),
    *_timestamps(),
    sqlite_autoincrement=True,
)

deals = Table(
    "deals",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("name", String(200), nullable=False),
    Column(
        "organization_id",
        Integer,
        ForeignKey("organizations.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    ),
    Column(
        "contact_id",
        Integer,
        ForeignKey("contacts.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    ),
    Column("stage", String(20), nullable=False),
    Column("value", Integer, nullable=False),
    Column("probability", Integer, nullable=False),
    Column("close_date", Date, nullable=False),
    Column("position", Float, nullable=False),
    *_timestamps(),
    sqlite_autoincrement=True,
)

activities = Table(
    "activities",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("type", String(20), nullable=False),
    Column(
        "contact_id",
        Integer,
        ForeignKey("contacts.id", ondelete="CASCADE"),
        index=True,
    ),
    Column(
        "deal_id",
        Integer,
        ForeignKey("deals.id", ondelete="CASCADE"),
        index=True,
    ),
    Column("description", Text, nullable=False),
    Column("occurred_at", DateTime, nullable=False),
    Column("follow_up_date", Date),
    Column("done", Boolean, nullable=False, default=False),
    Column("from_stage", String(20)),
    Column("to_stage", String(20)),
    *_timestamps(),
    sqlite_autoincrement=True,
)

_engines: dict[Path, Engine] = {}


def _enable_foreign_keys(dbapi_connection, _record) -> None:
    # SQLite ignores foreign keys (and so ON DELETE CASCADE) unless this is set
    # on every new connection.
    cursor = dbapi_connection.cursor()
    cursor.execute("PRAGMA foreign_keys = ON")
    cursor.close()


def get_engine() -> Engine:
    path = config.db_path()
    engine = _engines.get(path)
    if engine is None:
        path.parent.mkdir(parents=True, exist_ok=True)
        engine = create_engine(f"sqlite:///{path}")
        event.listen(engine, "connect", _enable_foreign_keys)
        _engines[path] = engine
    return engine


def dispose_engines() -> None:
    for engine in _engines.values():
        engine.dispose()
    _engines.clear()


def create_schema(engine: Engine) -> bool:
    """Create missing tables. Returns True if the database was new."""
    was_new = not inspect(engine).has_table("organizations")
    metadata.create_all(engine)
    return was_new


def insert_id(conn: Connection, table: Table, **values: Any) -> int:
    """Insert one row and return its new id."""
    return conn.execute(insert(table).values(**values).returning(table.c.id)).scalar_one()


def get_conn() -> Iterator[Connection]:
    """FastAPI dependency: one transaction per request."""
    with get_engine().begin() as conn:
        yield conn
