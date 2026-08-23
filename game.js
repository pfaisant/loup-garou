import {
  TILE, C, drawGrass, drawFlowers, drawPath, drawWater, drawTree, drawBush,
  drawFenceH, drawFenceV, drawWell, drawHouse, drawMill, drawGrave, drawSign,
  drawHerb, drawRock, drawActor, drawPrompt, PLAYER_LOOK,
} from './sprites.js?v=7'
import { t } from './i18n.js'

const VIEW_W = 240
let VIEW_H = 160
const COLS = 30
const ROWS = 22

const $ = (id) => document.getElementById(id)
const canvas = $('view')
const ctx = canvas.getContext('2d')
ctx.imageSmoothingEnabled = false

const keys = new Set()
const pad = new Set()
let coarse = false

const N = {
  C3: 130.81, D3: 146.83, E3: 164.81, G3: 196.0, A3: 220.0, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.0,
}

const THEMES = {
  day: {
    bpm: 92,
    filter: 2100,
    lead: [
      N.G4, 0, N.B4, N.D5, N.E5, N.D5, N.B4, 0,
      N.A4, 0, N.B4, N.D5, N.G5, N.E5, N.D5, N.B4,
      N.G4, N.B4, N.D5, 0, N.B4, N.A4, N.G4, N.E4,
      N.D4, N.E4, N.G4, N.A4, N.G4, N.E4, N.D4, 0,
      N.B4, 0, N.D5, N.G5, N.A5, N.G5, N.E5, N.D5,
      N.B4, N.A4, N.G4, 0, N.E4, N.G4, N.A4, N.B4,
      N.G4, 0, N.E4, N.D4, N.E4, N.G4, N.B4, N.A4,
      N.G4, N.D4, N.E4, N.G4, N.D4, N.B3, N.G4, 0,
    ],
    bass: [
      N.G3, 0, N.D4, 0, N.G3, 0, N.D4, 0,
      N.A3, 0, N.E4, 0, N.A3, 0, N.E4, 0,
      N.G3, 0, N.D4, 0, N.G3, 0, N.D4, 0,
      N.C4, 0, N.G3, 0, N.D4, 0, N.G3, 0,
      N.E3, 0, N.B3, 0, N.E3, 0, N.B3, 0,
      N.C4, 0, N.G3, 0, N.C4, 0, N.G3, 0,
      N.G3, 0, N.D4, 0, N.E3, 0, N.B3, 0,
      N.G3, 0, N.D4, 0, N.G3, 0, N.D3, 0,
    ],
    leadType: 'triangle',
    leadVol: 0.055,
    bassVol: 0.045,
    leadDur: 0.28,
    bassDur: 0.38,
  },
  night: {
    bpm: 64,
    filter: 900,
    lead: [
      N.A3, 0, N.C4, 0, N.E4, N.C4, N.A3, 0,
      N.G3, 0, N.A3, N.C4, N.D4, N.C4, N.A3, 0,
      N.E3, 0, N.A3, 0, N.C4, N.A3, N.E3, 0,
      N.G3, N.A3, N.C4, 0, N.A3, N.G3, N.E3, 0,
      N.A3, 0, 0, N.C4, N.E4, 0, N.C4, 0,
      N.D4, 0, N.C4, N.A3, N.G3, 0, N.A3, 0,
      N.E3, 0, N.G3, 0, N.A3, N.C4, N.A3, 0,
      N.G3, 0, N.E3, 0, N.A3, 0, 0, 0,
    ],
    bass: [
      N.A3 / 2, 0, 0, 0, N.E3 / 2, 0, N.A3 / 2, 0,
      N.G3 / 2, 0, 0, 0, N.D3 / 2, 0, N.G3 / 2, 0,
      N.A3 / 2, 0, 0, 0, N.E3 / 2, 0, N.A3 / 2, 0,
      N.C3, 0, 0, 0, N.G3 / 2, 0, N.A3 / 2, 0,
      N.A3 / 2, 0, 0, 0, N.E3 / 2, 0, N.A3 / 2, 0,
      N.G3 / 2, 0, 0, 0, N.D3 / 2, 0, N.G3 / 2, 0,
      N.E3 / 2, 0, 0, 0, N.C3, 0, N.E3 / 2, 0,
      N.A3 / 2, 0, 0, 0, N.E3 / 2, 0, 0, 0,
    ],
    leadType: 'sine',
    leadVol: 0.04,
    bassVol: 0.035,
    leadDur: 0.48,
    bassDur: 0.7,
  },
  win: {
    bpm: 110,
    filter: 2400,
    lead: [
      N.G4, N.B4, N.D5, N.G5, N.E5, N.D5, N.B4, N.G4,
      N.A4, N.C5, N.E5, N.A5, N.G5, N.E5, N.D5, 0,
    ],
    bass: [
      N.G3, 0, N.D4, 0, N.G3, 0, N.D4, 0,
      N.C4, 0, N.G3, 0, N.D4, 0, N.G3, 0,
    ],
    leadType: 'triangle',
    leadVol: 0.06,
    bassVol: 0.04,
    leadDur: 0.22,
    bassDur: 0.3,
  },
}

