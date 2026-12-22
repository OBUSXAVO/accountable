# Intención: preparar el código para los documentos

## Problema

Tres personas van a trabajar a la vez, cada una en su worktree, en [presupuestos](../quotes/intent.md), [facturas](../invoices/intent.md) y [facturas de proveedor](../bills/intent.md). Las tres necesitan cambiar las mismas partes del código: cómo se elimina un registro, la barra superior, las tablas y el dashboard. Si cada una lo hace por su cuenta, habrá tres versiones de lo mismo y conflictos al integrar.

## Resultado propuesto

Esas partes quedan listas en `main` antes de empezar, de modo que cada persona añade lo suyo casi siempre en archivos propios. La aplicación se ve y se comporta igual que hoy: lo nuevo aparece cuando llegue el primer documento.

| Cambio compartido | Presupuestos | Facturas | Facturas de proveedor |
|---|---|---|---|
| Un documento impide eliminar aquello de lo que depende | sí | sí | sí |
| Sitio en la barra superior para las secciones nuevas | sí | sí | sí |
| Etiquetas de estado, filtro por estado y acciones propias en las tablas | sí | sí | sí |
| Paneles de documentos en las páginas de detalle | sí | sí | sí |
| Sección Dinero en el dashboard | no | sí | sí |

## Restricciones

- **Mismo comportamiento:** ninguna pantalla, ruta ni respuesta actual de la API cambia, salvo que la respuesta con los recuentos de eliminación puede ganar un campo. Las pruebas actuales siguen pasando sin cambiar lo que comprueban.
- **Qué bloquea:** un presupuesto, una factura o una factura de proveedor impide eliminar el acuerdo, el contacto o la organización de los que depende, sea cual sea su estado, también en borrador o pagada. Lo demás se sigue eliminando en cascada.
- **El bloqueo sigue la cascada:** si al eliminar una organización o un contacto se eliminaría un acuerdo con presupuestos, tampoco se puede eliminar esa organización ni ese contacto. No se elimina nada a medias.
- **El bloqueo se explica:** el diálogo de eliminar dice qué lo impide, por ejemplo "No se puede eliminar: tiene 2 presupuestos y 1 factura.", y no deja continuar. La API responde 409 con el mismo mensaje.
- **El bloqueo no se puede esquivar:** la base de datos también lo impide, aunque alguien cree un documento mientras otra persona elimina el acuerdo.
- **Cada área en sus archivos:** cada documento declara qué bloquea y trae sus propias consultas para los paneles de detalle y para la sección Dinero, sin ampliar las que ya existen.
- Solo se prepara lo que necesitan al menos dos de los tres cambios.
- Cada prueba unitaria, antigua o nueva, se ejecuta en menos de un segundo en este equipo.
- Sin dependencias nuevas ni migraciones.

## Decisiones

- **Barra superior:** no caben tres pestañas más a 1024 px. Las secciones nuevas irán en un menú "Dinero", después de Productos, con Presupuestos, Facturas y Facturas de proveedor. El menú no aparece mientras no tenga ninguna sección.
- **Sección Dinero:** irá debajo de los gráficos de ventas, con un bloque para lo que nos deben y otro para lo que debemos. Cada bloque llega con su cambio, y la sección no aparece mientras esté vacía.
- **Orden de integración:** presupuestos, facturas y facturas de proveedor. Quien integra después pone su migración detrás de la última de `main`, porque dos migraciones que parten de la misma impiden arrancar.
- **Acuerdos sin organización:** las intenciones de presupuestos y facturas los mencionan, pero no pueden existir, porque la organización de un acuerdo es obligatoria. Este cambio quita esas dos frases.

## No incluido en este cambio

- Lo que comparten solo presupuestos y facturas: líneas, impuesto y totales, numeración sin huecos, PDF y vista previa. Es el cambio siguiente, y también va antes de los tres worktrees.
- Las tablas, páginas y datos de ejemplo de los propios documentos.

## Criterios de éxito

1. `npm run check` pasa.
2. La aplicación se ve igual que antes en todas sus páginas.
3. Con un documento de prueba, que solo existe en las pruebas, no se puede eliminar su acuerdo, ni el contacto ni la organización de ese acuerdo. El mensaje dice qué lo impide y no se elimina nada.
4. Sin documentos, eliminar funciona como hoy, con los mismos recuentos.
5. Añadir una sección al menú, un bloque a Dinero o un panel a una página de detalle no exige cambiar cómo funcionan esas partes.
