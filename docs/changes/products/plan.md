# Plan: productos

> **Para agentes:** usa superpowers:subagent-driven-development o superpowers:executing-plans para seguir este plan tarea a tarea.

**Objetivo:** una lista de precios compartida, con productos que se añaden, editan, buscan, archivan y restauran.

**Enfoque:** un registro más, con las mismas capas que organizaciones: tabla, servicio, router, página de lista, página de detalle y formulario. Se cargan todos los productos y la página filtra los archivados, como hacen las demás tablas.

**Intención:** [`intent.md`](intent.md). Rama: `products`, desde `main`.

En cada tarea: escribe la prueba, comprueba que falla, implementa, comprueba que pasa y haz un commit. Cada tarea termina con `npm run check:quick` en verde, y la última con `npm run check`.

## Límites para todas las tareas

- Precios en céntimos enteros, en la columna `unit_price_cents`. Mínimo 0 y máximo 1.000.000.000 (US$ 10.000.000,00), para no desbordar un entero de Postgres.
- Los productos no se eliminan: no hay ruta `DELETE`.
- Los demás datos de ejemplo no cambian.
- Sin dependencias nuevas, sin SQL en crudo (salvo la línea de RLS) y cada prueba unitaria en menos de un segundo.

## Casos que se suelen escapar

Cada uno tiene su prueba en la tarea indicada.

1. Precios escritos a la mexicana, como `1,250.50`: se rechazan con un ejemplo, nunca se guardan como 1,25 (tarea 3).
2. El mismo nombre con otras mayúsculas o espacios de más: cuenta como repetido (tarea 1).
3. Dos personas que guardan el mismo nombre a la vez: la segunda recibe el mensaje del campo, no un error 500 (tarea 1).
4. Editar un producto archivado: sigue archivado (tarea 1).
5. La barra superior a 1024 px y a 1280 px: no se desborda (tarea 4).

## Tarea 1: tabla, reglas y API

**Archivos:** crea `backend/migrations/versions/0002_products.py`, `backend/services/products.py`, `backend/routers/products.py` y `backend/tests/test_products.py`. Modifica `backend/db.py`, `backend/schemas.py`, `backend/main.py`, `backend/tests/conftest.py` y `backend/tests/test_migrations.py`.

**Tabla `products`:** `id`, `name` String(200), `name_key` Text con índice único, `description` Text opcional, `unit_price_cents` Integer, `active` Boolean y las columnas de `_stamps()`. La migración `0002` parte de `0001`, no añade filas y activa RLS en Postgres como la primera.

**Entrada `ProductIn`:** `name` (1 a 200), `description` opcional y `unit_price_cents`, entero estricto. Fuera de rango: "El precio debe estar entre US$ 0,00 y US$ 10.000.000,00".

**Servicio:**

- `name_key(name: str) -> str`: Unicode en NFC, espacios seguidos reducidos a uno y `casefold()`. Los acentos sí distinguen.
- `list_all(conn)`: todos, ordenados por `name_key`.
- `get(conn, product_id)`: con `created_by_name` y `updated_by_name`. Si no existe, 404 "Producto no encontrado".
- `create(conn, data, author)` y `update_one(conn, product_id, data, author)`: capturan el `IntegrityError` del índice único y lanzan `FieldError("name", "Ya hay un producto con ese nombre")`. No se consulta antes: el índice decide, también con dos guardados a la vez.
- `set_active(conn, product_id, active: bool, author)`: si ya está así, no cambia nada, tampoco el autor.

**Rutas:** `GET/POST /api/products`, `GET/PUT /api/products/{id}`, `POST /api/products/{id}/archive` y `POST /api/products/{id}/restore`. Las dos últimas devuelven el producto.

**Pruebas:** añade `Factory.product(name="Licencia", unit_price_cents=4950, **extra)`.

