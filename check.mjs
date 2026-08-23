// Pre-deploy sanity check: node check.mjs
// 1. Every JS file must parse as a strict ES module (what browsers enforce —
//    a plain `node --check foo.js` misses module-only errors like lexical
//    redeclarations, which once shipped a completely broken game).
// 2. Level data must be internally consistent.

import { readFileSync, writeFileSync, rmSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const root = dirname(fileURLToPath(import.meta.url))
let failures = 0
const fail = (msg) => {
  failures += 1
  console.error(`FAIL ${msg}`)
}

const tmp = mkdtempSync(join(tmpdir(), 'lg-check-'))
for (const file of ['game.js', 'sprites.js', 'i18n.js', 'analytics.js']) {
  const copy = join(tmp, file.replace(/\.js$/, '.mjs'))
  writeFileSync(copy, readFileSync(join(root, file)))
  const r = spawnSync(process.execPath, ['--check', copy], { encoding: 'utf8' })
  if (r.status !== 0) fail(`${file} does not parse as an ES module:\n${r.stderr.trim()}`)
}
rmSync(tmp, { recursive: true, force: true })

const html = readFileSync(join(root, 'index.html'), 'utf8')
const htmlGameV = html.match(/game\.js\?v=(\d+)/)?.[1]
const gameSrc = readFileSync(join(root, 'game.js'), 'utf8')
const spriteV = gameSrc.match(/sprites\.js\?v=(\d+)/)?.[1]
if (!htmlGameV) fail('index.html does not reference a versioned game.js?v=N')
if (!spriteV) fail('game.js does not import a versioned sprites.js?v=N')
for (const id of gameSrc.matchAll(/\$\('([A-Za-z0-9_-]+)'\)/g)) {
  if (!html.includes(`id="${id[1]}"`)) fail(`game.js uses $('${id[1]}') but index.html has no id="${id[1]}"`)
}

for (const file of ['data/clairval.json', 'data/oakford.json']) {
  const d = JSON.parse(readFileSync(join(root, file), 'utf8'))
  const where = (msg) => fail(`${file}: ${msg}`)
  const ids = new Set(d.people.map((p) => p.id))
  if (d.people.length !== 9) where(`expected 9 people, got ${d.people.length}`)
  const compSum = d.composition.reduce((a, r) => a + r.count, 0)
  if (compSum !== d.people.length) where(`composition counts sum to ${compSum}, not ${d.people.length}`)
  const roleCounts = {}
  for (const p of d.people) roleCounts[p.role] = (roleCounts[p.role] || 0) + 1
  for (const r of d.composition) {
    if ((roleCounts[r.id] || 0) !== r.count) where(`role ${r.id}: composition says ${r.count}, people have ${roleCounts[r.id] || 0}`)
  }
  for (const p of d.people) {
    for (const k of ['name', 'job', 'role', 'tx', 'ty', 'look', 'examine']) {
      if (!(k in p)) where(`person ${p.id} missing "${k}"`)
    }
  }
  if (!d.days?.['1']) where('days must at least contain day "1"')
  const deadByDay = new Set()
  for (const n of [...d.nights].sort((a, b) => a.id - b.id)) {
    for (const k of ['killed', 'saved']) {
      for (const pid of n[k] || []) if (!ids.has(pid)) where(`night ${n.id} ${k} references unknown person ${pid}`)
    }
    for (const k of ['witchKill', 'hunterShot']) {
      if (n[k] && !ids.has(n[k])) where(`night ${n.id} ${k} references unknown person ${n[k]}`)
    }
    for (const pid of [...(n.killed || []), n.witchKill, n.hunterShot].filter(Boolean)) deadByDay.add(pid)
  }
  for (const [day, lines] of Object.entries(d.days)) {
    for (const [pid, arr] of Object.entries(lines)) {
      if (!ids.has(pid)) where(`day ${day} has lines for unknown person ${pid}`)
      if (!Array.isArray(arr) || arr.length === 0) where(`day ${day} has empty lines for ${pid}`)
    }
    // every person alive on that morning must have lines (day 1 covers fallbacks)
    if (day === '1') {
      for (const pid of ids) if (!lines[pid]) where(`day 1 missing lines for ${pid} (used as fallback)`)
    }
  }
  if (!Array.isArray(d.intro) || !d.intro.length) where('missing intro lines')
  if (!Array.isArray(d.afterNights) || !d.afterNights.length) where('missing afterNights lines')
}

if (failures) {
  console.error(`\n${failures} check(s) failed.`)
  process.exit(1)
}
console.log('All checks passed.')
