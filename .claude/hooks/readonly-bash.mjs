// PreToolUse hook for the reviewer subagent: lets through only read-only Bash commands.
// Every part of a pipeline or command list must start with an allowed program, git only
// with a read-only subcommand, and nothing may write to a file or run a nested command.
import { readFileSync } from 'node:fs'

// Left out because their options can write a file or run a program: rg (--pre), sort (-o), uniq.
const READ_ONLY = new Set([
  'git',
  'grep',
  'ls',
  'cat',
  'head',
  'tail',
  'wc',
  'cut',
  'tr',
  'diff',
  'find',
  'pwd',
  'echo',
  'true',
])

// Without git grep, whose -O option runs a program.
const GIT_READ_ONLY = new Set([
  'diff',
  'log',
  'show',
  'status',
  'blame',
  'rev-parse',
  'merge-base',
  'ls-files',
  'ls-tree',
  'shortlog',
  'describe',
  'cat-file',
  'rev-list',
  'name-rev',
])

// Redirection to a file, nested commands, and options that write or run something.
const FORBIDDEN = [
  { pattern: />(?!\s*\/dev\/null)/, why: 'redirige la salida a un archivo' },
  { pattern: /\$\(|`|<\(/, why: 'ejecuta un comando anidado' },
  // git also accepts the option shortened, as in --outp.
  { pattern: /(^|\s)--ou\w*(=|\s|$)/, why: 'escribe un archivo con --output' },
  { pattern: /(^|\s)-(delete|exec|execdir|ok|okdir|fprint\w*|fls)(\s|$)/, why: 'find modifica o ejecuta' },
]

// The first word that is not an option, skipping `-C <directory>`. Any other option with a
// value, such as `-c key=value`, leaves the value as the "subcommand", which is rejected.
function gitSubcommand(args) {
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '-C') i++
    else if (!args[i].startsWith('-')) return args[i]
  }
  return undefined
}

function reject(command) {
  for (const { pattern, why } of FORBIDDEN) if (pattern.test(command)) return why
  for (const part of command.split(/\|\||&&|[|;&\n]/)) {
    const words = part.trim().split(/\s+/).filter(Boolean)
    if (words.length === 0) continue
    const [program] = words
    if (!READ_ONLY.has(program)) return `${program} no está en la lista de solo lectura`
    if (program === 'git') {
      const sub = gitSubcommand(words.slice(1))
      if (!GIT_READ_ONLY.has(sub)) return `git ${sub ?? ''} no es de solo lectura`
    }
  }
  return null
}

const input = JSON.parse(readFileSync(0, 'utf8'))
const why = reject(input.tool_input?.command ?? '')
if (why) {
  console.log(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason: `El revisor solo ejecuta comandos de solo lectura: ${why}.`,
      },
    }),
  )
}
