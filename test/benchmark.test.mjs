import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import sharp from 'sharp'
import { SHELVES, photo, shelvesFor, score } from '../bench/score.mjs'

test('the public benchmark keeps the original comparison reproducible', () => {
  const original = shelvesFor('original'), extension = shelvesFor('extension')
  assert.deepEqual(original, [...shelvesFor('tune'), ...shelvesFor('final')])
  assert.equal(original.length, 16)
  assert.equal(original.flatMap(s => s.books).length, 361)
  assert.equal(extension.length, 16)
  assert.equal(extension.flatMap(s => s.books).length, 221)
  assert.deepEqual(shelvesFor(), [...original, ...extension])
  assert.throws(() => shelvesFor('typo'), /Unknown photo set/)
})

test('public photos have distinct sources, files, credits and readable reference titles', async () => {
  const credits = readFileSync(new URL('../CREDITS.md', import.meta.url), 'utf8')
  const pages = new Set(), hashes = new Set()
  assert.deepEqual(readdirSync(new URL('../bench/photos/', import.meta.url)).filter(f => f.endsWith('.jpg')).sort(),
    SHELVES.map(s => s.file).sort())
  for (const s of SHELVES) {
    const data = readFileSync(photo(s)), { width, height, format } = await sharp(data).metadata()
    assert.equal(format, 'jpeg')
    assert.ok(Math.max(width, height) <= 2576, s.file)
    hashes.add(createHash('sha256').update(data).digest('hex'))
    pages.add(decodeURIComponent(s.page))
    assert.ok(s.author && s.licence && s.note && credits.includes(`[${s.file}](${s.page})`), s.file)
    assert.ok(s.books.length && s.books.every(b => b.title.trim()), s.file)
  }
  assert.equal(pages.size, SHELVES.length)
  assert.equal(hashes.size, SHELVES.length)
})

test('the expanded baseline scores each public photo once with the shared title rule', () => {
  const rows = JSON.parse(readFileSync(new URL('../bench/results/expanded/shelfreader-0.4.0.json', import.meta.url)))
  assert.deepEqual(rows.map(r => r.shelf), SHELVES.map(s => s.file))
  for (const [i, row] of rows.entries()) {
    const shelf = SHELVES[i]
    assert.ok(!row.failed, row.shelf)
    assert.equal(row.books, shelf.books.length)
    assert.equal(row.set, shelf.set)
    assert.equal(row.found, score(shelf, row.texts).found, row.shelf)
  }
})
