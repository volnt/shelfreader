import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Catalogue, pack, reconcile } from '../src/core.js'
import { measure } from '../bench/quality.mjs'

const q = (x, y) => [x, y, x + 120, y, x + 120, y + 20, x, y + 20]
const work = { title: 'Le mystère', author: 'Alice Martin', isbn: '9781234567890', s: 45, ct: 0, cl: 0, ca: 0, left: 0 }
const result = (x, y, book, text = 'le mystere') => ({
  text, lines: [{ text, conf: 0 }], found: true, q: q(x, y), book, sure: !!book, others: [],
})

test('consolidate overlapping readings while preserving two neighbouring copies', async () => {
  const first = result(10, 0, work), second = result(11, 20, work), duplicate = result(12, 1, work)
  const out = await reconcile({}, [first, second, duplicate])
  assert.deepEqual(out.map((r) => r.book), [work, work, null])
  assert.equal(duplicate.book, work)
  assert.equal(out[2].sure, false)
})

test('an author fragment can support only one aligned title', async () => {
  const author = { ...result(150, 0, null, 'alice martin'), others: [work] }
  const title = { ...result(0, 0, null), found: false }
  const c = { match: (lines) => { assert.equal(lines.length, 2); return [work] } }
  const out = await reconcile(c, [title, author, { ...title }, { ...title, q: q(0, 20) }])
  assert.deepEqual(out.map((r) => r.sure), [true, false, false, false])
  assert.deepEqual((await reconcile(c, [author, { ...title, q: q(0, 40) }])).map((r) => r.book), [null, null])
})

test('a known conflicting author keeps a plausible wrong title in alternatives', async () => {
  const { titles, codes } = pack([work])
  const c = new Catalogue(titles, codes)
  const wrong = { ...work, author: 'Robert Lenoir', cl: 8, ca: 8 }
  const r = { ...result(0, 0, wrong, 'alice martin'), sure: false, others: [wrong] }
  const [out] = await reconcile(c, [r])
  assert.equal(out.book, null)
  assert.equal(out.others[0], wrong)
})

test('volume by elimination is a suggestion only, and needs a nearby numbered spine', async () => {
  const a = { ...work, volume: '1', vol: -2 }, b = { ...work, volume: '2', isbn: '9781234567891', vol: -2 }
  const unknown = { ...result(0, 0, null), others: [a, b] }, neighbour = result(0, 22, { ...b, vol: 5 })
  const [suggested] = await reconcile({}, [unknown, neighbour])
  assert.equal(suggested.book.volume, '1')
  assert.equal(suggested.sure, false)
  assert.equal((await reconcile({}, [unknown, { ...neighbour, q: q(0, 100) }]))[0].book, null)
  assert.equal((await reconcile({}, [unknown, { ...neighbour, sure: false }]))[0].book, null)
})

test('a collection of works by one author cannot confirm an individual ISBN', async () => {
  const other = { ...work, title: 'La nuit', isbn: '9781234567891' }
  const r = { ...result(0, 0, { ...work, left: 0.6 }), also: { book: other, sure: true } }
  const [out] = await reconcile({}, [r])
  assert.equal(out.sure, false)
  assert.equal(out.also.sure, false)
})

test('strict scoring counts each book once and checks the surname and volume', async () => {
  const shelf = { books: [{ title: 'Le mystère volume 2', author: 'A. Martin' }] }
  const book = { ...work, volume: '2' }
  const wrong = [{ ...book, author: 'Alice Durand' }, { ...work, volume: '3' }]
  const guesses = wrong.map((b) => result(0, 0, b))
  assert.equal(measure(shelf, guesses).counts.strict, 0)
  const { counts } = measure(shelf, [...guesses, { ...result(0, 0, book), also: { book, sure: true } }])
  assert.equal(counts.strict, 1)
  assert.equal(counts.correct, 1)
  assert.equal(counts.sure, 4)
})

test('stacked text is returned in reading order without reordering the OCR evidence', async () => {
  const { readingOrder } = await import('../src/read.js')
  const rows = ['monde', 'le', 'bonjour'].map((text, i) => ({ text, conf: 0, q: q(0, 60 - i * 30) }))
  const spine = { found: true, q: [0, 200, 0, 0, 140, 0, 140, 200] }
  assert.deepEqual(readingOrder(rows, spine).map((l) => l.text), ['bonjour', 'le', 'monde'])
  assert.equal(rows[0].text, 'monde')
})

test('occluded title needs both ends and a complete visible author', async () => {
  const { interrupted } = await import('../src/read.js')
  const book = { title: 'Les enfants du printemps', author: 'Anne Martin', ct: 2, cl: 0, s: 30 }
  const lines = ['anne martin l', 'temps'].map((text) => ({ text, conf: -0.05 }))
  assert.equal(interrupted(book, lines), true)
  assert.equal(interrupted(book, lines.slice(0, 1)), false)
  assert.equal(interrupted(book, [{ ...lines[0], text: 'anne martin' }, lines[1]]), false)
  assert.equal(interrupted(book, [lines[0], { ...lines[1], conf: -0.6 }]), false)
  assert.equal(interrupted({ ...book, author: 'Anne Marchand' }, lines), false)
  assert.equal(interrupted({ ...book, title: 'La traversée' }, lines), false)
})
