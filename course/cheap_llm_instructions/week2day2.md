# Instrucciones alternativas para LLM baratos o gratuitos

Estas instrucciones se basan en las instrucciones principales de [course/instructions/week2day2.md](../instructions/week2day2.md). Son más adecuadas si trabajas con modelos baratos o gratuitos.

**Qué es diferente respecto a las instrucciones principales:** hoy no hay nada que construir. Construir funcionalidades en paralelo requiere un modelo grande y horas de tiempo de agente. En esta vía ves las clases en su lugar. Tu propia construcción se queda como está en tu `main`, lista para el tablero de pipeline del día 5 de la semana 2.

# Instrucciones de la semana 2, día 2

En las clases de hoy un equipo construye dos funcionalidades al mismo tiempo: productos y configuración de la empresa. El líder prepara `main` primero. Luego dos desarrolladores construyen cada uno una funcionalidad con su propio agente de programación en su propio worktree, y la persona que fusiona junta ambas.

## En esta vía

Ve las clases. Tu construcción no cambia hoy.

## Si quieres ver mi construcción

No es recomendable. Mi construcción es mucho más grande que la tuya, y el resto de esta vía no la necesita. Si aun así quieres verla, clona el repositorio una segunda vez en una carpeta propia junto a `accountable`, para que tu propia construcción y su base de datos se queden como están. En una terminal en tu carpeta `accountable`:

```
cd ..
git clone https://github.com/ed-donner/accountable accountable-ed
cd accountable-ed
git checkout week2day2-end
npm install
uv sync
npm run seed
npm run dev
```

`npm run seed` pone mis datos de ejemplo en la propia base de datos de la segunda carpeta. Pide confirmación primero: escribe `yes`. Detén tu propia aplicación antes de arrancar la mía, ya que ambas usan los mismos puertos. Pulsa Ctrl+C para detenerla. Cuando termines, puedes eliminar la carpeta `accountable-ed`.

## El extra opcional

El día termina con una clase opcional: uso Claude Code y el AI-DLC v2 de AWS para construir Accountable Status, una página de estado para Accountable. Todos los pasos están en su propio repositorio, por si quieres probarlo: [ed-donner/accountable-status](https://github.com/ed-donner/accountable-status).
