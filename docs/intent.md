# Intención: el MVP de Accountable

## Problema

Una pequeña empresa lleva el control de sus clientes y ventas en hojas de cálculo, bandejas de entrada y en la cabeza de la gente. Nadie puede ver de un vistazo con qué empresas tratamos, quiénes son nuestros contactos, qué hay en el pipeline de ventas, qué fue lo último que pasó con un cliente o qué hay que hacer a continuación.

## Resultado propuesto

Accountable es un sistema de gestión empresarial: un CRM de ventas que crecerá hasta convertirse en un Business OS completo, incluido un ERP. Esta primera versión, el MVP, es un CRM de ventas completo para una sola persona, que se ejecuta en su propio ordenador. Piensa en ello como un Salesforce privado que hace muy bien lo esencial del CRM del día a día. Debe sentirse pulido, moderno y profesional, y ser un placer de usar.

### Cinco secciones

- **Dashboard**, la página de inicio: cómo van las ventas de un vistazo. Acuerdos ganados e ingresos ganados mes a mes durante los últimos 12 meses (ventana móvil hasta el mes actual), el pipeline abierto y sus ingresos esperados (el valor de cada acuerdo multiplicado por su probabilidad de cierre), un embudo de ventas que muestra cuánto valor llega a cada etapa, la actividad reciente y los seguimientos próximos o vencidos. Debe ser visualmente impresionante, con al menos un gráfico de líneas, un gráfico de barras y una visualización del pipeline. Qué cifras muestra cada uno, y cómo, lo decide el diseñador.
- **Organizaciones**: las empresas con las que hacemos negocios. Abre una para ver sus contactos y acuerdos.
- **Contactos**: las personas con las que tratamos, incluidos leads y clientes, con un filtro por estado. Abre uno para ver su organización y una línea de tiempo de todo lo que ha pasado con esa persona.
- **Acuerdos (Deals)**: las ventas potenciales, cada una con su etapa, valor y fecha de cierre. Abre uno para ver sus detalles y su línea de tiempo. Un acuerdo que sigue abierto después de su fecha de cierre prevista destaca, tanto en la tabla como en su tarjeta del pipeline.
- **Pipeline**: los acuerdos como tarjetas en un tablero, una columna por etapa. Arrastra una tarjeta a otra columna para cambiar la etapa del acuerdo, o dentro de una columna para cambiar su posición; una tarjeta se puede soltar en cualquier lugar de una columna, y se queda donde se soltó. Se puede añadir un acuerdo nuevo directamente en una columna, en esa etapa. El tablero muestra el valor total y los ingresos esperados de los acuerdos aún abiertos, cada columna muestra los suyos, y las cifras cambian en cuanto se mueve una tarjeta. Las columnas Ganado y Perdido muestran solo los acuerdos cerrados en los últimos 30 días, para no saturar el tablero, y no cuentan en los totales de acuerdos abiertos; el historial completo sigue en la tabla de Acuerdos.

Cada tabla tiene un cuadro de búsqueda, columnas que se pueden ordenar haciendo clic en sus encabezados, una forma de añadir un registro nuevo, y editar y eliminar en cada fila. Así es como añadimos un acuerdo nuevo, un lead nuevo o un cliente nuevo. Eliminar pide confirmación primero, e indica qué pasará con los registros vinculados al que se está eliminando. Eliminar una organización elimina en cascada sus contactos, sus acuerdos y las actividades de ambos; el aviso de confirmación indica cuántos registros de cada tipo se van a eliminar. Del mismo modo, eliminar un contacto elimina en cascada los acuerdos en los que es contacto principal y las actividades del contacto y de esos acuerdos, y el aviso indica cuántos.

Desde cualquier contacto o acuerdo puedes registrar una actividad (una nota, llamada o email) y asignarle una fecha de seguimiento. Un seguimiento aparece en el dashboard como tarea hasta que se marca como hecho. Una actividad registrada en un acuerdo queda vinculada también a su contacto principal, y aparece en las líneas de tiempo de ambos. Las actividades también se pueden editar y eliminar. Cuando un acuerdo pasa a otra etapa, incluidas Ganado o Perdido, aparece automáticamente una entrada como "Movido de Propuesta a Negociación" en su línea de tiempo y en la actividad reciente del dashboard.

### Cuatro tipos de registro

- **Organización**: una empresa con la que hacemos negocios. Nombre, sitio web, sector y notas. Una organización tiene muchos contactos y muchos acuerdos.
- **Contacto**: una persona con la que tratamos. Nombre, email, teléfono, cargo, la organización a la que pertenece y un estado (lead, cualificado o cliente). Un lead es un contacto con el estado lead, así que no hay una lista separada de leads.
- **Acuerdo**: una venta potencial. Nombre, la organización y el contacto principal con quien se negocia, su etapa (Nuevo, Cualificado, Propuesta, Negociación, Ganado o Perdido), su valor en dólares estadounidenses, su probabilidad de cierre y su fecha de cierre prevista o real. Cada etapa tiene una probabilidad de cierre habitual (Nuevo 10%, Cualificado 25%, Propuesta 50%, Negociación 75%, Ganado 100%, Perdido 0%), y un acuerdo adopta la probabilidad de su nueva etapa cuando se mueve; una probabilidad fijada a mano se mantiene hasta que cambia la etapa. Una probabilidad fijada a mano es un porcentaje entero de 0 a 100; un valor fuera de rango o con decimales se rechaza con un mensaje.
- **Actividad**: algo que ha pasado, o que tiene que pasar, con un contacto o acuerdo. Tipo (nota, llamada o email), el contacto o acuerdo con el que está relacionada, una descripción y cuándo ocurrió, y opcionalmente una fecha de seguimiento y si está hecha.

