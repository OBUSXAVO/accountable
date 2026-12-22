# Estado

El MVP está construido y el cambio `multi-user` (inicio de sesión, autoría, búsqueda global y Render) está integrado en `main`. Falta probarlo con Supabase y Render de verdad. `docs/spec.md` describe el producto tal como está, y cada cambio tiene su intención y su plan en `docs/changes/`.

## Usar Accountable (solo hace falta Docker)

| Acción | Mac y Linux | Windows |
|---|---|---|
| Arrancar | `scripts/start.sh` | `scripts\start.cmd` |
| Detener | `scripts/stop.sh` | `scripts\stop.cmd` |
| Volver a los datos de ejemplo | `scripts/reset.sh` | `scripts\reset.cmd` |

Antes, configura Supabase una vez:

1. Copia `.env.example` a `.env` y rellena los tres valores. `DATABASE_URL` es la del Session pooler. `uv run course/check_supabase.py` los comprueba.
2. En Supabase, desactiva el registro de usuarios nuevos. Si no, cualquiera con la clave pública podría crearse una cuenta.
3. Crea los usuarios en Authentication > Users.

La aplicación queda en http://localhost:8000, solo accesible desde esta máquina, y necesita internet. Los datos están en Supabase, compartidos con el equipo. Una base nueva se llena sola con los datos de ejemplo, y el reset pide confirmación porque borra los datos de todos. El volumen `accountable-data` de la versión anterior ya no se usa, pero no se ha borrado.

La zona horaria de "hoy" es `America/Mexico_City`. Para usar otra, arranca con `TZ=Europe/Madrid scripts/start.sh`.

## Desplegar en Render

Crea un Blueprint con este repositorio: Render lee `render.yaml` y pide `DATABASE_URL`, `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY`. Las migraciones se ejecutan al arrancar.

## Desarrollo (Node 24 o posterior y uv)

- `npm install` instala el frontend y las herramientas.
- `npm run dev` arranca la API en el puerto 8000 y Vite en http://localhost:5173. Usa el Supabase de `.env`.
- `npm run dev:fake` sirve la aplicación en http://localhost:8100 con SQLite y un inicio de sesión falso: `luis@example.com` o `ana.ruiz@example.com`, contraseña `solo-para-pruebas`.
- `npm run seed` vuelve a los datos de ejemplo, con confirmación.
- `npm run check` ejecuta todas las comprobaciones y falla si alguna falla: Prettier, ESLint, ruff, complejidad, tipos (tsc y ty), secretos (gitleaks, que hay que tener instalado) y `npm test`. `npm run check:quick` hace lo mismo sin las pruebas end-to-end, y `npm run format` corrige el formato.
- `npm test` ejecuta todas las pruebas y falla si alguna falla o si la cobertura unitaria baja del 80 %. Corre todo aunque algo falle y muestra un resumen al final. No necesita nada en marcha y nunca toca Supabase.
  - `npm run test:unit`: pytest (262 pruebas, cobertura del 97 %) y Vitest (213 pruebas, cobertura del 91 %).
  - `npm run test:e2e`: construye el frontend y ejecuta 21 pruebas de Playwright con Google Chrome. Usan un servidor propio en el puerto 8100, una base temporal y la fecha fija 18/12/2026.

## Hecho

- Backend FastAPI en `backend/`, con SQLAlchemy Core y todas las reglas de la especificación:
  - probabilidad por etapa;
  - registro de los cambios de etapa;
  - fecha de cierre al ganar o perder;
  - posición en el pipeline;
  - cascadas con sus recuentos;
  - seguimientos;
  - cifras del dashboard.
- Frontend React en `frontend/`, con el aspecto del mockup B: Dashboard, Organizaciones, Contactos, Acuerdos y Pipeline, con sus páginas de detalle, formularios, líneas de tiempo y arrastre con ratón y teclado.
- Un único contenedor (`Dockerfile` y `docker-compose.yml`) que sirve la API y el frontend construido.
- Probado a mano en Docker: construye, arranca, conserva los datos al detener y arrancar, y `reset` restablece los datos de ejemplo.
- Revisión según `docs/REVIEW.md` y correcciones aplicadas.
- Documentación reorganizada (PIA-2): `docs/spec.md` describe todo el producto, y cada cambio tiene su carpeta `docs/changes/<nombre-de-la-rama>/`.
- Harness: `docs/STANDARDS.md` y `npm run check`, con cobertura mínima del 80 % en backend y frontend.
- Hooks:
  - git `pre-commit` con Lefthook (`lefthook.yml`, instalado por `npm install` con el script `prepare`): formatea los archivos del staging (Prettier y ruff) y los vuelve a añadir, y luego pasa ESLint y ruff sobre ellos, tipos (tsc y ty) y `gitleaks protect --staged`. Sin pruebas.
  - Claude Code (`.claude/settings.json`, scripts en `.claude/hooks/`): `Stop` ejecuta `npm run check:quick` y, si falla, hace seguir al agente una sola vez con los errores; no repite la comprobación si el árbol de trabajo no ha cambiado desde la última vez que pasó. `PreToolUse` impide modificar cualquier archivo `.env`, también desde Bash.