const Sfx = {
  ctx: null,
  master: null,
  filter: null,
  muted: false,
  theme: 'off',
  timer: 0,
  step: 0,
  nextTime: 0,
  ensure() {
    if (!this.ctx) {
      this.ctx = new AudioContext()
      this.master = this.ctx.createGain()
      this.master.gain.value = 0.85
      this.filter = this.ctx.createBiquadFilter()
      this.filter.type = 'lowpass'
      this.filter.frequency.value = 2000
      this.filter.Q.value = 0.7
      this.master.connect(this.filter)
      this.filter.connect(this.ctx.destination)
    }
    if (this.ctx.state === 'suspended') this.ctx.resume()
    return this.ctx
  },
  voice(freq, time, dur, type, vol) {
    if (!freq || this.muted || !this.ctx) return
    const o = this.ctx.createOscillator()
    const g = this.ctx.createGain()
    o.type = type
    o.frequency.setValueAtTime(freq, time)
    g.gain.setValueAtTime(0.0001, time)
    g.gain.exponentialRampToValueAtTime(vol, time + 0.018)
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur)
    o.connect(g)
    g.connect(this.master)
    o.start(time)
    o.stop(time + dur + 0.03)
  },
  tone(freq, dur, type = 'triangle', vol = 0.03) {
    const ac = this.ensure()
    if (!ac) return
    this.voice(freq, ac.currentTime, dur, type, vol)
  },
  talk() {},
  step() {},
  ok() {
    this.tone(N.G4, 0.1, 'triangle', 0.05)
    setTimeout(() => this.tone(N.D5, 0.14, 'triangle', 0.05), 90)
  },
  night() {
    this.setTheme('night')
  },
  win() {
    this.setTheme('win')
  },
  setMuted(on) {
    this.muted = on
    if (on) this.stopLoop()
    else if (this.theme && this.theme !== 'off') this.startLoop()
  },
  setTheme(name) {
    if (this.theme === name && this.timer) return
    this.theme = name
    this.step = 0
    if (this.muted || name === 'off' || !THEMES[name]) this.stopLoop()
    else this.startLoop()
  },
  stopLoop() {
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = 0
    }
  },
  startLoop() {
    this.stopLoop()
    const song = THEMES[this.theme]
    if (this.muted || !song) return
    const ac = this.ensure()
    if (this.filter) this.filter.frequency.setTargetAtTime(song.filter, ac.currentTime, 0.08)
    this.nextTime = ac.currentTime + 0.05
    this.step = 0
    this.timer = setInterval(() => this.pump(), 40)
    this.pump()
  },
  pump() {
    if (this.muted || !this.ctx) return
    const song = THEMES[this.theme]
    if (!song) return
    const stepDur = 60 / song.bpm / 2
    const horizon = this.ctx.currentTime + 0.18
    while (this.nextTime < horizon) {
      const i = this.step % song.lead.length
      const lead = song.lead[i]
      const bass = song.bass[i % song.bass.length]
      if (lead) this.voice(lead, this.nextTime, song.leadDur, song.leadType, song.leadVol)
      if (bass) this.voice(bass, this.nextTime, song.bassDur, 'triangle', song.bassVol)
      if (lead && this.theme === 'day' && i % 4 === 0) {
        this.voice(lead * 2, this.nextTime, 0.12, 'sine', 0.012)
      }
      this.nextTime += stepDur
      this.step += 1
    }
  },
}

const LEVELS = { fr: null, en: null }

function lang() {
  return state.lang === 'en' ? 'en' : 'fr'
}

function tr(key, vars) {
  return t(lang(), key, vars)
}

function applyLang() {
  const L = lang()
  document.documentElement.lang = L
  document.title = tr('docTitle')
  $('gameTitle').textContent = L === 'en' ? 'WEREWOLF' : 'LOUGAROU'
  $('titleBlurb').textContent = tr('blurb')
  $('btnStart').textContent = tr('start')
  $('btnContinue').textContent = tr('resume')
  $('btnHow').textContent = tr('how')
  $('btnBook').textContent = tr('book')
  $('btnMute').textContent = Sfx.muted ? tr('mute') : tr('music')
  $('bookTitle').textContent = tr('book')
  $('tabNotes').textContent = tr('notes')
  $('tabLog').textContent = tr('log')
  $('bookLegend').textContent = tr('legend')
  $('logHelp').textContent = tr('logHelp')
  $('btnBookClose').textContent = tr('village')
  $('btnSubmit').textContent = tr('vote')
  $('btnNightNext').textContent = tr('next')
  $('btnReplay').textContent = tr('replay')
  $('winTitle').textContent = tr('winTitle')
  $('winText').textContent = tr('winText')
  $('langFr').classList.toggle('on', L === 'fr')
  $('langEn').classList.toggle('on', L === 'en')
  state.level = LEVELS[L]
}

async function setLang(next) {
  if (next !== 'fr' && next !== 'en') return
  state.lang = next
  try {
    localStorage.setItem('lougarou-lang', next)
  } catch {
    /* ignore */
  }
  applyLang()
}

const SAVE_KEY = 'lougarou-save'

const state = {
  mode: 'title',
  lang: 'fr',
  level: null,
  day: 1,
  nightIndex: 0,
  guesses: 0,
  people: [],
  dead: new Set(),
  heard: new Set(),
  heardDay: {},
  log: [],
  bookTab: 'notes',
  player: { x: 15 * TILE, y: 18 * TILE, dir: 3, moving: false },
  ground: null,
  solid: null,
  props: [],
  cam: { x: 0, y: 0 },
  tick: 0,
  acc: 0,
  last: 0,
  dialog: null,
  nearby: null,
  nightLine: 0,
  nightShown: '',
  typeAcc: 0,
}

function roleLabel(id) {
  return state.level.composition.find((r) => r.id === id)?.label || id
}

function inBounds(tx, ty) {
  return tx >= 0 && ty >= 0 && tx < COLS && ty < ROWS
}

function tileAt(px, py) {
  return { tx: Math.floor(px / TILE), ty: Math.floor(py / TILE) }
}

