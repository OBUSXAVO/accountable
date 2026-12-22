# Intención: ajustes de la empresa

## Problema

Los presupuestos y las facturas necesitarán los datos de la propia empresa: su nombre y dirección, su impuesto, cuánto tiempo tienen los clientes para pagar y cómo se numeran los documentos. Accountable no tiene dónde guardarlos.

## Resultado propuesto

Una página Ajustes, que se abre desde el menú de tus iniciales, guarda los datos de la empresa para sus documentos: nombre, dirección, email y teléfono, nombre y tasa del impuesto, condiciones de pago en días, y prefijos de los números de presupuesto y de factura. Cualquier persona del equipo puede cambiarlos, y la página muestra quién los cambió por última vez y cuándo.

## Restricciones

- Hay un único conjunto de ajustes para todo el equipo, guardado en la base de datos, no en variables de entorno.
- La tasa del impuesto es un porcentaje de 0 a 100, con hasta tres decimales, como 16 % u 8,875 %. Se guarda de forma exacta, nunca como número de coma flotante. El nombre del impuesto es texto libre, como IVA.
- Las condiciones de pago son un número entero de días, de 0 a 365.
- Los prefijos tienen de 1 a 10 caracteres: letras de la A a la Z, mayúsculas o minúsculas, cifras y guiones, y se guardan tal como se escriben. Los dos prefijos deben ser distintos, sin distinguir mayúsculas, y ninguno puede empezar por el otro, para que un presupuesto y una factura nunca compartan número.
- El nombre de la empresa, la tasa, las condiciones de pago y los dos prefijos son obligatorios. La dirección, el email, el teléfono y el nombre del impuesto pueden quedar vacíos.
- La dirección es un único cuadro de texto libre, con las líneas que haga falta.
- El backend comprueba todos los valores, además de la página.
- Una base de datos nueva empieza con los ajustes de una empresa inventada que encaja con los acuerdos de ejemplo, con IVA del 16 %.
- Cada prueba unitaria, antigua o nueva, se ejecuta en menos de un segundo en este equipo, porque la CI se ejecuta en una máquina mucho más lenta.
- Sin dependencias nuevas, salvo que el plan justifique alguna.

## Decisiones

- **Bases de datos que ya existen:** no reciben la empresa inventada, porque su nombre podría acabar en facturas reales. Empiezan con los datos de la empresa vacíos y estos valores: 30 días para pagar, prefijos QT- e INV-, impuesto IVA y tasa 0. La página pide el nombre de la empresa hasta que alguien lo guarde, y no indica que nadie haya cambiado los ajustes.
- **Restablecer:** `npm run seed` y `scripts/reset` vuelven a poner los ajustes de la empresa inventada, porque borran todos los datos. El aviso previo lo dice.

## No incluido en este cambio

- Usar los ajustes en documentos. Los presupuestos y las facturas llegan después.
- El contador de los números de presupuesto y de factura, que llega con ellos.
- Monedas distintas del dólar estadounidense, o más de una tasa de impuesto.
- El logo y el diseño de los documentos, que son parte de las facturas.
- Preferencias personales.

## Criterios de éxito

1. `npm run check` pasa.
2. Los ajustes se pueden cambiar y guardar, y todo el que inicia sesión ve los mismos.
3. Los valores fuera de rango, como un impuesto del 150 % o 400 días para pagar, y los prefijos que chocan, como INV- e inv-, se rechazan con un mensaje claro, tanto desde la página como desde la API.
4. La página muestra quién cambió los ajustes por última vez y cuándo.
5. Una base de datos que ya existía empieza sin datos de empresa y con los valores de partida, y la página pide el nombre hasta que se guarda uno.
