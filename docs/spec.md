# Especificación de Accountable

Describe el producto completo tal como está hoy. La tecnología sale de `docs/TECH_STACK.md` y el aspecto de la skill brand (`.claude/skills/brand/SKILL.md`), que tiene prioridad sobre cualquier guía de diseño general.

## 1. Producto

### Problema

Una pequeña empresa lleva el control de sus clientes y ventas en hojas de cálculo, bandejas de entrada y en la cabeza de la gente. Nadie puede ver de un vistazo con qué empresas tratamos, quiénes son nuestros contactos, qué hay en el pipeline de ventas, qué fue lo último que pasó con un cliente o qué hay que hacer a continuación.

### Qué es

Accountable es un sistema de gestión empresarial: un CRM de ventas que crecerá hasta convertirse en un Business OS completo, incluido un ERP. Hoy es un CRM de ventas para un equipo pequeño, que comparte por la web las mismas organizaciones, contactos y acuerdos. Los datos y el inicio de sesión están en Supabase.

- **Seis secciones:** Dashboard, Organizaciones, Contactos, Acuerdos, Pipeline y Productos.
- **Cinco tipos de registro:** organización, contacto, acuerdo, actividad y producto.
- **Lista de precios:** los productos que vende la empresa, con su precio unitario. Todavía no se usan en los acuerdos.
- **Ajustes de la empresa:** sus datos, su impuesto, los días para pagar y los prefijos de numeración, para los presupuestos y facturas que vendrán. Todavía no se usan en ningún documento.
- **Inicio de sesión** con email y contraseña, y en cada registro y actividad, quién lo añadió.
- **Búsqueda global** en la barra superior.
- **Datos de ejemplo** realistas desde el primer arranque, para que todas las pantallas se vean vivas.
- **Interfaz en español** (menús, botones, etiquetas y mensajes), en modo claro y pensada para portátil o escritorio.

### Restricciones

- Se usa por la web, desplegada en Render, o en local con Docker y un único comando en Mac, Linux y Windows. En los dos casos necesita internet para llegar a Supabase.
- En local solo es accesible desde la máquina en la que se ejecuta.
- Funciona con fluidez (búsqueda, orden y pipeline sin esperas) con hasta unos 500 contactos y 200 acuerdos, sin paginación.
- Todos los cambios se conservan tras refrescar el navegador y tras reiniciar la aplicación. Un comando restablece los datos de ejemplo, con confirmación, porque borra los de todo el equipo.

### Lo que no hace

- Página de registro, inicio de sesión con Google, enlaces mágicos o restablecer la contraseña. Los usuarios se crean en el panel de Supabase.
- Roles y permisos: quien inicia sesión puede hacerlo todo.
- Modo oscuro o diseño para móviles.
- Funciones de IA.
- Integraciones con email, calendario o teléfono.
- Monedas distintas del dólar estadounidense.
- Informes más allá del dashboard.
- Etiquetas o campos personalizados.
- Cambiar las etapas del pipeline.
- Importar o exportar datos.
- Más de una tasa de impuesto o preferencias personales.
- Existencias, categorías, unidades o variantes de los productos, ni listas de precios por cliente.

## 2. Arquitectura

```
navegador (React + Vite)  --JSON-->  FastAPI /api/*  --SQLAlchemy Core-->  Postgres (Supabase)
     |                                    |
     +-- iniciar sesión --> Supabase Auth <-- claves públicas para verificar el token
```

- **Frontend** (`frontend/`): React, TypeScript y Vite.
  - React Router para las rutas.
  - TanStack Query para leer y escribir en la API.
  - TanStack Table para las tablas (búsqueda, orden).
  - Recharts para los gráficos.
  - dnd-kit para el pipeline.
  - React Hook Form con Zod para los formularios.
  - supabase-js solo para la sesión. Los datos siempre se piden a la API propia.
- **Backend** (`backend/`): FastAPI con Pydantic y SQLAlchemy Core sin SQL en crudo, sobre Postgres. Las pruebas usan SQLite. `backend/main.py` es la entrada.
  - Al arrancar ejecuta las migraciones de Alembic (`backend/migrations/`) y, si la base de datos es nueva, la llena con los datos de ejemplo.
  - `GET /api/health` devuelve `{"status": "ok"}`.
- **Volumen de datos:** con hasta unos 500 contactos y 200 acuerdos, las listas se cargan completas y la búsqueda y el orden se hacen en el navegador, sin paginación.
- **Docker:**
  - El `Dockerfile` multietapa de la raíz construye el frontend con Node 26 y luego crea una imagen Python 3.12 con uv que sirve la API y el frontend construido.
  - `docker-compose.yml` define un único servicio `app`. Publica el puerto 8000 solo en `127.0.0.1`, lee la configuración de `.env` y fija `TZ=${TZ:-America/Mexico_City}`. El backend calcula "hoy" con esa zona.
  - La aplicación queda en `http://localhost:8000`. Docker es el camino del usuario; el de desarrollo son los scripts de npm, sin Docker.
