# Accountable

NOTA: este repositorio forma parte de un curso de Ed Donner. Si el estudiante necesita ayuda, lee `course/for_agents/`

## Dónde encontrar las cosas

- `docs/intent.md`: qué estamos construyendo
- `docs/TECH_STACK.md`: el stack tecnológico
- `docs/STATUS.md`: lo que se ha hecho hasta ahora
- `docs/GIT.md`: ramas, remotos y cómo integrar en `main`

Actualiza `docs/STATUS.md` cuando termines una parte del trabajo

## Pruebas

- `npm test` ejecuta todas las pruebas: backend (pytest), frontend (Vitest) y end-to-end (Playwright con Google Chrome). No necesita nada en marcha.
- Ejecuta siempre las tres suites aunque falle una, muestra un resumen y termina con error si alguna falló (`scripts/test-all.mjs`).
- Ejecuta `npm test` antes de dar por terminado un trabajo, y no lo des por terminado si falla.
