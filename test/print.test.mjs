import { test } from 'node:test'
import assert from 'node:assert/strict'
import { looseGroups, separatePrint, turned } from '../src/find.js'
import { extend } from '../src/read.js'

const box = (x, y, w, h) => [x, y, x + w, y, x + w, y + h, x, y + h]
const loose = (...args) => ({ q: box(...args), conf: 0.95 })
const outline = { q: box(0, 0, 600, 100), found: true }

test('a shared outline with two independent titles and matching author positions is divided once', () => {
  const top = [box(20, 20, 320, 22), box(460, 22, 100, 18)]
  const bottom = [box(30, 55, 180, 22), box(225, 57, 134, 18), box(460, 57, 100, 18)]
  const out = separatePrint({ ...outline, lines: [...top, ...bottom] })
  assert.deepEqual(out.map(s => s.lines), [top, bottom])
  assert.deepEqual(out[0].q.slice(4), [...out[1].q.slice(2, 4), ...out[1].q.slice(0, 2)])
  assert.ok(out.every(s => s.found))
})

test('ordinary subtitles and front covers keep their original outline', () => {
  const title = box(55, 20, 405, 20), subtitle = box(60, 54, 350, 20)
  const spine = { ...outline, lines: [title, subtitle] }
  assert.deepEqual(separatePrint(spine), [spine])
  const cover = { ...outline, cover: true, lines: [title, box(60, 78, 340, 24)] }
  assert.deepEqual(separatePrint(cover), [cover])
})

test('stacked print outside outlines pairs with only its nearest row', () => {
  const a = loose(30, 0, 70, 24), b = loose(26, 24, 76, 24), c = loose(30, 59, 70, 24)
  const groups = looseGroups([a, b, c], {}, 1000)
  assert.equal(groups.length, 2)
  assert.deepEqual(new Set(groups[0]), new Set([a, b]))
  assert.deepEqual(groups[1], [c])
})

test('keep words on the same baseline together beside another long title', () => {
  const a = loose(10, 0, 200, 30), b = loose(220, 0, 180, 30), c = loose(10, 30, 200, 30)
  const groups = looseGroups([a, b, c], {}, 1000)
  assert.ok(groups.some(g => g.includes(a) && g.includes(b) && !g.includes(c)))
})

test('a wider retry extends both ends along the baseline in either direction', () => {
  const q = box(10, 5, 80, 20)
  assert.deepEqual(extend(q, 0.5), box(0, 5, 100, 20))
  assert.deepEqual(extend(turned(q), 0.5), turned(box(0, 5, 100, 20)))
  assert.deepEqual(extend([20, 80, 20, 20, 30, 20, 30, 80], 1), [20, 90, 20, 10, 30, 10, 30, 90])
})