- **Scripts** (`scripts/`): versión `.sh` y `.cmd` de cada uno.
  - `start` hace `docker compose up -d --build` y muestra la URL.
  - `stop` hace `docker compose down`.
  - `reset` ejecuta el seed dentro del contenedor. Dice en qué base va a borrar los datos y los ajustes de empresa, y exige escribir `si`. Sin terminal, exige `--yes`.
- **Configuración:** `DATABASE_URL`, `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY`, en variables de entorno. En local salen de `.env` (ver `.env.example`), que solo cargan `npm run dev`, `npm run seed` y Docker. En Render se escriben en su panel.
- **Render:** `render.yaml` define un único servicio web gratuito con la misma imagen de Docker. El plan gratuito se duerme tras 15 minutos sin uso y tarda alrededor de un minuto en despertar.
- **Desarrollo:** el `package.json` de la raíz tiene `frontend/` como workspace.
  - `npm run dev` arranca uvicorn con recarga y Vite, que hace de proxy de `/api` hacia el backend.
  - `npm run seed` restablece los datos, con la misma confirmación.
  - `npm run dev:fake` sirve la aplicación construida en el puerto 8100 con SQLite y un inicio de sesión falso, para revisar la interfaz sin Supabase.
  - `npm test` ejecuta las tres suites de pruebas (ver §9), aunque falle una, y muestra un resumen.
  - `npm run check` ejecuta además Prettier, ESLint, ruff, la complejidad máxima de 15 por función, los tipos (tsc y ty) y gitleaks. `npm run check:quick` deja fuera las pruebas end-to-end y `npm run format` corrige el formato.

## 3. Modelo de datos

Todos los IDs son enteros autoincrementales. Las fechas sin hora se guardan como `YYYY-MM-DD`, y las marcas de tiempo en ISO 8601. Cada tabla de registros, salvo `company_settings` y `counters`, tiene `created_at`, `updated_at`, `created_by` y `updated_by`. Los dos últimos apuntan a `users` y están vacíos en los datos de ejemplo.

**users**: quienes han añadido o cambiado algo. Se actualiza sola cada vez que alguien guarda.

| Campo | Tipo | Reglas |
|---|---|---|
| id | texto | el id del usuario en Supabase Auth |
| email | texto | obligatorio |
| name | texto | el `full_name` de Supabase o, si no tiene, el email |

En Postgres todas las tablas tienen RLS sin políticas, para que la clave pública no dé acceso a ellas por la API de Supabase.

**organizations**

| Campo | Tipo | Reglas |
|---|---|---|
| name | texto | obligatorio, máx. 200 |
| website | texto | opcional, URL válida |
| industry | texto | opcional, lista fija de sectores (ver Datos de ejemplo) |
| notes | texto | opcional |

**contacts**

| Campo | Tipo | Reglas |
|---|---|---|
| first_name, last_name | texto | nombre obligatorio, apellido opcional |
| email | texto | opcional, email válido |
| phone | texto | opcional |
| job_title | texto | opcional |
| organization_id | FK organizations | opcional (habitual en los leads), `ON DELETE CASCADE` |
| status | enum | `lead`, `qualified`, `customer`; por defecto `lead` |

**deals**

| Campo | Tipo | Reglas |
|---|---|---|
| name | texto | obligatorio |
| organization_id | FK organizations | obligatorio, `ON DELETE CASCADE` |
| contact_id | FK contacts | obligatorio, de la misma organización, `ON DELETE CASCADE` |
| stage | enum | `new`, `qualified`, `proposal`, `negotiation`, `won`, `lost` |
| value | entero | dólares sin céntimos, ≥ 0 |
| probability | entero | 0–100 |
| close_date | fecha | obligatoria; prevista si está abierto, real si está cerrado |
| position | real | orden dentro de la columna del pipeline |

**activities**

| Campo | Tipo | Reglas |
|---|---|---|
| type | enum | `note`, `call`, `email`, `stage_change` |
| contact_id | FK contacts | opcional, `ON DELETE CASCADE` |
| deal_id | FK deals | opcional, `ON DELETE CASCADE` |
| description | texto | obligatorio |
| occurred_at | marca de tiempo | por defecto ahora |
| follow_up_date | fecha | opcional |
| done | booleano | por defecto falso; solo tiene sentido con `follow_up_date` |
| from_stage, to_stage | enum | solo en `stage_change` |

**products**