function buildWorld() {
  const ground = new Uint8Array(COLS * ROWS) // 0 grass, 1 path, 2 water, 3 flowers
  const solid = new Uint8Array(COLS * ROWS)
  const gi = (x, y) => y * COLS + x
  const props = []

  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const edge = x < 2 || y < 2 || x > COLS - 3 || y > ROWS - 3
      if (edge) {
        solid[gi(x, y)] = 1
        if (x === 0 || y === 0 || x === COLS - 1 || y === ROWS - 1) props.push({ type: 'tree', x, y })
        else if ((x + y) % 3 === 0) props.push({ type: 'bush', x, y })
        else props.push({ type: 'tree', x, y })
      } else if (x >= 26 && y >= 4 && y <= 14) {
        ground[gi(x, y)] = 2
        solid[gi(x, y)] = 1
      } else if ((x >= 21 && x <= 24 && y >= 15 && y <= 17) || (x >= 4 && x <= 7 && y >= 4 && y <= 5)) {
        ground[gi(x, y)] = 3
      }
    }
  }

  const path = (x, y) => {
    if (!inBounds(x, y) || solid[gi(x, y)]) return
    ground[gi(x, y)] = 1
  }
  for (let y = 8; y <= 18; y++) path(15, y)
  for (let x = 8; x <= 21; x++) path(x, 10)
  for (let x = 8; x <= 18; x++) path(x, 14)
  for (let y = 8; y <= 14; y++) path(8, y)
  for (let y = 8; y <= 12; y++) path(21, y)
  path(15, 9); path(14, 10); path(16, 10); path(15, 11)

  function stampSolid(x, y, w, h) {
    for (let iy = 0; iy < h; iy++) {
      for (let ix = 0; ix < w; ix++) {
        if (inBounds(x + ix, y + iy)) solid[gi(x + ix, y + iy)] = 1
      }
    }
  }

  const houses = [
    { type: 'house', x: 3, y: 6, w: 4, h: 3, variant: 1 },
    { type: 'house', x: 21, y: 5, w: 4, h: 3, variant: 0 },
    { type: 'house', x: 3, y: 12, w: 4, h: 3, variant: 0 },
    { type: 'mill', x: 21, y: 11, w: 3, h: 3, variant: 2 },
  ]
  for (const h of houses) {
    stampSolid(h.x, h.y, h.w, h.h)
    props.push(h)
  }
  stampSolid(14, 8, 2, 2)
  props.push({ type: 'well', x: 14, y: 8 })
  stampSolid(22, 8, 1, 1)
  props.push({ type: 'herb', x: 22, y: 8 })
  props.push({ type: 'sign', x: 13, y: 18 })
  stampSolid(13, 18, 1, 1)
  for (let x = 10; x <= 12; x++) {
    props.push({ type: 'fenceH', x, y: 16 })
    stampSolid(x, 16, 1, 1)
  }
  for (let x = 17; x <= 19; x++) {
    props.push({ type: 'fenceH', x, y: 16 })
    stampSolid(x, 16, 1, 1)
  }
  const extras = [
    ['rock', 11, 12],
    ['rock', 19, 11],
    ['bush', 10, 7],
    ['bush', 18, 16],
    ['rock', 6, 10],
  ]
  for (const [type, x, y] of extras) {
    if (inBounds(x, y) && !solid[gi(x, y)]) props.push({ type, x, y })
  }

  state.ground = ground
  state.solid = solid
  state.props = props
}

function blockedPixel(px, py) {
  const { tx, ty } = tileAt(px, py)
  if (!inBounds(tx, ty)) return true
  if (state.solid[ty * COLS + tx]) return true
  return false
}

function playerBlocked(nx, ny) {
  const box = [
    [nx + 4, ny + 11],
    [nx + 11, ny + 11],
    [nx + 4, ny + 15],
    [nx + 11, ny + 15],
  ]
  return box.some(([x, y]) => blockedPixel(x, y))
}

function isPath(tx, ty) {
  return inBounds(tx, ty) && state.ground[ty * COLS + tx] === 1
}

function isWater(tx, ty) {
  return inBounds(tx, ty) && state.ground[ty * COLS + tx] === 2
}

function living(id) {
  return !state.dead.has(id)
}

function personAt(id) {
  return state.people.find((p) => p.id === id)
}

function currentLines(person) {
  if (state.dead.has(person.id)) return [person.examine]
  const days = state.level.days
  const d = String(Math.min(state.day, 5))
  return days[d]?.[person.id] || days['1'][person.id]
}

