# Instrucciones alternativas para LLM baratos o gratuitos

Estas instrucciones se basan en los prompts de mis diapositivas del día 3 de la semana 1 y en las instrucciones principales de [course/instructions/week1day3.md](../instructions/week1day3.md). Son más adecuadas si trabajas con modelos baratos o gratuitos. Sigues las mismas seis etapas que en la clase con una construcción mucho más pequeña.

**La vía a lo largo del curso.** Construyes un CRM más sencillo: el MVP hoy, un harness y modo oscuro el día 4, inicio de sesión y un despliegue en Render el día 5, y un tablero de pipeline el día 5 de la semana 2. Los días 2 a 4 de la semana 2 son solo clases. Mis ramas contienen mi construcción completa, que es mucho más grande que esta, así que quédate en tu propia construcción todo el tiempo.

**Qué es diferente respecto a las instrucciones principales:**

- Un MVP más pequeño con cuatro páginas y tres tipos de registro. Las páginas son un dashboard con dos gráficos, y tablas con un formulario para añadir. No hay edición, eliminación, búsqueda, tablero de pipeline ni actividades.
- Al principio de Plan, reemplazas `docs/intent.md` con la intención más pequeña de abajo.
- Tu agente hace un mockup del dashboard, y tú lo revisas a simple vista. No hay capturas de pantalla con Playwright.
- Tu agente construye una fase por sesión, y haces commit después de cada fase.
- Unas pocas pruebas en cada nivel son suficientes.
- Comparas la aplicación con el mockup tú mismo.

# Instrucciones de la semana 1, día 3

## Trabajar con un modelo barato o gratuito

- **Un paso cada vez.** Inicia una sesión nueva siempre que un paso lo diga, y siempre que el agente empiece a dar vueltas. Una sesión nueva tiene un contexto limpio, y `docs/plan.md` le dice lo que está hecho.
- **Haz commit después de cada paso que funcione.** Para descartar un intento fallido y volver a tu último commit:

  ```
  git restore .
  git clean -fd
  ```

- **Haz una pregunta más pequeña cuando un paso falle dos veces.** Describe una sola cosa que esté mal, como "El gráfico de barras del dashboard está vacío. Encuentra la causa raíz y corrígela."
- **Límites de uso.** Los modelos gratuitos y los planes gratuitos limitan cuánto puedes usarlos cada día o semana, y la guía de tu agente en [course/coding_agents/](../coding_agents/) dice cuáles son. Si alcanzas un límite, continúa una vez que se restablezca, en una sesión nueva.

## Haz un fork del repositorio

Compartes los documentos de hoy en un pull request al final del día, y para eso necesitas tu propio fork:

1. Abre https://github.com/ed-donner/accountable y haz clic en **Fork**, luego en **Create fork**.
2. Añade tu fork como segundo remoto, con tu nombre de usuario de GitHub en lugar de `<username>`:

```
git remote add fork https://github.com/<username>/accountable.git
```

Tu agente de programación puede explicarte cada paso.

## Crea la rama

Desde tu propio `main`, con la configuración de ayer ya en un commit:

```
git checkout main
git checkout -b mvp
```

## Etapa 1: Plan

````
Reemplaza todo el contenido de docs/intent.md con el texto de abajo. Luego léelo junto con docs/TECH_STACK.md y pregúntame sobre cualquier cosa poco clara, como máximo tres preguntas. Actualiza docs/intent.md con mis respuestas.

# Intención: el MVP de Accountable

## Problema

Una pequeña empresa lleva el control de sus clientes y ventas en hojas de cálculo, bandejas de entrada y en la cabeza de la gente. Nadie puede ver de un vistazo con qué empresas tratamos, quiénes son nuestros contactos ni qué hay en el pipeline de ventas.

## Resultado propuesto

Accountable es un sistema de gestión empresarial que empieza como un CRM de ventas. Esta primera versión, el MVP, es un CRM de ventas sencillo para una sola persona, que se ejecuta en su propio ordenador. Debe verse limpio y profesional.

### Cuatro páginas

Una barra de navegación en la parte superior enlaza a cuatro páginas:

