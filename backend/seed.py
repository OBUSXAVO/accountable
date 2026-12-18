"""Sample data, with dates relative to today and a fixed random seed.

`uv run python -m backend.seed` (or `npm run seed`) empties the database and fills
it again. The app also calls fill() on a brand new database.
"""

import random
from datetime import date, datetime, time, timedelta

from sqlalchemy import Connection, insert

from backend import config
from backend.db import activities, contacts, create_schema, deals, get_engine, metadata, organizations
from backend.stages import FUNNEL_STAGES, PROBABILITY, STAGES, stage_change_text

SEED = 20261218

ORGANIZATIONS = [
    ("Grupo Andino Logística", "https://andinologistica.com", "Logística", "Opera 14 centros de distribución en el centro del país."),
    ("Clínica Santa Fe", "https://clinicasantafe.mx", "Salud", "Red de tres clínicas privadas. Compras centralizadas."),
    ("Energía Solaris", "https://energiasolaris.com", "Energía", "Parques solares en Sonora y Chihuahua."),
    ("Banca Cumbre", "https://bancacumbre.com", "Finanzas", "Banco regional. Ciclos de compra largos, pasa todo por comité."),
    ("Textiles del Bajío", "https://textilesbajio.mx", "Manufactura", "Fábrica familiar en León, en plena modernización."),
    ("Mercado Verde", "https://mercadoverde.mx", "Retail", "Cadena de 40 tiendas de productos orgánicos."),
    ("Colegio Horizonte", "https://colegiohorizonte.edu.mx", "Educación", "Dos planteles, primaria y secundaria."),
    ("Nube Norte Software", "https://nubenorte.io", "Software", "Startup de facturación electrónica, crece rápido."),
    ("Aceros Monterrey", "https://acerosmty.com", "Manufactura", "Planta de 600 empleados. Interés en mantenimiento predictivo."),
    ("Farmacias Alameda", "https://farmaciasalameda.mx", "Retail", "Más de 120 sucursales."),
    ("Transportes Golfo", "https://transportesgolfo.com", "Logística", None),
    ("Finanzas Claras", "https://finanzasclaras.mx", "Finanzas", "Fintech de crédito para pymes."),
]

FIRST_NAMES = [
    "Marta", "Rubén", "Daniela", "Iván", "Lucía", "Andrés", "Paola", "Jorge", "Sofía", "Emilio",
    "Valeria", "Héctor", "Camila", "Raúl", "Fernanda", "Diego", "Mariana", "Tomás", "Renata", "Álvaro",
    "Ximena", "Gerardo", "Elena", "Santiago", "Adriana", "Mauricio", "Natalia", "Óscar", "Regina", "Pablo",
    "Carolina", "Arturo", "Gabriela", "Ignacio", "Montserrat", "Esteban", "Julieta", "Rodrigo", "Abril", "Felipe",
]
LAST_NAMES = [
    "Ibarra", "Ortega", "Cruz", "Robles", "Méndez", "Salinas", "Navarro", "Treviño", "Castañeda", "Villalobos",
    "Herrera", "Fuentes", "Aguilar", "Domínguez", "Montes", "Zavala", "Paredes", "Quintero", "Esquivel", "Lozano",
]
JOB_TITLES = [
    "Directora de compras", "Gerente de operaciones", "Director general", "Jefa de TI", "Gerente de finanzas",
    "Coordinador de proyectos", "Directora comercial", "Responsable de innovación", "Gerente de planta",
    "Analista de compras",
]

DEAL_NAMES = [
    "Portal de proveedores", "Licencias anuales", "Piloto de sensores", "Migración a la nube", "Tablero de ventas",
    "Renovación de soporte", "Integración con ERP", "Capacitación de equipos", "App de inventario", "Auditoría de seguridad",
    "Mantenimiento predictivo", "Expansión de licencias", "Automatización de facturas", "Portal de pacientes",
    "Rediseño de catálogo", "Control de flotilla", "Plataforma de cobranza", "Lectura de medidores", "Firma electrónica",
    "Análisis de rutas", "Programa de lealtad", "Respaldo gestionado", "Mesa de ayuda", "Plataforma escolar",
    "Monitoreo de planta", "Conciliación bancaria", "Gestión de turnos", "Tienda en línea", "Seguimiento de envíos",
    "Panel de calidad", "Onboarding digital", "Reportes regulatorios", "Inventario en tiendas", "Agenda de citas",
    "Cotizador en línea",
]

# (stage, days from today to the close date). Open deals look ahead, closed ones back.
DEAL_PLAN = (
    [("new", d) for d in (12, 34, 58, -4)]
    + [("qualified", d) for d in (9, 27, 46, 88)]
    + [("proposal", d) for d in (6, 21, 40, -11)]
    + [("negotiation", d) for d in (5, 10, 33, -17, -26)]
    + [("won", -d) for d in (2, 9, 24, 41, 68, 97, 128, 159, 196, 238, 281, 322)]
    + [("lost", -d) for d in (5, 18, 57, 119, 205, 298)]
)

