# Intención: productos

## Problema

Accountable conoce nuestros acuerdos, pero no lo que vendemos. Los precios están en la cabeza de la gente y en emails antiguos, así que lo mismo se ofrece a precios distintos.

## Resultado propuesto

Una sección Productos lista lo que vende la empresa. Cada producto tiene un nombre, una descripción, un precio unitario y un estado, activo o archivado. Cualquier persona del equipo puede añadir, editar, buscar y archivar productos. Es la lista de precios que usarán después los presupuestos y las facturas.

## Restricciones

- Los precios son en dólares con céntimos, como US$ 49,50, y se guardan en céntimos enteros, nunca con decimales. Un precio puede ser cero, pero no negativo.
- El nombre de un producto es obligatorio y único, sin distinguir mayúsculas. También lo comprueba la base de datos, por si dos personas guardan el mismo nombre a la vez.
- Los productos se archivan, no se eliminan. Los archivados están ocultos salvo que elijas verlos, y se pueden restaurar.
- Cada producto registra quién lo añadió y quién lo modificó por última vez, como cualquier otro registro.
- La búsqueda de la barra superior también encuentra productos activos.
- La barra superior sigue cabiendo en una ventana de 1024 px con la nueva pestaña.
- Los datos de ejemplo incluyen alrededor de una docena de productos con precios realistas que encajan con los acuerdos de ejemplo, como licencias, planes de soporte y días de formación, con uno o dos archivados. Los demás datos de ejemplo no cambian.
- Cada prueba unitaria, antigua o nueva, se ejecuta en menos de un segundo en este equipo, porque la CI se ejecuta en una máquina mucho más lenta.
- Sin dependencias nuevas, salvo que el plan justifique alguna.

## Decisiones

- **Página del producto:** cada producto tiene una página propia y sencilla, con sus datos, quién lo añadió, quién lo cambió y los botones Editar y Archivar. No tiene línea de tiempo. Un resultado de la búsqueda abre esta página.
- **Archivados:** la búsqueda de la barra superior no los incluye. Para encontrar o restaurar uno, se activa "Mostrar archivados" en la tabla de Productos.
- **Nombres archivados:** un producto archivado sigue ocupando su nombre, así que al restaurarlo nunca habrá dos iguales.
- **Bases de datos que ya existen:** la migración crea la tabla vacía. Los productos de ejemplo solo llegan a una base nueva o con `npm run seed`.

## No incluido en este cambio

- Usar productos en acuerdos, presupuestos o facturas.
- Existencias, categorías, unidades de medida o variantes.
- Listas de precios por cliente, o descuentos.
- Pasar a céntimos el valor de los acuerdos, que sigue en dólares enteros.

## Criterios de éxito

1. `npm run check` pasa.
2. Un producto se puede añadir, editar, encontrar con la búsqueda, archivar y restaurar.
3. Los precios de los productos se muestran siempre en dólares con céntimos.
4. Dos productos no pueden tener el mismo nombre, aunque cambien las mayúsculas, ni desde la página ni desde la API.
5. En una copia nueva con los datos de ejemplo, la sección Productos se ve llena.