| Campo | Tipo | Reglas |
|---|---|---|
| name | texto | obligatorio, máx. 200, único |
| name_key | texto | el nombre sin distinguir mayúsculas ni espacios de más, con índice único |
| description | texto | opcional |
| unit_price_cents | entero | céntimos de dólar, de 0 a 1.000.000.000 |
| active | booleano | falso si está archivado |

**company_settings**: una sola fila, que crea la migración, con `CHECK (id = 1)`.

| Campo | Tipo | Reglas | Valor de partida |
|---|---|---|---|
| company_name | texto | obligatorio al guardar, máx. 200 | vacío |
| address | texto | opcional, máx. 500, con saltos de línea | vacío |
| email | texto | opcional, email válido, máx. 200 | vacío |
| phone | texto | opcional, máx. 50 | vacío |
| tax_label | texto | opcional, máx. 50 | IVA |
| tax_rate_thousandths | entero | milésimas de punto, de 0 a 100000: 16 % es 16000 | 0 |
| payment_terms_days | entero | de 0 a 365 | 30 |
| quote_prefix, invoice_prefix | texto | de 1 a 10 letras de la A a la Z, cifras o guiones | QT-, INV- |
| updated_at, updated_by | marca de tiempo y FK users | vacíos hasta que alguien guarda | vacío |

**counters**: el último número dado a los presupuestos (`quote`) y a las facturas (`invoice`), que empieza en 0. Todavía no se usa.

| Campo | Tipo | Reglas |
|---|---|---|
| kind | texto | clave primaria |
| last | entero | obligatorio |

Toda actividad tiene `contact_id`, `deal_id` o ambos. SQLite se abre con `PRAGMA foreign_keys = ON` para que funcione la cascada.

## 4. Reglas de negocio

- **Probabilidad por etapa:** Nuevo 10, Cualificado 25, Propuesta 50, Negociación 75, Ganado 100 y Perdido 0. Un acuerdo nuevo toma la de su etapa.
  - Cada cambio de etapa, por arrastre o en el formulario, pone la probabilidad de la nueva etapa.
  - Una probabilidad editada a mano sin cambiar la etapa se guarda tal cual: entero de 0 a 100. Un valor con decimales o fuera de rango se rechaza con el mensaje "La probabilidad debe ser un número entero entre 0 y 100".
  - Si en un mismo guardado cambian la etapa y la probabilidad, se respeta la probabilidad escrita.
- **Ingresos esperados** de un acuerdo: `value × probability / 100`.
- **Acuerdo abierto:** su etapa no es Ganado ni Perdido.
- **Acuerdo retrasado:** está abierto y su `close_date` es anterior a hoy.
- **Cambio de etapa:** crea en la misma transacción una actividad `stage_change` vinculada al acuerdo y a su contacto principal, con la descripción "Movido de Propuesta a Negociación". Al pasar a Ganado o Perdido, `close_date` pasa a ser hoy, salvo que en el mismo guardado se edite también la fecha. Se puede editar después. Al volver a una etapa abierta, la fecha se conserva tal cual.
- **Posición en el pipeline:**
  - Al soltar una tarjeta, el frontend envía la etapa de destino y los IDs de las tarjetas vecinas. El backend calcula `position` como el punto medio entre ellas.
  - Si el hueco se vuelve demasiado pequeño, renumera la columna.
  - Un acuerdo nuevo, o uno que cambia de etapa desde el formulario, va al final de su columna.
- **Contacto principal de un acuerdo:** debe pertenecer a la organización del acuerdo. Un contacto que es contacto principal de algún acuerdo no puede cambiar de organización ni quedarse sin ella; el error dice "Es el contacto principal de N acuerdos de su organización. Cambia antes el contacto de esos acuerdos".
- **Actividad registrada en un acuerdo:** guarda también `contact_id` = contacto principal del acuerdo en ese momento. Si el contacto principal cambia después, las actividades anteriores no se mueven. Una actividad registrada en un contacto solo tiene `contact_id`.
- **Seguimientos:** una actividad con `follow_up_date` y `done = false` es una tarea.
  - Vencida si la fecha es anterior a hoy.
  - Próxima si cae entre hoy y dentro de 7 días.
  - Al marcarla como hecha desaparece del dashboard.
- **Eliminar:**
  - Una organización elimina sus contactos, sus acuerdos y las actividades de todos ellos.
  - Un contacto elimina los acuerdos de los que es contacto principal y las actividades del contacto y de esos acuerdos.
  - Un acuerdo elimina sus actividades.
  - Un documento (presupuesto, factura o factura de proveedor) impide eliminar el acuerdo o la organización de los que depende, y también el contacto o la organización que arrastrarían ese acuerdo. No se elimina nada. Todavía no hay ningún tipo de documento.
  - Antes de confirmar, `GET /api/<tipo>/<id>/delete-impact` devuelve los recuentos que muestra el aviso.