function heardKey(person) {
  return `${person.id}:${state.dead.has(person.id) ? 'dead' : state.day}`
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function rememberTalk(entry) {
  if (state.log.some((e) => e.key === entry.key)) return
  state.log.push(entry)
}

function allQuestioned() {
  return state.level.people.every((p) => [...state.heard].some((k) => k.startsWith(`${p.id}:`)))
}

function nearbyPerson() {
  const px = state.player.x + 8
  const py = state.player.y + 12
  let best = null
  let bestD = 22
  for (const p of state.people) {
    const cx = p.x + 8
    const cy = p.y + 12
    const d = Math.hypot(px - cx, py - cy)
    if (d < bestD) {
      bestD = d
      best = p
    }
  }
  return best
}

function facingOk(p) {
  const dx = p.x + 8 - (state.player.x + 8)
  const dy = p.y + 12 - (state.player.y + 12)
  const dir = state.player.dir
  if (dir === 0 && dy >= -4) return true
  if (dir === 3 && dy <= 4) return true
  if (dir === 1 && dx <= 4) return true
  if (dir === 2 && dx >= -4) return true
  return Math.hypot(dx, dy) < 16
}

function openDialog(person) {
  const lines = currentLines(person)
  state.dialog = {
    who: state.dead.has(person.id) ? `${person.name}${tr('silenceTag')}` : person.name,
    lines,
    i: 0,
    shown: '',
    full: lines[0],
  }
  const key = heardKey(person)
  state.heard.add(key)
  rememberTalk({
    key,
    day: state.day,
    kind: state.dead.has(person.id) ? 'examine' : 'talk',
    name: person.name,
    lines,
  })
  saveGame()
  show('dialog')
  $('dlgWho').textContent = state.dialog.who
  $('dlgText').textContent = ''
}

function advanceDialog() {
  const d = state.dialog
  if (!d) return
  if (d.shown.length < d.full.length) {
    d.shown = d.full
    $('dlgText').textContent = d.shown
    return
  }
  d.i += 1
  if (d.i >= d.lines.length) {
    const justUnlocked = allQuestioned() && !state.bookReady
    state.dialog = null
    hide('dialog')
    refreshHud()
    if (justUnlocked) {
      state.bookReady = true
      state.dialog = {
        who: tr('storyteller'),
        lines: [tr('allHeard')],
        i: 0,
        shown: '',
        full: tr('allHeard'),
      }
      show('dialog')
      $('dlgWho').textContent = state.dialog.who
      $('dlgText').textContent = ''
    }
    return
  }
  d.full = d.lines[d.i]
  d.shown = ''
  $('dlgText').textContent = ''
}

function tryTalk() {
  if (state.mode !== 'play') return
  if (state.dialog) {
    advanceDialog()
    return
  }
  const p = nearbyPerson()
  if (p && facingOk(p)) openDialog(p)
}

function show(id) { $(id).hidden = false }
function hide(id) { $(id).hidden = true }

function setMode(mode) {
  state.mode = mode
  for (const id of ['title', 'notebook', 'result', 'night', 'win', 'dialog', 'hud']) hide(id)
  if (mode === 'title') {
    show('title')
    refreshContinue()
  }
  if (mode === 'play') show('hud')
  if (mode === 'notebook') show('notebook')
  if (mode === 'result') show('result')
  if (mode === 'night') show('night')
  if (mode === 'win') show('win')
  refreshHud()
}

function heardPerson(p) {
  return [...state.heard].some((k) => k.startsWith(`${p.id}:`))
}

function refreshHud() {
  const n = state.heard.size
  $('hudDay').textContent = tr('hud', {
    dayWord: tr('day'),
    day: state.day,
    n,
    clue: n > 1 ? tr('clues') : tr('clue'),
  })
  const book = $('btnBook')
  book.hidden = state.mode !== 'play'
  if (coarse) {
    $('touch').hidden = state.mode !== 'play'
    fit()
  }
}

function fit() {
  const app = $('app')
  const portrait = app.clientHeight > app.clientWidth + 40
  VIEW_H = portrait ? 240 : 160
  if (canvas.height !== VIEW_H) {
    canvas.height = VIEW_H
    ctx.imageSmoothingEnabled = false
  }
  const maxW = Math.max(160, app.clientWidth)
  const maxH = Math.max(120, app.clientHeight)
  const s = Math.min(maxW / VIEW_W, maxH / VIEW_H)
  const stage = $('stage')
  stage.style.width = `${Math.round(VIEW_W * s)}px`
  stage.style.height = `${Math.round(VIEW_H * s)}px`
}

function spawnPeople(level) {
  state.people = level.people.map((p) => ({
    ...p,
    x: p.tx * TILE,
    y: p.ty * TILE,
    frame: 0,
    guess: '',
    sure: 'none',
  }))
}

function resetGame(level) {
  state.level = level
  state.day = 1
  state.nightIndex = 0
  state.guesses = 0
  state.dead = new Set()
  state.heard = new Set()
  state.log = []
  state.bookTab = 'notes'
  state.bookReady = false
  state.player = { x: 15 * TILE, y: 18 * TILE, dir: 3, moving: false }
  state.dialog = null
  spawnPeople(level)
  buildWorld()
}

function saveGame() {
  if (!state.level) return
  const data = {
    v: 1,
    lang: lang(),
    day: state.day,
    nightIndex: state.nightIndex,
    guesses: state.guesses,
    bookReady: Boolean(state.bookReady),
    dead: [...state.dead],
    heard: [...state.heard],
    log: state.log,
    people: Object.fromEntries(state.people.map((p) => [p.id, { guess: p.guess || '', sure: p.sure || 'none' }])),
    player: { x: state.player.x, y: state.player.y, dir: state.player.dir },
  }
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data))
  } catch {
    /* ignore */
  }
}

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return null
    const data = JSON.parse(raw)
    if (!data || data.v !== 1 || !LEVELS[data.lang]) return null
    return data
  } catch {
    return null
  }
}

function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY)
  } catch {
    /* ignore */
  }
  refreshContinue()
}

function refreshContinue() {
  $('btnContinue').hidden = !loadSave()
}

function resumeGame(data) {
  state.lang = data.lang
  applyLang()
  resetGame(LEVELS[data.lang])
  const nights = state.level.nights.length
  state.day = Math.max(1, Math.min(Number(data.day) || 1, 5))
  state.nightIndex = Math.max(0, Math.min(Number(data.nightIndex) || 0, nights))
  state.guesses = Math.max(0, Number(data.guesses) || 0)
  state.bookReady = Boolean(data.bookReady)
  state.dead = new Set((data.dead || []).filter((id) => personAt(id)))
  state.heard = new Set(Array.isArray(data.heard) ? data.heard : [])
  state.log = Array.isArray(data.log) ? data.log : []
  for (const p of state.people) {
    const saved = data.people?.[p.id]
    if (saved) {
      p.guess = saved.guess || ''
      p.sure = saved.sure || 'none'
    }
  }
  if (data.player) {
    const px = Number(data.player.x)
    const py = Number(data.player.y)
    if (Number.isFinite(px) && Number.isFinite(py) && !playerBlocked(px, py)) {
      state.player.x = px
      state.player.y = py
      state.player.dir = [0, 1, 2, 3].includes(data.player.dir) ? data.player.dir : 3
    }
  }
  Sfx.setTheme('day')
  setMode('play')
}

