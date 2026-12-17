# AI SDLC: el ingeniero de software nativo de IA en la era agéntica

## Accountable: el proyecto del curso

![Un alienígena sostiene un barco en miniatura junto al Tower Bridge al amanecer](assets/accountable.jpg)

Este es el repositorio que acompaña al curso. Accountable es un sistema de gestión empresarial: un CRM de ventas que crece hasta convertirse en un Business OS completo, incluido un ERP. A lo largo de las dos semanas, tú y tu agente de programación lo construís juntos, usando las prácticas que enseña el curso.

_Si estás viendo esto en VS Code o Cursor, haz clic derecho en `README.md` en el Explorador de la izquierda y elige **Open Preview** para verlo con formato._

## Qué hay en este repositorio

- `docs/`: los documentos de Accountable, como qué construimos y el stack tecnológico que usa.
- `course/`: tus guías. [course/SETUP.md](course/SETUP.md) instala las herramientas, y [course/coding_agents/](course/coding_agents/) tiene los pasos para cada agente de programación.
- `course/for_agents/`: guías para tu agente de programación, para que pueda ayudarte con el curso.
- `course/instructions/`: instrucciones adicionales para algunos días, como todos los prompts de los días 3 a 5 de la semana 1, la demo de worktrees del día 1 de la semana 2, mis puntos de control de los días 2 a 4 de la semana 2, y todos los prompts del día 5 de la semana 2.
- `course/cheap_llm_instructions/`: los mismos días con prompts más sencillos y una construcción más pequeña, para modelos baratos o gratuitos.
- `AGENTS.md`: las instrucciones que tu agente de programación lee al comienzo de cada sesión.
- `community_contributions/`: trabajos compartidos por los estudiantes, añadidos mediante pull request.

## Enlaces clave

