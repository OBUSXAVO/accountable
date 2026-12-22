# Plan: preparar el código para los documentos

> **Para agentes:** usa superpowers:subagent-driven-development o superpowers:executing-plans para seguir este plan tarea a tarea.

**Objetivo:** dejar en `main` lo que presupuestos, facturas y facturas de proveedor necesitan cambiar en los mismos archivos, sin que la aplicación cambie.

**Enfoque:** en el backend, una lista de tipos de documento que se consulta antes de eliminar. En el frontend, un único archivo, `sections.tsx`, con listas vacías donde cada área registra sus páginas, paneles y bloques. Lo demás son piezas que ya existen dentro de una página y pasan a ser componentes.

**Intención:** [`intent.md`](intent.md). Rama: `prepare`.

En cada tarea: escribe la prueba, comprueba que falla, implementa, comprueba que pasa y haz un commit. Cada tarea termina con `npm run check:quick` en verde, y la última con `npm run check`.

## Límites para todas las tareas

- Ninguna prueba actual cambia lo que comprueba. Si una falla, el fallo está en el código.
- Sin dependencias nuevas, sin migraciones y sin SQL en crudo.
- `docs/STANDARDS.md` no admite código "por si acaso". Aquí las listas empiezan vacías porque tres cambios con la intención ya escrita las van a usar. No se prepara nada que no esté en este plan.

## Casos que se suelen escapar

Cada uno tiene su prueba en la tarea indicada.

1. Una factura ligada solo a la organización, sin pasar por ningún acuerdo suyo: también bloquea (tarea 1).
2. Un documento que depende a la vez de la organización y de un acuerdo suyo: se cuenta una sola vez (tarea 1).
3. Alguien crea un documento entre la comprobación y el borrado: responde 409, no 500, y no se elimina nada (tarea 1).
4. El menú Dinero abierto con el teclado: Escape lo cierra y devuelve el foco al botón (tarea 2).
5. Una acción de una fila de tabla: no abre además la página de detalle (tarea 2).

## Tarea 1: un documento impide eliminar

**Archivos:** crea `backend/services/documents.py` y `backend/tests/test_documents.py`. Modifica `backend/errors.py`, `backend/services/organizations.py`, `contacts.py` y `deals.py`, `frontend/src/api/types.ts`, `frontend/src/components/ConfirmDelete.tsx` y `frontend/src/pages/OrganizationsPage.test.tsx`.

**Backend, en `documents.py`:**

```python
@dataclass(frozen=True)
class Document:
    table: Table  # with a deal_id column, an organization_id column, or both
    one: str      # "presupuesto"
    many: str     # "presupuestos"

DOCUMENTS: list[Document] = []

def blocked(conn: Connection, deal_ids: list[int], organization_id: int | None = None) -> str | None
def delete_row(conn: Connection, table: Table, row_id: int, reason: str | None) -> None
```

- `blocked` cuenta los documentos de cada tipo que dependen de alguno de esos acuerdos o de la organización, y devuelve "No se puede eliminar: tiene 2 presupuestos y 1 factura.", o `None`.
- `delete_row` lanza `Blocked(reason)` si hay motivo. Si no, elimina. Si la base de datos lo impide con un `IntegrityError`, lanza `Blocked("No se puede eliminar: alguien acaba de añadirle un documento.")`.
- `Blocked`, en `errors.py`, es un `HTTPException` con estado 409.
- Las claves foráneas de los documentos irán sin `ON DELETE`, para que la base de datos también lo impida. Lo dice el comentario de `Document`.

**`delete_one` y `delete_impact`** de los tres servicios usan los mismos acuerdos que ya calcula la cascada. `delete-impact` añade `blocked` con el motivo **solo si está bloqueado**, así que las respuestas de hoy no cambian.

**Diálogo:** `DeleteImpact` gana `blocked?: string`. Si viene, `ConfirmDelete` muestra ese texto en lugar de los recuentos y de "Esta acción no se puede deshacer", y solo tiene el botón "Cerrar".

La prueba usa dos tablas propias, creadas en un `MetaData` aparte para que no cuenten como parte del esquema, y las registra en `DOCUMENTS` con `monkeypatch`.

- [ ] Con un documento en un acuerdo, `DELETE` del acuerdo, de su contacto y de su organización da 409 con "No se puede eliminar: tiene 1 presupuesto.", y los recuentos de todas las tablas no cambian.
- [ ] `delete-impact` de los tres trae el mismo texto en `blocked`. Los demás acuerdos, contactos y organizaciones se eliminan como siempre.
- [ ] Un documento ligado solo a la organización la bloquea a ella, y no a sus acuerdos ni a sus contactos.
- [ ] Uno ligado a la organización y a su acuerdo cuenta una vez. Dos tipos dan "tiene 2 presupuestos y 1 factura."
- [ ] Si `blocked` no ve el documento pero existe, `DELETE` da 409 con el segundo mensaje y no se elimina nada.
- [ ] En el diálogo, un registro bloqueado muestra el motivo, no tiene botón "Eliminar" y "Cerrar" lo cierra sin enviar nada.
- [ ] Commit: `Documentos: impiden eliminar aquello de lo que dependen`.

