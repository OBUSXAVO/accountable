# Plan: el MVP de Accountable

Plan de construcción del MVP descrito en `docs/intent.md` y `docs/spec.md`. El aspecto sigue el mockup elegido, `docs/mockups/mockup-b-lienzo.html`, y la skill brand. Cada fase termina con todo funcionando y con un commit.

Una decisión que afecta a todo el plan: **el backend es la única fuente de "hoy"**. Calcula los campos que dependen de la fecha (retrasado, vencido, próximo, meses del dashboard, últimos 30 días) y se los devuelve al frontend, que nunca mira el reloj. Así la zona horaria `TZ` solo importa en un sitio. En las pruebas, la fecha de hoy se fija con la variable de entorno `ACCOUNTABLE_TODAY`.

## Archivos que se modifican

Todos son nuevos salvo los que se indican.

### Raíz del repositorio

- `package.json`: scripts `dev`, `test`, `seed`, `test:unit`, `test:e2e`, con `frontend/` como workspace de npm. Usa `concurrently` para `dev`.
- `package-lock.json`
- `pyproject.toml` y `uv.lock`: FastAPI, uvicorn, SQLAlchemy, Pydantic; pytest y httpx como dependencias de desarrollo.
- `Dockerfile`, multietapa:
  - Etapa Node 26: construye `frontend/dist`.
  - Etapa Python 3.12 con uv: copia el backend y el `dist`, y arranca uvicorn en el puerto 8000.
- `docker-compose.yml`: servicio `app`, puerto 8000, volumen `accountable-data` en `/app/data`, `TZ=${TZ:-America/Mexico_City}`.
- `.dockerignore`: `node_modules`, `.venv`, `data`, `docs`, `course`, `community_contributions`, `e2e`.
- `.gitattributes`: `*.sh text eol=lf` y `*.cmd text eol=crlf`, para que los scripts funcionen en Mac, Linux y Windows.
- `.gitignore` (ya existe): añadir `data/`.
- `scripts/start.sh`, `scripts/start.cmd`: `docker compose up -d --build`, y luego muestran la URL.
- `scripts/stop.sh`, `scripts/stop.cmd`: `docker compose down`.
- `scripts/reset.sh`, `scripts/reset.cmd`: ejecutan el seed dentro del contenedor.

### Backend (`backend/`)

- `__init__.py`
- `main.py`: crea la app FastAPI y monta los routers en `/api`.
  - `GET /api/health`.
  - Sirve `frontend/dist` en `/`, con vuelta a `index.html` para las rutas de React.
  - Al arrancar crea el esquema y, si la base está vacía, ejecuta el seed.
- `config.py`: ruta de la base (`ACCOUNTABLE_DB_PATH`, por defecto `data/accountable.db`) y `today()` (`ACCOUNTABLE_TODAY` o la fecha local según `TZ`).
- `db.py`: engine de SQLite con `PRAGMA foreign_keys = ON` en cada conexión, y las tablas `organizations`, `contacts`, `deals` y `activities` con SQLAlchemy Core.
- `schemas.py`: modelos Pydantic de entrada y salida, con mensajes de validación en español.
- `stages.py`: las seis etapas con su orden y su probabilidad por defecto.
- `services/organizations.py`, `services/contacts.py`: consultas, alta, edición, baja y `delete_impact`.
- `services/deals.py`: cambio de etapa (probabilidad, `close_date`, actividad `stage_change`), cálculo de `position` y renumeración, y los indicadores de retrasado.
- `services/activities.py`: alta con `contact_id` heredado del acuerdo, edición, baja y líneas de tiempo.
- `services/dashboard.py`: cifras, series de 12 meses, embudo a partir del historial, seguimientos y actividad reciente.
- `routers/organizations.py`, `routers/contacts.py`, `routers/deals.py`, `routers/activities.py`, `routers/pipeline.py`, `routers/dashboard.py`
- `seed.py`: datos de ejemplo con fechas relativas a hoy y una semilla aleatoria fija. Se ejecuta con `python -m backend.seed`, que vacía la base y la vuelve a llenar.
- `tests/conftest.py`: base temporal por prueba, `ACCOUNTABLE_TODAY` fijado y `TestClient`.
- `tests/test_*.py`: ver Verificación.

