# Instrucciones de la semana 2, día 3

Hoy un equipo más grande construye tres funcionalidades al mismo tiempo, y luego cinco trabajos más en paralelo. El líder prepara `main` primero. Tres desarrolladores construyen cada uno una funcionalidad con su propio agente de programación en su propio worktree, y el líder de integración las fusiona, rastreando un bug encontrado por el camino. Luego el líder crea una única sección de Dinero mientras cuatro desarrolladores trabajan sobre el código fusionado, y el día termina con un primer vistazo a toda la aplicación. En lugar de repetir exactamente las mismas ejecuciones del agente de programación que yo, te recomiendo que simplemente sigas mis puntos de control. Al final he detallado cada paso intermedio por si prefieres construirlo tú mismo.

## Sigue mis puntos de control

Mis puntos de control son ramas, como mis versiones de los días de la semana 1. En la carpeta `accountable`:

### Las tres intenciones

```
git checkout week2day3-intents
```

Lee las tres intenciones que los desarrolladores acordaron con sus agentes, en `docs/changes/quotes/`, `docs/changes/invoices/` y `docs/changes/bills/`. Para ver lo que preparó el líder antes de que empezaran, lista los commits de Prepare main del líder. Los dos de arriba son de hoy, y los dos de debajo son del día 2:

```
git log --oneline --grep "^Prepare:"
```

### Las tres funcionalidades fusionadas

```
git checkout week2day3-merged
npm run seed
npm run dev
```

`npm run seed` instala lo que necesite de nuevo la aplicación, actualiza tu base de datos local y vuelve a poner los datos de ejemplo, con los nuevos presupuestos, facturas y facturas de proveedores. Pide confirmación primero, porque reemplaza lo que hay en tu copia local: escribe `yes`.

Abre la aplicación y mira Quotes, Invoices y Bills en la barra superior, y la sección Money al final del dashboard. En `docs/changes/`, cada funcionalidad tiene su plan y su revisión independiente. Detén la aplicación con Ctrl+C cuando termines.

### El final del día

```
git checkout week2day3-end
npm run seed
npm run dev
```

El gráfico de flujo de caja encabeza ahora la sección Money. Mira lo que se hizo después de las fusiones: una única sección de Dinero, la revisión de las tres juntas, los presupuestos usando ahora los diseños de factura tras la refactorización, y una historia en los datos de ejemplo. `docs/STATUS.md` cuenta la historia de cada etapa. Detén la aplicación con Ctrl+C cuando termines.

## Extra opcional: una gran base de código

