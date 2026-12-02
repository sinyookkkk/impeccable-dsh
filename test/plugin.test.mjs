import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'

import { apply, loadSkill, rewriteLauncher, splitFrontmatter, withPreamble } from '../index.js'

/** Bundle root: this file lives in <root>/test/. */
const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))

test('frontmatter: quoted description and body', () => {
  const source = [
    '---',
    'name: demo',
    'description: "a: b, c"',
    'version: 4.13.0',
    '---',
    '',
    '# Body',
    '',
  ].join('\n')
  const { data, body } = splitFrontmatter(source)
  assert.equal(data.name, 'demo')
  assert.equal(data.description, 'a: b, c')
  assert.equal(data.version, '4.13.0')
  assert.equal(body.trim(), '# Body')
})

test('loadSkill: the bundled skill parses', () => {
  const skill = loadSkill()
  assert.equal(skill.name, 'impeccable')
  assert.ok(skill.description.length > 100)
  assert.ok(!skill.description.includes('\n'), 'description must be one catalog line')
  assert.ok(skill.description.length < 1200, 'description must fit a catalog row')
  assert.ok(skill.body.includes('## Commands'))
})

test('rewriteLauncher: every upstream spelling points at the shim', () => {
  const shim = 'C:\\pkg\\bin\\impeccable.mjs'
  const body = [
    'run `.dsh/skills/impeccable/scripts/impeccable context` once',
    'call `.dsh/skills/impeccable/scripts/impeccable.cmd` on Windows',
    'and `<skill-base-dir>/scripts/impeccable shot`',
    'fallback is `.dsh/skills/impeccable/scripts`',
    'the folder is `.dsh/skills/impeccable`',
  ].join('\n')
  const out = rewriteLauncher(body, shim)

  assert.ok(!out.includes('.dsh/skills/impeccable/scripts/impeccable'), 'launcher path survived')
  assert.ok(!out.includes('<skill-base-dir>/scripts/impeccable'), 'skill-base-dir survived')
  assert.equal(out.split('node "C:/pkg/bin/impeccable.mjs"').length - 1, 3, 'expected three call sites')
})

test('rewriteLauncher: emits forward slashes so both shells accept the path', () => {
  const out = rewriteLauncher('`.dsh/skills/impeccable/scripts/impeccable context`', 'C:\\pkg\\bin\\impeccable.mjs')
  assert.ok(out.includes('node "C:/pkg/bin/impeccable.mjs"'))
  assert.ok(!out.includes('C:\\pkg'))
})

test('withPreamble: names the directory, the shim, and the offline fallback', () => {
  const content = withPreamble('# Body', 'C:\\pkg\\skills\\impeccable', 'C:\\pkg\\bin\\impeccable.mjs')
  assert.ok(content.includes('C:\\pkg\\skills\\impeccable'))
  assert.ok(content.includes('node "C:/pkg/bin/impeccable.mjs" <verb>'))
  assert.ok(content.includes('Launcher unavailable'))
  assert.ok(content.indexOf('C:\\pkg\\skills\\impeccable') < content.indexOf('# Body'))
})

test('apply: registers one skill with the rewritten body', () => {
  const registered = []
  apply({ skills: { register: (skill) => registered.push(skill) } })

  assert.equal(registered.length, 1)
  const [skill] = registered
  assert.equal(skill.name, 'impeccable')
  assert.equal(skill.source, 'impeccable')
  assert.deepEqual(skill.invocation, { modelInvocable: true, userInvocable: true })
  assert.ok(!skill.content.includes('.dsh/skills/impeccable/scripts/impeccable'), 'stale launcher path registered')
  assert.ok(skill.content.includes(join(ROOT, 'bin', 'impeccable.mjs').split('\\').join('/')))
})

test('the tree on disk stays byte-identical to upstream', () => {
  const skillFile = join(ROOT, 'skills', 'impeccable', 'SKILL.md')
  const disk = readFileSync(skillFile, 'utf8')
  // The rewrite happens at registration time only; a rewritten file on disk
  // would mean the hash pin in UPSTREAM.md no longer describes the code.
  assert.ok(disk.includes('.dsh/skills/impeccable/scripts/impeccable'), 'SKILL.md was modified in place')
})

test('the reference set and the launchers are bundled', () => {
  const required = [
    'skills/impeccable/reference/craft-floor.md',
    'skills/impeccable/reference/critique.md',
    'skills/impeccable/reference/routing.md',
    'skills/impeccable/scripts/impeccable',
    'skills/impeccable/scripts/impeccable.cmd',
    'skills/impeccable/scripts/engine-checksums.txt',
    'skills/impeccable/scripts/VERSION',
    'bin/impeccable.mjs',
  ]
  for (const relative of required) {
    assert.ok(existsSync(join(ROOT, relative)), `missing ${relative}`)
  }
})
