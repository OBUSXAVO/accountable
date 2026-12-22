# Plan: base común de presupuestos y facturas

> **Para agentes:** usa superpowers:subagent-driven-development o superpowers:executing-plans para seguir este plan tarea a tarea.

**Objetivo:** líneas, totales, numeración, PDF, vista previa y editor de líneas, hechos una vez para que presupuestos y facturas los usen.

**Enfoque:** módulos pequeños en `backend/services/` sin rutas propias, porque cada área pondrá las suyas. El PDF y la vista previa salen de la misma plantilla de Typst: el PDF como archivo y la vista previa como una imagen SVG por página. En el frontend, un editor de líneas y una vista previa que cada formulario incluye.

**Intención:** [`intent.md`](intent.md). Rama: `documents`.

En cada tarea: escribe la prueba, comprueba que falla, implementa, comprueba que pasa y haz un commit. Cada tarea termina con `npm run check:quick` en verde, y la última con `npm run check`.

## Límites para todas las tareas

- **Unidades enteras:** precios e importes en céntimos, cantidades en centésimas (`quantity_hundredths`, 1,5 es `150`) y tasa en milésimas de punto. Nunca coma flotante en un cálculo.
- **Redondeo** de medio hacia arriba: importe `(cantidad * precio + 50) // 100`, impuesto `(subtotal * tasa + 50_000) // 100_000`.
- **Topes:** cantidad de 1 a 9.999.999 centésimas, precio de 0 a `MAX_PRICE_CENTS`, descripción de 1 a 500 caracteres, 100 líneas y subtotal hasta 1.000.000.000 céntimos. Así todo total cabe en un entero de Postgres, incluso con una tasa del 100 %.
- Única dependencia nueva: `typst`. Sin SQL en crudo, salvo la línea de RLS.
- Nada queda a la vista del usuario, y no hay rutas nuevas en la API.

## Casos que se suelen escapar

Cada uno tiene su prueba en la tarea indicada.

1. Un documento ya guardado con un producto que luego se archivó: se puede seguir guardando (tarea 1).
2. Un guardado que falla después de tomar el número: el siguiente recibe ese mismo número (tarea 1).
3. Texto con marcado de Typst o HTML, letras fuera del alfabeto latino y descripciones larguísimas sin espacios: ni error ni texto cortado (tarea 2).
4. Una vista previa lenta que llega después de otra más reciente: se descarta (tarea 3).
5. Una línea a medio escribir: la vista previa conserva la última válida, sin mensajes de error (tarea 3).

## Tarea 1: líneas, totales y numeración

**Archivos:** crea `backend/services/lines.py`, `backend/services/numbers.py`, `backend/migrations/versions/0004_counters.py`, `backend/tests/test_lines.py` y `backend/tests/test_numbers.py`. Modifica `backend/db.py` y `backend/schemas.py`.

**Tabla `counters`:** `kind` (String(20), clave primaria) y `last` (Integer). La migración `0004`, detrás de `0003`, añade las filas `quote` e `invoice` con 0 y activa RLS.

**`schemas.py`:** `LineIn(product_id: int, description: str, quantity_hundredths: int, unit_price_cents: int)`, los dos últimos estrictos, y `Lines`, el tipo de una lista de `LineIn` de hasta 100. Mensajes:

- Cantidad: "La cantidad debe estar entre 0,01 y 99.999,99".
- Precio: el de Productos, desde una función común.
- Demasiadas líneas: "Un documento tiene como máximo 100 líneas".

**`lines.py`:**

```python
def columns(document: Table) -> list[Column]          # id, document_id, position, product_id, description, quantity_hundredths, unit_price_cents
def amount(quantity_hundredths: int, unit_price_cents: int) -> int
def totals(lines: Sequence[Mapping[str, Any]], tax_rate_thousandths: int) -> dict[str, int]  # subtotal_cents, tax_cents, total_cents
def read(conn, table: Table, document_id: int) -> list[dict[str, Any]]   # in order, each with amount_cents
def replace(conn, table: Table, document_id: int, lines: list[LineIn]) -> None
```

- `columns` da las columnas de las tablas `quote_lines` e `invoice_lines`, para que las dos sean iguales.
- `replace` comprueba y sustituye todas las líneas. Un producto que no existe da "Elige un producto" en `lines.N.product_id`. Uno archivado que el documento no tenía ya da "Este producto está archivado". Un subtotal excesivo da "El subtotal no puede pasar de US$ 10.000.000,00" en `lines`.

