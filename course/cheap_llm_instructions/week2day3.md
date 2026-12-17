# Instrucciones alternativas para LLM baratos o gratuitos

Estas instrucciones se basan en las instrucciones principales de [course/instructions/week2day3.md](../instructions/week2day3.md). Son más adecuadas si trabajas con modelos baratos o gratuitos.

**Qué es diferente respecto a las instrucciones principales:** hoy no hay nada que construir. Un equipo más grande trabajando en paralelo requiere un modelo grande y muchas horas de tiempo de agente. En esta vía ves las clases en su lugar. Tu propia construcción se queda como está en tu `main`, lista para el tablero de pipeline del día 5 de la semana 2.

# Instrucciones de la semana 2, día 3

En las clases de hoy un equipo más grande construye tres funcionalidades al mismo tiempo: presupuestos, facturas y facturas de proveedores. El líder de integración las fusiona y rastrea un bug encontrado por el camino. Luego el líder crea una única sección de Dinero mientras cuatro desarrolladores trabajan sobre el código fusionado: una revisión, una refactorización, los datos de ejemplo y un gráfico de flujo de caja.

## En esta vía

Ve las clases. Tu construcción no cambia hoy.

## Si quieres ver mi construcción

No es recomendable. Mi construcción es mucho más grande que la tuya, y el resto de esta vía no la necesita. Si aun así quieres verla, usa un segundo clon del repositorio en una carpeta propia junto a `accountable`, para que tu propia construcción y su base de datos se queden como están.

Si hiciste el segundo clon el día 2, abre una terminal en tu carpeta `accountable-ed` y sáltate las tres primeras líneas. Si no, empieza en tu carpeta `accountable`:

```
cd ..
git clone https://github.com/ed-donner/accountable accountable-ed
cd accountable-ed
git checkout week2day3-end
npm install
uv sync
npm run seed
npm run dev
```

`npm run seed` pone mis datos de ejemplo en la propia base de datos de la segunda carpeta. Pide confirmación primero: escribe `yes`. Detén tu propia aplicación antes de arrancar la mía, ya que ambas usan los mismos puertos. Pulsa Ctrl+C para detenerla. Cuando termines, puedes eliminar la carpeta `accountable-ed`.

## El extra opcional

El día termina con una clase opcional: uso Claude Code para hacer un pequeño cambio en Odoo, una suite de aplicaciones empresariales con unos 3 millones de líneas de código. Todos los pasos están en mi fork de Odoo, por si quieres probarlo: [ed-donner/ownership](https://github.com/ed-donner/ownership).
