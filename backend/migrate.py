"""Bring the database to the current schema with Alembic, inside the caller's transaction."""

from pathlib import Path

from alembic import command
from alembic.config import Config
from alembic.runtime.migration import MigrationContext
from sqlalchemy import Connection


def _config(conn: Connection) -> Config:
    config = Config(attributes={"connection": conn})
    config.set_main_option("script_location", str(Path(__file__).parent / "migrations"))
    return config


def upgrade(conn: Connection) -> bool:
    """Run the pending migrations. Returns True if the database was new."""
    was_new = MigrationContext.configure(conn).get_current_revision() is None
    command.upgrade(_config(conn), "head")
    return was_new


def downgrade(conn: Connection) -> None:
    """Undo every migration, which drops the app's tables and nothing else."""
    command.downgrade(_config(conn), "base")
