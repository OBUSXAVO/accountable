# Plan: ajustes de la empresa

> **Para agentes:** usa superpowers:subagent-driven-development o superpowers:executing-plans para seguir este plan tarea a tarea.

**Objetivo:** una página Ajustes con los datos de la empresa que usarán los presupuestos y las facturas.

**Enfoque:** una tabla con una sola fila, que crea la migración. La API la lee y la guarda entera, y la página es un formulario. Si dos personas guardan a la vez, queda el último guardado, como en los demás registros.

**Intención:** [`intent.md`](intent.md). Rama: `company-settings`, desde `main` **después de integrar `products`**, porque su migración va detrás.

En cada tarea: escribe la prueba, comprueba que falla, implementa, comprueba que pasa y haz un commit. Cada tarea termina con `npm run check:quick` en verde, y la última con `npm run check`.

## Límites para todas las tareas

- La tasa se guarda y viaja en milésimas de punto, como entero: 16 % es `16000` y 8,875 % es `8875`. Va de 0 a 100000.
- Días de pago: entero de 0 a 365. Prefijos: `[A-Za-z0-9-]`, de 1 a 10 caracteres, guardados tal como se escriben.
- Una base que ya existe nunca recibe la empresa inventada.
- Sin dependencias nuevas, sin SQL en crudo (salvo la línea de RLS) y cada prueba unitaria en menos de un segundo.

## Casos que se suelen escapar

Cada uno tiene su prueba en la tarea indicada.

1. Prefijos que chocan sin ser iguales, como `QT-` y `qt-2`: se rechazan (tarea 1).
2. La tasa escrita con coma o con punto, `8,875` y `8.875`: las dos valen (tarea 2).
3. Una recarga de datos mientras alguien escribe: no borra lo escrito (tarea 2).
4. Textos más largos que su columna: dan un mensaje en el campo, no un error 500 en Postgres (tarea 1).
5. Una dirección de varias líneas: conserva sus saltos de línea (tarea 3).

## Tarea 1: tabla, reglas, API y empresa de ejemplo

**Archivos:** crea `backend/migrations/versions/0003_company_settings.py`, `backend/services/settings.py`, `backend/routers/settings.py`, `backend/sample_company.py` y `backend/tests/test_settings.py`. Modifica `backend/db.py`, `backend/schemas.py`, `backend/main.py`, `backend/seed.py`, `backend/tests/test_seed.py` y `backend/tests/test_migrations.py`.

**Tabla `company_settings`:**

| Columna | Tipo | Valor de partida |
|---|---|---|
| id | Integer, con `CHECK (id = 1)` | 1 |
| company_name | String(200), opcional | vacío |
| address | Text, opcional | vacío |
| email | String(200), opcional | vacío |
| phone | String(50), opcional | vacío |
| tax_label | String(50), opcional | IVA |
| tax_rate_thousandths | Integer | 0 |
| payment_terms_days | Integer | 30 |
| quote_prefix, invoice_prefix | String(10) | QT-, INV- |
| updated_at, updated_by | DateTime y FK a `users`, opcionales | vacío |

`updated_at` vacío significa que nadie ha guardado los ajustes. La migración `0003` parte de `0002`, inserta la fila con esos valores y activa RLS en Postgres.

**Entrada `SettingsIn`:** todos los campos. `company_name`, la tasa, los días y los dos prefijos son obligatorios. Los textos vacíos opcionales se guardan como `null`, el email se comprueba con `EMAIL_RE`, cada texto respeta el largo de su columna y la dirección admite hasta 500 caracteres. Mensajes:

- Tasa: "La tasa debe estar entre 0 y 100 %, con hasta tres decimales".
- Días: "Escribe un número entero de días, de 0 a 365".
- Prefijo: "Usa de 1 a 10 letras sin acentos, cifras o guiones".
- Choque, en `invoice_prefix`: "Choca con el prefijo de presupuesto: ninguno puede empezar por el otro".

**Servicio:** `get(conn) -> dict`, con `updated_by_name`, y `save(conn, data: SettingsIn, author: str) -> dict`. El choque se comprueba en el servicio con `FieldError`, porque depende de dos campos.

**Rutas:** `GET /api/settings` y `PUT /api/settings`.

**Empresa de ejemplo:** `sample_company.fill(conn: Connection) -> None` actualiza la fila, sin autor ni fecha de cambio, y `seed.fill()` la llama al final. Datos: Nogal Azul Sistemas; "Avenida de Ejemplo 120, piso 4", "Colonia Centro" y "06000 Ciudad de México" en tres líneas; `facturacion@nogalazul.example`; `+52 55 0000 0000`; IVA del 16 %; 30 días; QT- e INV-. El dominio `.example` está reservado para ejemplos.

**Aviso del reset:** "Esto borra los datos y los ajustes de empresa de todo el equipo en {servidor}, base {base}."