### Frontend (`frontend/`)

- `package.json`: React, React Router, TanStack Query, TanStack Table, Recharts, dnd-kit, React Hook Form, Zod y `@fontsource` para Instrument Sans, Instrument Serif y JetBrains Mono. Vitest y Testing Library para las pruebas.
- `vite.config.ts`: proxy de `/api` hacia `localhost:8000` en desarrollo, y configuración de Vitest.
- `tsconfig.json`, `index.html`, `src/main.tsx`, `src/App.tsx` con las rutas.
- `src/styles/tokens.css` y `src/styles/base.css`: colores, superficies, radios y tipografías de la marca.
- `src/api/client.ts`: `fetch` con manejo de errores 422 y 404.
- `src/api/queries.ts`: hooks de TanStack Query, con invalidación del dashboard tras cada cambio.
- `src/lib/format.ts`: `money` (`US$ 12.500`), `moneyShort` (`US$ 1,2 M`), `dmy` y fecha relativa.
- `src/lib/stages.ts`: nombre, color, color de texto y probabilidad de cada etapa.
- `src/lib/pipeline.ts`: totales del tablero y de cada columna, y vecinos de la posición donde se suelta una tarjeta.
- `src/components/`:
  - `TopBar.tsx`, `Panel.tsx`, `Button.tsx`, `Modal.tsx`, `ConfirmDelete.tsx`, `Toast.tsx`.
  - `DataTable.tsx`: búsqueda y orden con TanStack Table.
  - `StageChip.tsx`, `StatusChip.tsx`, `LateChip.tsx`.
  - `Timeline.tsx`, `ActivityForm.tsx`.
- `src/forms/OrganizationForm.tsx`, `ContactForm.tsx`, `DealForm.tsx`
- `src/charts/WonRevenueLine.tsx`, `ClosedDealsBars.tsx`, `FunnelBlocks.tsx`
- `src/pages/`:
  - `DashboardPage.tsx`, `PipelinePage.tsx`.
  - `OrganizationsPage.tsx`, `OrganizationDetailPage.tsx`.
  - `ContactsPage.tsx`, `ContactDetailPage.tsx`.
  - `DealsPage.tsx`, `DealDetailPage.tsx`.
- `src/**/*.test.ts(x)`: ver Verificación.

### End-to-end (`e2e/`)

- `playwright.config.ts`:
  - Usa Google Chrome (`channel: 'chrome'`).
  - `webServer` arranca el backend con una base temporal recién llenada y `ACCOUNTABLE_TODAY=2026-12-18`, sirviendo el frontend construido en un puerto propio (8100).
- `e2e/*.spec.ts`: ver Verificación.

### Documentación

- `docs/STATUS.md` (ya existe): cómo arrancar con Docker, los comandos de npm para desarrollo y lo que está hecho.
- `README.md`: no se toca, es del curso.

## Orden de trabajo

### Fase 0: requisitos de la máquina

- Instalar Google Chrome, que necesitan las pruebas end-to-end y el Playwright de Claude. Necesita `sudo`, así que lo hace el usuario.
- Comprobar `node --version` (26), `uv --version` y `docker --version`. Los tres ya están en esta máquina.

### Fase 1: esqueleto

1. `pyproject.toml` con uv, `backend/main.py` con `/api/health` y `config.py`.
2. Frontend de Vite con React y TypeScript, las fuentes de `@fontsource` y `tokens.css`.
3. `package.json` de la raíz con `dev` (uvicorn y Vite a la vez), y con `test` llamando a pytest y Vitest, que de momento tienen una prueba cada uno.
4. Comprobar que `npm run dev` abre una página que llama a `/api/health`.

Commit: "Build: esqueleto".