function compositionCounts(guess) {
  const counts = {}
  for (const r of state.level.composition) counts[r.id] = 0
  for (const id of Object.values(guess)) {
    if (id) counts[id] = (counts[id] || 0) + 1
  }
  return counts
}

function showBookTab(tab) {
  state.bookTab = tab
  const notes = tab === 'notes'
  $('tabNotes').classList.toggle('on', notes)
  $('tabLog').classList.toggle('on', !notes)
  $('paneNotes').hidden = !notes
  $('paneLog').hidden = notes
  if (!notes) renderHistory()
}

function renderHistory() {
  const el = $('history')
  if (!state.log.length) {
    el.innerHTML = `<p class="empty">${escapeHtml(tr('logEmpty'))}</p>`
    return
  }
  let html = ''
  let lastHead = ''
  for (const e of state.log) {
    const head = e.kind === 'night' ? `${tr('nightWord')} ${e.day}` : `${tr('day')} ${e.day}`
    if (head !== lastHead) {
      html += `<h3>${escapeHtml(head)}</h3>`
      lastHead = head
    }
    const extra = e.kind === 'examine' ? tr('goneTag') : ''
    html += `<article class="hist">
      <div class="who">${escapeHtml(e.name)}${extra}</div>
      ${e.lines.map((line) => `<p>${escapeHtml(line)}</p>`).join('')}
    </article>`
  }
  el.innerHTML = html
}

function renderNotebook() {
  const lvl = state.level
  const talked = state.people.filter(heardPerson).length
  $('bookMeta').textContent = tr('bookMeta', {
    dayWord: tr('day'),
    day: state.day,
    vote: state.guesses + 1,
    talked,
    mem: state.log.length,
    s: state.log.length > 1 ? 's' : '',
  })
  $('bookComp').innerHTML = lvl.composition
    .map((r) => `<span style="border-color:${r.color}">${r.count} ${r.label}</span>`)
    .join('')
  const select = (current) => {
    const opts = [`<option value="">${tr('rolePick')}</option>`]
    for (const r of lvl.composition) {
      const extra = r.count > 1 ? ` (×${r.count})` : ''
      opts.push(`<option value="${r.id}"${current === r.id ? ' selected' : ''}>${r.label}${extra}</option>`)
    }
    return `<select data-role>${opts.join('')}</select>`
  }
  const sureBtn = (val, cur) => {
    const labels = { none: '?', hint: '~', sure: '!' }
    const titles = { none: tr('sureNone'), hint: tr('sureHint'), sure: tr('sureYes') }
    return `<button type="button" class="sure ${val}${cur === val ? ' on' : ''}" data-sure="${val}" title="${titles[val]}">${labels[val]}</button>`
  }
  $('people').innerHTML = state.people
    .map((p) => {
      const dead = state.dead.has(p.id)
      const heard = heardPerson(p)
      const sure = p.sure || 'none'
      return `<div class="person ${dead ? 'dead' : ''} sure-${sure}" data-id="${p.id}">
        <canvas class="mini" width="16" height="16"></canvas>
        <div>
          <div class="nm">${p.name}</div>
          <div class="st">${dead ? tr('gone') : p.job}${heard ? ` · ${tr('heard')}` : ` · ${tr('notYet')}`}</div>
        </div>
        <div class="picks">
          ${select(p.guess || '')}
          <div class="sures">${sureBtn('none', sure)}${sureBtn('hint', sure)}${sureBtn('sure', sure)}</div>
        </div>
      </div>`
    })
    .join('')
  for (const row of $('people').querySelectorAll('.person')) {
    const p = personAt(row.dataset.id)
    const c = row.querySelector('canvas')
    const cctx = c.getContext('2d')
    cctx.imageSmoothingEnabled = false
    cctx.clearRect(0, 0, 16, 16)
    drawActor(cctx, 0, 0, p.look, 0, 0, state.dead.has(p.id))
    const sel = row.querySelector('select')
    sel.value = p.guess || ''
    const paintSure = () => {
      row.classList.remove('sure-none', 'sure-hint', 'sure-sure')
      row.classList.add(`sure-${p.sure || 'none'}`)
      for (const b of row.querySelectorAll('[data-sure]')) {
        b.classList.toggle('on', b.dataset.sure === p.sure)
      }
    }
    sel.addEventListener('change', () => {
      p.guess = sel.value
      if (p.guess && p.sure === 'none') p.sure = 'hint'
      paintSure()
      validateNotebook()
      saveGame()
    })
    for (const b of row.querySelectorAll('[data-sure]')) {
      b.addEventListener('click', () => {
        p.sure = b.dataset.sure
        paintSure()
        saveGame()
      })
    }
  }
  validateNotebook()
  showBookTab(state.bookTab || 'notes')
}

function collectGuess() {
  const guess = {}
  for (const p of state.people) guess[p.id] = p.guess || ''
  return guess
}