CALLS = [
    "Primera llamada con {first}: revisamos necesidades y plazos",
    "Llamada de seguimiento con {first}",
    "{first} confirma presupuesto para el primer trimestre",
    "Llamada para resolver dudas técnicas",
    "Repasamos la propuesta por teléfono con {first}",
]
EMAILS = [
    "Enviada la propuesta actualizada",
    "Email con el contrato para revisión",
    "{first} pide referencias de clientes del sector",
    "Enviado el resumen de la reunión",
    "Email con la lista de precios",
]
NOTES = [
    "Reunión en sus oficinas, buena recepción del equipo",
    "{first} cambia de área en enero; pedir nuevo contacto",
    "Compiten con un proveedor local, revisar precio",
    "Necesitan aprobación del comité antes de firmar",
    "Interés en ampliar a otras sedes el próximo año",
]
FOLLOW_UPS = [
    "Llamar a {first} para cerrar fecha de arranque",
    "Enviar propuesta revisada a {first}",
    "Confirmar reunión con el comité",
    "Mandar caso de éxito del sector",
    "Revisar contrato con el área legal",
    "Preguntar a {first} por la decisión",
    "Agendar demo con el equipo técnico",
    "Enviar cotización final",
    "Llamar para conocer el presupuesto de 2027",
    "Dar seguimiento a la orden de compra",
    "Preparar presentación para dirección",
    "Confirmar datos de facturación",
    "Enviar acceso al piloto",
    "Llamar a {first} tras la reunión de consejo",
]


def _at(day: date, rng: random.Random) -> datetime:
    return datetime.combine(day, time(rng.randint(9, 18), rng.choice((0, 15, 30, 45))))


def _clamp(day: date, latest: date) -> date:
    return min(day, latest)


