"""The company settings: one row, with starting values and no company, since a made-up name could end up on real invoices."""

import sqlalchemy as sa
from alembic import op

revision = "0003"
down_revision = "0002"


def upgrade() -> None:
    settings = op.create_table(
        "company_settings",
        sa.Column("id", sa.Integer, sa.CheckConstraint("id = 1", name="company_settings_one_row"), primary_key=True),
        sa.Column("company_name", sa.String(200)),
        sa.Column("address", sa.Text),
        sa.Column("email", sa.String(200)),
        sa.Column("phone", sa.String(50)),
        sa.Column("tax_label", sa.String(50)),
        sa.Column("tax_rate_thousandths", sa.Integer, nullable=False),
        sa.Column("payment_terms_days", sa.Integer, nullable=False),
        sa.Column("quote_prefix", sa.String(10), nullable=False),
        sa.Column("invoice_prefix", sa.String(10), nullable=False),
        sa.Column("updated_at", sa.DateTime),
        sa.Column("updated_by", sa.String(36), sa.ForeignKey("users.id")),
    )
    start = {
        "id": 1,
        "tax_label": "IVA",
        "tax_rate_thousandths": 0,
        "payment_terms_days": 30,
        "quote_prefix": "QT-",
        "invoice_prefix": "INV-",
    }
    op.bulk_insert(settings, [start])
    if op.get_bind().dialect.name == "postgresql":
        # Closed to Supabase's own API, like every other table (see 0001).
        op.execute("ALTER TABLE company_settings ENABLE ROW LEVEL SECURITY")


def downgrade() -> None:
    op.drop_table("company_settings")
