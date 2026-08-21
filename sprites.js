export const TILE = 16

export const C = {
  ink: '#1b1324',
  grass: '#57b030',
  grassA: '#4aa628',
  grass2: '#3d8a22',
  grass3: '#2a6b18',
  path: '#e2c888',
  path2: '#c3a45a',
  path3: '#9a7840',
  pathL: '#efe0b0',
  water: '#4a9ad8',
  water2: '#2e6fbe',
  water3: '#1e4e96',
  foam: '#c8e4f8',
  roof: '#b03c28',
  roof2: '#7a2418',
  roof3: '#e07050',
  wall: '#f0ddb4',
  wall2: '#c8b078',
  wood: '#8a5a32',
  wood2: '#5c3a1e',
  leaf: '#3da02c',
  leaf2: '#1e5c18',
  leaf3: '#6ad24a',
  flowerR: '#e85070',
  flowerY: '#f0d030',
  flowerP: '#c070d0',
  stone: '#9a9aa8',
  stone2: '#5a5a68',
  stone3: '#d0d0d8',
  skin: '#f0c8a0',
  skin2: '#d09070',
  white: '#f8f0d8',
  night: 'rgba(12, 18, 48, 0.42)',
}

export function px(ctx, x, y, color, w = 1, h = 1) {
  ctx.fillStyle = color
  ctx.fillRect(x | 0, y | 0, w, h)
}

function hash(x, y) {
  return ((x * 374761393 + y * 668265263) >>> 0) % 97
}

function disc(ctx, cx, cy, r, color) {
  const r2 = r * r
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      if (dx * dx + dy * dy <= r2) px(ctx, cx + dx, cy + dy, color)
    }
  }
}

export function drawGrass(ctx, x, y, tx, ty) {
  px(ctx, x, y, C.grass, TILE, TILE)
  const h = hash(tx, ty)
  if (h % 2 === 0) px(ctx, x + 8, y, C.grassA, 8, 8)
  if (h % 3 === 0) px(ctx, x, y + 8, C.grassA, 8, 8)
  const h = hash(tx, ty)
  if (h % 3 === 0) px(ctx, x + 2, y + 4, C.grass2, 2, 1)
  if (h % 4 === 0) px(ctx, x + 9, y + 8, C.grass2, 3, 1)
  if (h % 5 === 0) px(ctx, x + 12, y + 2, C.grass3)
  if (h % 6 === 0) {
    px(ctx, x + 5, y + 11, C.grass2, 1, 3)
    px(ctx, x + 4, y + 12, C.grass3)
    px(ctx, x + 6, y + 12, C.grass3)
  }
  if (h % 13 === 0) {
    px(ctx, x + 10, y + 5, C.grass3)
    px(ctx, x + 10, y + 4, h % 2 ? C.flowerY : C.flowerR)
  }
  if (h % 17 === 0) px(ctx, x + 1, y + 14, C.stone2)
}

export function drawFlowers(ctx, x, y, tx, ty) {
  drawGrass(ctx, x, y, tx, ty)
  const h = hash(tx + 3, ty + 1)
  const cols = [C.flowerR, C.flowerY, C.flowerP, C.white]
  for (let i = 0; i < 4; i++) {
    const fx = x + 2 + ((h + i * 5) % 12)
    const fy = y + 3 + ((h + i * 7) % 10)
    px(ctx, fx, fy + 2, C.grass3, 1, 2)
    px(ctx, fx, fy, cols[i])
    px(ctx, fx - 1, fy + 1, cols[i])
    px(ctx, fx + 1, fy + 1, cols[i])
  }
}

