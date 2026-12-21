// Stop hook: runs npm run check:quick when Claude Code ends a turn. If it fails, the
// turn goes on once with the errors so Claude can fix them. The second time Claude
// stops (stop_hook_active), it is let through, so it never loops.
// A working tree that already passed is not checked again.
import { execSync, spawnSync } from 'node:child_process'
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'

const MAX_REASON_CHARS = 20000

const input = JSON.parse(readFileSync(0, 'utf8') || '{}')
if (input.stop_hook_active) process.exit(0)

const git = (args, env) => execSync(`git ${args}`, { encoding: 'utf8', env }).trim()

// Hash of the whole working tree, tracked and untracked files, through a scratch index.
function treeFingerprint() {
  const index = git('rev-parse --git-path claude-check-index')
  rmSync(index, { force: true })
  const env = { ...process.env, GIT_INDEX_FILE: index }
  git('add -A', env)
  const tree = git('write-tree', env)
  rmSync(index, { force: true })
  return tree
}

const passedFile = git('rev-parse --git-path claude-check-passed')
const tree = treeFingerprint()
if (existsSync(passedFile) && readFileSync(passedFile, 'utf8') === tree) process.exit(0)

const run = spawnSync('npm run check:quick 2>&1', {
  shell: true,
  encoding: 'utf8',
  maxBuffer: 64 * 1024 * 1024,
})

if (run.status === 0) {
  writeFileSync(passedFile, tree)
  process.exit(0)
}

// eslint-disable-next-line no-control-regex
const output = (run.stdout ?? '').replace(/\x1b\[[0-9;]*m/g, '')
const reason = [
  'npm run check:quick ha fallado. Corrige los errores antes de terminar.',
  'Salida (el final):',
  output.slice(-MAX_REASON_CHARS),
].join('\n\n')
console.log(JSON.stringify({ decision: 'block', reason }))
