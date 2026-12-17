# Instrucciones de la semana 2, día 4

Hoy una fábrica de software construye la parte contable de Accountable. La contabilidad va primero, porque todos los informes la necesitan: pasa por la fábrica sola, y el líder la fusiona. Luego cuatro issues van a la fábrica a la vez, uno por cada informe: pérdidas y ganancias, un balance, el libro diario y la antigüedad de saldos. Un quinto, pequeño, convierte un presupuesto aceptado en una factura. Cada issue arranca un agente en la nube, en los propios ordenadores de GitHub, que lo lleva por las seis etapas en su propia rama y abre un pull request. Un segundo agente revisa cada uno, el primero corrige lo que encontró la revisión, y el líder revisa y fusiona. En el curso, sigues mis puntos de control. Todos los prompts y archivos que usé están al final, por si prefieres construirlo tú mismo.

## Sigue mis puntos de control

Mis puntos de control son ramas, como mis versiones de los días anteriores, así que vinieron con tu copia del repositorio. En la carpeta `accountable`:

### La contabilidad, y la fábrica

```
git checkout week2day4-books
```

La contabilidad fue el primer issue de la fábrica: lee su intención, con las decisiones propias del agente, y su plan en `docs/changes/books/`. La fábrica son unos pocos archivos: `.github/workflows/factory.yml` la ejecuta, `.github/workflows/merging-agent.yml`, el agente de fusión, actualiza sus pull requests después de cada fusión, `.github/workflows/review.yml`, el agente de revisión, revisa cada pull request que abre una persona, y `.github/factory/` contiene los prompts, que son los mismos prompts que en las instrucciones de los días anteriores. Los issues que le di están abajo, en "Los issues".

### El final del día

```
git checkout week2day4-end
npm run seed
npm run dev
```

`npm run seed` actualiza tu base de datos local y vuelve a poner los datos de ejemplo, con sus asientos del libro diario. Pide confirmación primero, porque reemplaza lo que hay en tu copia local: escribe `yes`.

Abre el menú bajo tus iniciales, donde Accounting lista los cuatro informes: el gráfico de pérdidas y ganancias, el control deslizante del balance, el libro diario y la antigüedad de saldos. Abre cualquier factura o factura de proveedor para ver los asientos que generó, y un presupuesto aceptado para ver su botón Create invoice. En `docs/changes/`, cada informe tiene su intención con las decisiones propias del agente, su plan, el informe de ui-check y la revisión. Detén la aplicación con Ctrl+C cuando termines.

## Extra opcional: Claude Code Projects

