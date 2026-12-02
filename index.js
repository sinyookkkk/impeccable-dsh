/**
 * impeccable-dsh — the Impeccable design skill for DeepSeek Harness.
 *
 * Upstream (`pbakaus/impeccable`) already ships a DSH-shaped skill tree at
 * `.dsh/skills/impeccable/`, so the bundled tree is copied byte for byte. Two
 * things still have to happen on the host side:
 *
 *   1. The skill body hardcodes `.dsh/skills/impeccable/scripts/impeccable` as
 *      the launcher path. That path only resolves when the project-level skill
 *      directory is scanned, which the `skill-filesystem` provider does not do
 *      in this profile. The registration therefore rewrites the launcher path
 *      to this package's own `bin/impeccable.mjs` shim, in memory only — the
 *      files on disk stay byte-identical to upstream, which is what the hash
 *      pin in UPSTREAM.md checks.
 *
 *   2. The 46 files under `reference/` are read from disk by the model, so
 *      they keep the upstream path. The preamble states the mapping once, so
 *      the model never has to guess.
 */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Plugin identity shown in loader diagnostics. */
export const name = 'impeccable-dsh'
/** The skill registry must exist before this plugin activates. */
export const inject = ['skills']

const ROOT = dirname(fileURLToPath(import.meta.url))
const SKILL_DIR = join(ROOT, 'skills', 'impeccable')
const SHIM = join(ROOT, 'bin', 'impeccable.mjs')
const SOURCE = 'impeccable'

/** Split YAML frontmatter from a skill file's body. */
export function splitFrontmatter(text) {
  if (!text.startsWith('---')) return { data: {}, body: text }
  const end = text.indexOf('\n---', 3)
  if (end === -1) return { data: {}, body: text }
  const lines = text.slice(3, end).split(/\r?\n/)
  const data = {}
  for (let i = 0; i < lines.length; i += 1) {
    const match = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(lines[i])
    if (match === null) continue
    const key = match[1]
    const inline = match[2].trim()
    if (inline !== '' && !/^[|>][-+]?$/.test(inline)) {
      data[key] = inline.replace(/^["']|["']$/g, '')
      continue
    }
    const block = []
    while (i + 1 < lines.length && (lines[i + 1].trim() === '' || /^[ \t]/.test(lines[i + 1]))) {
      i += 1
      block.push(lines[i])
    }
    while (block.length > 0 && block[block.length - 1].trim() === '') block.pop()
    const indent = Math.min(
      ...block.filter((line) => line.trim() !== '').map((line) => /^[ \t]*/.exec(line)[0].length),
    )
    const dedented = block.map((line) => line.slice(Number.isFinite(indent) ? indent : 0))
    data[key] = (inline.startsWith('>') ? dedented.join(' ') : dedented.join('\n')).trim()
  }
  return { data, body: text.slice(end + 4).replace(/^\s*\n/, '') }
}

/** Collapse a multi-line description into one catalog line. */
function oneLine(text) {
  return text.replace(/\s+/g, ' ').trim()
}

/**
 * Point every launcher mention at the Node shim.
 *
 * The order matters: the `.cmd` variant and the `<skill-base-dir>` form are
 * prefixes of nothing, but the bare `impeccable` form would swallow them, so
 * the longer spellings go first. Forward slashes are used in the emitted
 * command so the same text works in both PowerShell and POSIX shells.
 */
export function rewriteLauncher(body, shim = SHIM) {
  const call = `node "${shim.split('\\').join('/')}"`
  return body
    .split('.dsh/skills/impeccable/scripts/impeccable.cmd').join(call)
    .split('.dsh/skills/impeccable/scripts/impeccable').join(call)
    .split('<skill-base-dir>/scripts/impeccable.cmd').join(call)
    .split('<skill-base-dir>/scripts/impeccable').join(call)
    .split('.dsh/skills/impeccable/scripts').join(`${dirname(shim).split('\\').join('/')}/../skills/impeccable/scripts`)
    .split('.dsh/skills/impeccable').join(join(ROOT, 'skills', 'impeccable').split('\\').join('/'))
}

/** Read the bundled skill and prepare it for registration. */
export function loadSkill(dir = SKILL_DIR) {
  const { data, body } = splitFrontmatter(readFileSync(join(dir, 'SKILL.md'), 'utf8'))
  const skillName = (data.name ?? '').trim()
  const description = oneLine(data.description ?? '')
  if (skillName === '') throw new Error('impeccable-dsh: SKILL.md has no name')
  if (description === '') throw new Error('impeccable-dsh: SKILL.md has no description')
  if (body.trim() === '') throw new Error('impeccable-dsh: SKILL.md is empty')
  return { name: skillName, description, body, dir }
}

/** Prefix the body with the facts the model needs before it reads anything. */
export function withPreamble(body, dir, shim = SHIM) {
  return [
    `> This skill's files live in \`${dir}\`.`,
    '> Read every reference file this skill names from that directory.',
    '> The launcher is `bin/impeccable.mjs` in this package. Wherever this skill or its',
    '> references name the upstream launcher path, run this instead:',
    `> \`node "${shim.split('\\').join('/')}" <verb>\``,
    '> First run downloads the engine binary once; if it fails, follow the skill\'s own',
    '> "Launcher unavailable" path instead of retrying.',
    '',
    body,
  ].join('\n')
}

/** Register the bundled skill on the host plane. */
export function apply(ctx) {
  const skill = loadSkill()
  ctx.skills.register({
    name: skill.name,
    description: skill.description,
    content: withPreamble(rewriteLauncher(skill.body), skill.dir),
    source: SOURCE,
    invocation: { modelInvocable: true, userInvocable: true },
  })
}