export function drawPath(ctx, x, y, tx, ty, isPath) {
  px(ctx, x, y, C.path, TILE, TILE)
  const h = hash(tx, ty)
  if (h % 2 === 0) px(ctx, x + 3, y + 5, C.pathL)
  if (h % 3 === 0) px(ctx, x + 11, y + 9, C.path2, 2, 1)
  if (h % 4 === 0) px(ctx, x + 7, y + 2, C.path3)
  if (h % 5 === 0) px(ctx, x + 1, y + 12, C.stone)
  const n = isPath(tx, ty - 1)
  const s = isPath(tx, ty + 1)
  const w = isPath(tx - 1, ty)
  const e = isPath(tx + 1, ty)
  if (!n) {
    px(ctx, x, y, C.grass2, TILE, 2)
    px(ctx, x + 1, y + 1, C.path3, TILE - 2, 1)
  }
  if (!s) {
    px(ctx, x, y + 14, C.path3, TILE, 2)
    px(ctx, x, y + 15, C.grass3, TILE, 1)
  }
  if (!w) {
    px(ctx, x, y, C.grass2, 2, TILE)
    px(ctx, x + 1, y + 1, C.path3, 1, TILE - 2)
  }
  if (!e) {
    px(ctx, x + 14, y, C.path2, 2, TILE)
    px(ctx, x + 15, y, C.grass3, 1, TILE)
  }
  if (!n && !w) px(ctx, x, y, C.grass, 4, 4)
  if (!n && !e) px(ctx, x + 12, y, C.grass, 4, 4)
  if (!s && !w) px(ctx, x, y + 12, C.grass2, 4, 4)
  if (!s && !e) px(ctx, x + 12, y + 12, C.grass2, 4, 4)
}

export function drawWater(ctx, x, y, t, tx = 0, ty = 0, isWater = () => true) {
  const wave = ((t / 20) | 0) % 4
  px(ctx, x, y, C.water2, TILE, TILE)
  px(ctx, x, y, C.water, TILE, 6 + (wave % 2))
  px(ctx, x + wave, y + 5, C.foam)
  px(ctx, x + 9 - (wave % 3), y + 10, C.foam)
  px(ctx, x + 3, y + 13, C.water3, 5, 1)
  if (!isWater(tx, ty - 1)) px(ctx, x, y, C.grass2, TILE, 2)
  if (!isWater(tx - 1, ty)) px(ctx, x, y, C.grass2, 2, TILE)
  if (!isWater(tx + 1, ty)) px(ctx, x + 14, y, C.grass3, 2, TILE)
  if (!isWater(tx, ty + 1)) px(ctx, x, y + 14, C.water3, TILE, 2)
}

export function drawTree(ctx, x, y) {
  px(ctx, x + 4, y + 14, C.grass3, 8, 2)
  px(ctx, x + 7, y + 10, C.wood2, 3, 6)
  px(ctx, x + 6, y + 11, C.wood, 2, 4)
  disc(ctx, x + 8, y + 6, 7, C.ink)
  disc(ctx, x + 8, y + 6, 6, C.leaf2)
  disc(ctx, x + 8, y + 5, 5, C.leaf)
  disc(ctx, x + 6, y + 4, 2, C.leaf3)
  px(ctx, x + 10, y + 7, C.leaf2, 3, 2)
}

export function drawBush(ctx, x, y) {
  px(ctx, x + 3, y + 14, C.grass3, 10, 2)
  disc(ctx, x + 6, y + 11, 4, C.leaf2)
  disc(ctx, x + 10, y + 11, 4, C.leaf2)
  disc(ctx, x + 8, y + 10, 4, C.leaf)
  px(ctx, x + 6, y + 9, C.leaf3, 2, 2)
  px(ctx, x + 10, y + 12, C.flowerR)
}

export function drawRock(ctx, x, y) {
  px(ctx, x + 4, y + 13, C.grass3, 8, 2)
  px(ctx, x + 4, y + 8, C.ink, 9, 6)
  px(ctx, x + 5, y + 7, C.ink, 7, 1)
  px(ctx, x + 5, y + 8, C.stone2, 7, 5)
  px(ctx, x + 6, y + 8, C.stone, 5, 4)
  px(ctx, x + 7, y + 8, C.stone3, 2, 2)
}

export function drawFenceH(ctx, x, y) {
  px(ctx, x, y + 9, C.ink, TILE, 3)
  px(ctx, x, y + 9, C.wood2, TILE, 2)
  px(ctx, x + 1, y + 9, C.wood, TILE - 2, 1)
  px(ctx, x + 2, y + 5, C.ink, 3, 10)
  px(ctx, x + 3, y + 5, C.wood, 1, 9)
  px(ctx, x + 11, y + 5, C.ink, 3, 10)
  px(ctx, x + 12, y + 5, C.wood, 1, 9)
}