## Tarea 2: barra superior, tablas, detalle y dashboard

**Archivos:** crea `frontend/src/sections.tsx`, `components/NavMenu.tsx`, `components/StatusFilter.tsx` y `sections.test.tsx`. Modifica `components/TopBar.tsx`, `UserMenu.tsx`, `usePopover.ts`, `Chips.tsx`, `DataTable.tsx` y `DataTable.test.tsx`, `pages/ContactsPage.tsx`, `DealDetailPage.tsx`, `OrganizationDetailPage.tsx` y `DashboardPage.tsx`, y `styles/components.css` y `pages.css`.

**`sections.tsx`**, el único archivo compartido que toca cada área:

```tsx
/** Pages under the "Dinero" menu of the top bar. */
export const MONEY_PAGES: { to: string; label: string }[] = []
/** Blocks of the "Dinero" section of the dashboard. Each one fetches its own data. */
export const MONEY_BLOCKS: ComponentType[] = []
/** Panels under the details of a deal and of an organization. Each one fetches its own data. */
export const DEAL_PANELS: ComponentType<{ deal: DealDetail }>[] = []
export const ORGANIZATION_PANELS: ComponentType<{ organization: OrganizationDetail }>[] = []
```

**Piezas:**

- `NavMenu({ label, pages })`: un botón con el aspecto de una pestaña y un panel con los enlaces. Sin páginas no muestra nada. Es una pastilla Midnight si la ruta actual es de una de sus páginas o de su detalle. Al elegir un enlace, se cierra.
- `usePopover` pasa a devolver también `button` y `onKeyDown`, que hoy están dentro de `UserMenu`, para que los dos menús cierren igual con Escape.
- `Chip({ info })`, con `info: { name: string; color: string; ink: string }`. `StageChip` y `StatusChip` la usan.
- `StatusFilter<T extends string>({ options, value, onChange })`, con `options: { id: T; label: string; count: number }[]`: es el filtro que hoy está escrito en `ContactsPage`.
- `DataTable` gana `rowActions?: (row: T) => ReactNode`, que va antes de editar y eliminar.
- Los paneles van en `DealDetailPage` debajo de Datos, y en `OrganizationDetailPage` debajo de Acuerdos.
- La sección Dinero va al final del dashboard, con el título "Dinero" y sus bloques. Sin bloques no aparece.

`sections.test.tsx` sustituye el archivo con `vi.mock('./sections')` y páginas, paneles y bloques de prueba.

- [ ] Sin nada registrado, la barra no tiene botón "Dinero" y el dashboard no tiene ese título.
- [ ] Con dos páginas, el botón "Dinero" abre sus enlaces, elegir uno navega y cierra el menú, y Escape lo cierra y devuelve el foco al botón.
- [ ] En la ruta de una de sus páginas, y en la de su detalle, el botón tiene la clase `on`.
- [ ] Un panel de acuerdo y otro de organización reciben su registro y se ven en su página. Un bloque de Dinero se ve en el dashboard.
- [ ] Una acción de `rowActions` se ejecuta con su fila y no abre el detalle. Una tabla con solo `rowActions` también tiene la columna Acciones.
- [ ] Las pruebas de Contactos, de los chips y del menú de las iniciales pasan sin cambiarlas.
- [ ] Con una página registrada de forma temporal, sin commit, la barra cabe a 1024, 1279 y 1280 px. Si no cabe, se reduce el buscador por debajo de 1280 px.
- [ ] Commit: `Sitio para las secciones de dinero en la barra, las fichas y el dashboard`.

## Tarea 3: documentación

**Archivos:** modifica `docs/spec.md` y `docs/STATUS.md`.

- [ ] `docs/spec.md`, §4 Eliminar: un documento impide eliminar el acuerdo, el contacto o la organización de los que depende, también a través de la cascada, y todavía no hay ningún tipo de documento. §5: el 409 y `blocked`. §6: el diálogo cuando está bloqueado.
- [ ] `docs/STATUS.md`: cambio hecho, el siguiente es la base común de presupuestos y facturas, y cómo se registra un área: `DOCUMENTS` y `sections.tsx`. También el orden de integración y que cada migración va detrás de la última de `main`.
- [ ] `npm run check` pasa. Commit: `Preparación de los documentos: documentación`.

## Antes de integrar

- Comparar capturas de todas las páginas antes y después del cambio, a 1280 y 1024 px, con los mismos datos y la misma fecha. No debe haber diferencias.
- Con un Postgres desechable y una tabla de prueba: crear un documento en una conexión mientras otra elimina su organización. O se guarda el documento y el borrado da 409, o se elimina la organización y el documento se rechaza. Nunca queda un documento suelto.
- Revisión según `docs/REVIEW.md`, correcciones y `docs/IMPROVE.md`.
