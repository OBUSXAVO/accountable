"""The sample company, made up to fit the sample deals. The .example domain belongs to nobody."""

from sqlalchemy import Connection, update

from backend.db import company_settings


def fill(conn: Connection) -> None:
    conn.execute(
        update(company_settings).values(
            company_name="Nogal Azul Sistemas",
            address="Avenida de Ejemplo 120, piso 4\nColonia Centro\n06000 Ciudad de México",
            email="facturacion@nogalazul.example",
            phone="+52 55 0000 0000",
            tax_label="IVA",
            tax_rate_thousandths=16000,
            payment_terms_days=30,
            quote_prefix="QT-",
            invoice_prefix="INV-",
        )
    )