export function drawFenceV(ctx, x, y) {
  px(ctx, x + 7, y, C.ink, 3, TILE)
  px(ctx, x + 8, y, C.wood, 1, TILE)
  px(ctx, x + 5, y + 4, C.wood2, 6, 2)
  px(ctx, x + 5, y + 10, C.wood2, 6, 2)
}

export function drawWell(ctx, x, y) {
  px(ctx, x + 3, y + 14, C.grass3, 10, 2)
  disc(ctx, x + 8, y + 11, 6, C.ink)
  disc(ctx, x + 8, y + 11, 5, C.stone2)
  disc(ctx, x + 8, y + 11, 4, C.stone)
  disc(ctx, x + 8, y + 11, 3, C.ink)
  px(ctx, x + 7, y + 10, C.water3, 3, 2)
  px(ctx, x + 8, y + 10, C.water, 1, 1)
  px(ctx, x + 2, y + 5, C.ink, 12, 3)
  px(ctx, x + 3, y + 5, C.wood, 10, 2)
  px(ctx, x + 7, y + 1, C.ink, 3, 5)
  px(ctx, x + 8, y + 1, C.wood, 1, 4)
  px(ctx, x + 4, y + 1, C.wood2, 8, 2)
  px(ctx, x + 11, y + 3, C.wood, 2, 2)
}

export function drawHouse(ctx, x, y, wTiles, hTiles, variant = 0, t = 0) {
  const w = wTiles * TILE
  const h = hTiles * TILE
  const roofH = Math.max(16, Math.floor(h * 0.52))
  const roof = variant === 1 ? '#6a4a88' : variant === 2 ? '#4a6a38' : C.roof
  const roofD = variant === 1 ? '#3a2860' : variant === 2 ? '#2a4020' : C.roof2
  const roofL = variant === 1 ? '#8a6ab0' : variant === 2 ? '#6a8a48' : C.roof3
  px(ctx, x + 6, y + h - 1, C.grass3, w - 12, 2)
  px(ctx, x + 5, y + roofH - 1, C.ink, w - 10, h - roofH + 2)
  px(ctx, x + 6, y + roofH, C.wall2, w - 12, h - roofH - 1)
  px(ctx, x + 7, y + roofH + 1, C.wall, w - 14, h - roofH - 3)
  for (let i = 0; i < roofH; i++) {
    const inset = Math.floor((1 - i / roofH) * (w / 2 - 3))
    px(ctx, x + inset, y + i, C.ink, w - inset * 2, 1)
    if (w - inset * 2 > 2) px(ctx, x + inset + 1, y + i, i < 3 ? roofD : i % 4 === 0 ? roofD : i < 6 ? roof : roofL, w - inset * 2 - 2, 1)
  }
  px(ctx, x + 4, y + roofH - 2, C.ink, w - 8, 3)
  px(ctx, x + 5, y + roofH - 1, roofD, w - 10, 1)
  const doorX = x + Math.floor(w / 2) - 4
  px(ctx, doorX, y + h - 11, C.ink, 9, 11)
  px(ctx, doorX + 1, y + h - 10, C.wood2, 7, 9)
  px(ctx, doorX + 2, y + h - 9, C.wood, 5, 7)
  px(ctx, doorX + 6, y + h - 6, C.flowerY)
  const wy = y + roofH + 4
  const win = (wx) => {
    px(ctx, wx, wy, C.ink, 7, 7)
    px(ctx, wx + 1, wy + 1, '#7ec8f8', 5, 5)
    px(ctx, wx + 1, wy + 3, C.ink, 5, 1)
    px(ctx, wx + 3, wy + 1, C.ink, 1, 5)
    px(ctx, wx + 2, wy + 2, C.white, 1, 1)
  }
  win(x + 8)
  if (wTiles >= 4) win(x + w - 16)
  if (variant !== 1) {
    const cx = x + w - 12
    px(ctx, cx, y + 2, C.ink, 6, 10)
    px(ctx, cx + 1, y + 2, C.stone2, 4, 9)
    px(ctx, cx + 2, y + 1, C.stone, 2, 4)
    const smoke = ((t / 16) | 0) % 3
    px(ctx, cx + 2 + smoke, y - 1 - smoke, C.stone3, 2, 2)
    px(ctx, cx + 3, y - 3 - smoke, C.stone, 2, 2)
  }
}

