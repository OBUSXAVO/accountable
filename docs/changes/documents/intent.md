# Intención: base común de presupuestos y facturas

## Problema

[Presupuestos](../quotes/intent.md) y [facturas](../invoices/intent.md) los construirán dos personas a la vez, y las dos necesitan lo mismo: líneas con productos, impuesto y totales al céntimo, números sin huecos, un PDF y una vista previa igual que el PDF. Si cada una lo hace por su cuenta, un presupuesto y una factura con las mismas líneas podrían dar totales distintos.

## Resultado propuesto

Esas piezas quedan hechas y probadas en `main` una sola vez. Presupuestos y facturas ponen encima sus estados, sus reglas y sus páginas. La aplicación se ve y se comporta igual que hoy, porque todavía no hay ningún documento.

- **Líneas y totales:** el cálculo en el backend y las comprobaciones de cada línea.
- **Editor de líneas:** elegir un producto, que rellena la descripción y el precio, cambiar los dos, fijar la cantidad, y añadir, quitar y ordenar líneas.
- **Numeración:** el siguiente número de cada tipo, con el prefijo de Ajustes.
- **PDF y vista previa:** un único diseño, con los datos de la empresa, el destinatario, las líneas y los totales.
- **Descarga del PDF** con la sesión iniciada.
- **Datos de ejemplo:** una función que crea líneas con los productos de ejemplo que suman exactamente el valor de un acuerdo.

## Restricciones

- **Importes:** en céntimos enteros, sin coma flotante. El impuesto se calcula una sola vez, sobre el subtotal, y se redondea al céntimo más cercano, con los medios céntimos hacia arriba.
- **El backend calcula todos los importes.** El editor enseña los que devuelve el backend, nunca los suyos.
- **Líneas:** la descripción es obligatoria, de hasta 500 caracteres, y el precio va de 0 a US$ 10.000.000,00, como en Productos. Un documento tiene como mucho 100 líneas, y su subtotal no pasa de US$ 10.000.000,00.
- **Productos:** solo se puede añadir un producto activo. La línea guarda su propia descripción y su precio, así que no cambia si después cambia o se archiva el producto.
- **Errores:** cada mensaje sale en su línea y en su campo.
- **Números:** sin huecos ni repeticiones, tampoco cuando dos personas crean documentos a la vez o cuando un guardado falla.
- **PDF:** es igual que la vista previa, y todo lo escrito por una persona aparece como texto plano, nunca como marcado.
- **Varias páginas:** si las líneas no caben, el documento sigue en otra página, con la cabecera de la tabla repetida y el número de página.
- **Despliegue:** funciona en Render sin paquetes del sistema.
- Cada prueba unitaria, antigua o nueva, se ejecuta en menos de un segundo en este equipo.

## Decisiones

- **Cantidades con decimales:** hasta dos, como 1,5 horas de consultoría, y mayores que cero, hasta 99.999,99. El importe de cada línea se redondea al céntimo, y el subtotal suma los importes ya redondeados, para que la suma que ve el cliente cuadre.
- **Tamaño de página:** carta, el habitual en México.
- **Formato del número:** prefijo y al menos cuatro cifras, como QT-0001. Presupuestos y facturas llevan cuentas separadas. Si cambia el prefijo en Ajustes, la cuenta sigue y los documentos anteriores conservan su número.
- **Una dependencia nueva, Typst** (`typst`, licencia Apache 2.0), que genera el PDF y la vista previa desde la misma plantilla. Una prueba dio 2 ms para un documento de 3 líneas y menos de 20 ms para uno de 100, y funcionó en una imagen de Python sin paquetes añadidos. Ocupa 84 MB. WeasyPrint se descarta porque necesita Pango instalado en el sistema. Con una vista previa en HTML y un PDF aparte habría que mantener dos diseños iguales a mano.
- **Vista previa en el servidor:** se actualiza al dejar de escribir un momento. Necesita conexión, como el resto de la aplicación.
- **Lo que cambia de un documento a otro** entra como dato en la plantilla: el título, las fechas, el destinatario y una marca como BORRADOR o ANULADA.

## No incluido en este cambio

- Estados, fechas de validez o vencimiento, pagos, y las tablas y páginas de presupuestos y facturas.
- Los tres diseños, el color de acento y el logo, que son de facturas.
- Descuentos, líneas sin producto o más de una tasa de impuesto.

## Criterios de éxito

1. `npm run check` pasa, y la aplicación se ve igual que antes en todas sus páginas.
2. Tres líneas con decimales y una tasa de 8,875 % suman exactamente lo mismo en la API, en la vista previa y en el PDF.
3. En Postgres, 20 documentos creados a la vez reciben 20 números seguidos, y uno que falla no deja hueco.
4. Un texto como `*hola* #let <b>` aparece tal cual en el PDF y en la vista previa.
5. Un documento de 100 líneas ocupa varias páginas, sin perder ni cortar ninguna línea.
6. Las líneas de ejemplo suman exactamente el valor de cada acuerdo de ejemplo en Propuesta, Negociación y Ganado.