- [ ] Una base vacía ya migrada devuelve los valores de partida, con `company_name` y `updated_by_name` en `null`.
- [ ] Guardar devuelve lo guardado, otro usuario ve lo mismo y `updated_by_name` es quien guardó.
- [ ] `8875` y los extremos `0` y `100000` se conservan exactos. `150000`, `-1`, `8.5` y `true` dan 422 en la tasa.
- [ ] `400`, `-1` y `30.5` días dan 422. `0` y `365` se aceptan.
- [ ] Chocan `INV-` con `inv-`, `QT-` con `qt-2` y `A1` con `A`. No chocan `QT-` e `INV-`. Se rechazan el prefijo vacío, `QT_`, `Ñ-` y uno de 11 caracteres. `Qt-` se guarda sin cambiar las mayúsculas.
- [ ] Un nombre de empresa de solo espacios, o de 201 caracteres, da 422 en `company_name`.
- [ ] Una base nueva tiene la empresa de ejemplo, y un reset la vuelve a poner después de cambiarla.
- [ ] Una base en la revisión `0002` pasa a la última con los valores de partida, sin la empresa inventada.
- [ ] El aviso del reset menciona los ajustes.
- [ ] Commit: `Ajustes: tabla, reglas, API y empresa de ejemplo`.

## Tarea 2: página Ajustes

**Archivos:** crea `frontend/src/api/settings.ts`, `lib/rate.ts`, `lib/rate.test.ts`, `pages/SettingsPage.tsx` y `pages/SettingsPage.test.tsx`. Modifica `App.tsx`, `components/UserMenu.tsx`, `styles/pages.css`, `test/fakeApi.ts` y `test/data.ts`.

**Datos:** `api/settings.ts` tiene los tipos `CompanySettings` y `SettingsInput`, y `useSettings` y `useSaveSettings`, que usa `useRefreshAll`.

**Tasa:** `parseRate(text: string): number | null` y `rateText(thousandths: number): string`.

| Entrada de `parseRate` | Resultado |
|---|---|
| `16` | 16000 |
| `8,875`, `8.875` | 8875 |
| `0`, `100` | 0, 100000 |
| `8,8755`, `150`, `-1`, `abc`, vacío | `null` |

`rateText(8875)` da `8,875` y `rateText(16000)` da `16`.

**Página (`/ajustes`):** título "Ajustes" y un panel con tres grupos y el botón "Guardar".

- **Empresa:** Nombre de la empresa, Dirección, Email y Teléfono.
- **Impuesto y pago:** Nombre del impuesto, Tasa (%) y Días para pagar.
- **Numeración:** Prefijo de presupuestos y Prefijo de facturas.

Si alguien los ha guardado, muestra "Último cambio" con nombre y fecha. Si falta el nombre de la empresa, un aviso dice "Escribe el nombre de la empresa. Aparecerá en tus presupuestos y facturas.". El aviso no usa Raspberry, reservado para retrasos y eliminar. La página repite las comprobaciones del backend, incluido el choque de prefijos, y al guardar avisa con "Ajustes guardados".

El formulario se rellena al cargar y tras un guardado correcto, nunca por una recarga de datos en segundo plano.

**Menú de las iniciales:** enlace "Ajustes" encima de "Cerrar sesión", con el mismo aspecto. Al pulsarlo, el menú se cierra.

- [ ] Una prueba por fila de la tabla de tasas y por ejemplo de `rateText`.
- [ ] La página muestra los valores cargados, y guardar `8,875` envía `tax_rate_thousandths: 8875`.
- [ ] Una tasa de `150`, `400` días y los prefijos `INV-` e `inv-` muestran su mensaje sin enviar nada.
- [ ] Un 422 del servidor sale debajo de su campo.
- [ ] El aviso aparece sin nombre de empresa y desaparece tras guardarlo. "Último cambio" solo sale si alguien ha guardado.
- [ ] Una recarga de `['settings']` con otros valores no cambia lo que se está escribiendo.
- [ ] El menú abre Ajustes y se cierra.
- [ ] Commit: `Ajustes: página y enlace en el menú`.

## Tarea 3: pruebas end-to-end y documentación

**Archivos:** crea `e2e/11-settings.spec.ts`. Modifica `e2e/01-dashboard.spec.ts`, `docs/spec.md` y `docs/STATUS.md`.

- [ ] Ana abre Ajustes desde el menú, ve la empresa de ejemplo, cambia la tasa a `8,875` y la dirección a dos líneas, y guarda. Tras recargar siguen igual. Luis entra y ve los mismos valores y a Ana en "Último cambio".
- [ ] `/ajustes` sobrevive a una recarga.
- [ ] `docs/spec.md`: qué es, modelo de datos, reglas, API, menú, pantalla, datos de ejemplo, aviso del reset y pruebas. `docs/STATUS.md` al día, con un aviso para rellenar los ajustes en la base del equipo.
- [ ] `npm run check` pasa. Commit: `Ajustes: pruebas end-to-end y documentación`.

## Antes de integrar

- Revisión según `docs/REVIEW.md`, correcciones y `docs/IMPROVE.md`.
- Como cambia el esquema: construir la imagen de Docker y arrancarla contra un Postgres desechable que ya esté en `0002`. Comprobar que migra, que hay una sola fila con los valores de partida, que la tabla tiene RLS y que se puede guardar.

## Lo que tienes que hacer tú

- Después de desplegar, abrir Ajustes y rellenar los datos reales de la empresa y la tasa del impuesto, que empieza en 0.