- **Embudo de ventas:** cubre los acuerdos creados en los últimos 12 meses. Un acuerdo llega a una etapa abierta si está en ella o en una posterior, o si su historial de cambios de etapa muestra que pasó por ella. Un acuerdo perdido cuenta hasta la etapa más avanzada que alcanzó.
- **Hoy:** el backend calcula la fecha de hoy con la zona horaria `TZ`. El frontend la pide a `GET /api/today` y nunca usa el reloj del navegador.
- **Líneas de tiempo:** las actividades del registro, de la más reciente a la más antigua por `occurred_at`. La de un contacto incluye las de los acuerdos registradas con ese contacto.

- **Sesión:** la API exige un token de Supabase Auth en todas las rutas salvo `/api/health` y `/api/config`. Comprueba la firma (ES256), el emisor, la audiencia y la caducidad, y saca de él quién es el usuario; nunca de otra parte de la petición. Sin un token válido responde 401, y si Supabase no contesta, 503.
- **Autoría:** crear un registro guarda quién lo hizo en `created_by` y `updated_by`; editarlo o moverlo en el pipeline cambia solo `updated_by`. El cambio de etapa automático lleva el autor de quien movió el acuerdo.
- **Productos:** se archivan y se restauran, nunca se eliminan. Dos productos no pueden tener el mismo nombre, aunque cambien las mayúsculas o los espacios y aunque uno esté archivado; los acentos sí distinguen. Archivar uno ya archivado no cambia nada.
- **Ajustes de la empresa:** hay un único conjunto para todo el equipo, y cualquiera puede cambiarlo. Si dos personas guardan a la vez, queda el último guardado. Ningún prefijo puede empezar por el otro, sin distinguir mayúsculas, para que un presupuesto y una factura nunca compartan número.
- **Presupuestos y facturas** (todavía no existen, pero sus reglas comunes ya están en el código):
  - **Líneas:** hasta 100, cada una con un producto, una descripción propia de hasta 500 caracteres, una cantidad de 0,01 a 99.999,99 y un precio. Solo se puede añadir un producto activo. Cambiar o archivar el producto después no cambia la línea.
  - **Importes:** los calcula siempre el backend, en céntimos enteros. Cada línea se redondea al céntimo, el subtotal suma las líneas redondeadas y el impuesto se calcula una sola vez, sobre el subtotal. Medio céntimo se redondea hacia arriba. El subtotal no pasa de US$ 10.000.000,00.
  - **Números:** el prefijo de Ajustes y al menos cuatro cifras, como QT-0001, sin huecos ni repeticiones. Cada tipo lleva su cuenta, que sigue aunque cambie el prefijo.
  - **PDF y vista previa:** salen de la misma plantilla, en tamaño carta. Lo que escribe una persona aparece siempre como texto plano.
- **Búsqueda global:** encuentra organizaciones, contactos (por nombre completo), acuerdos y productos activos por una parte del nombre, sin distinguir mayúsculas ni acentos. Como mucho 5 de cada tipo, primero los que empiezan por el texto.

## 5. API

Todo en JSON bajo `/api`. Los errores de validación devuelven 422 con un mensaje en español por campo. Un registro inexistente devuelve 404. Eliminar un registro del que depende un documento devuelve 409 con el motivo.

| Método y ruta | Uso |
|---|---|
| `GET /api/health` | comprobación, sin sesión |
| `GET /api/config` | URL y clave pública de Supabase para el navegador, sin sesión |
| `GET /api/me` | id, email y nombre del usuario |
| `GET /api/search?q=` | búsqueda global, agrupada por tipo |
| `GET /api/today` | la fecha de hoy del servidor |
| `GET/POST /api/organizations` | listar con recuentos de contactos y acuerdos / crear |
| `GET/PUT/DELETE /api/organizations/{id}` | detalle con contactos y acuerdos / editar / eliminar |
| `GET/POST /api/contacts` | listar con nombre de la organización / crear |
| `GET/PUT/DELETE /api/contacts/{id}` | detalle con organización, acuerdos y línea de tiempo |
| `GET/POST /api/deals` | listar con organización, contacto, ingresos esperados y si está retrasado / crear |
| `GET/PUT/DELETE /api/deals/{id}` | detalle con línea de tiempo |
| `POST /api/deals/{id}/move` | `{stage, before_id, after_id}`: cambia etapa y posición |
| `GET /api/pipeline` | acuerdos abiertos y los cerrados en los últimos 30 días, por columna y en orden |
| `POST /api/activities`, `PUT/DELETE /api/activities/{id}` | registrar, editar (incluido marcar como hecha) y eliminar |
| `GET /api/{organizations,contacts,deals}/{id}/delete-impact` | recuentos para el aviso de eliminación y, si un documento lo impide, el motivo en `blocked` |
| `GET/POST /api/products` | listar todos, también los archivados / crear |
| `GET/PUT /api/products/{id}` | detalle / editar |
| `POST /api/products/{id}/archive`, `POST /api/products/{id}/restore` | archivar y restaurar |
| `GET/PUT /api/settings` | leer los ajustes de la empresa, con quién los cambió por última vez / guardarlos enteros |
| `GET /api/dashboard` | todas las cifras del dashboard en una llamada |

