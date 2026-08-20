export const TILE = 16

export const C = {
  ink: '#1b1324',
  grass: '#57b030',
  grass2: '#3d8a22',
  grass3: '#2a6b18',
  path: '#d9c07a',
  path2: '#c3a45a',
  path3: '#9a7840',
  water: '#4a9ad8',
  water2: '#2e6fbe',
  water3: '#1e4e96',
  foam: '#c8e4f8',
  roof: '#b03c28',
  roof2: '#7a2418',
  roof3: '#e07050',
  wall: '#e8d5a8',
  wall2: '#c8b078',
  wood: '#8a5a32',
  wood2: '#5c3a1e',
  leaf: '#2f8a28',
  leaf2: '#1e5c18',
  leaf3: '#4cb83a',
  flowerR: '#e85070',
  flowerY: '#f0d030',
  flowerP: '#c070d0',
  stone: '#8a8a98',
  stone2: '#5a5a68',
  stone3: '#c8c8d0',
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

export function drawGrass(ctx, x, y, tx, ty) {
  px(ctx, x, y, C.grass, TILE, TILE)
  const h = hash(tx, ty)
  if (h % 4 === 0) px(ctx, x + 3, y + 5, C.grass2)
  if (h % 5 === 0) px(ctx, x + 11, y + 9, C.grass2)
  if (h % 7 === 0) px(ctx, x + 7, y + 2, C.grass3)
  if (h % 11 === 0) {
    px(ctx, x + 9, y + 12, C.grass2, 2, 1)
    px(ctx, x + 10, y + 11, h % 2 ? C.flowerY : C.flowerR)
  }
}

export function drawFlowers(ctx, x, y, tx, ty) {
  drawGrass(ctx, x, y, tx, ty)
  const h = hash(tx + 3, ty + 1)
  const cols = [C.flowerR, C.flowerY, C.flowerP]
  for (let i = 0; i < 3; i++) {
    const fx = x + 2 + ((h + i * 5) % 12)
    const fy = y + 3 + ((h + i * 7) % 11)
    px(ctx, fx, fy + 1, C.grass3)
    px(ctx, fx, fy, cols[i])
  }
}

export function drawPath(ctx, x, y, tx, ty, isPath) {
  px(ctx, x, y, C.path, TILE, TILE)
  const h = hash(tx, ty)
  if (h % 3 === 0) px(ctx, x + 4, y + 6, C.path2, 2, 1)
  if (h % 4 === 0) px(ctx, x + 10, y + 11, C.path3)
  if (h % 6 === 0) px(ctx, x + 2, y + 3, C.path2)
  const n = isPath(tx, ty - 1)
  const s = isPath(tx, ty + 1)
  const w = isPath(tx - 1, ty)
  const e = isPath(tx + 1, ty)
  if (!n) px(ctx, x, y, C.path3, TILE, 1)
  if (!s) px(ctx, x, y + 15, C.path2, TILE, 1)
  if (!w) px(ctx, x, y, C.path3, 1, TILE)
  if (!e) px(ctx, x + 15, y, C.path2, 1, TILE)
}

export function drawWater(ctx, x, y, t) {
  const wave = ((t / 24) | 0) % 2
  px(ctx, x, y, C.water2, TILE, TILE)
  px(ctx, x, y, C.water, TILE, 7)
  px(ctx, x + wave, y + 4, C.water, 6, 2)
  px(ctx, x + 7 - wave, y + 9, C.foam)
  px(ctx, x + 3 + wave, y + 12, C.water3, 4, 1)
}

export function drawTree(ctx, x, y) {
  px(ctx, x + 7, y + 11, C.wood2, 3, 5)
  px(ctx, x + 6, y + 12, C.wood, 1, 3)
  px(ctx, x + 2, y + 2, C.leaf2, 12, 10)
  px(ctx, x + 3, y + 1, C.leaf, 10, 10)
  px(ctx, x + 5, y + 3, C.leaf3, 4, 3)
  px(ctx, x + 1, y + 5, C.leaf2, 2, 4)
  px(ctx, x + 13, y + 6, C.leaf2, 2, 3)
}

export function drawBush(ctx, x, y) {
  px(ctx, x + 2, y + 8, C.leaf2, 12, 7)
  px(ctx, x + 3, y + 7, C.leaf, 10, 7)
  px(ctx, x + 6, y + 9, C.leaf3, 3, 2)
  px(ctx, x + 8, y + 11, C.flowerR)
}

export function drawFenceH(ctx, x, y) {
  px(ctx, x, y + 8, C.wood2, TILE, 2)
  px(ctx, x + 2, y + 5, C.wood, 2, 8)
  px(ctx, x + 12, y + 5, C.wood, 2, 8)
}

export function drawFenceV(ctx, x, y) {
  px(ctx, x + 7, y, C.wood2, 2, TILE)
  px(ctx, x + 5, y + 4, C.wood, 6, 2)
}

export function drawWell(ctx, x, y) {
  px(ctx, x + 2, y + 6, C.stone2, 12, 9)
  px(ctx, x + 3, y + 5, C.stone, 10, 9)
  px(ctx, x + 5, y + 7, C.ink, 6, 5)
  px(ctx, x + 6, y + 8, C.water3, 4, 3)
  px(ctx, x + 1, y + 4, C.wood2, 14, 2)
  px(ctx, x + 7, y + 1, C.wood, 2, 4)
  px(ctx, x + 4, y + 1, C.wood2, 8, 1)
}

export function drawHouse(ctx, x, y, wTiles, hTiles, variant = 0) {
  const w = wTiles * TILE
  const h = hTiles * TILE
  const roofH = Math.max(14, Math.floor(h * 0.5))
  const roof = variant === 1 ? '#6a4a88' : variant === 2 ? '#4a6a38' : C.roof
  const roofD = variant === 1 ? '#3a2860' : variant === 2 ? '#2a4020' : C.roof2
  const roofL = variant === 1 ? '#8a6ab0' : variant === 2 ? '#6a8a48' : C.roof3
  px(ctx, x + 4, y + roofH - 1, C.wall2, w - 8, h - roofH + 1)
  px(ctx, x + 5, y + roofH, C.wall, w - 10, h - roofH - 1)
  for (let i = 0; i < roofH; i++) {
    const t = i / roofH
    const inset = Math.floor((1 - t) * (w / 2 - 4))
    px(ctx, x + inset, y + i, i < 2 ? roofD : i < 5 ? roof : roofL, w - inset * 2, 1)
  }
  px(ctx, x + 3, y + roofH - 1, roofD, w - 6, 2)
  const doorX = x + Math.floor(w / 2) - 3
  px(ctx, doorX, y + h - 9, C.wood2, 7, 9)
  px(ctx, doorX + 1, y + h - 8, C.wood, 5, 7)
  px(ctx, doorX + 4, y + h - 5, C.flowerY)
  const wy = y + roofH + 3
  px(ctx, x + 7, wy, C.ink, 5, 5)
  px(ctx, x + 8, wy + 1, '#8ec8f0', 3, 3)
  if (wTiles >= 4) {
    px(ctx, x + w - 13, wy, C.ink, 5, 5)
    px(ctx, x + w - 12, wy + 1, '#8ec8f0', 3, 3)
  }
  if (variant !== 1) {
    px(ctx, x + w - 10, y + 1, C.stone2, 5, 8)
    px(ctx, x + w - 9, y, C.stone, 3, 5)
    px(ctx, x + w - 8, y - 1, C.stone2, 1, 2)
  }
}

export function drawMill(ctx, x, y, t) {
  drawHouse(ctx, x, y, 3, 3, 2)
  const cx = x + 40
  const cy = y + 22
  const a = ((t / 18) | 0) % 4
  px(ctx, cx - 1, cy - 1, C.wood2, 3, 3)
  const arms = [
    [0, -10, 2, 10],
    [0, 0, 2, 10],
    [-10, 0, 10, 2],
    [0, 0, 10, 2],
  ]
  const rot = a % 2
  if (rot === 0) {
    px(ctx, cx + arms[0][0], cy + arms[0][1], C.wood, arms[0][2], arms[0][3])
    px(ctx, cx + arms[1][0], cy + arms[1][1], C.wood, arms[1][2], arms[1][3])
  } else {
    px(ctx, cx + arms[2][0], cy + arms[2][1], C.wood, arms[2][2], arms[2][3])
    px(ctx, cx + arms[3][0], cy + arms[3][1], C.wood, arms[3][2], arms[3][3])
  }
}

export function drawGrave(ctx, x, y) {
  px(ctx, x + 4, y + 6, C.stone2, 8, 9)
  px(ctx, x + 5, y + 4, C.stone, 6, 10)
  px(ctx, x + 6, y + 3, C.stone3, 4, 2)
  px(ctx, x + 7, y + 7, C.ink, 2, 3)
}

export function drawSign(ctx, x, y) {
  px(ctx, x + 7, y + 8, C.wood2, 2, 8)
  px(ctx, x + 2, y + 3, C.wood, 12, 7)
  px(ctx, x + 3, y + 4, C.wall, 10, 5)
  px(ctx, x + 5, y + 6, C.ink, 6, 1)
}

export function drawHerb(ctx, x, y) {
  drawGrass(ctx, x, y, 9, 9)
  px(ctx, x + 3, y + 10, C.wood2, 10, 4)
  px(ctx, x + 4, y + 8, C.leaf, 2, 4)
  px(ctx, x + 8, y + 7, C.leaf3, 2, 5)
  px(ctx, x + 12, y + 9, C.flowerP, 2, 2)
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
  const hy = y + bob

  if (hat === 'pointy') {
    px(ctx, x + 7, hy, C.ink, 2, 3)
    px(ctx, x + 6, hy + 2, accent, 4, 2)
    px(ctx, x + 3, hy + 4, C.ink, 10, 2)
    px(ctx, x + 4, hy + 4, accent, 8, 1)
  } else if (hat === 'wide') {
    px(ctx, x + 4, hy, accent, 8, 3)
    px(ctx, x + 2, hy + 3, C.ink, 12, 2)
    px(ctx, x + 3, hy + 3, accent, 10, 1)
  } else if (hat === 'hood') {
    px(ctx, x + 3, hy + 1, shirt, 10, 5)
    px(ctx, x + 2, hy + 3, shirt, 12, 4)
  } else if (hat === 'cap') {
    px(ctx, x + 4, hy, '#3d8a22', 8, 3)
    px(ctx, x + 3, hy + 2, '#2a6b18', 10, 2)
    if (!back) px(ctx, x + 11, hy + 3, '#57b030', 3, 1)
  } else if (hat === 'bow') {
    px(ctx, x + 3, hy + 1, accent, 3, 3)
    px(ctx, x + 10, hy + 1, accent, 3, 3)
    px(ctx, x + 6, hy + 2, C.white, 4, 2)
  }

  if (hat !== 'hood') px(ctx, x + 4, hy + 3, hair, 8, 3)
  if (back) {
    px(ctx, x + 4, hy + 4, hair, 8, 5)
  } else {
    px(ctx, x + 5, hy + 4, C.skin, 6, 5)
    px(ctx, x + 5, hy + 5, C.skin2)
    px(ctx, x + 10, hy + 5, C.skin2)
    if (dir === 1) px(ctx, x + 6, hy + 5, C.ink, 1, 2)
    else if (dir === 2) px(ctx, x + 9, hy + 5, C.ink, 1, 2)
    else {
      px(ctx, x + 6, hy + 5, C.ink)
      px(ctx, x + 9, hy + 5, C.ink)
    }
    if (look.beard) px(ctx, x + 6, hy + 7, hair, 4, 2)
    else px(ctx, x + 7, hy + 8, C.skin2, 2, 1)
  }

  px(ctx, x + 5, hy + 9, shirt, 6, 4)
  if (hat === 'cap') px(ctx, x + 6, hy + 9, '#a82828', 4, 2)
  px(ctx, x + 3, hy + 10, C.skin, 2, 2)
  px(ctx, x + 11, hy + 10, C.skin, 2, 2)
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
  const bounce = ((t / 20) | 0) % 2
  px(ctx, x + 4, y - 10 - bounce, C.white, 8, 7)
  px(ctx, x + 5, y - 9 - bounce, C.ink, 6, 5)
  px(ctx, x + 6, y - 8 - bounce, C.white, 4, 3)
}
