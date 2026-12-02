#!/usr/bin/env node
/**
 * Impeccable launcher shim.
 *
 * Upstream ships two launchers next to the skill: `scripts/impeccable` (POSIX
 * sh) and `scripts/impeccable.cmd` (batch, curl + certutil). Both find the
 * engine binary, download and verify it on first run, then exec it. Neither is
 * callable the same way from a DSH session, which runs PowerShell on Windows
 * and a POSIX shell elsewhere.
 *
 * This shim picks the right one, forwards argv and cwd untouched, and exits
 * with the child's code. It adds no logic of its own on purpose: the engine
 * handshake, checksum verification and cache live upstream, and a second
 * implementation here would drift.
 *
 * Usage:
 *   node bin/impeccable.mjs <verb> [args...]
 *   node bin/impeccable.mjs --dsh-which      # print the resolved launcher
 */
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))
const SCRIPTS = join(ROOT, 'skills', 'impeccable', 'scripts')
const WINDOWS = process.platform === 'win32'
const LAUNCHER = join(SCRIPTS, WINDOWS ? 'impeccable.cmd' : 'impeccable')

const args = process.argv.slice(2)

if (args[0] === '--dsh-which') {
  process.stdout.write(`${LAUNCHER}\n`)
  process.exit(0)
}

if (!existsSync(LAUNCHER)) {
  process.stderr.write(`impeccable: launcher missing at ${LAUNCHER}\n`)
  process.exit(1)
}

/** Quote one argument for cmd.exe. Verbs and paths are the only inputs. */
function quoteWin(value) {
  return /[\s"&|<>^]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
}

const child = WINDOWS
  ? spawn([quoteWin(LAUNCHER), ...args.map(quoteWin)].join(' '), {
      shell: true,
      stdio: 'inherit',
      cwd: process.cwd(),
    })
  : spawn(LAUNCHER, args, { stdio: 'inherit', cwd: process.cwd() })

child.on('error', (error) => {
  process.stderr.write(`impeccable: could not start launcher: ${error.message}\n`)
  process.exit(1)
})

child.on('exit', (code, signal) => {
  if (signal !== null) {
    process.stderr.write(`impeccable: launcher terminated by ${signal}\n`)
    process.exit(1)
  }
  process.exit(code ?? 1)
})
