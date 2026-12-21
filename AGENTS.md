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
- En la fase de despliegue (Deploy), después de aplicar las correcciones de la revisión y antes del merge, sigue `docs/IMPROVE.md`.

## Comprobaciones y pruebas

- `npm run check` ejecuta todas las comprobaciones: Prettier, ESLint, ruff, complejidad máxima de 15 por función, tipos (tsc y ty), secretos (gitleaks) y `npm test`. No necesita nada en marcha.
- `npm test` ejecuta las pruebas: backend (pytest) y frontend (Vitest), con una cobertura mínima del 80 %, y end-to-end (Playwright con Google Chrome).
- `npm run check:quick` es lo mismo sin las pruebas end-to-end, y `npm run format` corrige el formato.
- Todo se ejecuta aunque falle algo, con un resumen al final, y termina con error si algo falló (`scripts/suites.mjs`).
- Ejecuta `npm run check` antes de dar por terminado un trabajo, y no lo des por terminado si falla. Corrige lo que encuentre sin debilitar ninguna regla; si una regla no encaja, pregunta primero.
