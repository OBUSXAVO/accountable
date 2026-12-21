// Runs every test suite, even when an earlier one fails, then exits non-zero if any failed.
import { spawnSync } from 'node:child_process'

const suites = [
  ['backend (pytest)', 'uv run pytest -q'],
  ['frontend (vitest)', 'npm run test -w frontend'],
  ['e2e (playwright)', 'npm run test:e2e'],
]

const results = suites.map(([name, command]) => {
  console.log(`\n=== ${name}: ${command}\n`)
  const { status } = spawnSync(command, { stdio: 'inherit', shell: true })
  return { name, ok: status === 0 }
})

console.log('\n=== Resumen')
for (const { name, ok } of results) console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`)

const failed = results.filter((r) => !r.ok).length
console.log(failed ? `\n${failed} suite(s) con fallos` : '\nTodas las suites pasaron')
process.exit(failed ? 1 : 0)