- [ ] Crear, leer y editar conserva `4950` como entero, y `active` empieza en `true`.
- [ ] `"licencia"` y `"  LICENCIA "` tras `"Licencia"` dan 422 en `name`, al crear y al editar; también si el primero está archivado. `"Formación"` y `"Formacion"` conviven.
- [ ] Guardar un producto sin cambiarle el nombre funciona.
- [ ] `-1`, `49.5`, `true` y `1000000001` dan 422 en `unit_price_cents`; `0` se acepta. Un nombre de solo espacios da 422 en `name`.
- [ ] Archivar y restaurar cambian `active` y firman con quien lo hace. Repetirlo con otro usuario no cambia el autor. Editar uno archivado lo deja archivado.
- [ ] `DELETE /api/products/1` responde 405.
- [ ] Una base en la revisión `0001` pasa a la última con `upgrade(conn) is False` y la tabla `products` vacía.
- [ ] Commit: `Productos: tabla, reglas y API`.

`test_auth.py` y la prueba del esquema ya cubren solas las rutas y la tabla nuevas.

## Tarea 2: datos de ejemplo y búsqueda

**Archivos:** crea `backend/sample_products.py`. Modifica `backend/seed.py`, `backend/services/search.py`, `backend/tests/test_seed.py` y `backend/tests/test_search.py`.

- `sample_products.fill(conn: Connection, today: date) -> None`: inserta la lista fija sin recibir el generador aleatorio, y así el resto de los datos no puede cambiar. `seed.fill()` lo llama al final. Los productos no tienen autor y sus fechas son relativas a hoy: el primero hace 300 días y cada uno 20 días después del anterior.
- La búsqueda devuelve además `products`, con `id` y `name`, solo de los activos y con las mismas reglas.

| Producto | Precio | |
|---|---|---|
| Licencia estándar, por usuario y año | 480,00 | |
| Licencia corporativa, por sede y año | 9.600,00 | |
| Usuario adicional, por mes | 49,50 | |
| Plan de soporte anual | 3.600,00 | |
| Plan de soporte prioritario | 7.800,00 | |
| Día de formación presencial | 1.250,00 | |
| Día de formación en línea | 850,00 | |
| Migración de datos, por sistema | 4.500,00 | |
| Instalación y configuración | 2.400,00 | |
| Hora de consultoría | 125,00 | |
| Impresora de etiquetas | 289,95 | archivado |
| Paquete inicial de telefonía | 1.990,00 | archivado |

Cada uno lleva una descripción de una frase, salvo "Instalación y configuración", que va sin ella.

- [ ] Una base nueva tiene 12 productos, 2 archivados, y un reset los deja iguales (añade `products` a `counts()` y `dump()`).
- [ ] La búsqueda `"formacion"` encuentra "Formación básica"; si se archiva, ya no.
- [ ] Commit: `Productos: datos de ejemplo y búsqueda`.

## Tarea 3: importes con céntimos en el frontend

**Archivos:** `frontend/src/lib/format.ts` y `format.test.ts`. Lo usarán después presupuestos, facturas y cuentas por pagar.

- `moneyCents(cents: number): string`: `4950` da `US$ 49,50`, `125000` da `US$ 1.250,00` y `0` da `US$ 0,00`.
- `centsText(cents: number): string`: para rellenar un campo, `125050` da `1250,50`.
- `parseCents(text: string): number | null`:

| Entrada | Resultado |
|---|---|
| `49,50`, `49.50` | 4950 |
| `49,5` | 4950 |
| `1250`, `1.250`, `1 250` | 125000 |
| `1.250,50` | 125050 |
| `1,250`, `1,250.50`, `49,505`, `-5`, `abc`, vacío | `null` |

Un punto seguido de grupos de tres cifras separa miles, igual que en el valor de los acuerdos. El cálculo se hace con las cifras del texto, sin pasar por decimales.

- [ ] Una prueba por fila de la tabla y por ejemplo, y `parseCents(centsText(n)) === n` para 0, 5, 4950 y 1000000000.
- [ ] Commit: `Formato y lectura de importes con céntimos`.

## Tarea 4: páginas de Productos