function validateNotebook() {
  const guess = collectGuess()
  const counts = compositionCounts(guess)
  const missing = state.people.filter((p) => !p.guess).length
  const bad = []
  for (const r of state.level.composition) {
    if ((counts[r.id] || 0) !== r.count) bad.push(r.label)
  }
  const warn = $('bookWarn')
  const btn = $('btnSubmit')
  if (missing) {
    warn.textContent = tr('warnNotes', { n: missing, s: missing > 1 ? 's' : '' })
    btn.disabled = true
  } else if (bad.length) {
    warn.textContent = tr('warnComp', { list: bad.join(', ') })
    btn.disabled = true
  } else if (!allQuestioned()) {
    warn.textContent = tr('warnEarly')
    btn.disabled = false
  } else {
    warn.textContent = tr('warnReady')
    btn.disabled = false
  }
}

function scoreGuess(guess) {
  let n = 0
  for (const p of state.people) if (guess[p.id] === p.role) n += 1
  return n
}

function submitVote() {
  const guess = collectGuess()
  const n = scoreGuess(guess)
  state.guesses += 1
  Sfx.ok()
  if (n === 9) {
    $('winRoles').innerHTML = state.people
      .map((p) => `${p.name} — ${roleLabel(p.role)}`)
      .join('<br>')
    $('winVotes').textContent = tr('winVotes', { n: state.guesses, s: state.guesses > 1 ? 's' : '' })
    clearSave()
    setMode('win')
    Sfx.win()
    return
  }
  saveGame()
  $('resTitle').textContent = `${n} / 9`
  $('resText').textContent = n === 0 ? tr('res0') : n < 5 ? tr('resLow') : tr('resHigh')
  const moreNight = state.nightIndex < state.level.nights.length
  $('btnNight').textContent = moreNight ? tr('night') : tr('continue')
  setMode('result')
}

function startNight() {
  const nights = state.level.nights
  if (state.nightIndex >= nights.length) {
    state.day = 5
    rememberTalk({
      key: 'after-nights',
      day: 5,
      kind: 'talk',
      name: tr('storyteller'),
      lines: [...state.level.afterNights],
    })
    saveGame()
    state.dialog = {
      who: tr('storyteller'),
      lines: state.level.afterNights,
      i: 0,
      shown: '',
      full: state.level.afterNights[0],
    }
    setMode('play')
    show('dialog')
    $('dlgWho').textContent = state.dialog.who
    $('dlgText').textContent = ''
    return
  }
  const night = nights[state.nightIndex]
  state.nightLine = 0
  state.nightShown = ''
  state.typeAcc = 0
  setMode('night')
  $('nightText').textContent = ''
  Sfx.night()
  state._night = night
}

function finishNight() {
  const night = state._night
  for (const id of night.killed || []) state.dead.add(id)
  for (const id of night.saved || []) { /* flavour only */ }
  if (night.witchKill) state.dead.add(night.witchKill)
  if (night.hunterShot) state.dead.add(night.hunterShot)
  rememberTalk({
    key: `night:${night.id}`,
    day: night.id,
    kind: 'night',
    name: tr('storyteller'),
    lines: [...night.lines],
  })
  state.nightIndex += 1
  state.day += 1
  state._night = null
  saveGame()
  Sfx.setTheme('day')
  setMode('play')
}

function stepNight(dt) {
  const night = state._night
  if (!night) return
  const full = night.lines[state.nightLine]
  if (state.nightShown.length < full.length) {
    state.typeAcc += dt
    while (state.typeAcc > 28 && state.nightShown.length < full.length) {
      state.typeAcc -= 28
      state.nightShown += full[state.nightShown.length]
    }
    $('nightText').textContent = state.nightShown
  }
}

function nextNightLine() {
  const night = state._night
  if (!night) return
  const full = night.lines[state.nightLine]
  if (state.nightShown.length < full.length) {
    state.nightShown = full
    $('nightText').textContent = full
    return
  }
  if (state.nightLine + 1 < night.lines.length) {
    state.nightLine += 1
    state.nightShown = ''
    state.typeAcc = 0
    $('nightText').textContent = ''
    return
  }
  finishNight()
}

function physics() {
  if (state.mode !== 'play' || state.dialog) {
    state.player.moving = false
    return
  }
  let dx = 0
  let dy = 0
  if (keys.has('ArrowLeft') || keys.has('a') || keys.has('q') || pad.has('l')) dx -= 1
  if (keys.has('ArrowRight') || keys.has('d') || pad.has('r')) dx += 1
  if (keys.has('ArrowUp') || keys.has('w') || keys.has('z') || pad.has('u')) dy -= 1
  if (keys.has('ArrowDown') || keys.has('s') || pad.has('d')) dy += 1
  if (dx && dy) {
    dx = Math.sign(dx)
    dy = Math.sign(dy)
  }
  state.player.moving = Boolean(dx || dy)
  if (dx < 0) state.player.dir = 1
  else if (dx > 0) state.player.dir = 2
  else if (dy < 0) state.player.dir = 3
  else if (dy > 0) state.player.dir = 0
  if (dx || dy) {
    const nx = state.player.x + dx
    const ny = state.player.y + dy
    if (dx && !playerBlocked(state.player.x + dx, state.player.y)) state.player.x += dx
    if (dy && !playerBlocked(state.player.x, state.player.y + dy)) state.player.y += dy
    void nx
    void ny
  }
  state.player.x = Math.max(TILE, Math.min(state.player.x, COLS * TILE - TILE * 2))
  state.player.y = Math.max(TILE, Math.min(state.player.y, ROWS * TILE - TILE * 2))
}

function camera() {
  let cx = state.player.x + 8 - VIEW_W / 2
  let cy = state.player.y + 8 - VIEW_H / 2
  cx = Math.max(0, Math.min(cx, COLS * TILE - VIEW_W))
  cy = Math.max(0, Math.min(cy, ROWS * TILE - VIEW_H))
  state.cam.x = cx | 0
  state.cam.y = cy | 0
}

