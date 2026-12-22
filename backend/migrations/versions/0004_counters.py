"""The last number given to a quote and to an invoice."""

import sqlalchemy as sa
from alembic import op

revision = "0004"
down_revision = "0003"


def upgrade() -> None:
    counters = op.create_table(
        "counters",
        sa.Column("kind", sa.String(20), primary_key=True),
        sa.Column("last", sa.Integer, nullable=False),
    )
    op.bulk_insert(counters, [{"kind": "quote", "last": 0}, {"kind": "invoice", "last": 0}])
    if op.get_bind().dialect.name == "postgresql":
        # Closed to Supabase's own API, like every other table (see 0001).
        op.execute("ALTER TABLE counters ENABLE ROW LEVEL SECURITY")


def downgrade() -> None:
    op.drop_table("counters")