- **Dashboard**, la página de inicio: tres cifras (el número de acuerdos abiertos, el valor del pipeline abierto y los ingresos ganados este mes), un gráfico de barras del valor del pipeline abierto por etapa, y un gráfico de barras de los ingresos ganados en cada uno de los últimos seis meses.
- **Organizaciones**: una tabla de las empresas con las que hacemos negocios.
- **Contactos**: una tabla de las personas con las que tratamos.
- **Acuerdos**: una tabla de las ventas potenciales.

Cada tabla lista sus registros, del más reciente al más antiguo, con un botón Añadir que abre un formulario corto para un registro nuevo.

### Tres tipos de registro

- **Organización**: nombre, sector y sitio web.
- **Contacto**: nombre, email, la organización a la que pertenece y un estado (lead, cualificado o cliente).
- **Acuerdo**: nombre, la organización con la que se negocia, su etapa (Nuevo, Cualificado, Propuesta, Negociación, Ganado o Perdido), su valor en dólares estadounidenses y su fecha de cierre prevista o real.

### Datos de ejemplo

Accountable viene con datos de ejemplo, para que cada página tenga algo desde el primer arranque: unas diez organizaciones, veinte contactos y veinte acuerdos en todas las etapas, incluidos acuerdos ganados en cada uno de los últimos seis meses.

### Aspecto y experiencia

El aspecto sigue las directrices de marca de Accountable. El MVP es en modo claro, diseñado para una pantalla de portátil o de escritorio.

## Usuarios y sistemas afectados

- Un comercial, que usa Accountable en su propio ordenador.
- Todavía no hay otros sistemas implicados.

## Restricciones

- La tecnología de docs/TECH_STACK.md, lo más sencilla posible.
- Se ejecuta en local con npm run dev y no necesita conexión a internet para usarse.
- Cada registro añadido sigue ahí después de refrescar y después de reiniciar.
- npm run seed restablece los datos a los datos de ejemplo.
- Las pruebas son unas pocas pruebas unitarias del backend, unas pocas pruebas unitarias del frontend y una prueba end-to-end que abre cada página.
- Fuera del MVP: editar o eliminar registros, una página para cada registro, búsqueda, ordenación o filtros, un tablero de pipeline, actividades o seguimientos, inicio de sesión, modo oscuro o un diseño para móviles.

## Criterios de éxito

1. npm run dev arranca Accountable, y el navegador muestra el dashboard con datos de ejemplo en todas las páginas.
2. Una organización, un contacto y un acuerdo se pueden añadir cada uno desde su página, y cada uno sigue ahí después de refrescar y de reiniciar.
3. Las cifras y los gráficos del dashboard coinciden con los datos, y cambian cuando se añade un acuerdo.
4. npm test pasa.
5. Todas las páginas se ven limpias y siguen la marca.

## Preguntas abiertas

- Editar registros, un tablero de pipeline, el inicio de sesión y compartir Accountable con el equipo vienen más adelante.
````

Lee los cambios en la vista Source Control de VS Code y corrige cualquier cosa que el agente haya entendido mal.

```
git add .
git commit -m "Plan: intent.md agreed"
```

## Etapa 2: Design

### La especificación

```
Lee docs/intent.md y escribe docs/spec.md con los requisitos y el diseño del MVP. Mantenlo corto. Usa la skill brand. Enumera cualquier duda al principio.
```

Revísala contra el problema y las preguntas abiertas de `docs/intent.md`, y responde a las dudas.

```
git add .
git commit -m "Design: spec.md"
```

### El mockup

```
Haz un mockup del dashboard del MVP como un archivo HTML en docs/mockups/, siguiendo docs/spec.md y la skill brand.
```

Ábrelo en tu navegador: en el Explorador de VS Code, haz clic derecho en el archivo HTML, elige **Reveal in Finder** (**Reveal in File Explorer** en un PC) y haz doble clic en él. Si quieres cambios:

```
Cambia el mockup: [tus notas]
```

Cuando estés contento con él:

```
Añade una línea a docs/spec.md diciendo que el dashboard sigue el mockup de docs/mockups/.
```

```
git add .
git commit -m "Design: mockup"
```

## Etapa 3: Build

### Escribe el plan

