"""The schema (SQLAlchemy Core) and the engine: Postgres on Supabase, SQLite in the tests."""

from collections.abc import Iterator
from typing import Any

from sqlalchemy import (
    Boolean,
    CheckConstraint,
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
    make_url,
)

from backend import config

metadata = MetaData()


# Everyone who has added or changed something. The id is the user's id in Supabase Auth.
users = Table(
    "users",
    metadata,
    Column("id", String(36), primary_key=True),
    Column("email", String(320), nullable=False),
    Column("name", String(320), nullable=False),
)


def _stamps() -> list[Column]:
    """When and by whom. The sample data has no author."""
    return [
        Column("created_at", DateTime, nullable=False),
        Column("updated_at", DateTime, nullable=False),
        Column("created_by", String(36), ForeignKey("users.id")),
        Column("updated_by", String(36), ForeignKey("users.id")),
    ]


organizations = Table(
    "organizations",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("name", String(200), nullable=False),
    Column("website", String(300)),
    Column("industry", String(50)),
    Column("notes", Text),
    *_stamps(),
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
    *_stamps(),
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
    *_stamps(),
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
    *_stamps(),
    sqlite_autoincrement=True,
)

products = Table(
    "products",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("name", String(200), nullable=False),
    # The name as compared to tell whether two are the same (see services/products.py).
    Column("name_key", Text, nullable=False, unique=True, index=True),
    Column("description", Text),
    Column("unit_price_cents", Integer, nullable=False),
    Column("active", Boolean, nullable=False),
    *_stamps(),
    sqlite_autoincrement=True,
)

# One row for the whole team, added by its migration. No updated_at means that nobody has saved it.
company_settings = Table(
    "company_settings",
    metadata,
    Column("id", Integer, CheckConstraint("id = 1", name="company_settings_one_row"), primary_key=True),
    Column("company_name", String(200)),
    Column("address", Text),
    Column("email", String(200)),
    Column("phone", String(50)),
    Column("tax_label", String(50)),
    # Thousandths of a point, to keep it exact: 16 % is 16000.
    Column("tax_rate_thousandths", Integer, nullable=False),
    Column("payment_terms_days", Integer, nullable=False),
    Column("quote_prefix", String(10), nullable=False),
    Column("invoice_prefix", String(10), nullable=False),
    Column("updated_at", DateTime),
    Column("updated_by", String(36), ForeignKey("users.id")),
)

# The last number given to each kind of document (see services/numbers.py).
counters = Table(
    "counters",
    metadata,
    Column("kind", String(20), primary_key=True),
    Column("last", Integer, nullable=False),
)

_engines: dict[str, Engine] = {}


def _enable_foreign_keys(dbapi_connection, _record) -> None:
    # SQLite ignores foreign keys (and so ON DELETE CASCADE) unless this is set
    # on every new connection.
    cursor = dbapi_connection.cursor()
    cursor.execute("PRAGMA foreign_keys = ON")
    cursor.close()


def make_engine(address: str) -> Engine:
    url = make_url(address)
    if url.get_backend_name() == "sqlite":
        engine = create_engine(url)
        event.listen(engine, "connect", _enable_foreign_keys)
        return engine
    # Supabase shows postgresql:// or postgres://, which SQLAlchemy would not open with psycopg 3.
    # pre_ping replaces the connections that the pooler closes while the app is idle.
    return create_engine(url.set(drivername="postgresql+psycopg"), pool_pre_ping=True, max_overflow=0)


def get_engine() -> Engine:
    address = config.database_url()
    if address not in _engines:
        _engines[address] = make_engine(address)
    return _engines[address]


def dispose_engines() -> None:
    for engine in _engines.values():
        engine.dispose()
    _engines.clear()


def insert_id(conn: Connection, table: Table, **values: Any) -> int:
    """Insert one row and return its new id."""
    return conn.execute(insert(table).values(**values).returning(table.c.id)).scalar_one()


def get_conn() -> Iterator[Connection]:
    """FastAPI dependency: one transaction per request."""
    with get_engine().begin() as conn:
        yield conn
