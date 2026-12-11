#!/usr/bin/env node
// Fit Flow PBI-2.1 — generate 2 placeholder WebP per exercise (180×180).
// ponytail: offline host has cwebp but no ffmpeg/ImageMagick/canvas/sharp and
// the third-party GIF dataset is unavailable, so poses are rasterized by hand
// to PPM P6 then encoded by cwebp. Upgrade path in PBI-4.2: replace drawFigure()
// with real GIF frame extraction / 512px illustrations, keep the cwebp step.
// Palette mirrors DESIGN light tokens; hex is allowed in asset tooling, not in UI.
import { spawnSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const SIZE = 180
const QUALITY = 80
const FORCE = process.argv.includes('--force')
const ROOT = new URL('../', import.meta.url)

if (spawnSync('cwebp', ['-version'], { stdio: 'ignore' }).status !== 0) {
  console.error('cwebp tidak ditemukan di PATH. Pasang WebP tools (brew install webp).')
  process.exit(1)
}

const assetsDir = new URL('src/assets/exercises/', ROOT)
const exercises = JSON.parse(readFileSync(new URL('src/data/exercises.json', ROOT), 'utf8'))
const INK = [91, 60, 196]
const DARK = [45, 32, 95]
const PALETTE = {
  chest: [254, 243, 199],
  legs: [230, 246, 238],
  back: [232, 243, 250],
}
const ARMS = {
  chest: { start: [[62, 112], [118, 112]], end: [[46, 54], [134, 54]] },
  legs: { start: [[64, 150], [116, 150]], end: [[52, 118], [128, 118]] },
  back: { start: [[74, 58], [106, 58]], end: [[50, 44], [130, 44]] },
}
const LEGS = {
  chest: { start: [[66, 162], [114, 162]], end: [[60, 166], [120, 166]] },
  legs: { start: [[68, 164], [112, 164]], end: [[50, 142], [130, 142]] },
  back: { start: [[70, 164], [110, 164]], end: [[58, 150], [122, 150]] },
}

function px(buf, x, y, color) {
  if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) return
  const i = (y * SIZE + x) * 3
  buf[i] = color[0]
  buf[i + 1] = color[1]
  buf[i + 2] = color[2]
}

function disc(buf, cx, cy, r, color) {
  for (let y = -r; y <= r; y += 1) {
    for (let x = -r; x <= r; x += 1) {
      if (x * x + y * y <= r * r) px(buf, cx + x, cy + y, color)
    }
  }
}

function limb(buf, a, b, r, color) {
  const steps = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) || 1
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps
    disc(buf, Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), r, color)
  }
}

function drawFigure(exercise, frame, bg) {
  const buf = Buffer.alloc(SIZE * SIZE * 3)
  for (let i = 0; i < SIZE * SIZE; i += 1) {
    buf[i * 3] = bg[0]
    buf[i * 3 + 1] = bg[1]
    buf[i * 3 + 2] = bg[2]
  }
  const group = ARMS[exercise.muscleGroup] ? exercise.muscleGroup : 'back'
  const arms = ARMS[group][frame]
  const legs = LEGS[group][frame]
  limb(buf, [90, 58], [90, 118], 16, INK) // torso
  disc(buf, 90, 38, 15, INK) // head
  limb(buf, [82, 62], arms[0], 8, INK)
  limb(buf, [98, 62], arms[1], 8, INK)
  limb(buf, [82, 116], legs[0], 8, INK)
  limb(buf, [98, 116], legs[1], 8, INK)
  if (exercise.equipment === 'dumbbell') {
    disc(buf, arms[0][0], arms[0][1], 6, DARK)
    disc(buf, arms[1][0], arms[1][1], 6, DARK)
  }
  return buf
}

function toPpm(exercise, frame, bg) {
  const header = Buffer.from(`P6\n${SIZE} ${SIZE}\n255\n`, 'ascii')
  return Buffer.concat([header, drawFigure(exercise, frame, bg)])
}

if (!existsSync(assetsDir)) mkdirSync(assetsDir, { recursive: true })
const tmp = mkdtempSync(join(tmpdir(), 'fitflow-frames-'))
let written = 0
let skipped = 0
try {
  for (const exercise of exercises) {
    const bg = PALETTE[exercise.muscleGroup] ?? PALETTE.back
    for (const frame of ['start', 'end']) {
      const out = new URL(`${exercise.id}-${frame}.webp`, assetsDir)
      if (existsSync(out) && !FORCE) {
        skipped += 1
        continue
      }
      const ppm = join(tmp, `${exercise.id}-${frame}.ppm`)
      writeFileSync(ppm, toPpm(exercise, frame, bg))
      const result = spawnSync(
        'cwebp',
        ['-q', String(QUALITY), '-quiet', ppm, '-o', fileURLToPath(out)],
        { encoding: 'utf8' },
      )
      unlinkSync(ppm)
      if (result.status !== 0) {
        throw new Error(`cwebp gagal untuk ${exercise.id}-${frame}: ${result.stderr}`)
      }
      written += 1
    }
  }
} finally {
  rmSync(tmp, { recursive: true, force: true }) // tidak meninggalkan PPM sisa
}
console.log(`WebP: ${written} ditulis, ${skipped} dilewati (${FORCE ? '--force' : 'idempoten'})`)
