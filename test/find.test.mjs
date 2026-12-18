import { test } from 'node:test'
import assert from 'node:assert/strict'
import { find } from '../src/find.js'

// Each row looks like one spine until the weaker strip in the middle drops out.
async function rows(count) {
  const img = { w: 320, h: 128, data: new Uint8Array(320 * 128 * 4) }, n = 160 * 64, maps = new Float32Array(3 * n)
  for (let i = 0; i < count; i++) {
    const row = (16 + 18 * i) * 160
    for (let j = row - 4 * 160; j < row + 4 * 160; j += 160) {
      maps.fill(1, j + 10, j + 150)
      maps.fill(0.8, j + 76, j + 84)
    }
    for (let j = row - 2 * 160; j < row + 2 * 160; j += 160) {
      maps.fill(1, 2 * n + j + 15, 2 * n + j + 73)
      maps.fill(1, 2 * n + j + 87, 2 * n + j + 145)
    }
  }
  return (await find(async () => maps, img)).map((s) => s.lines.length)
}

test('a repeated gap separates piles, a single gap can be inside one book', async () => {
  assert.deepEqual(await rows(1), [2])
  assert.deepEqual(await rows(2), [1, 1, 1, 1])
})

test('two long parallel centres separate thin books inside one outline', async () => {
  const img = { w: 320, h: 128, data: new Uint8Array(320 * 128 * 4) }, n = 160 * 64, maps = new Float32Array(3 * n)
  for (let y = 16; y < 36; y++) {
    const row = y * 160
    maps.fill(y >= 24 && y < 28 ? 0.8 : 1, row + 10, row + 150)
    if (Math.abs(y - 20) < 2 || Math.abs(y - 32) < 2) maps.fill(1, 2 * n + row + 25, 2 * n + row + 125)
  }
  assert.deepEqual((await find(async () => maps, img)).map((s) => s.lines.length), [1, 1])
})
