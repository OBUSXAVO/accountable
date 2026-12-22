# Intención: presupuestos

## Problema

Acordamos los precios con los clientes en emails y hojas de cálculo. Nada vincula un presupuesto con su acuerdo, y nadie puede ver qué se ofreció ni si el cliente lo aceptó.

## Resultado propuesto

En cualquier acuerdo abierto puedes crear un presupuesto: eliges productos, fijas cantidades y ajustas la descripción o el precio de cada línea. El presupuesto suma sus líneas, aplica el impuesto de Ajustes y muestra el total. Mientras editas, una vista previa en vivo junto al formulario muestra el presupuesto exactamente como lo verá el cliente. Cuando está listo, lo marcas como enviado y lo descargas en un PDF igual que la vista previa, con los datos de la empresa de Ajustes y la marca de Accountable. Cuando el cliente dice que sí, lo marcas como aceptado, y el acuerdo pasa a Ganado con el valor del presupuesto. Una sección Presupuestos lista todos los presupuestos con su estado, con el valor total de los presupuestos de cada estado en la parte superior, y cada acuerdo y cada organización muestra sus presupuestos.

## Restricciones

- Los importes se guardan en céntimos enteros. El importe de una línea es su cantidad por su precio unitario. El impuesto se calcula una sola vez, sobre el subtotal, y se redondea al céntimo más cercano, con los medios céntimos hacia arriba.
- El número de un presupuesto es el prefijo de presupuesto de Ajustes seguido de una secuencia, como QT-0001, y se asigna al crear el presupuesto, sin huecos ni repeticiones.
- Un presupuesto es válido durante 30 días desde su creación, salvo que cambies la fecha.
- Un presupuesto está en borrador, enviado, aceptado o rechazado. Un presupuesto enviado aparece como caducado una vez pasada su fecha de validez. Solo se puede cambiar un borrador. Para cambiar un presupuesto enviado, lo copias a un borrador nuevo.
- Una línea conserva el nombre y el precio del producto tal como eran cuando se añadió, así que un cambio posterior en el producto no cambia el presupuesto. El presupuesto conserva el nombre y la tasa del impuesto tal como eran cuando se envió.
- Solo se pueden añadir a un presupuesto productos activos.
- Aceptar un presupuesto mueve su acuerdo a Ganado con las mismas reglas que arrastrarlo en el tablero, con la entrada en la línea de tiempo y quién lo movió, y fija el valor del acuerdo en el subtotal del presupuesto, antes de impuestos, redondeado al dólar más cercano. Un acuerdo solo puede tener un presupuesto aceptado.
- El backend calcula todos los importes. Nunca se fía de los totales enviados desde el navegador.
- El PDF se genera al descargarlo. Todo lo que se escribe en el presupuesto aparece en el PDF como texto plano, nunca como marcado.
- Cualquier biblioteca de PDF debe instalarse con uv y funcionar en el entorno nativo de Python de Render sin paquetes del sistema.
- Los datos de ejemplo incluyen presupuestos, creados con los productos de ejemplo, en los acuerdos en Propuesta y Negociación: algunos borradores, algunos enviados, uno o dos caducados y uno rechazado. Cada acuerdo ganado en los últimos tres meses tiene un presupuesto aceptado que coincide con su valor. Las listas y los paneles se ven llenos desde la primera visita.
- Cada prueba unitaria, antigua o nueva, se ejecuta en menos de un segundo en este equipo, porque la CI se ejecuta en una máquina mucho más lenta.
- Sin dependencias nuevas, salvo que el plan justifique alguna.

## Decisiones

- **Cambios de estado:** los estados solo avanzan. Un borrador se puede enviar o rechazar, y un presupuesto enviado se puede aceptar o rechazar. Nada retrocede, así que un error se corrige copiando el presupuesto. Un presupuesto enviado que ha pasado su fecha de validez todavía se puede aceptar o rechazar, porque es el equipo quien decide si respeta un sí tardío.
- **Los presupuestos y la etapa del acuerdo:** un presupuesto solo se puede crear, enviar o aceptar mientras su acuerdo está abierto, así que aceptar un presupuesto es siempre lo que gana el acuerdo. Un acuerdo arrastrado antes a Ganado ya no puede aceptar uno de sus presupuestos. Aceptar un presupuesto marca como rechazados, en el mismo guardado, los demás presupuestos enviados del acuerdo, y sus borradores siguen siendo borradores. Si un acuerdo ganado se arrastra de vuelta a una etapa abierta, su presupuesto aceptado sigue aceptado, así que ese acuerdo no puede aceptar otro.
- **Sin eliminación:** los presupuestos no se pueden eliminar nunca, para que sus números no tengan huecos. Un borrador que ya no se quiere se marca como rechazado. Un presupuesto retiene su acuerdo ([reglas de eliminación](../../spec.md#4-reglas-de-negocio)), así que un acuerdo con presupuestos no se puede eliminar.
- **Preparado para:** un presupuesto muestra para quién es: el nombre de la organización del acuerdo, y el nombre y el email de su contacto principal. Como el impuesto, estos datos quedan fijados cuando se envía el presupuesto, y hasta entonces siguen al acuerdo. Un presupuesto no se puede enviar mientras su acuerdo no tenga organización.
- **Totales por estado:** los totales de la parte superior de la sección Presupuestos cuentan el valor de cada presupuesto, su subtotal antes de impuestos, igual que el valor de un acuerdo.
- **PDF de un borrador:** cualquier presupuesto se puede descargar en PDF. El PDF de un borrador lleva la marca Borrador.
- **Copiar:** una copia es un borrador nuevo en el mismo acuerdo, con un número nuevo, una fecha de validez 30 días después del día en que se hace y las mismas líneas que el original, nombres y precios incluidos. El original no cambia.
- **Línea de tiempo:** enviar, aceptar o rechazar un presupuesto no añade ninguna entrada propia a la línea de tiempo. Solo lo hace el paso del acuerdo a Ganado, como cualquier cambio de etapa.

## No incluido en este cambio

- Enviar presupuestos por email, o una página donde el cliente los acepte en línea.
- Descuentos, o más de una tasa de impuesto.
- Convertir un presupuesto en factura.
- Una dirección del cliente en los presupuestos, que necesitaría direcciones en las organizaciones, o un cuadro de notas en los presupuestos.
- Encontrar presupuestos con el cuadro de búsqueda de la barra superior.

## Criterios de éxito

1. `npm run check` pasa.
2. Un presupuesto con tres líneas suma exactamente, impuesto incluido, en la aplicación y en el PDF.
3. Un presupuesto enviado no se puede cambiar, ni desde la página ni desde la API.
4. Aceptar un presupuesto mueve el acuerdo a Ganado con el valor del presupuesto, y la línea de tiempo del acuerdo muestra quién lo movió.
5. El PDF se descarga, es igual que la vista previa y muestra los datos de la empresa, las líneas y los totales.
6. En una copia nueva con los datos de ejemplo, la sección Presupuestos y las páginas de los acuerdos están llenas de presupuestos realistas.
