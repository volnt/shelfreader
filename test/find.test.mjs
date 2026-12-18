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

// Paint half-resolution finder outputs so these tests need no photo or model.
async function outlines(paint) {
  const img = { w: 448, h: 192, data: new Uint8Array(448 * 192 * 4) }
  const n = 224 * 96, maps = new Float32Array(3 * n)
  const rect = (channel) => (x, y, w, h, value = 0.9) => {
    for (let j = y; j < y + h; j++) {
      const start = channel * n + j * 224 + x
      maps.fill(value, start, start + w)
    }
  }
  paint(rect(0), rect(2))
  return (await find(async () => maps, img)).filter((s) => s.found)
}

test('two weak bands joined by a short bridge need separate printed lines', async () => {
  const stack = (both) => outlines((spine, text) => {
    spine(18, 20, 120, 8)
    spine(18, 48, 120, 8)
    spine(72, 28, 8, 20)
    text(32, 22, 90, 4)
    if (both) text(32, 50, 90, 4)
  })
  assert.deepEqual((await stack(true)).map((s) => s.lines.length), [1, 1])
  assert.equal((await stack(false)).length, 0)
})

test('recover a ragged spine beside a book and limit the overlap', async () => {
  const row = (neighbour) => outlines((spine, text) => {
    spine(25, 16, 105, 14)
    spine(58, 30, 12, 10)
    text(40, 20, 65, 5)
    if (neighbour) {
      spine(25, 46, 105, 24)
      text(40, 55, 65, 5)
    }
  })
  assert.equal((await row(false)).length, 0)
  const boxes = await row(true)
  assert.deepEqual(boxes.map((s) => s.lines.length), [1, 1])
  assert.ok(Math.max(boxes[1].q[5], boxes[1].q[7]) <= Math.min(boxes[0].q[1], boxes[0].q[3]))
})

test('a short strong core inside a broken outline needs a matching line', async () => {
  const fragment = (width) => outlines((spine, text) => {
    spine(47, 42, 25, 3, 1)
    spine(54, 15, 2, 27)
    text(47, 42, width, 2)
  })
  assert.equal((await fragment(24)).length, 1)
  assert.equal((await fragment(8)).length, 0)
})