**`numbers.py`:** `take(conn: Connection, kind: Literal["quote", "invoice"]) -> str` suma uno al contador con `UPDATE ... RETURNING`, que bloquea la fila hasta el final de la transacción, y devuelve el prefijo de Ajustes con al menos cuatro cifras. Se llama en la misma transacción que guarda el documento.

- [ ] `amount(150, 12500) == 18750`, `amount(1, 50) == 1` y `amount(1, 49) == 0`.
- [ ] Tres líneas (1,5 × 125,00; 3 × 49,50; 0,33 × 9,99) dan 187,50 + 148,50 + 3,30 = 339,30, con un impuesto del 8,875 % de 30,11 y un total de 369,41. Sin líneas, todo es 0.
- [ ] Cada tope se acepta y el valor siguiente se rechaza con su mensaje, en `lines.N.campo`.
- [ ] Un producto archivado se rechaza en una línea nueva y se acepta en un documento que ya lo tenía.
- [ ] `replace` conserva el orden y las descripciones propias, y `read` no cambia al editar el producto.
- [ ] Los números salen QT-0001, QT-0002 e INV-0001. Tras 9999 sale QT-10000. Cambiar el prefijo sigue la cuenta. Una transacción deshecha no gasta número.
- [ ] Commit: `Documentos: líneas, totales y numeración`.

## Tarea 2: PDF y vista previa

**Archivos:** crea `backend/services/render.py`, `backend/templates/document.typ`, `backend/fonts/` y `backend/tests/test_render.py`. Modifica `pyproject.toml`, `uv.lock` y `docs/TECH_STACK.md`.

**Tipografías:** Instrument Sans 400 y 600, y JetBrains Mono 400, convertidas a TTF con `fonttools` desde los paquetes `@fontsource` ya instalados, con sus licencias OFL. Typst no lee WOFF2. Ocupan unos 180 kB. `fonttools` no queda como dependencia.

**`render.py`:**

```python
@dataclass(frozen=True)
class View:
    title: str                      # "Presupuesto"
    number: str | None              # None while a draft invoice has none
    stamp: str | None               # "BORRADOR"
    facts: list[tuple[str, str]]    # [("Fecha", "18/12/2026"), ("Válido hasta", "17/01/2027")]
    company: Mapping[str, Any]      # company_name, address, email, phone
    recipient_label: str            # "Preparado para"
    recipient: list[str]
    lines: list[dict[str, Any]]     # as lines.read gives them
    tax_label: str | None
    tax_rate_thousandths: int

def pdf(view: View) -> bytes
def preview(view: View) -> dict[str, Any]     # {"pages": [svg, ...], "lines": [amount_cents, ...], **totals}
def pdf_response(view: View, filename: str) -> Response
```

- Los textos con formato (dinero, cantidades, tasa) se preparan en Python con el mismo aspecto que en la aplicación. La plantilla solo coloca.
- Los datos llegan a la plantilla como JSON en `sys_inputs`. Nada escrito por una persona forma parte del código de la plantilla.
- Página carta, colores de la marca, cabecera de tabla repetida, "Página 1 de 3" y la marca en diagonal, detrás del texto. Sin nombre de empresa o sin impuesto, su hueco no se ve raro.
- Las pruebas leen el texto del PDF con `pypdf`, solo en el grupo `dev`.