```
Lee docs/intent.md y docs/spec.md y escribe docs/plan.md con cuatro secciones: Archivos que cambian, Orden del trabajo, Riesgos y Pruebas. Ordena el trabajo en como máximo cuatro fases, cada una lo bastante pequeña para construirla en una sesión. Pruebas enumera las pruebas unitarias y end-to-end. No escribas código todavía.
```

Lee el plan y pregunta sobre cualquier cosa que no entiendas.

```
git add .
git commit -m "Build: plan.md"
```

### Construye una fase cada vez

Inicia una sesión nueva (`/clear` en Claude Code), y luego:

```
Lee docs/plan.md e implementa la primera fase que no esté marcada como hecha, y solo esa fase. Escribe sus pruebas y ejecútalas. Luego marca la fase como hecha en docs/plan.md. Déjame los commits a mí.
```

```
git add .
git commit -m "Build: phase 1"
```

Repite para cada fase, en una sesión nueva cada vez, con el número de la fase en el mensaje del commit. Cuando todas las fases estén marcadas como hechas, continúa con Test.

## Etapa 4: Test

```
Asegúrate de que npm test ejecuta todas las pruebas unitarias y end-to-end y falla si alguna falla. Añádelo a AGENTS.md, ejecútalo, corrige los fallos hasta que pase y muéstrame la salida.
```

Luego arranca la aplicación como indica `docs/STATUS.md`, ábrela en tu navegador y compara el dashboard con tu mockup. Repasa los criterios de éxito de `docs/intent.md`. Si algo no está bien:

```
Esto es lo que está mal: [tus notas]. Corrígelo, y luego ejecuta npm test.
```

```
git add .
git commit -m "Test: check command"
```

## Etapa 5: Deploy

### Escribe la política de revisión

Una política de revisión es tu criterio sobre lo que importa en este proyecto, así que este archivo lo escribes tú. Añade un archivo nuevo, `docs/REVIEW.md`, con el contenido de abajo. Cambia cualquier cosa que tú juzgarías de otra forma.

```markdown
# Política de revisión

Cada cambio se revisa contra esta política antes de fusionarse. El revisor informa de sus hallazgos y no cambia ningún código.

## Pasadas

Haz una pasada separada sobre cada cambio para cada uno de estos puntos:

- **Bugs:** el código hace lo que debe, incluso cuando algo sale mal.
- **Seguridad:** no se exponen secretos ni datos personales, y nadie puede hacer lo que no debería.
- **Coincide con spec.md y plan.md:** el cambio hace lo que dicen esos documentos, sin que falte nada y sin nada de más.

## Importante

Un hallazgo Importante debe corregirse antes de que el cambio se fusione. Un hallazgo es Importante si el cambio rompe un comportamiento que debería funcionar, filtra datos o incumple una regla de AGENTS.md.

## Detalles menores

Un detalle menor (nit) es un punto pequeño, como el estilo o los nombres, que no bloquea la fusión. Informa de cinco como máximo por revisión.
```

### Revisa la rama

Inicia una sesión nueva, y luego:

```
Revisa esta rama contra main con docs/REVIEW.md. Solo informa, omite el estilo.
```

Luego, en la misma sesión:

```
Corrige los hallazgos importantes. Ejecuta npm test cuando termines. Déjame los commits a mí.
```

```
git add .
git commit -m "Deploy: review fixes"
```

### Fusiónala

Ejecuta `npm test` tú mismo. Si pasa:

```
git checkout main
git merge mvp
git branch -d mvp
```

## Etapa 6: Maintain

Arranca la aplicación y úsala como lo haría un comercial: añade una organización, un contacto y un acuerdo, y observa cómo cambia el dashboard. Luego:

```
Esto es lo que noté usando la aplicación: [tus notas]. Añádelo a docs/STATUS.md en Ideas para más adelante, una línea cada una.
```

```
git add .
git commit -m "Maintain: ideas for later"
```

## Comparte tus documentos

```
Comparte los documentos de hoy en un pull request a community_contributions, siguiendo course/for_agents/AGENT_GIT_GUIDE.md.
```

Aprueba el push cuando tu agente lo pida, y luego revisa el pull request en GitHub.