**Archivos:** crea `frontend/src/api/products.ts`, `forms/ProductForm.tsx`, `pages/ProductsPage.tsx`, `pages/ProductDetailPage.tsx` y `pages/ProductsPage.test.tsx`. Modifica `api/queries.ts`, `api/types.ts`, `App.tsx`, `components/TopBar.tsx`, `components/GlobalSearch.tsx`, `components/Icon.tsx`, `styles/components.css`, `test/fakeApi.ts` y `test/data.ts`.

**Datos:** `api/products.ts` tiene los tipos `Product`, `ProductDetail` (con `Authored`) y `ProductInput`, y `useProducts`, `useProduct(id)`, `useSaveProduct` y `useSetProductActive`. `queries.ts` exporta `useSave` y `useRefreshAll`. En `types.ts`, `SearchKind = RecordKind | 'products'` y `SearchResults` usa `SearchKind`, para que buscar un producto no obligue a poder eliminarlo.

**Lista (`/productos`):** columnas Nombre, Descripción, Precio y Estado (chip "Activo" o "Archivado"). Encima, la casilla "Mostrar archivados", desmarcada al entrar. Cada fila tiene Editar y abre el detalle.

**Detalle (`/productos/:id`):** datos, autoría y los botones Editar y Archivar, o Restaurar si está archivado. Archivar no pide confirmación, porque se deshace. Avisos: "Producto guardado", "Producto archivado" y "Producto restaurado".

**Formulario:** Nombre, Precio (US$) y Descripción. Error del precio: "Escribe el precio, por ejemplo 1.250,50".

**Barra superior:** pestaña Productos al final, y grupo Productos en la búsqueda. Según mis cálculos, la pestaña no cabe a 1024 px. El ajuste actual para ventanas estrechas pasa de 1200 a 1279 px y además oculta la palabra "Accountable", dejando el logotipo; el enlace conserva su `aria-label`.

**API falsa:** `read()` tiene complejidad 14 de 15, así que sus ramas de detalle pasan antes a una tabla `Record<string, (id: number) => unknown>`, sin cambiar las respuestas.

- [ ] La lista oculta los archivados, los muestra con la casilla y enseña `US$ 49,50`.
- [ ] El formulario envía `unit_price_cents: 4950` al escribir `49,50`, y rechaza `1,250.50` sin enviar nada.
- [ ] Un 422 del servidor en `name` sale debajo del campo.
- [ ] Archivar y restaurar llaman a su ruta y cambian el botón. Un id que no existe muestra "Este producto" no encontrado.
- [ ] Un resultado de producto en la búsqueda abre su página.
- [ ] Commit: `Productos: lista, detalle, formulario y búsqueda`.

## Tarea 5: pruebas end-to-end y documentación

**Archivos:** crea `e2e/10-products.spec.ts`. Modifica `e2e/01-dashboard.spec.ts`, `e2e/09-search.spec.ts`, `docs/spec.md` y `docs/STATUS.md`.

- [ ] Recorrido completo: añadir, recargar, editar, encontrar desde la barra superior, archivar, comprobar que la búsqueda ya no lo encuentra, y restaurar.
- [ ] `/productos` y `/productos/1` sobreviven a una recarga.
- [ ] La barra superior no se desborda a 1024 px ni a 1280 px.
- [ ] `docs/spec.md`: secciones, modelo de datos, reglas, API, pantallas, formato con céntimos, datos de ejemplo y pruebas. `docs/STATUS.md` al día.
- [ ] `npm run check` pasa. Commit: `Productos: pruebas end-to-end y documentación`.

## Antes de integrar

- Revisión según `docs/REVIEW.md`, correcciones y `docs/IMPROVE.md`.
- Como cambia el esquema: construir la imagen de Docker y arrancarla contra un Postgres desechable que ya esté en `0001`. Comprobar que migra, que la tabla empieza vacía, que tiene RLS y que un nombre repetido da 422.
- La migración llega a tu Supabase la primera vez que arranques esta versión con esa base, o al desplegarla en Render.
