# Instrucciones de la semana 1, día 3

Todos los prompts para llevar el MVP de Accountable por las seis etapas, y luego compartir tus documentos en un pull request.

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

O para empezar desde mi configuración del día 2. Esto guarda tu propio trabajo en una rama llamada `my-day2` y mueve tu `main` a mi rama:

```
git branch my-day2
git checkout --no-track -B main origin/week1day2-end
git checkout -b mvp
```

## Etapa 1: Plan

```
Lee docs/intent.md y entrevístame sobre cualquier cosa poco clara o que falte: alcance, usuarios, restricciones y cómo es el éxito. Luego actualiza intent.md con mis respuestas.
```

Responde a sus preguntas. Claude Code hace preguntas de opción múltiple, y puedes escribir tu propia respuesta.

Lee los cambios en la vista Source Control de VS Code y corrige cualquier cosa que el agente haya entendido mal.

```
git add .
git commit -m "Plan: intent.md agreed"
```

## Etapa 2: Design

### La especificación

```
Lee docs/intent.md y escribe docs/spec.md con los requisitos y el diseño del MVP. Usa la skill brand. Enumera cualquier duda al principio.
```

Responde a cada duda y pide a tu agente que actualice `docs/spec.md`. Luego revisa la especificación contra el problema y las preguntas abiertas de `docs/intent.md`.

```
git add .
git commit -m "Design: spec.md"
```

### Elige el aspecto

```
Haz tres mockups distintos del dashboard y del pipeline del MVP como archivos HTML en docs/mockups/, siguiendo spec.md y la skill brand. Haz una captura de pantalla de cada uno con Playwright y guárdala junto al HTML.
```

Abre las capturas en VS Code y elige la que más te guste. Luego pide a tu agente que registre tu elección y tus motivos en `docs/spec.md`.

```
git add .
git commit -m "Design: chosen mockup"
```

## Etapa 3: Build

### Escribe el plan

```
Lee docs/intent.md y docs/spec.md y escribe docs/plan.md con cuatro secciones: Archivos que cambian, Orden del trabajo, Riesgos y Pruebas. Ordena el trabajo en fases. Pruebas enumera las pruebas unitarias y end-to-end. No escribas código todavía.
```

Luego cuestiona el plan. Por ejemplo: ¿Qué podría romper esto? ¿Qué paso es el más arriesgado? ¿Qué descartaste? Sigue revisándolo hasta que otro ingeniero pudiera construir a partir de `docs/plan.md` solo.

```
git add .
git commit -m "Build: plan.md"
```

### Construye el MVP

Comprueba que estás en la rama: `git branch` muestra `* mvp`. Luego inicia una sesión nueva con un contexto limpio (`/clear` en Claude Code), y:

```
Implementa docs/plan.md, siguiendo su orden de trabajo. Escribe las pruebas de su sección de Pruebas y ejecútalas sobre la marcha. Déjame los commits a mí.
```

Este es el paso más largo del día. Si un límite de uso detiene la construcción, espera a que se restablezca el límite y continúa en la misma sesión.

```
git add .
git commit -m "Build: the MVP"
```

## Etapa 4: Test

### Un comando ejecuta todas las pruebas

```
Asegúrate de que npm test ejecuta todas las pruebas unitarias y end-to-end y falla si alguna falla. Añádelo a AGENTS.md, ejecútalo, corrige los fallos hasta que pase y muéstrame la salida.
```

### Revisa el aspecto

```
Arranca la aplicación, usa Playwright para compararla con el mockup elegido y corrige lo que difiera. Muéstrame las capturas de pantalla.
```

### Revísalo tú mismo

Ejecuta `npm test` tú mismo. Luego arranca la aplicación como indica `docs/STATUS.md`, ábrela en tu navegador y comprueba los criterios de éxito de `docs/intent.md`.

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

Inicia una sesión nueva (`/clear` en Claude Code), y luego:

```
Revisa esta rama contra main con docs/REVIEW.md. Solo informa, omite el estilo.
```

Pide a tu agente que corrija los hallazgos importantes, y luego usa tu criterio para revisar las correcciones por muestreo.

```
git add .
git commit -m "Deploy: review fixes"
```

### Fusiónala

Ejecuta `npm test` y comprueba que pasa después de las correcciones. Luego fusiona la rama en tu `main` y elimínala:

```
git checkout main
git merge mvp
git branch -d mvp
```

`git log --oneline` muestra ahora tus commits de Plan a Deploy, con el más reciente arriba.

## Etapa 6: Maintain

Arranca Accountable como indica `docs/STATUS.md` y úsalo como lo haría un comercial: añade un acuerdo, muévelo por el pipeline y registra un seguimiento. Anota lo que falta o está mal, y luego:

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

Aprueba el push cuando tu agente lo pida. Luego revisa el pull request en GitHub. Su pestaña Files changed lista cinco archivos, todos en `community_contributions/<your folder>/`: `intent.md`, `spec.md`, `plan.md`, `REVIEW.md` y `README.md`.