- Las diapositivas de cada día y los dos folletos en PDF: [mi carpeta de Google Drive](https://drive.google.com/drive/folders/1ar40RuSIJxJC5CJavHsEDE8CECqEZrC1?usp=sharing)
- Mi plan de estudios de cursos en Udemy: [edwarddonner.com/curriculum](https://edwarddonner.com/curriculum)
- Mi avatar digital, que responde preguntas frecuentes sobre mis cursos: [edwarddonner.com/avatar](https://edwarddonner.com/avatar)

Y por si no me lo has oído decir suficientes veces, me encantaría que conectaras conmigo o me siguieras en [LinkedIn](https://www.linkedin.com/in/eddonner/) o te suscribieras en [YouTube](https://youtube.com/@edward.donner).

## Cuatro formas de hacer el curso

1. **Sígueme exactamente.** Yo uso Claude Code en la terminal de VS Code, con un plan de pago de Claude ([claude.com/pricing](https://claude.com/pricing)).
2. **Usa tu propio plan de pago** con otro agente de programación. La guía de tu agente en [course/coding_agents/](course/coding_agents/) tiene todos los pasos.
3. **Usa un plan gratuito o barato:** OpenCode con sus modelos gratuitos, Pi con OpenRouter, o Antigravity CLI con una cuenta gratuita de Google. Sigue la guía de tu agente, y ten en cuenta que los modelos gratuitos requieren mucha paciencia. Las instrucciones alternativas de [course/cheap_llm_instructions/](course/cheap_llm_instructions/) dan a estos modelos más posibilidades de éxito. Construyes un CRM más sencillo pasando por las mismas etapas, con un tablero de pipeline en lugar del AI Copilot.
4. **Hazlo gratis y vívelo a través de mí.** Cambia a mi código con git cada día (ver más abajo) y obtén mis resultados sin gastar tokens ni tiempo.

Las guías para cada agente:

- [Claude Code](course/coding_agents/claude_code.md)
- [Codex](course/coding_agents/codex.md)
- [GitHub Copilot](course/coding_agents/github_copilot.md)
- [Cursor](course/coding_agents/cursor.md)
- [OpenCode](course/coding_agents/opencode.md)
- [Pi](course/coding_agents/pi.md)
- [Antigravity CLI](course/coding_agents/antigravity.md)
- [Devin CLI](community_contributions/LieBieS/devin.md) (contribución de la comunidad)

## Para obtener ayuda inmediata

Simplemente pregunta a tu agente de programación. Sabe que está trabajando en este curso, y las guías de `course/for_agents/` le dicen qué cubre cada día.

## Cambiar a mi versión

Puedes seguir todo el curso con tu propia construcción. Cada día en que trabajamos en Accountable con un agente de programación, mi versión al final del día está en su propia rama:

| Comando | Qué obtienes |
|---|---|
| `git checkout main` | Tu propia construcción. Cuando clonas por primera vez, es el punto de partida: los documentos en `docs/` y nada configurado todavía |
| `git checkout week1day2-end` | Mi configuración del día 2 de la semana 1 en Claude Code: permisos, el servidor MCP de Playwright, la skill de marca y el plugin frontend-design |
| `git checkout week1day3-end` | Mi construcción del día 3 de la semana 1 en Claude Code: el MVP del CRM de ventas, con sus documentos y pruebas |
| `git checkout week1day4-end` | Mi construcción del día 4 de la semana 1 en Claude Code: el harness (mis estándares de código, `npm run check`, hooks y CI) y el modo oscuro. Instala gitleaks primero, como muestran las instrucciones del día 4, porque su hook de commit lo necesita |
| `git checkout week1day5-end` | Mi construcción del día 5 de la semana 1 en Claude Code: los subagentes reviewer y ui-check, luego el inicio de sesión con Supabase, la búsqueda y el menú de usuario, listo para desplegar en Render. Para ejecutarlo contra Supabase o desplegarlo, necesitas tu propio proyecto de Supabase y tu `.env`, como muestran las instrucciones del día 5 |
| `git checkout week2day2-end` | Mi construcción del día 2 de la semana 2: productos y configuración de la empresa, construidos como dos funcionalidades al mismo tiempo |
| `git checkout week2day3-end` | Mi construcción del día 3 de la semana 2: presupuestos, facturas y facturas de proveedores, el gráfico de flujo de caja y una única sección de Dinero |
| `git checkout week2day4-end` | Mi construcción del día 4 de la semana 2, desde una fábrica de software en GitHub: la contabilidad por partida doble, pérdidas y ganancias, un balance, el libro diario, antigüedad de saldos y una factura creada a partir de un presupuesto aceptado |
| `git checkout week2day5-end` | Mi construcción del día 5 de la semana 2: el AI Copilot. Necesita una clave de OpenRouter en tu `.env`, como muestran las instrucciones del día 5 |

Haz commit de tus propios cambios antes de cambiar de rama. A partir del día 2 de la semana 2, ejecuta `npm run seed` después de cambiar, y luego `npm run dev`. `npm run seed` actualiza tu base de datos local y vuelve a poner los datos de ejemplo, y pide confirmación primero: escribe `yes`.

Tu `main` contiene tu propia construcción durante todo el curso, y cada cambio tiene su propia rama que fusionas en `main` (el día 3 de la semana 1 lo explica). Si has estado construyendo tu propia versión y quieres continuar desde la mía, guarda la tuya en una rama con un nombre que no hayas usado todavía, y luego mueve tu `main` a mi rama del día que quieras. Por ejemplo, para mi configuración del día 2:

```bash
git branch my-day2
git checkout --no-track -B main origin/week1day2-end
```

Las instrucciones de cada día dan estos comandos con un nombre de rama para ese día.

## Comparte tu trabajo

¡Me encantaría ver lo que construyes! Por favor, compártelo con un pull request a `community_contributions`. Un pull request necesita tu propio fork del repositorio. Creamos uno al comienzo del día 3 de la semana 1, y al final de ese día compartes los documentos que escribiste. Los pasos, y cómo traer mis últimos cambios, están en [course/for_agents/AGENT_GIT_GUIDE.md](course/for_agents/AGENT_GIT_GUIDE.md), y tu agente de programación puede guiarte por ellos.

## El recorrido

### Semana 1: preparado para la industria de hoy

**Día 1: el AI SDLC.** Todavía sin código: el curso, el mercado laboral y el ciclo de vida que seguimos.

**Día 2: curso intensivo de agentes de programación.** Instala las herramientas y tu agente de programación ([course/SETUP.md](course/SETUP.md)), configúralo pieza a pieza (instrucciones, ajustes, permisos, un servidor MCP, una skill, un plugin), y luego revisa tu repositorio y haz commit. Los pasos para tu agente están en [course/coding_agents/](course/coding_agents/). Mi configuración: `git checkout week1day2-end`.

**Día 3: el AI-SDLC de Anthropic.** Construye el MVP de Accountable, un CRM de ventas para una persona, y llévalo por cada etapa del SDLC nativo de IA de Anthropic en una rama: Planificar, Diseñar, Construir, Probar, Desplegar y Mantener. Haz un fork del repositorio al comienzo del día y comparte los documentos que escribiste en un pull request al final. Todos los prompts están en [course/instructions/week1day3.md](course/instructions/week1day3.md). Mi construcción: `git checkout week1day3-end`, y luego `npm run dev`.

**Día 4: ingeniería del harness.** Añade un harness a Accountable: tus estándares de código, `npm run check`, hooks para git y para tu agente de programación, y CI en GitHub. Luego añade el modo oscuro pasando por las seis etapas, con el harness en su sitio. Todos los prompts están en [course/instructions/week1day4.md](course/instructions/week1day4.md). Mi construcción: instala gitleaks como muestran las instrucciones, luego `git checkout week1day4-end` y `npm run dev`.

**Día 5: subagentes y Agent Teams.** Añade dos subagentes, un revisor de código y un verificador de UI. Luego lleva un cambio por las seis etapas: inicio de sesión y una base de datos compartida en Supabase, búsqueda y un menú de usuario, terminando con la aplicación en producción en Render. Lo construyo con un equipo de agentes delante de la cámara, como demostración. Todos los prompts están en [course/instructions/week1day5.md](course/instructions/week1day5.md). Mi construcción: `git checkout week1day5-end` y `npm run dev`, que lo ejecuta en tu ordenador con datos de ejemplo y sin Supabase. Para ejecutarlo contra Supabase o desplegarlo, primero configura tu propio proyecto de Supabase y escribe tu `.env`, como muestran las instrucciones del día 5.

### Semana 2: posicionado para la industria del futuro

**Día 1: el AI SDLC en la industria.** Hoy no hay código: cómo funcionan los ciclos de vida del AI SDLC para equipos, con el AI-DLC v2 de AWS en más detalle. Al final hago una demo de los git worktrees, y los pasos están en [course/instructions/week2day1.md](course/instructions/week2day1.md) si quieres seguirla.

**Día 2: entregar como equipo.** Un equipo construye dos funcionalidades al mismo tiempo: productos y configuración de la empresa. El líder prepara `main` primero, luego dos desarrolladores construyen cada uno una funcionalidad con su propio agente de programación en su propio worktree, y la persona que fusiona junta ambas. Sigue mis puntos de control en [course/instructions/week2day2.md](course/instructions/week2day2.md). Mi construcción: `git checkout week2day2-end`, luego `npm run seed` y `npm run dev`.

**Extra opcional del día 2: AWS AI-DLC.** Usa Claude Code y el AI-DLC v2 de AWS para construir Accountable Status, una página de estado para Accountable. Todos los pasos están en su repositorio: [ed-donner/accountable-status](https://github.com/ed-donner/accountable-status).

**Día 3: grandes bases de código, seguridad, pruebas.** Un equipo más grande construye presupuestos, facturas y facturas de proveedores al mismo tiempo, y el líder de integración los fusiona, rastreando un bug por el camino. Luego el líder crea una única sección de Dinero mientras cuatro desarrolladores trabajan sobre el código fusionado: una revisión, una refactorización, los datos de ejemplo y un gráfico de flujo de caja. Sigue mis puntos de control en [course/instructions/week2day3.md](course/instructions/week2day3.md). Mi construcción: `git checkout week2day3-end`, luego `npm run seed` y `npm run dev`.

**Extra opcional del día 3: una gran base de código.** Usa Claude Code para hacer un pequeño cambio en Odoo, una suite de aplicaciones empresariales con unos 3 millones de líneas de código. Todos los pasos están en mi fork de Odoo: [ed-donner/ownership](https://github.com/ed-donner/ownership).

**Día 4: agentes en la nube, fábrica de software.** Una fábrica de software construye la parte contable de Accountable. Cada issue arranca un agente de programación en los propios ordenadores de GitHub, que lo lleva por las seis etapas y abre un pull request. Un segundo agente revisa cada uno, y el líder fusiona. Primero va la contabilidad, luego pérdidas y ganancias, un balance, el libro diario, antigüedad de saldos y una factura creada a partir de un presupuesto aceptado. Sigue mis puntos de control en [course/instructions/week2day4.md](course/instructions/week2day4.md). Mi construcción: `git checkout week2day4-end`, luego `npm run seed` y `npm run dev`.

**Extra opcional del día 4: Claude Code Projects.** Usa Claude Code Projects para construir Accountable Support, un sistema de tickets para el equipo de soporte de Accountable. Todos los pasos están en su repositorio plantilla: [ed-donner/accountable-support](https://github.com/ed-donner/accountable-support).

**Día 5: proyecto final.** Integra un AI Copilot en tu propia versión de Accountable: un panel donde preguntas sobre tu CRM y tu contabilidad en lenguaje natural y le pides que haga cambios por ti. Lo llevas por las seis etapas a partir de una intención, y luego lo despliegas en Render. Su modelo viene de OpenRouter, que ofrece modelos gratuitos. Todos los prompts están en [course/instructions/week2day5.md](course/instructions/week2day5.md). Luego tu tarea: una importación desde Salesforce, Pipedrive u otro CRM que elijas. Mi construcción: `git checkout week2day5-end`, luego `npm run seed` y `npm run dev`.
