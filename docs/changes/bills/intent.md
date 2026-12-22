# Intención: facturas de proveedor

## Problema

Accountable lleva el control del dinero que nos deben los clientes, pero no del que debemos nosotros. Nadie puede ver qué facturas de proveedor están sin pagar ni cuándo vencen.

## Resultado propuesto

Una sección Facturas de proveedor registra las facturas que recibe la empresa: el proveedor, el número de factura del propio proveedor, la fecha de la factura, la fecha de vencimiento, el importe antes de impuestos, el impuesto, una categoría y notas. Marcas una factura como pagada cuando la pagas, indicando la fecha en que la pagaste, y una factura introducida por error se puede eliminar. La lista muestra lo que está sin pagar, lo vencido y lo ya pagado, con cada categoría en su propio color, y cada organización muestra sus facturas de proveedor.

Una nueva sección Dinero en el dashboard, debajo de los gráficos de ventas, muestra lo que debemos y cuánto está vencido, una línea de tiempo de las facturas que vencen en los próximos 30 días y el gasto por categoría de cada uno de los últimos 12 meses.

## Restricciones

- El proveedor de una factura es una organización, así que una organización puede ser cliente, proveedor o ambas cosas. Se puede elegir cualquier organización como proveedor, sin ningún campo nuevo que la marque como tal.
- Los importes se guardan en céntimos enteros. El impuesto se introduce tal como aparece en la factura, ya que el de un proveedor puede ser distinto del nuestro. El total es el importe más el impuesto, y lo calcula el backend.
- Todas las cifras del dashboard usan el total de la factura con impuestos incluidos: lo que debemos, lo vencido, la línea de tiempo y el gráfico de gastos. El gráfico de gastos sitúa cada factura en el mes de su fecha de factura, esté pagada o no.
- La fecha de vencimiento es, de partida, 30 días después de la fecha de la factura, y se puede cambiar.
- Las categorías son una lista fija: Software, Contratistas, Viajes, Oficina, Marketing y Otros.
- Una factura está sin pagar o pagada, con la fecha en que se pagó. Al marcarla como pagada se pide esa fecha, con la de hoy ya rellenada. No puede ser futura ni anterior a la fecha de la factura, y se puede cambiar después en el formulario de edición. Marcar una factura como pagada se puede deshacer.
- Una factura sin pagar aparece como vencida cuando ha pasado su fecha de vencimiento. Una factura que vence hoy todavía no está vencida, igual que ocurre con los acuerdos retrasados.
- Una factura se puede eliminar, con la confirmación habitual. Una organización no se puede eliminar mientras tenga facturas de proveedor ([reglas de eliminación](../../spec.md#4-reglas-de-negocio)).
- Un mismo proveedor no puede tener dos facturas con el mismo número.
- Las facturas de proveedor no aparecen en la búsqueda de la barra superior.
- Cada factura registra quién la añadió y quién la modificó por última vez, como cualquier otro registro.
- Los datos de ejemplo incluyen facturas de los últimos 12 meses de un puñado de organizaciones proveedoras añadidas para ello, como un proveedor de software, un contratista y el arrendador de la oficina, con facturas mensuales regulares y algunas grandes de vez en cuando: la mayoría pagadas, algunas sin pagar y unas pocas vencidas, para que todos los paneles y gráficos se vean llenos desde la primera visita.
- Cada prueba unitaria, antigua o nueva, se ejecuta en menos de un segundo en este equipo, porque la CI se ejecuta en una máquina mucho más lenta.
- Sin dependencias nuevas, salvo que el plan justifique alguna.

## No incluido en este cambio

- Órdenes de compra, recibos o aprobación de facturas antes de pagarlas.
- Pagar parte de una factura.
- Adjuntar un escaneo de la factura.
- Facturas recurrentes.
- Asientos contables.

## Criterios de éxito

1. `npm run check` pasa.
2. Una factura de proveedor se puede añadir, editar, marcar como pagada en una fecha elegida, volver a marcar como sin pagar y eliminar.
3. Las cifras del dashboard sobre lo que debemos, lo vencido y lo que vence en los próximos 30 días coinciden con las facturas sin pagar, y el gráfico de gastos coincide con las facturas por mes y categoría.
4. Un número de factura usado dos veces para el mismo proveedor se rechaza, tanto desde la página como desde la API.
5. Una factura sin pagar cuya fecha de vencimiento ha pasado aparece como vencida en la lista y en el dashboard.
6. En una copia nueva con los datos de ejemplo, la sección Facturas de proveedor y la sección Dinero del dashboard están llenas de cifras realistas.