Los totales del tablero y de cada columna se calculan en el frontend a partir de `/api/pipeline`, para que cambien en cuanto se suelta una tarjeta. La llamada a `move` se hace con actualización optimista: si falla, la tarjeta vuelve a su sitio y aparece un aviso.

## 6. Pantallas

### Mockup elegido

Se eligió el **mockup B, Lienzo abierto** (`docs/mockups/mockup-b-lienzo.html` y su captura `.png`). Los mockups A (Panel clásico) y C (Control denso) se descartan. La aplicación debe parecerse al mockup B. Las secciones de abajo describen cómo hacerlo.

Rasgos del mockup B que hay que conservar:

- Sin barra lateral. La navegación va en una barra superior blanca y redondeada que flota sobre el fondo de página.
- El dashboard empieza con un panel grande: a la izquierda los ingresos esperados en grande, una frase de resumen en Instrument Serif y cuatro cifras pequeñas; a la derecha el gráfico de ingresos ganados por mes, a lo ancho.
- El embudo ocupa todo el ancho, con un bloque de color por etapa cuya altura depende del valor.
- Las columnas del pipeline van teñidas con el color de su etapa, y las tarjetas son blancas.

El cuadro de búsqueda de la barra superior del mockup es la búsqueda global.

### Estructura común

- **Barra superior** blanca, con esquinas redondeadas y sin contorno, separada de los bordes de la página:
  - A la izquierda, el logotipo con la palabra "Accountable". Por debajo de 1280 px queda solo el logotipo.
  - Pestañas de texto: Dashboard, Organizaciones, Contactos, Acuerdos, Pipeline y Productos. La pestaña activa es una pastilla Midnight con texto blanco.
  - A la derecha, el buscador "Buscar en todo". Los resultados salen debajo, agrupados por tipo, y se eligen con el ratón o con flechas y Enter; Escape los cierra.
  - Al final, un círculo Sea Green con las iniciales del usuario. Abre un menú con su nombre, su email, "Ajustes" y "Cerrar sesión".
- **Contenido** sobre el fondo de página `#F0F4F5`, debajo de la barra, con el título de la página y la acción principal a la derecha (por ejemplo "Nuevo acuerdo", botón Sea Green con texto Midnight).
- **Rutas:** `/`, `/organizaciones`, `/organizaciones/:id`, `/contactos`, `/contactos/:id`, `/acuerdos`, `/acuerdos/:id`, `/pipeline`, `/productos`, `/productos/:id` y `/ajustes`. Recargar en cualquier ruta funciona.
- **Ancho:** pensado para pantallas de 1280 px o más. Funciona desde 1024 px.

### Inicio de sesión

- Sin sesión, cualquier dirección muestra un panel centrado con el logotipo, "Inicia sesión", email, contraseña y el botón "Entrar". Al entrar se abre la página pedida.
- Los errores se explican en español, por ejemplo "El email o la contraseña no son correctos.".
- La sesión se conserva al recargar. Si caduca o se cierra en otra pestaña, vuelve esta pantalla con un aviso. Cerrar sesión solo afecta a este navegador.

### Dashboard (`/`)

De arriba abajo:

- **Panel principal**, a todo el ancho:
  - **Izquierda:** "Ingresos esperados del pipeline" en grande y, debajo, "De US$ X en N acuerdos abiertos".
  - Debajo, una frase de resumen en Instrument Serif, generada a partir de los datos (por ejemplo "Diciembre lleva US$ 37.000 ganados. Dos acuerdos en negociación cierran antes de fin de mes.").
  - Debajo, cuatro cifras pequeñas: Ganado este mes, Tasa de éxito de 12 meses (ganados entre ganados más perdidos), Seguimientos vencidos y Acuerdos retrasados. Las dos últimas van en Raspberry cuando son mayores que cero.
  - **Derecha:** gráfico de líneas "Ingresos ganados por mes", con el valor ganado por mes durante 12 meses, en Cerulean con área suave.
