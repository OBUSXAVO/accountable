// npm run check: formatting, linting, types, secrets, then everything npm test runs.
// npm run check:quick leaves out the end-to-end tests.
import { CODE_CHECKS, E2E_TESTS, runSuites, UNIT_TESTS } from './suites.mjs'

const quick = process.argv.includes('--quick')
runSuites([...CODE_CHECKS, ...UNIT_TESTS, ...(quick ? [] : E2E_TESTS)])
