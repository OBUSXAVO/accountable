"""The sample price list, priced to fit the sample deals.

It draws nothing from the seed's random generator, so it cannot change the other sample data.
"""

from datetime import date, datetime, time, timedelta

from sqlalchemy import Connection

from backend.db import insert_id, products
from backend.services.products import name_key

# Name, price in cents, description, active.
PRODUCTS = [
    ("Licencia estándar, por usuario y año", 48000, "Un usuario, con todos los módulos y actualizaciones.", True),
    ("Licencia corporativa, por sede y año", 960000, "Usuarios sin límite en una sede.", True),
    ("Usuario adicional, por mes", 4950, "Para personal temporal, además de una licencia.", True),
    ("Plan de soporte anual", 360000, "Soporte por email y teléfono en horario de oficina.", True),
    ("Plan de soporte prioritario", 780000, "Soporte a cualquier hora, con respuesta en cuatro horas.", True),
    ("Día de formación presencial", 125000, "Hasta 12 personas en las oficinas del cliente, sin viáticos.", True),
    ("Día de formación en línea", 85000, "Hasta 12 personas por videollamada, en dos medias jornadas.", True),
    ("Migración de datos, por sistema", 450000, "Traslado y revisión de los registros de un sistema anterior.", True),
    ("Instalación y configuración", 240000, None, True),
    ("Hora de consultoría", 12500, "Trabajo a medida con un especialista.", True),
    ("Impresora de etiquetas", 28995, "Impresora térmica para etiquetas de estante y de envío.", False),
    ("Paquete inicial de telefonía", 199000, "Seis teléfonos de escritorio y un año de llamadas.", False),
]


def fill(conn: Connection, today: date) -> None:
    for index, (name, cents, description, active) in enumerate(PRODUCTS):
        added = datetime.combine(today - timedelta(days=300 - 20 * index), time(10))
        insert_id(
            conn,
            products,
            name=name,
            name_key=name_key(name),
            description=description,
            unit_price_cents=cents,
            active=active,
            created_at=added,
            updated_at=added,
        )