- CI en GitHub Actions (`.github/workflows/ci.yml`, job `check`, en cada push a cualquier rama): gitleaks sobre todo el historial, luego Node, uv y `npm run check:quick`. Las pruebas end-to-end no se ejecutan en CI: hay que pasarlas en local con `npm run check` antes de integrar. Sin secretos.
- Subagentes de Claude Code (`.claude/agents/`, con Sonnet):
  - `reviewer`: revisa los cambios de una rama según `docs/REVIEW.md` e informa por gravedad. Solo tiene Read, Grep, Glob y Bash, y un hook propio (`.claude/hooks/readonly-bash.mjs`) rechaza todo comando de Bash que no sea de solo lectura.
  - `ui-check`: recorre la aplicación en marcha con el MCP de Playwright, guarda capturas en `.playwright-mcp/ui-check/` y las compara con la marca (skill `brand`) y `docs/spec.md`. No puede editar archivos ni ejecutar comandos, y la aplicación tiene que estar arrancada.
- El MVP está integrado en `main` (merge de `mvp` el 21/12/2026) y subido al remoto `fork` (https://github.com/OBUSXAVO/accountable). Las tres suites pasan sobre `main`.
- El harness está integrado en `main` (pull request #4 de `harness`, merge el 21/12/2026). El CI pasó sobre `main` después del merge.

- Cambio `multi-user`, probado con la imagen de Docker sobre un Postgres local y un Auth falso:
  - Postgres con migraciones de Alembic, RLS en todas las tablas y reset con confirmación.
  - Inicio de sesión con Supabase Auth, menú de las iniciales y autor en cada registro y actividad.
  - Búsqueda global en la barra superior.
  - `render.yaml` para desplegar en Render.
  - La revisión corrigió cuatro fallos: el guardado se confirma antes de responder, dos primeros guardados a la vez no chocan, Enter en el buscador no abre un resultado anterior y el aviso de sesión caducada sale siempre.
  - Corregida la construcción de la imagen de Docker, que fallaba desde el harness porque `npm ci` ejecutaba `lefthook install` sin git.

- Cambio `products`, integrado en `main` local: lista de precios con céntimos, nombre único, archivar y restaurar, y productos en la búsqueda global. Es la base de presupuestos y facturas.
- Cambio `company-settings`, integrado en `main` local: página Ajustes con los datos de la empresa, el impuesto, los días para pagar y los prefijos de numeración. Es la otra base de presupuestos y facturas.

- Cambio `prepare`, integrado en `main` local: lo que presupuestos, facturas y facturas de proveedor cambiarían en los mismos archivos, sin que la aplicación cambie.
- Cambio `documents`, en la rama `documents`, pendiente de integrar: la base común de presupuestos y facturas. Con él en `main`, los tres pueden construirse a la vez.

## Añadir un tipo de documento

- **Backend:** su tabla lleva `deal_id`, `organization_id` o ambos, con clave foránea sin `ON DELETE`, y su propio servicio la añade a `DOCUMENTS`, de `backend/services/documents.py` (no al revés, porque sería una importación circular). Con eso ya impide eliminar. Su router se añade en `backend/main.py`.
- **Frontend:** su página, sus paneles y su bloque del dashboard se añaden a las listas de `frontend/src/sections.tsx`, y sus rutas, a `App.tsx`. `Chip`, `StatusFilter` y `rowActions` de `DataTable` sirven para su lista.
- **Solo presupuestos y facturas:**
  - Líneas: una tabla con `lines.columns(tabla)`, y `lines.replace`, `lines.read` y `lines.totals`, de `backend/services/lines.py`. Para la vista previa de algo sin guardar, `lines.price`, con `lines.product_ids` si el documento ya existe. Para copiar un documento, `lines.copy`. El cuerpo de la petición usa el tipo `Lines`.
  - Número: `numbers.take(conn, "quote")` o `"invoice"`, en la misma transacción que guarda el documento.
  - PDF y vista previa: un `View` de `backend/services/render.py`, y sus funciones `preview` y `pdf_response` en las rutas de cada área.
  - Formulario: `linesSchema` y `toLineInputs` de `forms/lines.ts`, y dentro de un `FormProvider`, `LinesEditor` y `DocumentPreview`, con `usePreview`. El PDF se baja con `download`, de `api/client.ts`.
  - Datos de ejemplo: `lines_for`, de `backend/sample_lines.py`.
- **Orden de integración:** presupuestos, facturas y facturas de proveedor. Antes de integrar, la migración se pone detrás de la última de `main`: dos migraciones que parten de la misma impiden arrancar.

## A tener en cuenta

- Después de desplegar, abre Ajustes y rellena los datos reales de la empresa y la tasa del impuesto: una base que ya existía empieza sin nombre de empresa y con la tasa en 0.
- Una base que ya existía empieza sin productos: los de ejemplo solo llegan a una base nueva o con un reset.
- `npm run check` no prueba Postgres ni la construcción de la imagen de Docker. Un cambio en el esquema, las dependencias o el `Dockerfile` hay que probarlo también con `docker build`.
- Los campos de fecha de los formularios usan el selector del navegador, que muestra el formato del idioma del navegador. En un Chrome en español sale `dd/mm/aaaa`, y en uno en inglés, `mm/dd/yyyy`. El resto de fechas de la aplicación siempre van en `dd/mm/aaaa`.
- Además de las rutas de la especificación, la API tiene `GET /api/today`, que da la fecha del servidor, para que el frontend no use el reloj del navegador.
- Las pruebas e2e comparten una base de datos y se ejecutan en orden, así que `--repeat-each` no sirve para buscar pruebas intermitentes: repite la suite completa.
- Un contacto que es el contacto principal de algún acuerdo no puede cambiar de organización: antes hay que cambiar el contacto de esos acuerdos.
- Los scripts `.cmd` de Windows no se han podido probar en esta máquina (Linux).
