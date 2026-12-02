/**
 * Verify that the vendored skill tree still matches the bytes recorded in
 * UPSTREAM.md.
 *
 * The point is to turn "upstream drifted" into a red CI run instead of a bug
 * report six weeks later. Run with `--update` after a deliberate sync.
 */
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))
const SKILLS = join(ROOT, 'skills')
const MANIFEST = join(ROOT, 'UPSTREAM.md')
const BEGIN = '<!-- hashes:begin -->'
const END = '<!-- hashes:end -->'

function walk(dir) {
  const files = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) files.push(...walk(path))
    else if (entry.isFile()) files.push(path)
  }
  return files.sort()
}

function digest(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex')
}

const current = new Map()
for (const path of walk(SKILLS)) {
  current.set(relative(ROOT, path).split(sep).join('/'), digest(path))
}

const text = readFileSync(MANIFEST, 'utf8')
const start = text.indexOf(BEGIN)
const stop = text.indexOf(END)
if (start === -1 || stop === -1) {
  console.error(`FAIL ${relative(ROOT, MANIFEST)}: missing ${BEGIN} / ${END} markers`)
  process.exit(1)
}

const recorded = new Map()
for (const line of text.slice(start + BEGIN.length, stop).split('\n')) {
  const match = /^([0-9a-f]{64})\s{2}(.+)$/.exec(line.trim())
  if (match !== null) recorded.set(match[2], match[1])
}

if (process.argv.includes('--update')) {
  const block = [...current.entries()]
    .map(([path, hash]) => `${hash}  ${path}`)
    .join('\n')
  const next = `${text.slice(0, start + BEGIN.length)}\n\`\`\`\n${block}\n\`\`\`\n${text.slice(stop)}`
  writeFileSync(MANIFEST, next)
  console.log(`updated ${recorded.size} -> ${current.size} hashes`)
  process.exit(0)
}

const problems = []
for (const [path, hash] of current) {
  if (!recorded.has(path)) problems.push(`ADDED   ${path}`)
  else if (recorded.get(path) !== hash) problems.push(`CHANGED ${path}`)
}
for (const path of recorded.keys()) {
  if (!current.has(path)) problems.push(`REMOVED ${path}`)
}

if (problems.length > 0) {
  for (const problem of problems) console.error(`FAIL ${problem}`)
  console.error(`\n${problems.length} file(s) differ from the pin. Re-sync the tree, then run \`node scripts/check.mjs --update\`.`)
  process.exit(1)
}

console.log(`ok — ${current.size} files match the pin`)