### Fase 2: datos y reglas en el backend

1. `db.py` con las cuatro tablas, sus claves ajenas con cascada y `PRAGMA foreign_keys`.
2. `stages.py` y `services/` con todas las reglas del apartado 4 de la especificación.
3. Routers con todas las rutas del apartado 5, incluidas `move`, `delete-impact`, `pipeline` y `dashboard`.
4. `seed.py` con datos coherentes: el historial de etapas encaja con la etapa actual, y los cierres caen en los meses previstos.
5. Pruebas de pytest de la fase.

Commit: "Build: API y datos".

### Fase 3: base del frontend

1. `TopBar` con pestañas, rutas de React Router y la estructura de página del mockup B.
2. Cliente de la API, TanStack Query y `format.ts`.
3. Componentes comunes: `Panel`, `Button`, `Modal`, `ConfirmDelete`, `Toast` y `DataTable`.

Commit: "Build: base del frontend".

### Fase 4: Organizaciones, Contactos y Acuerdos

1. Las tres tablas con búsqueda, orden, crear, editar y eliminar (el aviso usa `delete-impact`).
2. El filtro por estado de Contactos.
3. Formularios con validación. En el de acuerdo, los contactos se filtran por organización y la probabilidad se rellena según la etapa.
4. Las páginas de detalle con sus registros vinculados.

Commit: "Build: tablas y detalle".

### Fase 5: actividades y líneas de tiempo

1. `ActivityForm` y `Timeline` en los detalles de contacto y de acuerdo.
2. Editar, eliminar y marcar como hecha.
3. Las entradas de cambio de etapa se muestran como entrada de sistema.

Commit: "Build: actividades".

### Fase 6: Pipeline

1. `GET /api/pipeline` y la página con cabecera, barra de proporción y seis columnas teñidas.
2. Arrastre con dnd-kit entre columnas y dentro de una columna, con sensores de puntero y teclado.
3. Actualización optimista y llamada a `move`. Si falla, la tarjeta vuelve a su sitio y aparece un aviso.
4. Totales recalculados al instante y "Añadir acuerdo" por columna.

Commit: "Build: pipeline".

### Fase 7: Dashboard

1. Panel principal con ingresos esperados, frase de resumen, cuatro cifras y gráfico de líneas.
2. Embudo en bloques a todo el ancho.
3. Barras de cerrados por mes, seguimientos con su casilla, y actividad reciente.

Commit: "Build: dashboard".

### Fase 8: Docker y scripts

1. `Dockerfile`, `docker-compose.yml`, `.dockerignore` y `.gitattributes`.
2. Los scripts `start`, `stop` y `reset` en `.sh` y `.cmd`.
3. Comprobar en local que se construye, que `/api/health` responde, que `/` muestra el dashboard con datos y que los datos sobreviven a `stop` y `start`.

Commit: "Build: Docker".

### Fase 9: end-to-end, repaso y documentación

1. Configuración de Playwright y las pruebas de `e2e/`. `npm test` ejecuta todo.
2. Comparar cada pantalla con el mockup B usando capturas de Playwright, y corregir diferencias.
3. Recorrido manual completo como un comercial, sin errores en la consola.
4. Actualizar `docs/STATUS.md`.

Commit: "Build: pruebas end-to-end y estado".

## Riesgos

1. **Google Chrome no está instalado.** Sin él no corren ni las pruebas end-to-end ni el Playwright de Claude. Se resuelve en la fase 0, y bloquea la fase 9 si no se hace.
2. **Posición en el pipeline.**
   - Los puntos medios entre posiciones pierden precisión tras muchos movimientos en el mismo hueco; el backend renumera la columna cuando el hueco es muy pequeño.
   - Dos movimientos rápidos seguidos pueden llegar desordenados. TanStack Query encola las mutaciones de `move` y el tablero se vuelve a pedir al terminar.