- **Embudo de ventas**, a todo el ancho:
  - Un bloque por etapa, de Nuevo a Ganado, en el color de la etapa y con altura proporcional al valor.
  - Cada bloque muestra el nombre de la etapa, el valor y el número de acuerdos.
  - Debajo de cada bloque va el porcentaje de paso desde la etapa anterior.
- **Fila de tres paneles:**
  - **Acuerdos cerrados por mes:** gráfico de barras con ganados (Sea Green) y perdidos (Coral) durante 12 meses.
  - **Seguimientos:**
    - Primero los vencidos, con "Vencido dd/mm" en Raspberry, y luego los próximos 7 días.
    - Cada fila lleva una casilla para marcarla como hecha, la descripción, el contacto o acuerdo enlazado y la fecha.
  - **Actividad reciente:** las últimas 10 actividades, incluidos los cambios de etapa, con icono por tipo y fecha relativa ("hace 2 días").
- Las cifras del dashboard se vuelven a pedir después de cualquier cambio.

### Tablas (Organizaciones, Contactos, Acuerdos y Productos)

- Cada tabla va en un panel blanco con:
  - Un cuadro de búsqueda que filtra por todas las columnas de texto.
  - Encabezados que ordenan al hacer clic (ascendente, descendente), con una flecha que lo indica.
  - Un botón "Nuevo …".
  - En cada fila, iconos de editar y eliminar. Los productos solo tienen el de editar.
- Al hacer clic en una fila se abre el detalle.
- Los números van en JetBrains Mono, alineados a la derecha.
- Si no hay resultados, la tabla dice "No hay resultados para «texto»".
- **Columnas de Organizaciones:** nombre, sector, sitio web, contactos y acuerdos abiertos.
- **Columnas de Contactos:** nombre, cargo, organización, email, teléfono y estado (chip).
  - Encima de la tabla, un filtro segmentado: Todos · Leads · Cualificados · Clientes, con su recuento.
- **Columnas de Acuerdos:** nombre, organización, contacto, etapa (chip del color de la etapa), valor, probabilidad, ingresos esperados y fecha de cierre.
  - Un acuerdo retrasado muestra la fecha en Raspberry con la etiqueta "Retrasado".
- **Columnas de Productos:** nombre, descripción, precio y estado (chip Activo o Archivado).
  - Junto al buscador, la casilla "Mostrar archivados", desmarcada al entrar.

### Detalle

Dos columnas.

- **Izquierda:** los datos del registro en un panel, con botones Editar y Eliminar. Debajo, los registros vinculados:
  - Organización: sus contactos y sus acuerdos.
  - Contacto: su organización y sus acuerdos.
  - Acuerdo: su organización y su contacto.
  - Los datos incluyen "Añadido por", con nombre y fecha, y "Último cambio" si alguien lo ha guardado. Los datos de ejemplo dicen "Datos de ejemplo".
- **Derecha:** en contactos y acuerdos, la línea de tiempo. Arriba de ella, un formulario corto "Registrar actividad" con:
  - Tipo: nota, llamada o email.
  - Descripción.
  - Fecha, por defecto hoy.
  - Fecha de seguimiento opcional.
- **Entradas de la línea de tiempo:** cada una lleva icono, tipo, fecha, quién la añadió y descripción. Si tiene seguimiento, muestra la fecha y una casilla "Hecho". Se puede editar y eliminar desde un menú de la entrada. Los cambios de etapa se muestran como entrada de sistema, sin editar.
- **Detalle de producto:** una sola columna con el precio, el estado, la descripción y la autoría, y los botones Editar y Archivar, o Restaurar si está archivado. Archivar no pide confirmación. No tiene línea de tiempo.
- **Detalle de acuerdo:** valor, ingresos esperados, probabilidad y etapa destacados arriba. Si está retrasado, la etiqueta "Retrasado".

### Pipeline (`/pipeline`)

- **Cabecera:** el título "Pipeline", el valor total abierto, los ingresos esperados abiertos, el número de acuerdos retrasados (en Raspberry) y, a la derecha, el botón "Nuevo acuerdo".
- **Barra de proporción:** debajo de la cabecera, un segmento por etapa abierta en su color y con un ancho proporcional a su valor abierto. Cambia al mover tarjetas.
- **Columnas:** seis. Las cuatro abiertas son más anchas que Ganado y Perdido.
  - Cada columna tiene un fondo teñido con el color de su etapa (alrededor del 20 % de opacidad; 12 % en Ganado y Perdido).
  - La cabecera de la columna muestra el nombre, el número de acuerdos, el valor total y los ingresos esperados.
  - Ganado y Perdido indican "Últimos 30 días", con tarjetas más compactas y sin "Añadir acuerdo".
