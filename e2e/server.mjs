// Start the backend for the end-to-end tests: a fresh temporary database, a stand-in for
// Supabase Auth, a fixed "today", and the built frontend. Never touches Supabase.
import { spawn } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { AUTH_URL, startAuth } from './auth.mjs'

const port = process.env.E2E_PORT ?? '8100'
const dir = process.env.E2E_DB_DIR ?? join(tmpdir(), 'accountable-e2e')
// A second server joins the first one: same database and same sign-in.
const first = process.env.E2E_KEEP_DB !== '1'
if (first) {
  rmSync(dir, { recursive: true, force: true })
  startAuth()
}
mkdirSync(dir, { recursive: true })

const child = spawn('uv', ['run', 'uvicorn', 'backend.main:app', '--port', port], {
  stdio: 'inherit',
  env: {
    ...process.env,
    DATABASE_URL: `sqlite:///${join(dir, 'e2e.db')}`,
    SUPABASE_URL: AUTH_URL,
    SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_e2e',
    ACCOUNTABLE_TODAY: '2026-12-18',
  },
  shell: process.platform === 'win32',
})
const stop = () => child.kill()
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
child.on('exit', (code) => process.exit(code ?? 0))