3. **Cascadas en SQLite.** SQLite ignora las claves ajenas si no se activa `PRAGMA foreign_keys` en cada conexión. Hay una prueba que lo comprueba con un borrado real.
4. **"Hoy" y la zona horaria.** Si el frontend calculara fechas, vería otra zona distinta de la del contenedor. Por eso todo lo que depende de hoy lo calcula el backend y las pruebas lo fijan.
5. **Embudo a partir del historial.** Si el seed o un cambio de etapa no dejan la actividad `stage_change`, el embudo sale mal. El seed genera el historial completo, y una prueba recorre un acuerdo por todas las etapas.
6. **Diferencias entre `TECH_STACK.md` y la intención.** Hay dos formas de arrancar (Docker para el usuario y npm para desarrollo) que deben dar el mismo resultado. La fase 8 lo comprueba a mano y `docs/STATUS.md` documenta las dos.
7. **Scripts en Windows.** Los `.cmd` no se pueden probar en esta máquina (Linux, WSL). Se dejan muy simples (una línea de `docker compose`) y `.gitattributes` fija los finales de línea.
8. **Imagen Docker de Node 26.** Si `node:26` no existe como imagen oficial en el momento de construir, se usa la LTS más reciente disponible (24 o posterior), como permite `TECH_STACK.md`.
9. **Sin internet tras la primera construcción.** Las fuentes van empaquetadas con `@fontsource` y no se cargan de Google Fonts. Las pruebas end-to-end comprueban que no hay peticiones a dominios externos.
10. **Fidelidad al mockup B con Recharts.** Recharts no trae por defecto el aspecto del mockup (área suave, etiquetas en JetBrains Mono, rejilla clara), así que hay que ajustarlo a mano. El embudo en bloques no es un gráfico de Recharts: es un componente propio de HTML y CSS.
11. **Formato de números.** `es-ES` no agrupa los números de cuatro cifras (`9500`) salvo con `useGrouping: 'always'`. Hay una prueba para ello.
12. **Alcance.** El buscador global del mockup B queda fuera del MVP. No hay que añadirlo por error al copiar la barra superior.

## Verificación

### Pruebas unitarias del backend (pytest)

- La base nueva se llena con el seed al arrancar, y una base con datos no se vuelve a llenar.
- `GET /api/health` devuelve `{"status": "ok"}`.
- CRUD de organizaciones, contactos, acuerdos y actividades, con respuestas 404 y 422 y mensajes en español.
- El contacto principal de un acuerdo debe pertenecer a su organización.
- Un acuerdo nuevo toma la probabilidad de su etapa.
- Cambiar de etapa:
  - pone la probabilidad de la nueva etapa;
  - una probabilidad editada sin cambiar la etapa se conserva;
  - si cambian etapa y probabilidad a la vez, gana la probabilidad escrita.
- Probabilidad manual: 0 y 100 se aceptan; -1, 101 y 50,5 se rechazan con el mensaje de la especificación.
- Cada cambio de etapa crea una actividad `stage_change` con el texto "Movido de X a Y", vinculada al acuerdo y a su contacto.
- Al pasar a Ganado o Perdido, `close_date` es hoy. Al volver a una etapa abierta se conserva.
- `move`:
  - entre dos vecinas queda en medio;
  - al principio y al final de la columna;
  - en una columna vacía;
  - con huecos muy pequeños, renumera.
- Una actividad registrada en un acuerdo guarda el contacto principal.
- Líneas de tiempo ordenadas de la más reciente a la más antigua. La de un contacto incluye las de sus acuerdos.
- Retrasado, vencido y próximo con `ACCOUNTABLE_TODAY` fijado, incluidos los límites (hoy y dentro de 7 días).
- Cascadas: eliminar una organización o un contacto borra lo previsto, y `delete-impact` devuelve los mismos recuentos que luego se borran.
- `GET /api/pipeline` devuelve los abiertos y solo los cerrados de los últimos 30 días, en orden de posición.
- `GET /api/dashboard` sobre datos conocidos:
  - pipeline abierto, ingresos esperados, ganado este mes y tasa de éxito;
  - las series de 12 meses;
  - el embudo, incluido un acuerdo perdido que cuenta hasta su etapa más avanzada;
  - los seguimientos y la actividad reciente.