def fill(conn: Connection) -> None:
    """Insert the sample data into empty tables."""
    rng = random.Random(SEED)
    today = config.today()
    yesterday = today - timedelta(days=1)

    org_ids = []
    for name, website, industry, notes in ORGANIZATIONS:
        created = _at(today - timedelta(days=rng.randint(380, 420)), rng)
        org_ids.append(
            conn.execute(
                insert(organizations).values(
                    name=name,
                    website=website,
                    industry=industry,
                    notes=notes,
                    created_at=created,
                    updated_at=created,
                )
            ).inserted_primary_key[0]
        )

    # 40 contacts: 15 leads (4 without organization), 12 qualified, 13 customers.
    statuses = ["lead"] * 15 + ["qualified"] * 12 + ["customer"] * 13
    contact_rows = []
    for index, status in enumerate(statuses):
        first = FIRST_NAMES[index]
        last = LAST_NAMES[index % len(LAST_NAMES)]
        org_index = None if index in (3, 7, 11, 14) else index % len(org_ids)
        org_id = org_ids[org_index] if org_index is not None else None
        domain = ORGANIZATIONS[org_index][1].split("//")[1] if org_index is not None else "correo.mx"
        email = f"{first.lower()}.{last.lower()}@{domain}"
        for accented, plain in zip("áéíóúñÁÉÍÓÚÑ", "aeiounAEIOUN"):
            email = email.replace(accented, plain)
        created = _at(today - timedelta(days=rng.randint(60, 370)), rng)
        contact_id = conn.execute(
            insert(contacts).values(
                first_name=first,
                last_name=last,
                email=email,
                phone=f"+52 55 {rng.randint(1000, 9999)} {rng.randint(1000, 9999)}",
                job_title=JOB_TITLES[index % len(JOB_TITLES)],
                organization_id=org_id,
                status=status,
                created_at=created,
                updated_at=created,
            )
        ).inserted_primary_key[0]
        contact_rows.append({"id": contact_id, "first": first, "org_id": org_id})

    by_org: dict[int, list[dict]] = {}
    for contact in contact_rows:
        if contact["org_id"] is not None:
            by_org.setdefault(contact["org_id"], []).append(contact)

    activity_rows: list[dict] = []
    deal_rows: list[dict] = []
    for index, (stage, offset) in enumerate(DEAL_PLAN):
        org_id = org_ids[index % len(org_ids)]
        contact = by_org[org_id][index % len(by_org[org_id])]
        close_date = today + timedelta(days=offset)
        value = rng.randint(4, 240) * 500

        # The path through the stages, coherent with the current stage.
        if stage == "won":
            path = FUNNEL_STAGES[:]
        elif stage == "lost":
            path = FUNNEL_STAGES[: rng.randint(1, 4)] + ["lost"]
        else:
            path = FUNNEL_STAGES[: FUNNEL_STAGES.index(stage) + 1]

        # Closed deals change stage up to their close date; open deals up to yesterday.
        last_change = close_date if stage in ("won", "lost") else yesterday
        span = rng.randint(25, 80) + 6 * len(path)
        created_day = last_change - timedelta(days=span)
        change_days = sorted(
            _clamp(created_day + timedelta(days=round(span * (step + 1) / len(path)) - rng.randint(0, 3)), last_change)
            for step in range(len(path) - 1)
        )
        if stage in ("won", "lost") and change_days:
            change_days[-1] = close_date

        created = _at(created_day, rng)
        deal = {
            "name": DEAL_NAMES[index],
            "organization_id": org_id,
            "contact_id": contact["id"],
            "stage": stage,
            "value": value,
            "probability": PROBABILITY[stage],
            "close_date": close_date,
            "created_at": created,
            "updated_at": created,
        }
        deal_rows.append({"deal": deal, "path": path, "changes": change_days, "contact": contact})

    # Positions: each column ordered by close date.
    for stage in STAGES:
        column = sorted((r for r in deal_rows if r["deal"]["stage"] == stage), key=lambda r: r["deal"]["close_date"])
        for position, row in enumerate(column, start=1):
            row["deal"]["position"] = position * 1024.0

    for row in deal_rows:
        deal_id = conn.execute(insert(deals).values(**row["deal"])).inserted_primary_key[0]
        row["id"] = deal_id
        for step, day in enumerate(row["changes"]):
            from_stage, to_stage = row["path"][step], row["path"][step + 1]
            when = _at(day, rng)
            activity_rows.append(
                {
                    "type": "stage_change",
                    "deal_id": deal_id,
                    "contact_id": row["contact"]["id"],
                    "description": stage_change_text(from_stage, to_stage),
                    "occurred_at": when,
                    "follow_up_date": None,
                    "done": False,
                    "from_stage": from_stage,
                    "to_stage": to_stage,
                }
            )

    # Notes, calls and emails: two or three per deal, plus some on contacts alone.
    templates = {"call": CALLS, "email": EMAILS, "note": NOTES}
    for row in deal_rows:
        created_day = row["deal"]["created_at"].date()
        latest = min(row["deal"]["close_date"], yesterday) if row["deal"]["stage"] in ("won", "lost") else yesterday
        for _ in range(rng.choice((1, 2, 2))):
            kind = rng.choice(("call", "email", "note"))
            gap = max((latest - created_day).days, 1)
            day = created_day + timedelta(days=rng.randint(0, gap))
            activity_rows.append(
                {
                    "type": kind,
                    "deal_id": row["id"],
                    "contact_id": row["contact"]["id"],
                    "description": rng.choice(templates[kind]).format(first=row["contact"]["first"]),
                    "occurred_at": _at(day, rng),
                    "follow_up_date": None,
                    "done": False,
                    "from_stage": None,
                    "to_stage": None,
                }
            )
    for contact in contact_rows[::3]:
        kind = rng.choice(("call", "email", "note"))
        activity_rows.append(
            {
                "type": kind,
                "deal_id": None,
                "contact_id": contact["id"],
                "description": rng.choice(templates[kind]).format(first=contact["first"]),
                "occurred_at": _at(today - timedelta(days=rng.randint(1, 120)), rng),
                "follow_up_date": None,
                "done": False,
                "from_stage": None,
                "to_stage": None,
            }
        )

    # Follow-ups: 5 overdue, 5 in the next 7 days, 2 later, 4 already done.
    open_rows = [r for r in deal_rows if r["deal"]["stage"] not in ("won", "lost")]
    follow_offsets = [(-1, False), (-3, False), (-6, False), (-9, False), (-14, False),
                      (0, False), (1, False), (3, False), (5, False), (7, False),
                      (15, False), (26, False),
                      (-4, True), (-12, True), (-20, True), (-30, True)]
    for index, (offset, done) in enumerate(follow_offsets):
        follow_up = today + timedelta(days=offset)
        logged = min(follow_up, today) - timedelta(days=rng.randint(3, 10))
        kind = rng.choice(("call", "email", "note"))
        text = FOLLOW_UPS[index % len(FOLLOW_UPS)]
        if index % 4 == 3:
            contact = contact_rows[(index * 5) % len(contact_rows)]
            deal_id = None
        else:
            row = open_rows[(index * 3) % len(open_rows)]
            contact, deal_id = row["contact"], row["id"]
        activity_rows.append(
            {
                "type": kind,
                "deal_id": deal_id,
                "contact_id": contact["id"],
                "description": text.format(first=contact["first"]),
                "occurred_at": _at(logged, rng),
                "follow_up_date": follow_up,
                "done": done,
                "from_stage": None,
                "to_stage": None,
            }
        )

    activity_rows.sort(key=lambda a: a["occurred_at"])
    for activity in activity_rows:
        conn.execute(
            insert(activities).values(**activity, created_at=activity["occurred_at"], updated_at=activity["occurred_at"])
        )


def reset() -> None:
    """Empty the database and fill it with the sample data again."""
    engine = get_engine()
    metadata.drop_all(engine)
    create_schema(engine)
    with engine.begin() as conn:
        fill(conn)


if __name__ == "__main__":
    reset()
    print(f"Datos de ejemplo cargados en {config.db_path()}")