function drawWorld() {
  const { x: camX, y: camY } = state.cam
  const t0 = Math.floor(camX / TILE)
  const t1 = Math.floor(camY / TILE)
  const t2 = Math.ceil((camX + VIEW_W) / TILE)
  const t3 = Math.ceil((camY + VIEW_H) / TILE)
  for (let ty = t1; ty < t3; ty++) {
    for (let tx = t0; tx < t2; tx++) {
      if (!inBounds(tx, ty)) continue
      const gx = tx * TILE - camX
      const gy = ty * TILE - camY
      const g = state.ground[ty * COLS + tx]
      if (g === 1) drawPath(ctx, gx, gy, tx, ty, isPath)
      else if (g === 2) drawWater(ctx, gx, gy, state.tick, tx, ty, isWater)
      else if (g === 3) drawFlowers(ctx, gx, gy, tx, ty)
      else drawGrass(ctx, gx, gy, tx, ty)
    }
  }

  const drawables = []
  for (const p of state.props) {
    drawables.push({ y: p.y * TILE + (p.h ? p.h * TILE : TILE), p })
  }
  for (const person of state.people) {
    drawables.push({ y: person.y + 16, person })
  }
  drawables.push({ y: state.player.y + 16, player: true })
  drawables.sort((a, b) => a.y - b.y)

  for (const d of drawables) {
    if (d.p) {
      const x = d.p.x * TILE - camX
      const y = d.p.y * TILE - camY
      if (d.p.type === 'tree') drawTree(ctx, x, y)
      else if (d.p.type === 'bush') drawBush(ctx, x, y)
      else if (d.p.type === 'fenceH') drawFenceH(ctx, x, y)
      else if (d.p.type === 'fenceV') drawFenceV(ctx, x, y)
      else if (d.p.type === 'well') drawWell(ctx, x, y)
      else if (d.p.type === 'house') drawHouse(ctx, x, y, d.p.w, d.p.h, d.p.variant, state.tick)
      else if (d.p.type === 'mill') drawMill(ctx, x, y, state.tick)
      else if (d.p.type === 'rock') drawRock(ctx, x, y)
      else if (d.p.type === 'sign') drawSign(ctx, x, y)
      else if (d.p.type === 'herb') drawHerb(ctx, x, y)
      else if (d.p.type === 'grave') drawGrave(ctx, x, y)
    } else if (d.person) {
      const fr = ((state.tick / 24) | 0)
      drawActor(
        ctx,
        d.person.x - camX,
        d.person.y - camY,
        d.person.look,
        d.person.dir,
        fr,
        state.dead.has(d.person.id)
      )
    } else if (d.player) {
      const fr = state.player.moving ? ((state.tick / 8) | 0) : 0
      drawActor(ctx, state.player.x - camX, state.player.y - camY, PLAYER_LOOK, state.player.dir, fr, false)
    }
  }

  const near = nearbyPerson()
  state.nearby = near
  if (state.mode === 'play' && !state.dialog && near && facingOk(near)) {
    drawPrompt(ctx, near.x - camX, near.y - camY, state.tick)
  }

  if (state.mode === 'play') {
    ctx.font = '8px monospace'
    ctx.textAlign = 'center'
    ctx.lineWidth = 3
    for (const p of state.people) {
      const lx = p.x - camX + 8
      const ly = p.y - camY - 2
      const heard = heardPerson(p)
      const mark = !heard ? '?' : p.sure === 'sure' ? '!' : p.sure === 'hint' ? '~' : ''
      const label = p === near ? p.name : mark
      if (!label) continue
      ctx.strokeStyle = C.ink
      ctx.strokeText(label, lx, ly)
      ctx.fillStyle = !heard ? '#f0d030' : p.sure === 'sure' ? '#7dff7a' : p.sure === 'hint' ? '#f0d030' : C.white
      ctx.fillText(label, lx, ly)
    }
    ctx.textAlign = 'left'
  }
}

function typeDialog(dt) {
  const d = state.dialog
  if (!d || (state.mode !== 'play' && state.mode !== 'howto')) return
  if (d.shown.length >= d.full.length) return
  state.typeAcc = (state.typeAcc || 0) + dt
  while (state.typeAcc > 14 && d.shown.length < d.full.length) {
    state.typeAcc -= 14
    d.shown += d.full[d.shown.length]
  }
  $('dlgText').textContent = d.shown
}

function loop(ts) {
  if (!state.last) state.last = ts
  let dt = ts - state.last
  state.last = ts
  if (dt > 50) dt = 50
  state.acc += dt
  while (state.acc >= 16) {
    state.acc -= 16
    state.tick += 1
    physics()
  }
  camera()
  ctx.fillStyle = C.grass
  ctx.fillRect(0, 0, VIEW_W, VIEW_H)
  if (state.mode === 'play' || state.mode === 'notebook') drawWorld()
  else {
    ctx.fillStyle = '#0c140c'
    ctx.fillRect(0, 0, VIEW_W, VIEW_H)
  }
  typeDialog(dt)
  if (state.mode === 'night') stepNight(dt)
  requestAnimationFrame(loop)
}

function beginIntro(level) {
  resetGame(level)
  saveGame()
  Sfx.setTheme('day')
  setMode('play')
  state.dialog = {
    who: tr('storyteller'),
    lines: level.intro,
    i: 0,
    shown: '',
    full: level.intro[0],
  }
  show('dialog')
  $('dlgWho').textContent = state.dialog.who
  $('dlgText').textContent = ''
}

function howTo() {
  const lines = tr('howLines')
  state.dialog = { who: tr('rules'), lines, i: 0, shown: '', full: lines[0] }
  hide('title')
  show('dialog')
  show('hud')
  $('hudDay').textContent = tr('rules')
  $('dlgWho').textContent = tr('rules')
  $('dlgText').textContent = ''
  state.mode = 'howto'
}