export function drawMill(ctx, x, y, t) {
  drawHouse(ctx, x, y, 3, 3, 2, t)
  const cx = x + 42
  const cy = y + 26
  const a = ((t / 10) | 0) % 8
  disc(ctx, cx, cy, 11, C.ink)
  disc(ctx, cx, cy, 10, C.wood2)
  disc(ctx, cx, cy, 8, C.wood)
  px(ctx, cx - 1, cy - 1, C.ink, 3, 3)
  px(ctx, cx, cy, C.pathL, 1, 1)
  const ang = (a / 8) * Math.PI * 2
  for (let i = 0; i < 4; i++) {
    const th = ang + (i * Math.PI) / 2
    const x0 = Math.round(Math.cos(th) * 3)
    const y0 = Math.round(Math.sin(th) * 3)
    const x1 = Math.round(Math.cos(th) * 10)
    const y1 = Math.round(Math.sin(th) * 10)
    px(ctx, cx + x0, cy + y0, C.ink, 2, 2)
    px(ctx, cx + Math.round((x0 + x1) / 2), cy + Math.round((y0 + y1) / 2), C.wood2, 2, 2)
    px(ctx, cx + x1, cy + y1, C.ink, 2, 2)
  }
}

export function drawGrave(ctx, x, y) {
  px(ctx, x + 4, y + 14, C.grass3, 8, 2)
  px(ctx, x + 4, y + 5, C.ink, 8, 10)
  px(ctx, x + 5, y + 4, C.ink, 6, 1)
  px(ctx, x + 5, y + 5, C.stone, 6, 9)
  px(ctx, x + 6, y + 5, C.stone3, 4, 2)
  px(ctx, x + 7, y + 8, C.ink, 2, 3)
}

export function drawSign(ctx, x, y) {
  px(ctx, x + 6, y + 14, C.grass3, 4, 2)
  px(ctx, x + 7, y + 8, C.ink, 3, 8)
  px(ctx, x + 8, y + 8, C.wood, 1, 7)
  px(ctx, x + 2, y + 3, C.ink, 12, 8)
  px(ctx, x + 3, y + 4, C.wall, 10, 6)
  px(ctx, x + 5, y + 6, C.ink, 6, 1)
  px(ctx, x + 6, y + 8, C.ink, 4, 1)
}

export function drawHerb(ctx, x, y) {
  drawGrass(ctx, x, y, 9, 9)
  px(ctx, x + 2, y + 11, C.ink, 12, 5)
  px(ctx, x + 3, y + 11, C.wood2, 10, 4)
  px(ctx, x + 4, y + 7, C.leaf2, 2, 5)
  px(ctx, x + 4, y + 6, C.leaf, 2, 3)
  px(ctx, x + 8, y + 6, C.leaf3, 2, 6)
  px(ctx, x + 11, y + 8, C.flowerP, 2, 2)
  px(ctx, x + 7, y + 8, C.flowerY)
}