- **Tarjeta:** blanca, con el nombre del acuerdo, la organización y el contacto, el valor y la fecha de cierre.
  - Si está retrasado, la fecha se sustituye por un chip Raspberry "Retrasado dd/mm". No se usa un borde en un solo lado.
  - Mientras se arrastra, la tarjeta se eleva con una sombra y un leve giro. El hueco donde caerá se muestra como un bloque blanco semitransparente.
  - Al hacer clic se abre el detalle.
- **Arrastre** con dnd-kit:
  - Se puede soltar en cualquier punto de cualquier columna, con un hueco que indica dónde caerá.
  - Funciona también con teclado (sensor de teclado de dnd-kit).
  - Los totales se recalculan al soltar.
- **"+ Añadir acuerdo"**, un botón blanco semitransparente al pie de cada columna abierta, abre el formulario de acuerdo con esa etapa ya fijada.

### Ajustes (`/ajustes`)

- Se abre desde el menú de las iniciales. Es un formulario en la propia página, con un botón "Guardar" y tres grupos: Empresa, Impuesto y pago, y Numeración.
- La tasa se escribe con coma o con punto, `8,875` u `8.875`.
- "Último cambio" muestra quién guardó los ajustes y cuándo, si alguien lo ha hecho.
- Sin nombre de empresa, un aviso con fondo amarillo claro lo pide.
- Al abrirse siempre lee los ajustes más recientes. Después, una recarga de datos en segundo plano no borra lo que se está escribiendo. Mientras guarda, los campos quedan desactivados.

### Formularios y confirmaciones

- **Formularios:** se abren en un diálogo modal, salvo el de Ajustes.
  - Al abrirse, el foco va al primer campo. Escape, "Cancelar" o un clic fuera del diálogo lo cierran sin guardar.
  - Validan antes de enviar y muestran el error debajo del campo.
  - El botón principal dice "Guardar" y el secundario "Cancelar".
  - El precio de un producto se escribe como `1.250,50`, `1250,5` o `49.50`. `1,250.50` se rechaza con un ejemplo, para no confundir los miles con los decimales.
  - En el formulario de acuerdo, al elegir organización se filtran los contactos. La probabilidad se rellena al elegir la etapa.
- **Eliminar:** abre un diálogo "¿Eliminar «nombre»?" con los recuentos de lo que se eliminará en cascada, por ejemplo "También se eliminarán 3 contactos, 2 acuerdos y 14 actividades". El botón "Eliminar" va en Raspberry. Si un documento lo impide, el diálogo dice cuáles, por ejemplo "No se puede eliminar: tiene 2 presupuestos y 1 factura.", y solo se puede cerrar.
- **Avisos breves** (toast) abajo a la derecha tras guardar o eliminar, por ejemplo "Acuerdo guardado".

## 7. Diseño visual

- **Tipografía:**
  - Instrument Sans para títulos y texto.
  - Instrument Serif para un único acento: el saludo o eslogan del dashboard.
  - JetBrains Mono para cifras, importes, fechas en tablas e IDs.
  - Las fuentes se sirven desde el propio proyecto (paquetes `@fontsource`), no desde Google Fonts en tiempo de ejecución, para no depender de otro servicio.
- **Colores:** los de la marca.
  - Midnight `#073B4C` para el texto.
  - Sea Green `#06D6A0` como primario: botón principal con texto Midnight y estado activo.
  - Marigold `#FFC145` y Coral `#F78C6B` como secundarios en gráficos y etapas.
  - Cerulean `#118AB2` para información y enlaces.
  - Raspberry `#EF476F` solo para retrasos, vencidos y eliminar.
  - Sea Green y Marigold se oscurecen cuando se usan en texto pequeño sobre fondo claro.
- **Superficies:**
  - Fondo de página `#F0F4F5`.
  - Paneles blancos con esquinas redondeadas de 18 px, y tarjetas del pipeline de 12 px. Sin contorno y sin sombra, salvo la tarjeta que se está arrastrando (como en el mockup B).
  - Sin bordes en un solo lado, sin línea en la parte superior de la página y con degradados solo, como mucho, en el área bajo la línea del gráfico.
- **Colores de etapa:** Nuevo Sea Green, Cualificado Marigold, Propuesta Coral, Negociación Cerulean, Ganado Midnight y Perdido un gris neutro. Raspberry queda reservado para lo retrasado y lo vencido.
- **Chips de estado del contacto:** Lead en Marigold, Cualificado en Cerulean y Cliente en Sea Green.
- **Tono:** español de negocios sencillo (la regla de tono de la marca aplicada en español). Etiquetas cortas, sin jerga y sin signos de exclamación.
- **Formatos:** fechas `dd/mm/aaaa`. Dinero en formato `es-ES` con la moneda delante para no confundirlo con euros: `US$ 12.500` en tablas y tarjetas, y `US$ 1,2 M` / `US$ 85 k` en las cifras grandes del dashboard, sin céntimos. Los precios de los productos llevan siempre céntimos: `US$ 49,50`. Porcentajes `75 %`.
  - Los campos de fecha de los formularios usan el selector del navegador, que muestra el formato de su idioma (`dd/mm/aaaa` en un Chrome en español).
