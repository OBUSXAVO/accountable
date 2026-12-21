// PreToolUse hook: stops Claude Code from changing any file named .env.
// File tools are checked by their path. Bash commands are checked for a .env word,
// which also stops reading it from the shell (reading it is already denied in settings).
import { readFileSync } from 'node:fs'
import { basename } from 'node:path'

const input = JSON.parse(readFileSync(0, 'utf8'))
const toolInput = input.tool_input ?? {}

const ENV_IN_COMMAND = /(^|[\s'"`=:/<>(])\.env($|[\s'"`;|&<>)])/

function touchesEnv() {
  if (input.tool_name === 'Bash') return ENV_IN_COMMAND.test(toolInput.command ?? '')
  const path = toolInput.file_path ?? toolInput.notebook_path ?? ''
  return basename(path) === '.env'
}

if (touchesEnv()) {
  console.log(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason:
          'El archivo .env está protegido: Claude Code no puede modificarlo. Si hace falta un cambio, pídeselo al usuario.',
      },
    }),
  )
}
