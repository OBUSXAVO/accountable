// npm test: the unit tests, with their coverage, and the end-to-end tests.
import { E2E_TESTS, runSuites, UNIT_TESTS } from './suites.mjs'

runSuites([...UNIT_TESTS, ...E2E_TESTS])