const normKey = (k) => (k.length === 1 ? k.toLowerCase() : k)

function bind() {
  window.addEventListener('keydown', (e) => {
    keys.add(normKey(e.key))
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault()
    if (e.key === ' ' || e.key === 'Enter' || e.key === 'e' || e.key === 'E') {
      if (state.mode === 'howto') {
        const d = state.dialog
        if (d && d.shown.length < d.full.length) {
          d.shown = d.full
          $('dlgText').textContent = d.shown
        } else if (d && d.i + 1 < d.lines.length) {
          d.i += 1
          d.full = d.lines[d.i]
          d.shown = ''
          $('dlgText').textContent = ''
        } else {
          state.dialog = null
          hide('dialog')
          setMode('title')
        }
        return
      }
      if (state.mode === 'night') nextNightLine()
      else if (state.mode === 'result') startNight()
      else tryTalk()
    }
    if ((e.key === 'c' || e.key === 'C') && state.mode === 'play') {
      state.dialog = null
      hide('dialog')
      renderNotebook()
      setMode('notebook')
    }
    if (e.key === 'Escape' && state.mode === 'notebook') setMode('play')
  })
  window.addEventListener('keyup', (e) => keys.delete(normKey(e.key)))
  window.addEventListener('blur', () => keys.clear())

  $('langFr').addEventListener('click', () => {
    if (state.mode !== 'title' && state.mode !== 'howto') return
    setLang('fr')
  })
  $('langEn').addEventListener('click', () => {
    if (state.mode !== 'title' && state.mode !== 'howto') return
    setLang('en')
  })
  $('btnStart').addEventListener('click', () => {
    Sfx.ensure()
    Sfx.setMuted(false)
    $('btnMute').textContent = tr('music')
    beginIntro(LEVELS[lang()])
  })
  $('btnContinue').addEventListener('click', () => {
    const data = loadSave()
    if (!data) {
      refreshContinue()
      return
    }
    Sfx.ensure()
    Sfx.setMuted(false)
    $('btnMute').textContent = tr('music')
    resumeGame(data)
  })
  $('btnHow').addEventListener('click', () => {
    Sfx.ensure()
    howTo()
  })
  $('btnBook').addEventListener('click', () => {
    state.dialog = null
    hide('dialog')
    renderNotebook()
    setMode('notebook')
  })
  $('tabNotes').addEventListener('click', () => showBookTab('notes'))
  $('tabLog').addEventListener('click', () => showBookTab('log'))
  $('btnBookClose').addEventListener('click', () => setMode('play'))
  $('btnSubmit').addEventListener('click', submitVote)
  $('btnNight').addEventListener('click', startNight)
  $('btnNightNext').addEventListener('click', nextNightLine)
  $('btnReplay').addEventListener('click', () => {
    resetGame(state.level)
    clearSave()
    Sfx.setTheme('off')
    setMode('title')
  })
  $('btnMute').addEventListener('click', () => {
    Sfx.setMuted(!Sfx.muted)
    $('btnMute').textContent = Sfx.muted ? tr('mute') : tr('music')
    if (!Sfx.muted) {
      Sfx.ensure()
      if (state.mode === 'night') Sfx.setTheme('night')
      else if (state.mode !== 'title') Sfx.setTheme('day')
    }
  })
  $('dialog').addEventListener('click', () => {
    if (state.mode === 'howto') {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }))
      return
    }
    tryTalk()
  })
  $('btnA').addEventListener('click', () => {
    Sfx.ensure()
    if (state.mode === 'night') nextNightLine()
    else if (state.mode === 'result') startNight()
    else if (state.mode === 'howto') window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }))
    else tryTalk()
  })

  for (const b of document.querySelectorAll('#dpad button')) {
    const dir = b.dataset.dir
    const on = (e) => {
      e.preventDefault()
      pad.add(dir)
    }
    const off = (e) => {
      e.preventDefault()
      pad.delete(dir)
    }
    b.addEventListener('pointerdown', on)
    b.addEventListener('pointerup', off)
    b.addEventListener('pointercancel', off)
    b.addEventListener('pointerleave', off)
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) Sfx.stopLoop()
    else if (!Sfx.muted && Sfx.theme !== 'off') Sfx.startLoop()
  })
  window.addEventListener('resize', fit)
  window.addEventListener('touchstart', () => {
    coarse = true
    $('touch').hidden = false
    fit()
  }, { once: true })
}

async function main() {
  const saved = (() => {
    try {
      return localStorage.getItem('lougarou-lang')
    } catch {
      return null
    }
  })()
  state.lang = saved === 'en' ? 'en' : 'fr'
  const [fr, en] = await Promise.all([
    fetch('data/clairval.json').then((r) => r.json()),
    fetch('data/oakford.json').then((r) => r.json()),
  ])
  LEVELS.fr = fr
  LEVELS.en = en
  applyLang()
  if (window.matchMedia('(pointer: coarse)').matches) {
    coarse = true
    $('touch').hidden = false
  }
  bind()
  fit()
  setMode('title')
  requestAnimationFrame(loop)
}

main().catch((err) => {
  console.error(err)
  document.body.textContent = tr('loadError')
})

if (new URLSearchParams(location.search).has('test')) {
  window.__lougarou = {
    getState: () => state,
    talk: tryTalk,
    setMode,
    renderNotebook,
    submitVote,
    startNight,
    nextNightLine,
    allQuestioned,
    goTo(id) {
      const p = personAt(id)
      if (!p) return false
      state.player.x = p.x
      state.player.y = p.y + 18
      state.player.dir = 3
      return true
    },
  }
}
