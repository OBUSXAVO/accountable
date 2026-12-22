# Intención: facturas y pagos

## Problema

Una vez ganado un acuerdo, la facturación ocurre fuera de Accountable. Nadie puede ver qué deben los clientes, qué facturas están vencidas ni quién ha pagado.

## Resultado propuesto

Para un acuerdo ganado puedes crear una factura: eliges productos, fijas cantidades y ajustas la descripción o el precio de cada línea. Un cuadro "Facturar a" indica para quién es, relleno a partir de la organización y el contacto principal del acuerdo, y puedes cambiarlo hasta que se emita la factura. La factura suma sus líneas y aplica el impuesto de Ajustes. Mientras editas, una vista previa en vivo junto al formulario muestra la factura exactamente como la verá el cliente. Cuando está lista, la emites: recibe su número, su fecha de vencimiento sale de las condiciones de pago de Ajustes y puedes descargarla en un PDF igual que la vista previa. Registras los pagos de una factura emitida a medida que llegan, completos o parciales, y la factura muestra una barra con cuánto se ha pagado y cuánto se debe todavía. Las facturas pagadas, vencidas y anuladas llevan una marca clara en la vista previa y en el PDF.

Las facturas tienen el aspecto que quiere la empresa. En Ajustes, una nueva sección Documentos te permite elegir uno de tres diseños de factura, escoger un color de acento y subir el logo de la empresa, con la vista previa de una factura de ejemplo que se actualiza a medida que eliges.

Una sección Facturas lista todas las facturas con su estado y su saldo pendiente, cada acuerdo y cada organización muestra sus facturas, y una nueva sección Dinero en el dashboard, debajo de los gráficos de ventas, muestra lo que deben los clientes, cuánto está vencido y con cuánto retraso (aún sin vencer, de 1 a 30, de 31 a 60, de 61 a 90 y más de 90 días), y los pagos recibidos cada mes durante los últimos 12 meses.

## Restricciones

- Los importes se guardan en céntimos enteros. El importe de una línea es su cantidad por su precio unitario. El impuesto se calcula una sola vez, sobre el subtotal, y se redondea al céntimo más cercano, con los medios céntimos hacia arriba.
- Una factura recibe su número al emitirse, nunca como borrador: el prefijo de factura de Ajustes seguido de una secuencia, como INV-0001, sin huecos ni repeticiones, incluso cuando dos personas emiten facturas en el mismo momento.
- La fecha de vencimiento es la fecha de emisión más las condiciones de pago de Ajustes.
- Una factura está en borrador, emitida, pagada o anulada. Una factura emitida aparece como pagada en parte cuando se ha pagado una parte, y como vencida cuando todavía se debe dinero después de su fecha de vencimiento.
- Solo se puede cambiar o eliminar un borrador. Una factura emitida no cambia nunca. Un error se corrige anulando la factura, que conserva su número y lleva la marca ANULADA en el PDF. Una factura con pagos no se puede anular.
- Solo un acuerdo ganado puede iniciar una factura nueva. Un acuerdo con facturas puede salir igualmente de Ganado, en el tablero o en su formulario, y sus facturas se quedan como están y funcionan como siempre.
- Una factura se emite a nombre de la organización de su acuerdo. El cuadro "Facturar a" del borrador empieza con el nombre de la organización y el nombre y el email del contacto principal, y se puede editar hasta que se emita la factura. Un borrador de un acuerdo sin organización no se puede emitir. Una vez emitida, la factura pertenece a esa organización: aparece en su página e impide eliminarla ([reglas de eliminación](../../spec.md#4-reglas-de-negocio)), aunque la organización del acuerdo cambie después.
- Una línea conserva el nombre y el precio del producto tal como eran cuando se añadió. Todo lo escrito en la factura queda fijado al emitirla: el nombre, la dirección, el email y el teléfono de la empresa, el "Facturar a", las líneas, y el nombre y la tasa del impuesto. Su aspecto, es decir, el diseño, el color de acento y el logo, sigue los Ajustes tal como estén cuando se genera el PDF.
- Un pago tiene una fecha, un importe, un método (transferencia bancaria, tarjeta, cheque, efectivo u otro) y una referencia opcional. Debe ser mayor que cero y no superar lo que todavía se debe. Un pago introducido por error se puede eliminar, y el saldo pendiente vuelve a subir.
- El backend calcula todos los importes y saldos. Nunca se fía de los totales enviados desde el navegador.
- El PDF se genera al descargarlo. Todo lo que se escribe en la factura aparece en el PDF como texto plano, nunca como marcado.
- Cualquier biblioteca de PDF debe instalarse con uv y funcionar en el entorno nativo de Python de Render sin paquetes del sistema.
- Los tres diseños son distintos entre sí, profesionales y legibles impresos. Se comprueba el contraste del color de acento con el blanco, y la página rechaza uno que haga difícil leer el texto.
- El logo es un PNG o JPEG de hasta 1 MB, guardado en la base de datos, ya que el disco de Render no conserva los archivos. El backend comprueba que el archivo sea de verdad una imagen de ese tipo, diga lo que diga su nombre, y rechaza cualquier otra cosa, incluido SVG.
- Los datos de ejemplo incluyen facturas de los acuerdos ganados en los últimos 12 meses, cada una con un importe que coincide con el valor de su acuerdo: la mayoría pagadas, algunas pagadas en parte, algunas vencidas con distinto retraso y unos pocos borradores, para que todos los paneles y gráficos se vean llenos desde la primera visita. La empresa de ejemplo tiene un logo y un diseño elegido.
- Cada prueba unitaria, antigua o nueva, se ejecuta en menos de un segundo en este equipo, porque la CI se ejecuta en una máquina mucho más lenta.
- Sin dependencias nuevas, salvo que el plan justifique alguna.

## No incluido en este cambio

- Notas de crédito o reembolsos.
- Envío de facturas por email, recordatorios de pago, pago en línea o facturas recurrentes.
- Crear una factura a partir de un presupuesto.
- Asientos contables.

## Criterios de éxito

1. `npm run check` pasa.
2. Una factura con tres líneas suma exactamente, impuesto incluido, en la aplicación y en el PDF.
3. Una factura emitida no se puede cambiar, ni desde la página ni desde la API, y su número no cambia nunca. Cambiar después los datos de la empresa en Ajustes no cambia lo que dice.
4. Los pagos bajan el saldo pendiente hasta cero y la factura pasa a pagada. Un pago superior al saldo pendiente se rechaza.
5. Una factura emitida cuya fecha de vencimiento ha pasado aparece como vencida en su página, en la lista y en el dashboard.
6. Los números de factura no tienen huecos ni repeticiones, ni siquiera cuando se emiten dos facturas en el mismo momento.
7. Cada uno de los tres diseños, con cualquier color de acento aceptado y un logo, da un PDF igual que su vista previa.
8. Un archivo que no es PNG ni JPEG se rechaza como logo, aunque se le cambie el nombre para que termine en .png.
9. En una copia nueva con los datos de ejemplo, la sección Facturas, las páginas de los acuerdos y la sección Dinero del dashboard están llenas de cifras realistas.
