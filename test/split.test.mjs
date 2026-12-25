// The training and test sets must never meet. If this fails, the benchmark is worth nothing: fix the data, not the test.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import sharp from 'sharp'
import { fold } from '../src/core.js'
import { TEST, TRAIN, photo } from '../bench/score.mjs'

const credits = readFileSync(new URL('../CREDITS.md', import.meta.url), 'utf8')
const page = (u) => decodeURIComponent(u).replaceAll(' ', '_').replace(/^.*\/wiki\/File:/, '')
const name = (a) => a.normalize('NFD').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
// Every photo the networks learnt from, as credited: | [name](page) | author | licence | use |
const taught = credits.split('\n').map((l) => /^\| \[.*?\]\((https:\/\/commons\S+?)\)[^|]* \| (.*?) \| .* \| (training|test) \|$/.exec(l)).filter(Boolean).map((m) => ({ page: m[1], author: m[2] }))
const seen = [...taught, ...TRAIN]

test('each set has at least 20 photos and more than 500 books', () => {
  for (const set of [TRAIN, TEST]) {
    assert.ok(set.length >= 20, `${set.length} photos`)
    assert.ok(set.flatMap((s) => s.books).length > 500, `${set.flatMap((s) => s.books).length} books`)
  }
})

test('no test photo, and no other photo by its author, was ever used for training', () => {
  assert.ok(taught.length >= 409, `${taught.length} credited training photos`)
  const pages = new Set(seen.map((s) => page(s.page))), authors = seen.map((s) => name(s.author)).filter(Boolean)
  for (const s of TEST) {
    assert.ok(!pages.has(page(s.page)), s.file)
    const a = name(s.author)
    assert.ok(a && !authors.some((b) => a === b || (Math.min(a.length, b.length) > 6 && (a.includes(b) || b.includes(a)))), `${s.file}: ${s.author} also took a training photo`)
  }
})

// A tiny grey copy of each photo: catches the same picture saved again, resized or under another name.
const tiny = async (f) => { const d = await sharp(f).rotate().greyscale().resize(16, 16, { fit: 'fill' }).normalise().raw().toBuffer(); return [...d] }
test('no picture is in both sets under another name', async () => {
  const a = await Promise.all(TEST.map((s) => tiny(photo(s)))), b = await Promise.all(TRAIN.map((s) => tiny(photo(s))))
  a.forEach((x, i) => b.forEach((y, j) => assert.ok(x.reduce((n, v, k) => n + Math.abs(v - y[k]), 0) / 256 > 12, `${TEST[i].file} looks like ${TRAIN[j].file}`)))
})

test('photos have distinct sources and files, credits and readable reference titles', async () => {
  const pages = new Set(), hashes = new Set()
  for (const [set, dir] of [[TEST, '../bench/photos/'], [TRAIN, '../training/shelves/photos/']])
    assert.deepEqual(readdirSync(new URL(dir, import.meta.url)).filter((f) => f.endsWith('.jpg')).sort(), set.map((s) => s.file).sort())
  for (const s of [...TEST, ...TRAIN]) {
    const data = readFileSync(photo(s)), { width, height, format } = await sharp(data).metadata()
    assert.equal(format, 'jpeg')
    assert.ok(Math.max(width, height) <= 2576, s.file)
    hashes.add(createHash('sha256').update(data).digest('hex')); pages.add(page(s.page))
    assert.ok(s.author && s.licence && s.note && credits.includes(`[${s.file}](${s.page})`), s.file)
    assert.ok(s.books.length && s.books.every((b) => fold(b.title)), s.file)
  }
  assert.equal(pages.size, TEST.length + TRAIN.length)
  assert.equal(hashes.size, TEST.length + TRAIN.length)
})