export function drawActor(ctx, x, y, look, dir, frame, dead) {
  if (dead) {
    drawGrave(ctx, x, y)
    return
  }
  const bob = frame % 2
  const walk = frame % 2
  const hat = look.hat || 'none'
  const hair = look.hair || '#3a2818'
  const shirt = look.shirt || '#c8a050'
  const pants = look.pants || '#5c3a1e'
  const accent = look.accent || '#a82828'
  const back = dir === 3
  const left = dir === 1
  const right = dir === 2
  const hy = y + bob

  px(ctx, x + 4, y + 14, C.grass3, 8, 2)

  if (hat === 'pointy') {
    px(ctx, x + 7, hy - 1, C.ink, 2, 4)
    px(ctx, x + 6, hy + 1, accent, 4, 3)
    px(ctx, x + 3, hy + 4, C.ink, 10, 3)
    px(ctx, x + 4, hy + 4, accent, 8, 2)
  } else if (hat === 'wide') {
    px(ctx, x + 3, hy, accent, 10, 3)
    px(ctx, x + 1, hy + 3, C.ink, 14, 3)
    px(ctx, x + 2, hy + 3, accent, 12, 2)
  } else if (hat === 'hood') {
    px(ctx, x + 3, hy + 1, C.ink, 10, 8)
    px(ctx, x + 4, hy + 2, shirt, 8, 6)
    px(ctx, x + 2, hy + 4, shirt, 12, 4)
  } else if (hat === 'cap') {
    px(ctx, x + 4, hy, C.ink, 8, 4)
    px(ctx, x + 5, hy, '#3d8a22', 6, 3)
    px(ctx, x + 4, hy + 2, '#2a6b18', 8, 2)
    if (!back) px(ctx, x + 11, hy + 3, '#6ad24a', 4, 2)
  } else if (hat === 'bow') {
    px(ctx, x + 2, hy + 2, accent, 4, 3)
    px(ctx, x + 10, hy + 2, accent, 4, 3)
    px(ctx, x + 6, hy + 3, C.white, 4, 2)
  }

  px(ctx, x + 4, hy + 3, C.ink, 8, 7)
  px(ctx, x + 3, hy + 4, C.ink, 10, 5)
  if (hat !== 'hood') px(ctx, x + 4, hy + 3, hair, 8, 3)
  if (back) {
    px(ctx, x + 4, hy + 4, hair, 8, 6)
    if (hat === 'cap') px(ctx, x + 5, hy + 3, '#2a6b18', 6, 2)
  } else {
    px(ctx, x + 5, hy + 4, C.skin, 6, 6)
    px(ctx, x + 5, hy + 5, C.skin2, 1, 1)
    px(ctx, x + 10, hy + 5, C.skin2, 1, 1)
    if (left) {
      px(ctx, x + 6, hy + 5, C.ink, 1, 2)
      px(ctx, x + 4, hy + 6, C.skin2, 1, 2)
    } else if (right) {
      px(ctx, x + 9, hy + 5, C.ink, 1, 2)
      px(ctx, x + 11, hy + 6, C.skin2, 1, 2)
    } else {
      px(ctx, x + 6, hy + 5, C.ink, 1, 2)
      px(ctx, x + 9, hy + 5, C.ink, 1, 2)
    }
    if (look.beard) px(ctx, x + 6, hy + 8, hair, 4, 2)
    else px(ctx, x + 7, hy + 8, C.skin2, 2, 1)
  }

  px(ctx, x + 4, hy + 9, C.ink, 8, 5)
  px(ctx, x + 5, hy + 9, shirt, 6, 4)
  if (hat === 'cap') px(ctx, x + 6, hy + 9, '#a82828', 4, 2)
  const armL = walk ? hy + 10 : hy + 9
  const armR = walk ? hy + 9 : hy + 10
  px(ctx, x + 3, armL, C.ink, 2, 3)
  px(ctx, x + 3, armL, C.skin, 1, 2)
  px(ctx, x + 11, armR, C.ink, 2, 3)
  px(ctx, x + 12, armR, C.skin, 1, 2)

  px(ctx, x + 5, hy + 13, C.ink, 2, 3 + walk)
  px(ctx, x + 9, hy + 13, C.ink, 2, 3 + (1 - walk))
  px(ctx, x + 5, hy + 13, pants, 2, 2 + walk)
  px(ctx, x + 9, hy + 13, pants, 2, 2 + (1 - walk))
  px(ctx, x + 5, hy + 15 + walk, C.wood2, 2, 1)
  px(ctx, x + 9, hy + 15 + (1 - walk), C.wood2, 2, 1)
}

export const PLAYER_LOOK = {
  hat: 'cap',
  hair: '#5a3a20',
  shirt: '#c8b080',
  pants: '#6a4a30',
  accent: '#a82828',
  beard: false,
}

export function drawPrompt(ctx, x, y, t) {
  const bounce = ((t / 18) | 0) % 2
  const py = y - 11 - bounce
  px(ctx, x + 4, py, C.ink, 8, 8)
  px(ctx, x + 5, py + 1, C.white, 6, 6)
  px(ctx, x + 6, py + 2, C.ink, 4, 4)
  px(ctx, x + 7, py + 3, C.white, 2, 2)
}