- Marcar un seguimiento como hecho lo saca del dashboard. Ganar un acuerdo cambia las cifras.
- `python -m backend.seed` restablece los datos y siempre produce lo mismo.

### Pruebas unitarias del frontend (Vitest)

- `money`, `moneyShort` y `dmy`: `US$ 12.500`, `US$ 9.500`, `US$ 1,64 M`, `US$ 85 k` y `18/12/2026`.
- Totales del tablero y de cada columna antes y después de mover una tarjeta. Ganado y Perdido no cuentan.
- Cálculo de las vecinas al soltar en distintas posiciones de una columna.
- `DataTable`: la búsqueda filtra sin distinguir mayúsculas ni acentos, el orden cambia al hacer clic en un encabezado y aparece el mensaje de "No hay resultados".
- `DealForm`:
  - al elegir organización filtra los contactos;
  - al elegir etapa pone la probabilidad;
  - rechaza una probabilidad fuera de rango o con decimales.
- `ConfirmDelete` muestra los recuentos que recibe.
- `LateChip` aparece solo cuando la API marca el acuerdo como retrasado.

### Pruebas end-to-end (Playwright con Google Chrome)

Todas arrancan su propio servidor con una base temporal y `ACCOUNTABLE_TODAY=2026-12-18`, y fallan si hay errores en la consola del navegador o peticiones a dominios externos.

1. **Arranque:** abrir `/` lleva al dashboard con cifras, gráfico de líneas, embudo, barras, seguimientos y actividad.
2. **Organizaciones:** buscar, ordenar, crear, editar y eliminar. El aviso muestra los recuentos de la cascada. Los cambios siguen ahí tras recargar.
3. **Contactos:** filtrar por estado, crear un lead y pasarlo a cliente. El detalle muestra su organización y sus acuerdos.
4. **Acuerdos:** crear, editar la probabilidad a mano y rechazar un valor fuera de rango. Un acuerdo retrasado muestra "Retrasado" en la tabla.
5. **Pipeline entre columnas:** arrastrar una tarjeta de Propuesta a Negociación.
   - Los totales cambian al instante.
   - La tabla de Acuerdos muestra la nueva etapa y una probabilidad de 75 %.
   - Su línea de tiempo tiene "Movido de Propuesta a Negociación".
   - Tras recargar, sigue en su sitio.
6. **Pipeline dentro de una columna:** mover una tarjeta de la última posición a la primera. Tras recargar, sigue ahí.
7. **Añadir en una columna:** crear un acuerdo con "Añadir acuerdo" en Cualificado. Aparece en esa columna con 25 %.
8. **Ganar un acuerdo:** arrastrarlo a Ganado. Cambian "Ganado este mes" y la actividad reciente del dashboard.
9. **Actividades:** registrar una llamada con seguimiento en un acuerdo.
   - Aparece arriba en la línea de tiempo del acuerdo y en la de su contacto.
   - Sale en el dashboard como próximo.
   - Al marcarla como hecha desaparece del dashboard.
10. **Persistencia:** tras reiniciar el servidor de pruebas sobre la misma base, los cambios siguen.
11. **Teclado:** mover una tarjeta del pipeline solo con el teclado.

### Comprobaciones a mano

- Docker: `scripts/start.sh` construye y arranca. El dashboard en `http://localhost:8000` muestra los datos. Tras `stop` y `start` se conservan los cambios, y `reset` vuelve a los datos de ejemplo.
- Capturas de cada pantalla, comparadas con `docs/mockups/mockup-b-lienzo.png`, y repaso de las reglas de la skill brand: sin bordes en un solo lado, degradados mínimos, dinero siempre con su moneda y sin signos de exclamación.
- Recorrido completo como un comercial (criterio 8 de la intención) en un navegador real, sin errores en la consola.
