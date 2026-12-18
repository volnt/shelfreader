import test from 'node:test'
import assert from 'node:assert/strict'
import { evaluate } from '../bench/located.mjs'

const shelf = { books: [
  { spine: [10, 0, 10, 100, 20], title: 'Voyage', author: 'Martin', volume: '1' },
  { spine: [30, 0, 30, 100, 20], title: 'Voyage', author: 'Martin', volume: '2' },
  { spine: [0, 120, 100, 120, 20] },
] }
const q = [0, 100, 0, 0, 20, 0, 20, 100]
const book = { title: 'Voyage', author: 'Alice Martin' }

test('a duplicate box and an unnumbered work do not identify two volumes', () => {
  const box = { q, found: true, book }
  const { rows } = evaluate(shelf, [box, box])
  assert.equal(rows[0].detected, true)
  assert.equal(rows[0].work, true)
  assert.equal(rows[0].correct, false)
  assert.equal(rows[1].detected, false)
  assert.equal(rows[1].correct, false)
})

test('score loose text, unknown spines and unplaced answers independently', () => {
  const { rows, outside } = evaluate(shelf, [
    { q, found: false, book: { ...book, volume: '1' } },
    { q: [0, 110, 100, 110, 100, 130, 0, 130], found: true },
    { q: [0, 45, 20, 45, 20, 55, 0, 55], found: true, book },
  ])
  assert.equal(rows[0].correct, true)
  assert.equal(rows[0].detected, false)
  assert.equal(rows[2].detected, true)
  assert.equal(rows[2].correct, undefined)
  assert.equal(outside.length, 1)
})