En las dos últimas clases opcionales del día, uso Claude Code Projects para construir Accountable Support, un sistema de tickets para el equipo de soporte de Accountable. Un coordinador entrega cada funcionalidad a un hilo que se ejecuta en la nube, y yo reviso y fusiono cada pull request. Tiene su propio repositorio plantilla: [ed-donner/accountable-support](https://github.com/ed-donner/accountable-support). Haz tu propia copia con **Use this template** en lugar de un fork. Todos los pasos y las instrucciones del proyecto están en su [course/instructions.md](https://github.com/ed-donner/accountable-support/blob/main/course/instructions.md). Projects forma parte de Claude Code. Si usas otro agente de programación, te sugiero ver estas dos clases.

## Si prefieres construirlo tú mismo

Estos son los pasos y los prompts detrás de mis puntos de control. Llevan muchas horas de tiempo de agente. La fábrica se ejecuta en los ordenadores de GitHub con tu suscripción de Claude, así que necesita un plan Pro o superior.

### Empieza desde main

Tu `main` contiene tu construcción del día 3.

O para construir sobre mi versión del día 3, esto guarda tu propio trabajo en una rama llamada `my-week2day3` y mueve tu `main` a mi rama:

```
git checkout main
git branch my-week2day3
git checkout --no-track -B main origin/week2day3-end
```

### Configura la fábrica

Los archivos de la fábrica están en mi punto de control. Cópialos en tu `main`:

```
git checkout origin/week2day4-books -- .github/workflows/factory.yml .github/workflows/merging-agent.yml .github/workflows/review.yml .github/factory
git commit -m "The factory"
```

Luego en GitHub, en tu fork:

1. Haz push de tu `main`:

   ```
   git push fork main
   ```

   Si moviste tu `main` a mi rama y GitHub rechaza el push, el `main` de tu fork todavía tiene tu propio trabajo. Guarda ese trabajo en GitHub como una rama propia, y luego reemplaza el `main` de tu fork:

   ```
   git push fork my-week2day3
   git push --force fork main
   ```

2. Abre la pestaña Actions. Si GitHub te lo pide, habilita los workflows, como en el día 4 de la semana 1.
3. Crea un token para la fábrica, en una terminal: `claude setup-token`. Inicia sesión con tu navegador e imprime un token que dura un año.
4. En tu fork en GitHub, abre Settings, luego Secrets and variables, luego Actions, y añade un secreto de repositorio llamado `CLAUDE_CODE_OAUTH_TOKEN` con el token como valor.
5. En Settings, abre Actions, luego General, y en Workflow permissions marca "Allow GitHub Actions to create and approve pull requests", y luego Save. La fábrica abre sus pull requests como GitHub Actions.
6. Abre la pestaña Issues, activa Issues en Settings si está desactivado, y añade una etiqueta llamada `factory`.

### Prepara main: la contabilidad, a través de la fábrica

Todos los informes necesitan la contabilidad, así que va a la fábrica primero, sola. La intención de la contabilidad también cubre lo que comparten los cuatro informes, para que no lo construya cada uno a su manera: el menú Accounting con un lugar para cada informe, y las consultas del backend sobre saldos y asientos.

Abre un issue titulado `Books` con la intención de abajo como texto, y añade la etiqueta `factory`. La lista de comprobación del issue va marcando las etapas a medida que trabaja la fábrica. Cuando su pull request esté listo, revísalo y fusiónalo como se indica en "Revisa y fusiona" más abajo, antes de abrir los otros issues.

````
# Intención: la contabilidad

## Problema

Accountable registra facturas, pagos y facturas de proveedores, pero no lleva contabilidad. Nadie puede ver si el negocio está obteniendo beneficios, qué posee y qué debe en un día concreto, ni comprobar que las cifras cuadran como lo haría un contable.

## Resultado propuesto

Accountable lleva una contabilidad por partida doble en segundo plano. Cada evento que mueve dinero registra un asiento en el libro diario: emitir o anular una factura, registrar o eliminar un pago, añadir, cambiar o eliminar una factura de proveedor, marcar una factura de proveedor como pagada o sin pagar, y el saldo de caja inicial de la Configuración. Los registros que ya existen también reciben sus asientos, para que la contabilidad esté completa desde el primer día.

Una nueva sección Accounting en el menú tiene cuatro páginas para los informes futuros: Profit and loss, Balance sheet, Journal y Aged balances. Por ahora cada una dice que el informe llegará pronto. El backend proporciona a esos informes lo que necesitarán: el saldo de cualquier cuenta en una fecha dada, los totales de cada cuenta mes a mes, y los asientos que hay detrás de cualquier cifra, cada uno enlazado a la factura, el pago o la factura de proveedor de la que procede.

## Restricciones

- Un plan de cuentas fijo: Cash, Receivable, Payable, Tax payable, Owner's equity, Revenue, y una cuenta de gastos para cada categoría de factura de proveedor (Software, Contractors, Travel, Office, Marketing y Other).
- Emitir una factura carga en Receivable su total, y abona en Revenue su subtotal y en Tax payable su impuesto, en la fecha de emisión. Un pago carga en Cash y abona en Receivable, en la fecha de pago.
- Una factura de proveedor carga en la cuenta de gastos de su categoría su total, impuesto incluido, y abona en Payable, en la fecha de la factura. El impuesto de una factura de proveedor cuenta como parte del gasto, ya que Accountable no recupera impuestos. Marcar una factura de proveedor como pagada carga en Payable y abona en Cash, en la fecha en que se pagó.
- El saldo inicial de la Configuración carga en Cash y abona en Owner's equity, en su fecha.
- Cada asiento cuadra: sus cargos igualan sus abonos, al centavo. Los importes son centavos enteros.
- Los asientos nunca se cambian ni se eliminan. Cuando algo se anula, se elimina, se cambia o se deshace, un asiento de reversión cancela el antiguo, con la misma fecha que el asiento que revierte, y una factura de proveedor o un saldo inicial cambiado registra después un asiento nuevo. Así las cifras de cada mes siguen coincidiendo con los registros.
- Un asiento se registra en la misma transacción de base de datos que el cambio que lo provoca, para que nunca exista un registro sin su asiento, ni un asiento sin su registro.
- Cada asiento registra de qué registro procede, qué tipo de evento fue y quién hizo el cambio.
- Las cuatro comprobaciones de abajo se ejecutan en su propio archivo de pruebas, backend/tests/test_books_checks.py, que ningún cambio posterior puede editar: cada asiento cuadra; la contabilidad en su conjunto cuadra; Receivable es igual a lo que las facturas emitidas dicen que aún se debe; Payable es igual al total de las facturas de proveedores sin pagar.
- Las páginas de Accounting siguen el diseño de la aplicación, en modo claro y oscuro, y cada marcador de posición dice claramente qué mostrará la página.
- Cada prueba unitaria, antigua y nueva, se ejecuta en menos de un segundo en este ordenador, porque CI se ejecuta en una máquina mucho más lenta.
- Sin dependencias nuevas a menos que el plan justifique alguna.

## Fuera de este cambio

- Los informes en sí.
- Introducir asientos a mano, o cambiar el plan de cuentas.
- Cerrar un ejercicio, declaraciones de impuestos, o recuperar impuestos de facturas de proveedores.
- Cuentas bancarias o conciliar con un extracto bancario.

## Criterios de éxito

1. npm run check pasa.
2. Cada factura emitida, pago, anulación, factura de proveedor, factura de proveedor pagada y saldo inicial tiene exactamente los asientos de arriba, y una reversión cancela su asiento exactamente.
3. Receivable coincide con las facturas, Payable coincide con las facturas de proveedores, y la contabilidad cuadra, con los datos de ejemplo y después de cada tipo de cambio.
4. En una copia nueva con los datos de ejemplo, el Cash de hoy en el libro mayor es igual al saldo de caja que muestra hoy el gráfico de flujo de caja del dashboard.
5. La sección Accounting aparece en el menú con sus cuatro páginas, cada una diciendo lo que llegará.
````

### Los issues

Abre un issue para cada cambio de abajo, con el título indicado y la intención como texto. Usa el título en inglés tal cual, porque la rama y la carpeta del cambio toman su nombre de él. Luego selecciónalos todos en la lista de issues y añade la etiqueta `factory` a todos a la vez. Cada etiqueta arranca su propia ejecución de la fábrica: obsérvalas en la pestaña Actions, y la lista de comprobación de cada issue va marcando las etapas.

#### Profit and loss (pérdidas y ganancias)

````
# Intención: pérdidas y ganancias

## Problema

El dashboard muestra las ventas y la caja, pero nadie puede ver si el negocio está obteniendo beneficios, ni a dónde va su dinero.

## Resultado propuesto

La página Profit and loss bajo Accounting se abre con un gráfico de los últimos 12 meses: los ingresos como una barra cada mes, los gastos a su lado apilados por categoría con el color de cada categoría, y una línea gruesa para el beneficio. Debajo del gráfico, el estado de un periodo elegido: ingresos, cada categoría de gasto, gastos totales, beneficio y el margen de beneficio como porcentaje. Un interruptor elige un mes, un trimestre o un año, con flechas para retroceder por periodos anteriores, y cada cifra muestra su cambio respecto al periodo anterior. Hacer clic en cualquier cifra, en el gráfico o en el estado, abre los asientos que hay detrás, cada uno enlazado a su factura o factura de proveedor.

## Restricciones

- Cada cifra sale de la contabilidad, nunca se vuelve a calcular a partir de las facturas y las facturas de proveedores.
- Los ingresos cuentan cuando se emite una factura, y los gastos en la fecha de la factura de proveedor, así que la página explica en una línea que el beneficio no es lo mismo que la caja.
- Las categorías de gasto usan los mismos colores que el gráfico de gasto de la sección de Dinero del dashboard.
- El gráfico coincide con los demás gráficos del dashboard: la misma librería de gráficos, los colores de la marca en modo claro y oscuro, y los mismos tooltips.
- Un cambio respecto a un periodo sin nada aparece como nuevo, nunca como un porcentaje, y nada se divide entre cero.
- Cada prueba unitaria, antigua y nueva, se ejecuta en menos de un segundo en este ordenador, porque CI se ejecuta en una máquina mucho más lenta.
- Sin dependencias nuevas a menos que el plan justifique alguna.

## Fuera de este cambio

- Presupuestos de gasto, o comparar con un presupuesto.
- Una vista en base de caja.
- Exportar o imprimir el estado.

## Criterios de éxito

1. npm run check pasa.
2. Los ingresos y los gastos de cada mes coinciden exactamente con los asientos de la contabilidad de ese mes, y el estado cuadra.
3. Hacer clic en una cifra lista exactamente los asientos que hay detrás.
4. Los interruptores de mes, trimestre y año y las flechas muestran los periodos correctos, con los cambios correctos respecto al periodo anterior.
5. En una copia nueva con los datos de ejemplo, el gráfico muestra un año completo y la página se ve como parte de la aplicación.
````

#### Balance sheet (balance)

````
# Intención: balance

## Problema

Nadie puede ver qué posee el negocio y qué debe en un día concreto, ni comprobar por sí mismo que la contabilidad cuadra.

## Resultado propuesto

La página Balance sheet bajo Accounting muestra dos columnas una al lado de la otra. A la izquierda, lo que posee el negocio: Cash y Receivable. A la derecha, lo que debe y lo que pertenece al propietario: Payable, Tax payable, Owner's equity y el beneficio hasta la fecha. El total de cada columna está al final, con una marca clara cuando ambos son iguales. Encima de las columnas, dos barras apiladas de la misma altura, una por cada lado, formadas por las cuentas con sus propios colores. Un control deslizante recorre los últimos 12 meses, deteniéndose en el final de cada mes y en hoy. Moverlo vuelve a dibujar las barras y las cifras para esa fecha, para que puedas ver cómo cambia el negocio mes a mes sin dejar de cuadrar. Hacer clic en cualquier cifra abre los asientos que hay detrás, hasta esa fecha.

## Restricciones

- Cada cifra sale de la contabilidad, tal como estaba al final de la fecha elegida.
- El beneficio hasta la fecha son todos los ingresos menos todos los gastos hasta esa fecha, ya que la contabilidad nunca se cierra.
- Si los dos lados llegan a diferir, la página lo dice claramente, con la diferencia, en lugar de ocultarlo.
- El control deslizante funciona con el teclado además de con el ratón.
- Las barras coinciden con los gráficos del dashboard: la misma librería de gráficos, los colores de la marca en modo claro y oscuro, y los mismos tooltips.
- Cada prueba unitaria, antigua y nueva, se ejecuta en menos de un segundo en este ordenador, porque CI se ejecuta en una máquina mucho más lenta.
- Sin dependencias nuevas a menos que el plan justifique alguna.

## Fuera de este cambio

- Comparar dos fechas una al lado de la otra.
- Ratios financieros.
- Exportar o imprimir el estado.

## Criterios de éxito

1. npm run check pasa.
2. Para cada fecha del control deslizante, la cifra de cada cuenta coincide con su saldo en la contabilidad en esa fecha, y los dos lados son iguales.
3. Hacer clic en una cifra lista exactamente los asientos que hay detrás hasta esa fecha.
4. En una copia nueva con los datos de ejemplo, las barras y las columnas están llenas para cada mes y la página se ve como parte de la aplicación.
````

#### Journal (libro diario)

````
# Intención: el libro diario

## Problema

La contabilidad está oculta. Nadie puede ver los asientos que generó una factura o una factura de proveedor, ni seguir el saldo de una cuenta a lo largo del tiempo.

## Resultado propuesto

Cada factura, pago y factura de proveedor muestra un panel de Contabilidad con los asientos que generó: la cuenta, el cargo y el abono de cada línea, con las reversiones marcadas. La página Journal bajo Accounting lista todos los asientos, del más reciente al más antiguo, con filtros por cuenta y por fechas, y una búsqueda por descripción o número de documento, cada asiento enlazado al registro del que procede. Hacer clic en una cuenta en cualquier lugar abre su libro mayor: un gráfico de su saldo durante los últimos 12 meses, y cada línea que la afectó con un saldo acumulado.

## Restricciones

- Todo aquí es de solo lectura. Los asientos no se pueden cambiar desde estas páginas.
- Los cargos y los abonos se muestran como espera un contable: en dos columnas, con los totales de cada asiento iguales.
- El Journal y cada libro mayor siguen siendo rápidos con todos los asientos de los datos de ejemplo, y cargan más a medida que te desplazas o pasas de página.
- El gráfico coincide con los demás gráficos del dashboard: la misma librería de gráficos, los colores de la marca en modo claro y oscuro, y los mismos tooltips.
- Cada prueba unitaria, antigua y nueva, se ejecuta en menos de un segundo en este ordenador, porque CI se ejecuta en una máquina mucho más lenta.
- Sin dependencias nuevas a menos que el plan justifique alguna.

## Fuera de este cambio

- Introducir o editar asientos.
- Exportar el libro diario.

## Criterios de éxito

1. npm run check pasa.
2. El panel de Contabilidad de una factura, un pago o una factura de proveedor muestra exactamente los asientos que generó, reversiones incluidas.
3. El saldo acumulado de cada libro mayor termina en el saldo de la cuenta en la contabilidad.
4. Los filtros y la búsqueda encuentran los asientos correctos.
5. En una copia nueva con los datos de ejemplo, el Journal, los libros mayores y los paneles están llenos y se ven como parte de la aplicación.
````

#### Aged balances (antigüedad de saldos)

````
# Intención: antigüedad de saldos

## Problema

El dashboard muestra cuánto está vencido en total, pero no quién lo debe ni desde cuándo. Lo mismo ocurre con lo que debemos a nuestros proveedores.

## Resultado propuesto

La página Aged balances bajo Accounting tiene dos vistas: lo que nos deben los clientes, y lo que debemos a los proveedores. Cada una lista las organizaciones con dinero pendiente, dividiendo lo que debe cada una en aún no vencido, de 1 a 30, de 31 a 60, de 61 a 90 y más de 90 días de retraso. Cada organización tiene una barra horizontal formada por esas partes, en colores que van de tranquilos a alarmantes, y la lista empieza por quien tiene el dinero pendiente más antiguo. Una fila de totales está al final. Hacer clic en una organización muestra sus facturas o facturas de proveedores abiertas, y un selector de fecha muestra los saldos tal como estaban en un día anterior.

## Restricciones

- El dinero se clasifica por antigüedad según su fecha de vencimiento.
- Los totales concuerdan con la contabilidad: lo que deben los clientes es igual a Receivable, y lo que debemos es igual a Payable, en la fecha elegida.
- Las partes usan los mismos colores que el gráfico de vencidos de la sección de Dinero del dashboard.
- Las barras coinciden con los gráficos del dashboard: la misma librería de gráficos, los colores de la marca en modo claro y oscuro, y los mismos tooltips.
- Cada prueba unitaria, antigua y nueva, se ejecuta en menos de un segundo en este ordenador, porque CI se ejecuta en una máquina mucho más lenta.
- Sin dependencias nuevas a menos que el plan justifique alguna.

## Fuera de este cambio

- Enviar extractos o recordatorios.
- Exportar o imprimir el informe.

## Criterios de éxito

1. npm run check pasa.
2. Las partes de cada organización suman lo que debe, y los totales son iguales a Receivable y Payable en la contabilidad en la fecha elegida.
3. Pruebas con fechas fijas demuestran en qué parte cae cada factura y cada factura de proveedor, incluidos los días límite.
4. En una copia nueva con los datos de ejemplo, ambas vistas tienen clientes y proveedores en cada parte y la página se ve como parte de la aplicación.
````

#### Quote to invoice (de presupuesto a factura)

En el vídeo inicié este desde mi teléfono con Claude Code en la web. La fábrica lo construye igual de bien.

````
# Intención: de presupuesto a factura

## Problema

Cuando un cliente acepta un presupuesto, alguien tiene que volver a escribir sus líneas en una factura nueva, lo que es lento y propicia errores.

## Resultado propuesto

Un presupuesto aceptado tiene un botón Create invoice. Crea un borrador de factura en el acuerdo del presupuesto con las líneas, las cantidades, los precios y el destinatario (Bill to) del presupuesto, y lo abre. Después el presupuesto enlaza a su factura, y la factura enlaza de vuelta al presupuesto.

## Restricciones

- Solo un presupuesto aceptado puede generar una factura, y solo una. Después de eso el botón abre la factura.
- La factura es un borrador normal que se puede cambiar hasta que se emite.
- Las líneas mantienen los precios del presupuesto, aunque el precio de un producto haya cambiado desde entonces.
- El impuesto sale de la Configuración, como en todas las facturas. Si el tipo ha cambiado desde el presupuesto, el borrador lo indica.
- Las facturas de ejemplo que coinciden con un presupuesto aceptado están enlazadas a él.
- Cada prueba unitaria, antigua y nueva, se ejecuta en menos de un segundo en este ordenador, porque CI se ejecuta en una máquina mucho más lenta.
- Sin dependencias nuevas a menos que el plan justifique alguna.

## Fuera de este cambio

- Facturar parte de un presupuesto, o un anticipo.
- Una factura para varios presupuestos.

## Criterios de éxito

1. npm run check pasa.
2. Las líneas, las cantidades y los precios de la factura coinciden exactamente con los del presupuesto.
3. Una segunda factura del mismo presupuesto se rechaza, a través de la página o de la API.
4. El presupuesto y la factura se enlazan entre sí.
````

### Revisa y fusiona

Cada pull request se abre como borrador mientras trabaja la fábrica, y pasa a estar listo cuando están hechas las correcciones de la revisión. Entonces, como líder, lee el cambio y la revisión, y ejecuta las comprobaciones completas en tu ordenador antes de fusionarlo:

```
git fetch fork
git checkout <the pull request's branch>
npm run check
```

La fábrica ejecuta `npm run check:quick`, que omite las pruebas end-to-end. En mi ejecución, ocho de las pruebas end-to-end que escribió la fábrica fallaron en mi ordenador, todas por errores en las pruebas, y las corregí antes de fusionar. Luego fusiónalo en GitHub. Después de cada fusión el agente de fusión actualiza los demás con `main`, resolviendo cualquier conflicto y volviendo a ejecutar las comprobaciones, así que fusiona el siguiente cuando haya terminado.

Luego actualiza tu `main` local:

```
git checkout main
git pull fork main
npm run seed
npm run dev
```
