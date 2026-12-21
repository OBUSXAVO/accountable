// Runs a list of steps one after another, even when an earlier one fails, then prints
// a summary and exits non-zero if any failed. Shared by npm test and npm run check.
import { spawnSync } from 'node:child_process'

export const UNIT_TESTS = [
  ['Backend: pruebas y cobertura', 'uv run pytest -q --cov --cov-report=term:skip-covered'],
  ['Frontend: pruebas y cobertura', 'npm run test -w frontend -- --coverage'],
]

export const E2E_TESTS = [['End-to-end', 'npm run test:e2e']]

const GITLEAKS_MISSING =
  'Falta gitleaks. Instálalo (https://github.com/gitleaks/gitleaks#installing) y vuelve a intentarlo.'

export const CODE_CHECKS = [
  ['Prettier', 'npx prettier --check .'],
  ['ESLint', 'npx eslint --max-warnings=0 .'],
  ['Ruff format', 'uv run ruff format --check'],
  ['Ruff check', 'uv run ruff check'],
  ['Tipos del frontend (tsc)', 'npm run typecheck -w frontend'],
  ['Tipos del backend (ty)', 'uv run ty check backend'],
  ['Secretos en el historial de git', 'gitleaks detect --redact --no-banner', GITLEAKS_MISSING],
  ['Secretos en los archivos', 'gitleaks detect --no-git --redact --no-banner', GITLEAKS_MISSING],
]

export function runSuites(steps) {
  const results = steps.map(([name, command, missing]) => {
    console.log(`\n=== ${name}: ${command}\n`)
    const { status } = spawnSync(command, { stdio: 'inherit', shell: true })
    // 127 is the shell's "command not found".
    if (status === 127 && missing) console.log(missing)
    return { name, ok: status === 0 }
  })

  console.log('\n=== Resumen')
  for (const { name, ok } of results) console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`)

  const failed = results.filter((r) => !r.ok).length
  console.log(failed ? `\n${failed} de ${results.length} con fallos` : '\nTodo pasó')
  process.exit(failed ? 1 : 0)
}
