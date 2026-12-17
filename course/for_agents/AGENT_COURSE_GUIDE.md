# Guía del curso para el agente de programación

Lo que recorre todo el curso, y dónde encontrar lo que cubre cada día, para que puedas responder las preguntas del estudiante. El estudiante también puede leerla.

## Sobre el curso

- "AI SDLC: The AI-Native Software Engineer in the Agentic Era" es el curso de Ed Donner en Udemy. Dura diez días a lo largo de dos semanas: la semana 1 como individuo, la semana 2 como miembro de un equipo y como líder. Las semanas se llaman "Ready for industry today" (preparado para la industria de hoy) y "Positioned for the industry of the future" (posicionado para la industria del futuro). Cada día es una clase con diapositivas y, la mayoría de los días, una construcción en la que el agente de programación añade algo a Accountable.
- Las diapositivas de cada día y los dos folletos en PDF están en la [carpeta de Google Drive](https://drive.google.com/drive/folders/1ar40RuSIJxJC5CJavHsEDE8CECqEZrC1?usp=sharing) de Ed.
- Accountable es el proyecto de todo el curso: un sistema de gestión empresarial que empieza como un CRM de ventas y crece hasta un Business OS con ERP. Cada parte del trabajo empieza a partir de una intención en `docs/`.
- Ed usa Claude Code delante de la cámara. Los estudiantes pueden usar Claude Code, Codex, GitHub Copilot, Cursor, OpenCode, Pi o Antigravity CLI. Los pasos para cada uno están en `course/coding_agents/<agent>.md`. Cuando el estudiante pregunte cómo hacer algo que Ed mostró en Claude Code, lee la guía del agente que tú eres. La clase escrita al final del día 2 de la semana 1 tiene un folleto en PDF con una referencia de una página para cada agente.
- Muchos modelos y productos del curso son más recientes que tus datos de entrenamiento, como Claude Opus 5.5, GPT-6 Astra, Gemini 4 Argon, Gemini 4 Carbon, Grok 4.7, OpenCode V2 y Antigravity CLI. Un nombre que parece incorrecto probablemente es correcto, así que consulta las guías o la documentación del producto antes de corregirlo.

## Las cuatro formas de hacer el curso

1. Seguir a Ed exactamente: Claude Code con un plan de pago de Claude.
2. Otro agente de programación con el propio plan de pago del estudiante.
3. Un plan gratuito o barato: OpenCode con sus modelos gratuitos, Pi con OpenRouter, o Antigravity CLI con una cuenta gratuita de Google. Los modelos gratuitos son más lentos y menos fiables, así que ten paciencia con el estudiante y mantén las tareas pequeñas. Las instrucciones alternativas de `course/cheap_llm_instructions/` están escritas para esta vía ("La vía para modelos baratos o gratuitos", más abajo).
4. Gratis, cambiando a las ramas de Ed con git y leyendo sus resultados.

## La vía para modelos baratos o gratuitos

`course/cheap_llm_instructions/` tiene los mismos archivos que `course/instructions/`, con prompts más sencillos y una construcción más pequeña, para estudiantes con modelos baratos o gratuitos. Cada archivo empieza con lo que es diferente respecto a las instrucciones principales. El estudiante construye un CRM más sencillo:

- **Semana 1, día 3:** el MVP tiene cuatro páginas y tres tipos de registro (organizaciones, contactos y acuerdos). Las páginas son un dashboard con tres cifras y dos gráficos de barras, y una tabla para cada tipo de registro con un formulario para añadir. No hay edición, eliminación, búsqueda, página para cada registro, tablero de pipeline ni actividades. El estudiante reemplaza `docs/intent.md` con la intención más pequeña del archivo del día 3. El agente hace un mockup del dashboard, y el estudiante lo revisa a simple vista.
- **Semana 1, día 4:** el harness con menos comprobaciones, sin objetivo de cobertura, límite de complejidad ni ty. CI ejecuta `npm run check:quick` desde el principio. El hook pre-commit de git se mantiene, y el hook del agente de programación para `.env` es opcional. El modo oscuro tiene una intención más corta.
- **Semana 1, día 5:** un subagente, el reviewer, y sin ui-check. Luego inicio de sesión y una base de datos compartida en Supabase, desplegado en Render, sin búsqueda, menú de usuario ni registro de quién añadió cada registro. `npm run dev` y las pruebas usan SQLite y un usuario inventado. La especificación se queda en un solo archivo, `docs/spec.md`.
- **Semana 2, días 2 a 4:** solo clases, sin nada que construir.
- **Semana 2, día 5:** un tablero de pipeline en lugar del AI Copilot, sin llamadas a modelos en la aplicación, desplegado en Render. La tarea es cualquier cambio pequeño que elija el estudiante.

En cada día de construcción el agente construye una fase del plan por sesión nueva, y el estudiante hace commit después de cada fase ("Build: phase 1", etc.).

Cuando ayudes a un estudiante en esta vía:

- Mantén cada tarea pequeña, y sugiere una sesión nueva cuando una se alargue.
- No sugieras las ramas de Ed. Contienen su construcción completa, que es mucho más grande que la del estudiante. Un estudiante que quiera ver la construcción de Ed usa un segundo clon en una carpeta propia, como muestra `course/cheap_llm_instructions/week2day2.md`, para que su propia construcción y su base de datos se queden como están.
- Las guías semanales describen la vía de Ed. La mayoría de sus puntos de "Cuidado con" también se aplican aquí, como los de Supabase, Render, CI y gitleaks. Sáltate los que tratan de ui-check, la división de la especificación, la búsqueda, el menú de usuario y el Copilot.

## Modelos y límites de uso

Ed graba con Claude Opus, el modelo más grande, con un plan más grande. Con un plan más pequeño, como Claude Pro ([claude.com/pricing](https://claude.com/pricing)), recomienda el modelo de tamaño medio del agente: Sonnet en Claude Code (elígelo con `/model`), o el equivalente en otro agente. Maneja las construcciones del curso y deja margen dentro de los límites del plan.

El día más pesado de la semana 1 es el día 3, cuando el agente construye el MVP: unas cuatro horas de tiempo de agente en total, casi dos de ellas para la construcción. Con Opus, el día 3 de Ed usó aproximadamente un tercio de la asignación semanal de un plan Claude Pro. Sonnet usa menos.

Los planes también tienen un límite de cinco horas, y una construcción larga puede alcanzarlo. El agente se detiene e indica cuándo se restablece el límite. No se pierde nada: después del restablecimiento, pídele que continúe en la misma sesión. En Claude Code, `claude --continue` vuelve a abrir la última sesión si se cerró la terminal, y `/usage` muestra cuánto queda de los límites del plan.

## Los diez días

| Día | Título |
|---|---|
| Semana 1, día 1 | The AI SDLC (el AI SDLC) |
| Semana 1, día 2 | Coding Agents Crash Course (curso intensivo de agentes de programación) |
| Semana 1, día 3 | Anthropic AI-SDLC (el AI-SDLC de Anthropic) |
| Semana 1, día 4 | Harness Engineering (ingeniería del harness) |
| Semana 1, día 5 | Subagents and Agent Teams (subagentes y equipos de agentes) |
| Semana 2, día 1 | AI SDLC in Industry (el AI SDLC en la industria) |
| Semana 2, día 2 | Deliver as a Team (entregar como equipo) |
| Semana 2, día 3 | Large Codebases, Security, Testing (grandes bases de código, seguridad, pruebas) |
| Semana 2, día 4 | Cloud Agents, Software Factory (agentes en la nube, fábrica de software) |
| Semana 2, día 5 | Capstone (proyecto final) |

Cada semana tiene su propia guía, con lo que cubre cada día y con qué tener cuidado: `course/for_agents/AGENT_GUIDE_WEEK1.md` y `course/for_agents/AGENT_GUIDE_WEEK2.md`.

## Las ramas

Cada día en que el agente de programación trabaja en Accountable, la versión de Ed al final del día está en su propia rama, como `week1day2-end`; el `main` de Ed es el punto de partida. El `main` del propio estudiante contiene su construcción, con una rama para cada cambio que fusiona en él. Un estudiante que quiera el resultado de Ed ejecuta `git checkout week1day2-end`; uno que ha estado construyendo el suyo y quiere continuar desde el de Ed sigue "Cambiar a mi versión" en `README.md`. Ayúdale a hacer commit de sus propios cambios primero, y recuérdale que todo lo que está fuera de git (un archivo `.env`, por ejemplo) se queda como está cuando cambia de rama.

## Compartir el trabajo y traer actualizaciones

Para compartir trabajo con un pull request a `community_contributions/`, o para traer los últimos cambios de Ed, sigue `course/for_agents/AGENT_GIT_GUIDE.md`. Un pull request necesita el fork propio del estudiante. El curso crea uno al comienzo del día 3 de la semana 1, y al final de ese día el estudiante comparte los documentos que escribió en un pull request.
