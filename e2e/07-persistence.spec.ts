import { spawn, type ChildProcess } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, signIn, test } from './fixtures'

const ROOT = join(__dirname, '..')

async function waitFor(url: string) {
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(url)).ok) return
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 200))
  }
  throw new Error(`${url} did not start`)
}

test('changes survive a server restart on the same database', async ({ page, request }) => {
  await request.post('/api/organizations', { data: { name: 'Persistente SA' } })

  // A second server process opens the same database file from scratch.
  let server: ChildProcess | undefined
  try {
    server = spawn('node', ['e2e/server.mjs'], {
      cwd: ROOT,
      env: { ...process.env, E2E_PORT: '8101', E2E_KEEP_DB: '1', E2E_DB_DIR: join(tmpdir(), 'accountable-e2e') },
      stdio: 'ignore',
    })
    await waitFor('http://localhost:8101/api/health')
    await page.goto('http://localhost:8101/organizaciones')
    // Another address is another browser session.
    await signIn(page, 'ana.ruiz@example.com')
    await expect(page.getByRole('row').filter({ hasText: 'Persistente SA' })).toBeVisible()
    // Earlier tests' changes are there too, and the sample data was not loaded again.
    await expect(page.getByRole('row').filter({ hasText: 'Ferretería del Norte' })).toHaveCount(0)
    await page.goto('http://localhost:8101/acuerdos')
    await expect(page.getByRole('row').filter({ hasText: 'Kioscos de autoservicio' })).toBeVisible()
  } finally {
    server?.kill()
  }
})