- **Accesibilidad:** contraste AA para el texto, foco visible, y diálogos y arrastre usables con teclado.

## 8. Datos de ejemplo

`backend/seed.py` crea los datos con fechas relativas a hoy, para que siempre se vean actuales. Usa una semilla aleatoria fija, de modo que cada restablecimiento da lo mismo.

- **12 organizaciones** de sectores variados: Software, Manufactura, Salud, Retail, Logística, Finanzas, Educación y Energía.
- **40 contactos:** unos 15 leads, 12 cualificados y 13 clientes, varios sin organización entre los leads.
- **35 acuerdos:**
  - Todas las etapas abiertas con varias tarjetas.
  - Unos 12 ganados y 6 perdidos repartidos en los últimos 12 meses, con al menos 2 de cada en los últimos 30 días.
  - Varios con cierre previsto en los próximos 3 meses y 4 retrasados.
  - Valores entre US$ 2.000 y US$ 120.000.
- **Unas 90 actividades** de los tres tipos, con un historial de cambios de etapa coherente con la etapa actual de cada acuerdo, para que el embudo tenga sentido. Hay 5 seguimientos vencidos, 5 en los próximos 7 días y algunos ya hechos.
- **12 productos** en `backend/sample_products.py`, con precios que encajan con los acuerdos; 2 están archivados. Una base que ya existía empieza sin productos.
- **Ajustes de una empresa inventada**, Nogal Azul Sistemas, en `backend/sample_company.py`, con IVA del 16 %. Una base que ya existía no los recibe: empieza con los valores de partida (ver §3).

## 9. Pruebas

- **Backend (pytest):**
  - Probabilidad por etapa y probabilidad manual.
  - Validación 0–100.
  - Entrada automática al cambiar de etapa.
  - `close_date` al cerrar.
  - Cálculo de posición.
  - Cascadas, `delete-impact` y documentos que impiden eliminar.
  - Cifras del dashboard sobre datos conocidos.
  - Retrasado, vencido y próximo con una fecha de hoy fijada.
  - El seed llena una base nueva, y el reset sin confirmar no borra nada.
  - Las migraciones dan el mismo esquema que usa el código.
  - Todas las rutas rechazan una petición sin token, y los tokens caducados, de otro proyecto o mal firmados.
  - Autoría y búsqueda global.
  - Productos: nombre único, precios, archivar y restaurar.
  - Líneas, totales, numeración, y PDF y vista previa de los documentos.
  - Ajustes: límites, prefijos que chocan, autor del último cambio y valores de partida.
- **Frontend (Vitest):**
  - Formato de dinero y fechas.
  - Totales de columnas del pipeline.
  - Validación de formularios.
  - Lectura de la tasa del impuesto y página de Ajustes.
  - Editor de líneas, vista previa y descarga de los documentos.
  - Búsqueda y orden en tablas.
  - Inicio y cierre de sesión, sesión caducada y búsqueda global.
- **End-to-end (Playwright con Chrome):**
  - Llegar al dashboard con datos.
  - CRUD en las tres tablas, con persistencia tras recargar.
  - Filtro de contactos.
  - Arrastrar entre columnas y dentro de una columna, comprobando la posición tras recargar, los totales y la probabilidad en la tabla de acuerdos.
  - Añadir un acuerdo desde una columna.
  - Registrar actividad con seguimiento y verla en el dashboard, y marcarla como hecha.
  - Eliminar con el aviso de cascada.
  - Iniciar y cerrar sesión, y ver el autor de un registro con dos usuarios.
  - Buscar desde la barra superior.
  - Añadir, editar, buscar, archivar y restaurar un producto.
  - Cambiar los ajustes de la empresa y verlos con otro usuario.
  - Sin errores en la consola ni peticiones fuera de la máquina.
- Las pruebas unitarias del backend y del frontend deben cubrir al menos el 80 % del código. Las del frontend renderizan las páginas con una API falsa (`frontend/src/test/fakeApi.ts`).
- Cada prueba unitaria tarda menos de 1 segundo en este equipo; si no, falla. En CI no se aplica, porque su máquina es mucho más lenta.
- Las pruebas usan SQLite en un directorio temporal y nunca Supabase. Las end-to-end inician sesión en un Auth falso (`e2e/auth.mjs`) que firma tokens de verdad.