### Datos de ejemplo

Accountable viene con datos de ejemplo realistas, para que todas las pantallas se vean vivas desde el primer arranque: organizaciones de varios sectores, contactos en todos los estados, acuerdos en todas las etapas (incluidos acuerdos ganados y perdidos en los últimos meses, acuerdos que se espera cerrar en los próximos meses y algunos que van con retraso), y actividades con algunos seguimientos que vencen pronto y otros ya vencidos.

### Aspecto y experiencia

El aspecto sigue las directrices de marca de Accountable, que tienen prioridad sobre cualquier guía de diseño general. El MVP es en modo claro, diseñado para una pantalla de portátil o de escritorio. Toda la interfaz está en español (menús, botones, etiquetas y mensajes), con fechas en formato dd/mm/aaaa e importes en dólares estadounidenses.

## Usuarios y sistemas afectados

- Un comercial, que usa Accountable en su propio ordenador todos los días. El resto del equipo de ventas se une más adelante.
- Todavía no hay otros sistemas implicados.

## Restricciones

- La tecnología de `docs/TECH_STACK.md`.
- Se ejecuta en local con Docker: un único comando documentado (un script en `scripts/` que lanza docker-compose) que funciona en Mac, Linux y Windows. El único requisito previo es tener Docker instalado. La primera construcción de las imágenes necesita internet; a partir de ahí, usar la aplicación no necesita conexión.
- Debe funcionar con fluidez (búsqueda, orden y pipeline sin esperas) con cientos de registros: hasta unos 500 contactos y 200 acuerdos, sin paginación en las tablas.
- Todos los cambios se conservan: siguen ahí después de refrescar el navegador, y cada vez que la aplicación arranca muestra todos los cambios hechos antes.
- Un comando documentado restablece los datos a los datos de ejemplo, para empezar de cero.
- Fuera del MVP: inicio de sesión, cuentas de usuario o varios usuarios; modo oscuro o diseño para móviles; funciones de IA; integraciones con email, calendario o teléfono; monedas distintas del dólar estadounidense; informes más allá del dashboard; etiquetas o campos personalizados; cambiar las etapas del pipeline; importar o exportar datos.

## Criterios de éxito

1. Una persona sin conocimientos técnicos, con Docker instalado, puede arrancar Accountable con el único comando documentado, abrirlo en un navegador y llegar al dashboard, con datos de ejemplo en todas las pantallas.
2. Las organizaciones, los contactos (leads, contactos cualificados y clientes) y los acuerdos se pueden añadir, encontrar mediante búsqueda, ordenar, editar y eliminar desde sus tablas, y cada cambio sigue ahí después de refrescar y después de reiniciar. Eliminar pide confirmación primero. El comando de restablecimiento recupera los datos de ejemplo.
3. Los contactos se pueden filtrar por estado, y la página de cada registro muestra los registros con los que está vinculado.
4. Arrastrar un acuerdo a otra columna del pipeline cambia su etapa y su probabilidad de cierre, y la lista de acuerdos muestra ambas. Una tarjeta soltada en cualquier lugar de una columna, incluso más arriba o más abajo en su propia columna, se queda ahí después de refrescar. Los totales y los ingresos esperados del tablero y de las columnas cambian en cuanto se mueve la tarjeta. Un acuerdo añadido en una columna empieza en esa etapa, y los acuerdos retrasados destacan.
5. Una actividad o seguimiento registrado en un contacto o acuerdo aparece en su línea de tiempo, del más reciente al más antiguo, y lo mismo ocurre con una entrada por cada cambio de etapa. Los seguimientos aparecen en el dashboard como próximos o vencidos hasta que se marcan como hechos.
6. Las cifras del dashboard coinciden con los datos, y reflejan un acuerdo marcado como ganado o un seguimiento nuevo.
7. Todas las pantallas son pulidas, modernas y profesionales, y siguen la marca. El dashboard es visualmente impresionante, con un gráfico de líneas, un gráfico de barras y una visualización del pipeline.
8. Antes de darlo por terminado, alguien lo ha usado de principio a fin en un navegador real, como lo haría un comercial: cada sección y cada acción descritas arriba, revisando cada pantalla a simple vista, sin errores en la consola del navegador. Pasar las pruebas es necesario, pero no suficiente.

## Preguntas abiertas

- El inicio de sesión, que varias personas compartan los mismos datos y un registro de quién hizo qué quedan para una intención posterior.
- Hacer Accountable accesible a personas más allá del ordenador en el que se ejecuta también queda para más adelante.
