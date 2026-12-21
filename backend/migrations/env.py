"""Alembic's entry point. backend/migrate.py passes the connection, already in a transaction."""

from alembic import context

from backend.db import metadata

context.configure(connection=context.config.attributes["connection"], target_metadata=metadata)
with context.begin_transaction():
    context.run_migrations()