En la última clase opcional del día, uso Claude Code para hacer un pequeño cambio en Odoo, una suite de aplicaciones empresariales con unos 3 millones de líneas de código. Primero Claude Code escribe documentación para agentes de programación. Luego lleva un cambio por el AI SDLC para una tienda que vende portátiles y teléfonos reacondicionados. El repositorio es mi fork de Odoo: [ed-donner/ownership](https://github.com/ed-donner/ownership). Todos los pasos y prompts están en su README.

## Si prefieres construirlo tú mismo

Estos son los pasos y los prompts detrás de mis puntos de control. Llevan muchas horas de tiempo de agente, y el gráfico de flujo de caja por sí solo es una funcionalidad completa.

### Empieza desde main

Tu `main` contiene tu construcción del día 2, con productos y configuración de la empresa fusionados.

O para construir sobre mi versión del día 2, esto guarda tu propio trabajo en una rama llamada `my-week2day2` y mueve tu `main` a mi rama:

```
git checkout main
git branch my-week2day2
git checkout --no-track -B main origin/week2day2-end
```

### Prepara main para tres desarrolladores

Como el día 2, el líder va primero. Presupuestos, facturas y facturas de proveedores necesitarán cada una algunos de los mismos cambios en el código compartido, así que encuéntralos y hazlos una vez, antes de que empiecen los tres desarrolladores.

```
git checkout -b prepare
```

Inicia una sesión nueva (`/clear` en Claude Code), y luego:

```
Hoy tres desarrolladores construirán presupuestos, facturas y facturas de proveedores al mismo tiempo, cada uno en su propio worktree. Sus intenciones están en course/instructions/week2day3.md. Léelas junto con docs/spec.md y el código, y enumera lo que dos o más de los tres tendrían que construir o cambiar en el código que comparten, para que yo pueda hacer esos cambios una vez, primero. Para cada uno, di qué funcionalidades lo necesitan y qué cambiarías, manteniendo igual lo que hace la aplicación. No cambies nada todavía.
```

Lee la lista. Dos solapamientos se quedan con las funcionalidades a propósito: presupuestos y facturas generan cada uno su propio PDF, y facturas y facturas de proveedores añaden cada una algo a una sección de Dinero en el dashboard. Después de las fusiones, el equipo los une, que es la refactorización de hoy. Si la lista te pide que decidas algo, como cómo encajan las secciones nuevas en la barra superior, pon tus respuestas al principio del mismo mensaje, y luego:

```
Haz esos cambios en esta rama, excepto cualquier cosa para los PDF o la sección de Dinero, que uniremos después de las fusiones. No cambies lo que hace la aplicación. Actualiza la especificación y las pruebas de estructura para que coincidan, y ejecuta npm run check. Déjame los commits a mí.
```

```
git add .
git commit -m "Prepare: shared code for quotes, invoices and bills"
```

Hoy tres agentes, y más tarde cuatro, trabajan en este mismo ordenador, y cada uno ejecuta las pruebas cuando termina una parte del trabajo. Inicia una sesión nueva, y luego:

```
Tres o cuatro agentes trabajarán en este ordenador a la vez, cada uno en su propio worktree, y cada uno ejecuta npm run check o npm run check:quick cuando termina una parte del trabajo. Más de dos ejecuciones de pruebas a la vez sobrecargan el ordenador, y las pruebas agotan su tiempo. Haz que las ejecuciones de pruebas se turnen, de modo que no se ejecuten más de dos a la vez y el resto espere, indicando que está esperando. Mantén fiables las pruebas de velocidad. Demuéstralo ejecutando npm run check en tres worktrees a la vez. Déjame los commits a mí.
```

```
git add .
git commit -m "Prepare: test runs take turns"
```

En un equipo real cada desarrollador tiene su propio ordenador, así que nadie espera a las pruebas de nadie. Aquí haces el papel de todo el equipo en uno solo.

Luego fusiónalo en `main`:

```
git checkout main
git merge --no-ff prepare
git branch -d prepare
```

### Tres desarrolladores, tres worktrees

Desde la carpeta `accountable`, en `main`:

```
git worktree add ../accountable-quotes -b quotes
git worktree add ../accountable-invoices -b invoices
git worktree add ../accountable-bills -b bills
```

Abre cada uno en su propia ventana de VS Code, y en la terminal de cada ventana:

```
npm install
uv sync
```

Luego arranca Claude Code en cada ventana, y da a los tres sus prompts a la vez. Desde Prepare main, sus ejecuciones de pruebas se turnan.

### Las tres funcionalidades

Cada funcionalidad pasa por las mismas etapas que el día 2, con los mismos prompts y commits, en su propia ventana. Solo cambian el prompt de Plan y el commit de la construcción.

#### Presupuestos, en accountable-quotes

````
Crea docs/changes/quotes/intent.md con el texto de abajo. Luego léelo junto con docs/spec.md y pregúntame sobre cualquier cosa poco clara, como máximo tres preguntas. Actualiza la intención con mis respuestas.

# Intención: presupuestos

## Problema

Acordamos precios con los clientes en emails y hojas de cálculo. Nada vincula un presupuesto con su acuerdo, y nadie puede ver qué se ofreció ni si el cliente lo aceptó.

## Resultado propuesto

En cualquier acuerdo abierto, puedes crear un presupuesto: elegir productos, fijar cantidades y ajustar la descripción o el precio de cada línea. El presupuesto suma sus líneas, aplica el impuesto de la Configuración y muestra el total. Mientras editas, una vista previa en vivo junto al formulario muestra el presupuesto exactamente como lo verá el cliente. Cuando está listo, lo marcas como enviado y lo descargas como un PDF que se ve como la vista previa, con los datos de la empresa de la Configuración, con la marca de Accountable. Cuando el cliente dice que sí, lo marcas como aceptado, y el acuerdo pasa a Ganado con el valor del presupuesto. Una sección de Presupuestos lista todos los presupuestos con su estado, con el valor total de los presupuestos de cada estado en la parte superior, y cada acuerdo y organización muestra sus presupuestos.

## Restricciones

- Los importes se guardan como centavos enteros. El importe de una línea es su cantidad por su precio unitario. El impuesto se calcula una vez, sobre el subtotal, y se redondea al centavo más cercano, redondeando las mitades hacia arriba.
- El número de un presupuesto es el prefijo de presupuesto de la Configuración seguido de una secuencia, como QT-0001, asignado cuando se crea el presupuesto, sin huecos ni repeticiones.
- Un presupuesto es válido durante 30 días desde que se crea, a menos que cambies la fecha.
- Un presupuesto está en borrador, enviado, aceptado o rechazado. Un presupuesto enviado aparece como caducado una vez pasada su fecha de validez. Solo se puede cambiar un borrador. Para cambiar un presupuesto enviado, lo copias en un borrador nuevo.
- Una línea mantiene el nombre y el precio del producto tal como eran cuando se añadió, de modo que un cambio posterior en el producto no cambia el presupuesto. El presupuesto mantiene la etiqueta y el tipo de impuesto tal como eran cuando se envió.
- Solo se pueden añadir productos activos a un presupuesto.
- Aceptar un presupuesto pasa su acuerdo a Ganado con las mismas reglas que arrastrarlo en el tablero, con la entrada en la línea de tiempo y quién lo movió, y fija el valor del acuerdo al subtotal del presupuesto, antes de impuestos, redondeado al dólar más cercano. Un acuerdo solo puede tener un presupuesto aceptado.
- El backend calcula cada importe. Nunca confía en los totales enviados desde el navegador.
- El PDF se genera cuando lo descargas. Cualquier cosa escrita en el presupuesto aparece en el PDF como texto plano, nunca como marcado.
- Cualquier librería de PDF debe instalarse con uv y ejecutarse en el runtime nativo de Python de Render sin paquetes del sistema.
- Los datos de ejemplo incluyen presupuestos, construidos a partir de los productos de ejemplo, en los acuerdos en Propuesta y Negociación: algunos borradores, algunos enviados, uno o dos caducados y uno rechazado. Cada acuerdo ganado de los últimos tres meses tiene un presupuesto aceptado que coincide con su valor. Las listas y los paneles se ven llenos desde la primera visita.
- Cada prueba unitaria, antigua y nueva, se ejecuta en menos de un segundo en este ordenador, porque CI se ejecuta en una máquina mucho más lenta.
- Sin dependencias nuevas a menos que el plan justifique alguna.

## Fuera de este cambio

- Enviar presupuestos por email, o una página donde el cliente acepte en línea.
- Descuentos, o más de un tipo de impuesto.
- Convertir un presupuesto en una factura.

## Criterios de éxito

1. npm run check pasa.
2. Un presupuesto con tres líneas suma exactamente, impuestos incluidos, en la aplicación y en el PDF.
3. Un presupuesto enviado no se puede cambiar, ni a través de la página ni de la API.
4. Aceptar un presupuesto pasa el acuerdo a Ganado con el valor del presupuesto, y la línea de tiempo del acuerdo muestra quién lo movió.
5. El PDF se descarga, se ve como la vista previa y muestra los datos de la empresa, las líneas y los totales.
6. En una copia nueva con los datos de ejemplo, la sección de Presupuestos y las páginas de los acuerdos están llenas de presupuestos realistas.
````

El commit de la construcción es `git commit -m "Build: quotes"`.

#### Facturas, en accountable-invoices

````
Crea docs/changes/invoices/intent.md con el texto de abajo. Luego léelo junto con docs/spec.md y pregúntame sobre cualquier cosa poco clara, como máximo tres preguntas. Actualiza la intención con mis respuestas.

# Intención: facturas y pagos

## Problema

Una vez ganado un acuerdo, la facturación ocurre fuera de Accountable. Nadie puede ver lo que deben los clientes, qué facturas están vencidas ni quién ha pagado.

## Resultado propuesto

Para un acuerdo ganado, puedes crear una factura: elegir productos, fijar cantidades y ajustar la descripción o el precio de cada línea. La factura suma sus líneas y aplica el impuesto de la Configuración. Mientras editas, una vista previa en vivo junto al formulario muestra la factura exactamente como la verá el cliente. Cuando está lista, la emites: recibe su número, su fecha de vencimiento sale de las condiciones de pago de la Configuración, y puedes descargarla como un PDF que se ve como la vista previa. Registras los pagos contra una factura emitida a medida que llegan, completos o parciales, y la factura muestra una barra con cuánto está pagado y cuánto se debe todavía. Las facturas pagadas, vencidas y anuladas llevan una marca clara en la vista previa y en el PDF.

Las facturas se ven como quiere el negocio. En la Configuración, una nueva sección de Documentos te permite elegir uno de tres diseños de factura, escoger un color de acento y subir el logotipo de la empresa, con una vista previa de una factura de ejemplo que se actualiza a medida que eliges.

Una sección de Facturas lista todas las facturas con su estado y su saldo, cada acuerdo y organización muestra sus facturas, y una nueva sección de Dinero en el dashboard, debajo de los gráficos de ventas, muestra lo que deben los clientes, cuánto de ello está vencido y con cuánto retraso (aún no vencido, de 1 a 30, de 31 a 60, de 61 a 90 y más de 90 días), y los pagos recibidos cada mes durante los últimos 12 meses.

## Restricciones

- Los importes se guardan como centavos enteros. El importe de una línea es su cantidad por su precio unitario. El impuesto se calcula una vez, sobre el subtotal, y se redondea al centavo más cercano, redondeando las mitades hacia arriba.
- Una factura recibe su número cuando se emite, nunca como borrador: el prefijo de factura de la Configuración seguido de una secuencia, como INV-0001, sin huecos ni repeticiones, incluso cuando dos personas emiten facturas en el mismo momento.
- La fecha de vencimiento es la fecha de emisión más las condiciones de pago de la Configuración.
- Una factura está en borrador, emitida, pagada o anulada. Una factura emitida aparece como parcialmente pagada cuando una parte está pagada, y como vencida cuando aún se debe dinero después de su fecha de vencimiento.
- Solo se puede cambiar o eliminar un borrador. Una factura emitida nunca cambia. Un error se corrige anulando la factura, que conserva su número y marca el PDF como VOID. Una factura con pagos no se puede anular.
- Una línea mantiene el nombre y el precio del producto tal como eran cuando se añadió. La factura mantiene la etiqueta y el tipo de impuesto tal como eran cuando se emitió.
- Un pago tiene una fecha, un importe, un método (transferencia bancaria, tarjeta, cheque, efectivo u otro) y una referencia opcional. Debe ser mayor que cero y no mayor que lo que se debe todavía. Un pago introducido por error se puede eliminar, y el saldo vuelve a subir.
- El backend calcula cada importe y cada saldo. Nunca confía en los totales enviados desde el navegador.
- El PDF se genera cuando lo descargas. Cualquier cosa escrita en la factura aparece en el PDF como texto plano, nunca como marcado.
- Cualquier librería de PDF debe instalarse con uv y ejecutarse en el runtime nativo de Python de Render sin paquetes del sistema.
- Los tres diseños son distintos, profesionales y legibles impresos. El color de acento se comprueba por contraste contra el blanco, y la página rechaza uno que haría el texto difícil de leer.
- El logotipo es un PNG o JPEG de hasta 1 MB, guardado en la base de datos, ya que el disco de Render no conserva archivos. El backend comprueba que el archivo es realmente una imagen de ese tipo, diga lo que diga su nombre, y rechaza cualquier otra cosa, incluido SVG.
- Los datos de ejemplo incluyen facturas para los acuerdos ganados de los últimos 12 meses, cada una coincidiendo con el valor de su acuerdo: la mayoría pagadas, algunas parcialmente pagadas, algunas vencidas por importes distintos y unos pocos borradores, para que todos los paneles y gráficos se vean llenos desde la primera visita. La empresa de ejemplo tiene un logotipo y un diseño elegido.
- Cada prueba unitaria, antigua y nueva, se ejecuta en menos de un segundo en este ordenador, porque CI se ejecuta en una máquina mucho más lenta.
- Sin dependencias nuevas a menos que el plan justifique alguna.

## Fuera de este cambio

- Notas de crédito o reembolsos.
- Enviar facturas por email, recordatorios de pago, pago en línea o facturas recurrentes.
- Crear una factura a partir de un presupuesto.
- Asientos contables.

## Criterios de éxito

1. npm run check pasa.
2. Una factura con tres líneas suma exactamente, impuestos incluidos, en la aplicación y en el PDF.
3. Una factura emitida no se puede cambiar, ni a través de la página ni de la API, y su número nunca cambia.
4. Los pagos reducen el saldo a cero y la factura pasa a pagada. Un pago por más del saldo se rechaza.
5. Una factura emitida pasada su fecha de vencimiento aparece como vencida en su página, en la lista y en el dashboard.
6. Los números de factura no tienen huecos ni repeticiones, incluso cuando se emiten dos facturas en el mismo momento.
7. Cada uno de los tres diseños, con cualquier color de acento aceptado y un logotipo, produce un PDF que se ve como su vista previa.
8. Un archivo que no es PNG ni JPEG se rechaza como logotipo, incluso cuando se renombra para terminar en .png.
9. En una copia nueva con los datos de ejemplo, la sección de Facturas, las páginas de los acuerdos y la sección de Dinero del dashboard están llenas de cifras realistas.
````

El commit de la construcción es `git commit -m "Build: invoices and payments"`.

#### Facturas de proveedores, en accountable-bills

````
Crea docs/changes/bills/intent.md con el texto de abajo. Luego léelo junto con docs/spec.md y pregúntame sobre cualquier cosa poco clara, como máximo tres preguntas. Actualiza la intención con mis respuestas.

# Intención: facturas de proveedores

## Problema

Accountable controla el dinero que nos deben los clientes pero no el dinero que debemos nosotros. Nadie puede ver qué facturas de proveedores están sin pagar ni cuándo vencen.

## Resultado propuesto

Una sección de Facturas de proveedores registra las facturas que recibe el negocio: el proveedor, el número de factura propio del proveedor, la fecha de la factura, la fecha de vencimiento, el importe antes de impuestos, el impuesto, una categoría y notas. Marcas una factura como pagada cuando la pagas. La lista muestra lo que está sin pagar, lo que está vencido y lo que se ha pagado, con cada categoría en su propio color, y cada organización muestra sus facturas de proveedores.

Una nueva sección de Dinero en el dashboard, debajo de los gráficos de ventas, muestra lo que debemos y cuánto de ello está vencido, una línea de tiempo de las facturas que vencen en los próximos 30 días, y el gasto por categoría en cada uno de los últimos 12 meses.

## Restricciones

- El proveedor de una factura es una organización, así que una organización puede ser cliente, proveedor o ambas cosas.
- Los importes se guardan como centavos enteros. El impuesto se introduce tal como aparece en la factura, ya que el impuesto de un proveedor puede diferir del nuestro. El total es el importe más el impuesto, calculado por el backend.
- La fecha de vencimiento empieza siendo 30 días después de la fecha de la factura, y se puede cambiar.
- Las categorías son una lista fija: Software, Contratistas, Viajes, Oficina, Marketing y Otros.
- Una factura está sin pagar o pagada, con la fecha en que se pagó. Una factura sin pagar aparece como vencida cuando ha pasado su fecha de vencimiento. Marcar una factura como pagada se puede deshacer.
- El mismo proveedor no puede tener dos facturas con el mismo número de factura.
- Cada factura registra quién la añadió y quién la cambió por última vez, como cualquier otro registro.
- Los datos de ejemplo incluyen facturas de los últimos 12 meses de un puñado de organizaciones proveedoras añadidas con ese fin, como un proveedor de software, un contratista y el arrendador de una oficina, con facturas mensuales regulares y alguna grande ocasional: la mayoría pagadas, algunas sin pagar y unas pocas vencidas, para que todos los paneles y gráficos se vean llenos desde la primera visita.
- Cada prueba unitaria, antigua y nueva, se ejecuta en menos de un segundo en este ordenador, porque CI se ejecuta en una máquina mucho más lenta.
- Sin dependencias nuevas a menos que el plan justifique alguna.

## Fuera de este cambio

- Órdenes de compra, recibos, o aprobar facturas antes de pagarlas.
- Pagar parte de una factura.
- Adjuntar un escaneo de la factura.
- Facturas recurrentes.
- Asientos contables.

## Criterios de éxito

1. npm run check pasa.
2. Una factura se puede añadir, editar, marcar como pagada y volver a marcar como sin pagar.
3. Las cifras del dashboard de lo que debemos, lo que está vencido y lo que vence en los próximos 30 días coinciden con las facturas sin pagar, y el gráfico de gasto coincide con las facturas por mes y categoría.
4. Un número de factura usado dos veces para el mismo proveedor se rechaza, a través de la página o de la API.
5. Una factura sin pagar pasada su fecha de vencimiento aparece como vencida en la lista y en el dashboard.
6. En una copia nueva con los datos de ejemplo, la sección de Facturas de proveedores y la sección de Dinero del dashboard están llenas de cifras realistas.
````

El commit de la construcción es `git commit -m "Build: bills"`.

#### Las etapas, en cada ventana

Después de cada Plan:

```
git add .
git commit -m "Plan: intent.md agreed"
```

Design:

```
Lee la intención de esta rama, en docs/changes/, y actualiza docs/spec.md y los archivos de área de docs/specs/ para que describan el producto con este cambio, tal como será una vez fusionado. Añade un archivo de área si el cambio lo necesita. Usa la skill brand. Enumera cualquier duda al principio de tu respuesta.
```

```
git add .
git commit -m "Design: the spec"
```

Build:

```
Lee la intención de esta rama, en docs/changes/, junto con docs/spec.md, y escribe plan.md junto a la intención con cuatro secciones: Archivos que cambian, Orden del trabajo, Riesgos y Pruebas. Pruebas enumera las pruebas unitarias y end-to-end. El plan termina con la construcción, ya que ui-check, la revisión y docs/IMPROVE.md vienen después. No escribas código todavía.
```

```
git add .
git commit -m "Build: plan.md"
```

Inicia una sesión nueva (`/clear` en Claude Code), y luego:

```
Implementa el plan.md de esta rama, en docs/changes/, siguiendo su orden de trabajo. Escribe las pruebas de su sección de Pruebas y ejecútalas sobre la marcha. Déjame los commits a mí.
```

Luego el commit de la construcción, como arriba.

Test:

```
Ejecuta npm run check y corrige los fallos hasta que pase. Luego usa el subagente ui-check para revisar las páginas que añade o cambia este cambio, con sesión iniciada, y muéstrame su informe y las capturas.
```

```
Corrige los problemas que encontró ui-check causados por este cambio, y luego ejecuta npm run check.
```

```
git add .
git commit -m "Test: checks and ui-check"
```

Deploy, en una sesión nueva:

```
Usa el subagente reviewer para revisar esta rama contra main. Solo informa, omite el estilo.
```

```
Corrige los hallazgos importantes de la revisión. Ejecuta npm run check cuando termines. Déjame los commits a mí.
```

```
git add .
git commit -m "Deploy: review fixes"
```

```
Sigue docs/IMPROVE.md para este cambio. Déjame los commits a mí.
```

```
git add .
git commit -m "Deploy: harness improved"
```

Con Codex, en una segunda terminal en la misma carpeta:

```
Revisa esta rama contra main con docs/REVIEW.md. Escribe tus hallazgos en independent-review.md en la carpeta de esta rama en docs/changes/, y no cambies nada más. Omite el estilo.
```

```
Corrige los hallazgos importantes del independent-review.md de esta rama, en docs/changes/. Ejecuta npm run check cuando termines. Déjame los commits a mí.
```

```
git add .
git commit -m "Deploy: independent review"
```

### Fusiona las tres

Fusiónalas en el orden en que terminen, para que nadie espere. En mi construcción fue bills, luego quotes, luego invoices. Antes de la primera fusión, anota dónde está `main`, para poder revisar las tres juntas después:

```
git tag before-erp main
```

#### Fusiona bills

En la ventana `accountable`:

```
git merge --no-ff bills
```

#### Actualiza quotes y fusiónala

En la ventana `accountable-quotes`:

```
git merge main
```

Inicia una sesión nueva (`/clear`), y luego:

```
La fusión de main en esta rama se detuvo con conflictos. Resuelve cada uno de forma que ambos cambios sigan funcionando, conservando lo que añadió cada lado. Déjame los commits a mí.
```

```
git add .
git commit --no-edit
npm run check:quick
```

Si falla:

```
npm run check:quick falló después de fusionar main con este error: [pega el error]. Encuentra la causa raíz, corrígela y ejecuta npm run check. Déjame los commits a mí.
```

```
git add .
git commit -m "Merge: fix after merging main"
```

Ejecuta `npm run check`, y luego fusiónala, en la ventana `accountable`:

```
git merge --no-ff quotes
```

#### Actualiza invoices y fusiónala

Los mismos pasos en la ventana `accountable-invoices`: `git merge main`, el prompt de fusión en una sesión nueva, `git add .`, `git commit --no-edit` y `npm run check:quick`.

#### Un bug que solo aparece a veces

En mi construcción, `check:quick` pasó aquí, pero `npm run check` falló en una prueba que había pasado minutos antes:

```
FAIL  src/company/SettingsPage.test.tsx > saving > saves once, however quickly Save settings is pressed, says so and shows who saved
AssertionError: expected '8.875' to be '8.5'
```

Ejecutada por separado, pasó 15 de 15 veces. Una prueba que solo falla a veces sigue siendo un bug que hay que encontrar, así que inicia una sesión nueva y di lo que viste:

```
Después de fusionar main en esta rama, npm run check falló en una prueba del frontend que había pasado en npm run check:quick unos minutos antes: "saves once, however quickly Save settings is pressed, says so and shows who saved" en frontend/src/company/SettingsPage.test.tsx, con "AssertionError: expected '8.875' to be '8.5'" en la línea 272. Ejecutada por separado, pasó 15 de 15 veces, así que parece fallar solo cuando el ordenador está ocupado. Encuentra la causa raíz y muéstrame las pruebas antes de corregir nada. Luego escribe una prueba que falle sin la corrección, corrígelo y ejecuta npm run check. Déjame los commits a mí.
```

Lee sus pruebas antes de dejar que corrija nada. En mi construcción encontró que el formulario de configuración volvía por un momento a la configuración anterior después de cada guardado, y lo demostró con un rastreo del formulario a lo largo de cientos de ejecuciones. Luego:

```
git add .
git commit -m "Fix: the settings form went back to the old settings after a save"
```

Si tu construcción falla de otra forma, o no falla, usa el mismo prompt con lo que viste en lugar de las tres primeras frases.

Ejecuta `npm run check`, y luego fusiónala, en la ventana `accountable`:

```
git merge --no-ff invoices
```

### Cinco a la vez

Con las tres funcionalidades en `main`, cinco trabajos avanzan en paralelo: la sección única de Dinero del líder de integración, una revisión de las tres funcionalidades juntas, la refactorización, una historia en los datos de ejemplo y el gráfico de flujo de caja, el gran final del día. La construcción del flujo de caja necesita la sección única de Dinero, así que primero planifica y construye una vez fusionada la sección de Dinero. Desde la carpeta `accountable`, en `main`:

```
git worktree add ../accountable-review -b review
git worktree add ../accountable-refactor -b refactor
git worktree add ../accountable-sample-story -b sample-story
git worktree add ../accountable-cash-flow -b cash-flow
```

Abre cada uno en su propia ventana de VS Code, ejecuta `npm install` y `uv sync` en cada uno, arranca Claude Code y da a los cuatro sus primeros prompts. Luego empieza la sección de Dinero en la ventana `accountable`.

#### Una única sección de Dinero, en accountable

Trabaja en una rama propia, en la ventana `accountable`:

```
git checkout -b money
```

Facturas y facturas de proveedores añadieron cada una una sección de Dinero al dashboard, y el gráfico de flujo de caja irá más tarde en la parte superior. Inicia una sesión nueva, y luego:

```
Facturas y facturas de proveedores añadieron cada una algo a la sección de Dinero del dashboard, por separado. Conviértela en una única sección diseñada como un todo, con lo que nos deben los clientes y lo que debemos a los proveedores uno al lado del otro, con el estilo de la marca. Actualiza la especificación para que coincida. Ejecuta npm run check cuando termines. Déjame los commits a mí.
```

```
git add .
git commit -m "Integrate: one Money section"
```

Luego fusiónala:

```
git checkout main
git merge --no-ff money
git branch -d money
```

#### Revisa las tres juntas, en accountable-review

Inicia una sesión nueva, y luego:

```
Usa el subagente reviewer para revisar lo que cambiaron presupuestos, facturas y facturas de proveedores, en conjunto, desde la etiqueta before-erp hasta esta rama. Busca sobre todo código que hace el mismo trabajo dos veces y bugs donde se encuentran las tres funcionalidades. Solo informa, omite el estilo.
```

```
Corrige los hallazgos importantes de la revisión que no tratan de código que hace el mismo trabajo dos veces. Ejecuta npm run check cuando termines. Déjame los commits a mí.
```

```
git add .
git commit -m "Integrate: review fixes"
```

#### Refactorización, en accountable-refactor

Primero, pruebas que fijan lo que hace el código hoy:

```
Antes de refactorizar presupuestos y facturas, escribe pruebas de caracterización de lo que hacen hoy: el importe de cada línea, el subtotal, el impuesto y el total, la numeración y lo que contienen sus PDF. Cambia solo archivos de prueba. Ejecuta npm run check cuando termines. Déjame los commits a mí.
```

```
git add .
git commit -m "Refactor: characterization tests"
```

Luego la refactorización en sí:

```
Presupuestos y facturas tienen cada uno su propio código para las líneas, los totales y el PDF. Únelo para que ambos usen el mismo código, y para que los presupuestos también usen el diseño de factura, el color de acento y el logotipo elegidos en la Configuración. Si usan dos librerías de PDF, quédate con la que usan las facturas. No cambies nada más: ni la base de datos, ni las rutas de la API, ni lo que hacen las páginas. Trabaja en pasos pequeños, y ejecuta las pruebas de caracterización después de cada uno, manteniendo todas pasando sin cambiarlas. Actualiza la especificación para que coincida. Ejecuta npm run check cuando termines. Déjame los commits a mí.
```

```
git add .
git commit -m "Refactor: one document renderer"
```

#### Una historia en los datos de ejemplo, en accountable-sample-story

```
Los datos de ejemplo de presupuestos y facturas se escribieron por separado. Haz que cuenten una sola historia: cada acuerdo ganado de los últimos tres meses tiene un presupuesto aceptado y una factura con las mismas líneas y el mismo valor que el acuerdo, y las cifras del dashboard concuerdan entre sí. Ejecuta npm run check cuando termines. Déjame los commits a mí.
```

```
git add .
git commit -m "Integrate: one story in the sample data"
```

#### Flujo de caja, en accountable-cash-flow

El gran final: una funcionalidad nueva construida sobre las tres, con las mismas etapas que las funcionalidades de esta mañana, empezando por:

````
Crea docs/changes/cash-flow/intent.md con el texto de abajo. Luego léelo junto con docs/spec.md y pregúntame sobre cualquier cosa poco clara, como máximo tres preguntas. Actualiza la intención con mis respuestas.

# Intención: flujo de caja

## Problema

El dashboard muestra lo que nos deben los clientes y lo que debemos a los proveedores, pero no la pregunta que se hace una pequeña empresa cada semana: ¿cuánto efectivo tendremos, y cuándo?

## Resultado propuesto

Un gráfico de flujo de caja en la parte superior de la sección de Dinero del dashboard. Para cada uno de los últimos 12 meses muestra el dinero que entró por los pagos de los clientes y el dinero que salió en facturas de proveedores pagadas, y una línea para el saldo de caja al final de cada mes. A partir de hoy, la línea continúa como una previsión discontinua para los próximos 3 meses, construida a partir de las facturas abiertas y las facturas de proveedores sin pagar. Un interruptor añade los acuerdos probables como una banda más clara encima de la previsión. Pasar el ratón por un mes muestra sus cifras, y hacer clic en un mes de la previsión lista las facturas, las facturas de proveedores y los acuerdos que hay detrás.

## Restricciones

- El saldo parte de un saldo de caja inicial y de la fecha a la que se aplica, introducidos una vez en la Configuración. Sin él, el gráfico muestra el dinero que entra y sale sin línea de saldo.
- El dinero que entra son los pagos recibidos, por fecha de pago. El dinero que sale son las facturas de proveedores pagadas, por la fecha en que se pagaron.
- En la previsión, el saldo pendiente de cada factura abierta se espera en su fecha de vencimiento más el promedio de días de retraso de ese cliente en las facturas que ha pagado antes, o el promedio de todos los clientes si no tiene historial, y nunca antes de mañana. Cada factura de proveedor sin pagar se espera en su fecha de vencimiento, y nunca antes de mañana.
- Los acuerdos probables son el valor de los acuerdos abiertos por su probabilidad, esperados en la fecha de cierre más las condiciones de pago de la Configuración. Están desactivados por defecto y se dibujan aparte de la previsión, para que la previsión siga siendo lo que dicen las facturas y las facturas de proveedores.
- El backend calcula cada cifra cuando se carga el dashboard. No se guarda nada, y el gráfico solo dibuja lo que envía el backend.
- El gráfico coincide con los demás gráficos del dashboard: la misma librería de gráficos, los colores de la marca en modo claro y oscuro, y los mismos tooltips.
- La empresa de ejemplo tiene un saldo inicial, así que el gráfico muestra un año completo de historial y tres meses de previsión desde la primera visita.
- Cada prueba unitaria, antigua y nueva, se ejecuta en menos de un segundo en este ordenador, porque CI se ejecuta en una máquina mucho más lenta.
- Sin dependencias nuevas a menos que el plan justifique alguna.

## Fuera de este cambio

- Conexiones bancarias o conciliar con un extracto bancario.
- Escenarios, como qué pasa si un cliente grande paga tarde.
- Predecir facturas de proveedores recurrentes que aún no han llegado.

## Criterios de éxito

1. npm run check pasa.
2. El dinero que entra y sale en cada mes pasado coincide exactamente con los pagos y las facturas de proveedores pagadas.
3. Pruebas con fechas fijas demuestran dónde cae en la previsión cada factura abierta y cada factura de proveedor sin pagar, incluidas las vencidas y los clientes con y sin historial de pagos.
4. La línea de saldo parte del saldo inicial de la Configuración, y activar o desactivar los acuerdos probables no cambia la línea de previsión.
5. En una copia nueva con los datos de ejemplo, el gráfico muestra un año de historial y tres meses de previsión, y se ve como parte del dashboard.
````

Luego el commit de Plan, Design, y plan.md con su commit, con los mismos prompts que las tres funcionalidades. Estos solo escriben documentación. Una vez fusionada la sección de Dinero, actualiza la rama para que la tenga:

```
git merge main
```

Si git se detiene con conflictos, inicia una sesión nueva y usa el prompt de fusión de esta mañana, luego `git add .` y `git commit --no-edit`. Luego Build y Test con los mismos prompts y commits que las tres funcionalidades. El commit de la construcción es `git commit -m "Build: cash flow"`.

Deploy va más rápido que esta mañana, sin paso de IMPROVE y con Codex leyendo al mismo tiempo que el reviewer. Inicia una sesión nueva con el prompt de revisión, y al mismo tiempo arranca Codex en una segunda terminal con su prompt. Cuando el reviewer informe, envía el prompt de corrección de la revisión y haz commit con `git commit -m "Deploy: review fixes"`. Si Claude Code menciona que apareció `docs/changes/cash-flow/independent-review.md` mientras trabajaba, es la revisión de Codex, y se lee en el paso siguiente. Cuando Codex haya escrito `independent-review.md`, envía el prompt de corrección de Codex en la misma sesión de Claude Code y haz commit con `git commit -m "Deploy: independent review"`.

#### Fusiona los demás

La sección de Dinero se fusiona primero, como arriba. Fusiona los otros cuatro en el orden en que terminen, cada uno con `git merge --no-ff <branch>` en la ventana `accountable`. Actualiza cada uno primero, en su ventana:

```
git merge main
```

Si git se detiene con conflictos, inicia una sesión nueva y usa el mismo prompt que esta mañana:

```
La fusión de main en esta rama se detuvo con conflictos. Resuelve cada uno de forma que ambos cambios sigan funcionando, conservando lo que añadió cada lado. Déjame los commits a mí.
```

Luego `git add .`, `git commit --no-edit` y `npm run check:quick`, con el mismo prompt de corrección si falla. Luego fusiónalo en `main`.

### Terminad juntos

De vuelta en la ventana `accountable`, en una rama propia:

```
git checkout -b finish
```

#### La primera impresión

```
Usa el subagente ui-check para revisar todas las páginas de una copia nueva de la aplicación con los datos de ejemplo, con sesión iniciada, en modo claro y oscuro, y muéstrame su informe y las capturas.
```

Corrige lo que encuentre con el mismo prompt de corrección de antes, y luego fusiónala:

```
git checkout main
git merge --no-ff finish
```

### Limpia

Cierra las ventanas de los worktrees, y luego en la ventana `accountable`:

```
git worktree remove ../accountable-quotes
git worktree remove ../accountable-invoices
git worktree remove ../accountable-bills
git worktree remove ../accountable-review
git worktree remove ../accountable-refactor
git worktree remove ../accountable-sample-story
git worktree remove ../accountable-cash-flow
git branch -d quotes invoices bills review refactor sample-story cash-flow finish
git tag -d before-erp
```
