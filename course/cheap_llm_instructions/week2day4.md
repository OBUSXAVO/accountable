# Instrucciones alternativas para LLM baratos o gratuitos

Estas instrucciones se basan en las instrucciones principales de [course/instructions/week2day4.md](../instructions/week2day4.md). Son más adecuadas si trabajas con modelos baratos o gratuitos.

**Qué es diferente respecto a las instrucciones principales:** hoy no hay nada que construir. La fábrica de software ejecuta agentes de programación en GitHub con una suscripción de Claude y lleva muchas horas de tiempo de agente. En esta vía ves las clases en su lugar. Tu propia construcción se queda como está en tu `main`, lista para el tablero de pipeline del día 5 de la semana 2.

# Instrucciones de la semana 2, día 4

En las clases de hoy una fábrica de software construye la parte contable de Accountable. Cada issue arranca un agente de programación en los propios ordenadores de GitHub, que lo lleva por las seis etapas y abre un pull request. Un segundo agente revisa cada uno, y el líder fusiona. Primero va la contabilidad, luego pérdidas y ganancias, un balance, el libro diario, antigüedad de saldos y una factura creada a partir de un presupuesto aceptado.

## En esta vía

Ve las clases. Tu construcción no cambia hoy.

## Si quieres ver mi construcción

No es recomendable. Mi construcción es mucho más grande que la tuya, y el resto de esta vía no la necesita. Si aun así quieres verla, usa un segundo clon del repositorio en una carpeta propia junto a `accountable`, para que tu propia construcción y su base de datos se queden como están.

Si hiciste el segundo clon el día 2 o el día 3, abre una terminal en tu carpeta `accountable-ed` y sáltate las tres primeras líneas. Si no, empieza en tu carpeta `accountable`:

```
cd ..
git clone https://github.com/ed-donner/accountable accountable-ed
cd accountable-ed
git checkout week2day4-end
npm install
uv sync
npm run seed
npm run dev
```

`npm run seed` pone mis datos de ejemplo en la propia base de datos de la segunda carpeta. Pide confirmación primero: escribe `yes`. Detén tu propia aplicación antes de arrancar la mía, ya que ambas usan los mismos puertos. Pulsa Ctrl+C para detenerla. Cuando termines, puedes eliminar la carpeta `accountable-ed`.

## El extra opcional

El día termina con dos clases opcionales: uso Claude Code Projects para construir Accountable Support, un sistema de tickets para el equipo de soporte de Accountable. Projects necesita un plan Claude Pro o superior. Todos los pasos están en su propio repositorio plantilla, por si quieres probarlo: [ed-donner/accountable-support](https://github.com/ed-donner/accountable-support).
