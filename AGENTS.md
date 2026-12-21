# Accountable

NOTA: este repositorio forma parte de un curso de Ed Donner. Si el estudiante necesita ayuda, lee `course/for_agents/`

## Dónde encontrar las cosas

- `docs/spec.md`: el producto completo tal como está hoy. Léelo lo primero.
- `docs/TECH_STACK.md`: el stack tecnológico
- `docs/STANDARDS.md`: cómo se escribe el código. Síguelo en todo cambio.
- `docs/STATUS.md`: lo que se ha hecho hasta ahora
- `docs/GIT.md`: ramas, remotos y cómo integrar en `main`

Actualiza `docs/STATUS.md` cuando termines una parte del trabajo

## Cambios

- Cada cambio tiene su carpeta `docs/changes/<nombre-de-la-rama>/`, con su `intent.md` (qué se quiere y por qué) y su `plan.md` (cómo se construye).
- Lee solo la carpeta del cambio actual, la de la rama en la que estás. Las demás son historia de cambios ya hechos.
- Un cambio que altera el producto actualiza también `docs/spec.md`, para que siga describiendo el producto tal como queda.

## Pruebas

- `npm test` ejecuta todas las pruebas: backend (pytest), frontend (Vitest) y end-to-end (Playwright con Google Chrome). No necesita nada en marcha.
- Ejecuta siempre las tres suites aunque falle una, muestra un resumen y termina con error si alguna falló (`scripts/test-all.mjs`).
- Ejecuta `npm test` antes de dar por terminado un trabajo, y no lo des por terminado si falla.