- [ ] El PDF contiene los datos de la empresa, el destinatario, las líneas y los tres totales del ejemplo de la tarea 1.
- [ ] `*hola* #let <b> $x$ \` aparece tal cual en el PDF, y el SVG no tiene `<script` ni enlaces externos.
- [ ] Un texto en chino, un emoji y una descripción de 500 caracteres sin espacios no dan error, y la descripción aparece entera.
- [ ] 100 líneas: varias páginas, las 100 en el PDF, la cabecera en cada página y el mismo número de páginas en la vista previa.
- [ ] Con marca, el PDF la contiene. Sin ella, no.
- [ ] 50 documentos generados en 8 hilos llevan cada uno su texto.
- [ ] `pdf_response` devuelve `application/pdf` y un nombre de archivo seguro.
- [ ] Mirar a mano el PDF de 3 y de 100 líneas, y con y sin marca.
- [ ] Commit: `Documentos: PDF y vista previa desde una plantilla`.

## Tarea 3: editor de líneas, vista previa y descarga

**Archivos:** crea `frontend/src/api/documents.ts`, `forms/LinesEditor.tsx`, `forms/lines.ts`, `forms/LinesEditor.test.tsx`, `components/DocumentPreview.tsx` y `components/DocumentPreview.test.tsx`. Modifica `api/client.ts`, `api/client.test.ts`, `forms/fields.tsx`, `forms/fields.test.ts`, `lib/format.ts`, `lib/format.test.ts` y `styles/components.css`.

- **`forms/lines.ts`:** `linesSchema`, para incluir en el esquema de cada formulario, `lineValues(line)` y `toLineInputs(values)`. La cantidad se lee con `parseCents`, porque admite lo mismo que un precio, y se escribe con `quantityText(150)`, que da `1,5`.
- **`LinesEditor({ form, amounts })`:** una tabla con producto, descripción, cantidad, precio e importe. Elegir un producto rellena la descripción con su nombre y el precio. La lista ofrece los activos y, en una línea que ya lo tenía, el archivado con "(archivado)". Botones Subir, Bajar y Quitar en cada línea, y "Añadir línea". Los importes son los del backend, o un guion mientras no haya.
- **`usePreview<T>(path: string, body: T | null)`**, en `api/documents.ts`: `POST` 400 ms después del último cambio. Devuelve la última respuesta válida, y con `null` no pide nada.
- **`DocumentPreview({ preview, title })`:** cada página como `<img>`, para que el SVG no pueda ejecutar nada, con el texto alternativo "Vista previa, página 1 de 2".
- **`download(path: string, filename: string)`**, en `api/client.ts`: comparte con `api()` la sesión, el 401 y los errores.
- **`applyServerError`** reconoce también los campos anidados: con `lines` conocido, pone el mensaje en `lines.0.description`.

- [ ] Elegir un producto rellena la descripción y el precio, y cambiar el precio no toca el producto. Al subir, bajar y quitar, los valores siguen a su línea.
- [ ] `1,5` se envía como `150`. `0`, vacío, `1,255` y `100000` muestran su mensaje bajo su campo.
- [ ] Un 422 en `lines.1.description` sale en la segunda línea.
- [ ] Con cinco cambios seguidos sale una petición. Una respuesta antigua que llega tarde no sustituye a la nueva. Con `null` se conserva la anterior.
- [ ] `download` envía el token, usa el nombre dado y, si falla, muestra el mensaje del servidor. Un 401 cierra la sesión.
- [ ] El editor se usa entero con teclado, y cabe junto a la vista previa a 1280 px. Se comprueba con una página temporal, sin commit.
- [ ] Commit: `Documentos: editor de líneas, vista previa y descarga`.

## Tarea 4: líneas de ejemplo y documentación

**Archivos:** crea `backend/sample_lines.py` y `backend/tests/test_sample_lines.py`. Modifica `docs/spec.md` y `docs/STATUS.md`.

**`lines_for(value: int, products: Sequence[Mapping[str, Any]], variant: int) -> list[LineIn]`:** de 2 a 5 líneas con productos activos que suman exactamente ese valor en dólares. La última ajusta su precio para cuadrar. No usa el generador aleatorio del seed.

- [ ] Para cada acuerdo de ejemplo en Propuesta, Negociación o Ganado, el subtotal es exactamente su valor, con al menos 2 líneas y ningún precio de 0.
- [ ] Las mismas entradas dan lo mismo, y variantes distintas dan líneas distintas.
- [ ] Los demás datos de ejemplo no cambian.
- [ ] `docs/spec.md`: `counters`, reglas de importes, redondeo y numeración, y la plantilla. `docs/STATUS.md`: cómo usa cada área estas piezas. `docs/TECH_STACK.md` al día.
- [ ] `npm run check` pasa. Commit: `Documentos: líneas de ejemplo y documentación`.

## Antes de integrar

- Construir la imagen de Docker y, dentro de ella, generar un PDF con sus tipografías. Arrancarla contra un Postgres desechable en `0003` y comprobar que migra, que `counters` tiene RLS y que 20 transacciones a la vez, con algunas deshechas, dan números seguidos.
- Comparar capturas de todas las páginas antes y después. No debe haber diferencias.
- Revisión según `docs/REVIEW.md`, correcciones y `docs/IMPROVE.md`.

## Lo que no cubre

- Si en Ajustes se pone como prefijo de presupuestos uno que antes fue de facturas, un presupuesto nuevo podría repetir el número de una factura antigua. Hoy Ajustes solo compara los dos prefijos actuales. Se decide en el cambio de facturas, cuando haya números emitidos con los que comparar.
