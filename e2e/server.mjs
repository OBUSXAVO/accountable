// Start the backend for the end-to-end tests: a fresh temporary database,
// a fixed "today", and the built frontend. Never touches data/accountable.db.
import { spawn } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const port = process.env.E2E_PORT ?? '8100'
const dir = process.env.E2E_DB_DIR ?? join(tmpdir(), 'accountable-e2e')
const fresh = process.env.E2E_KEEP_DB !== '1'
if (fresh) rmSync(dir, { recursive: true, force: true })
mkdirSync(dir, { recursive: true })

const child = spawn('uv', ['run', 'uvicorn', 'backend.main:app', '--port', port], {
  stdio: 'inherit',
  env: {
    ...process.env,
    ACCOUNTABLE_DB_PATH: join(dir, 'e2e.db'),
    ACCOUNTABLE_TODAY: '2026-12-18',
  },
  shell: process.platform === 'win32',
})
const stop = () => child.kill()
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
child.on('exit', (code) => process.exit(code ?? 0))
