// From a real photo to titles, with the networks of this repository.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { read } from '../bench/node.mjs'
import { SHELVES, photo, score } from '../bench/score.mjs'

test('a real shelf is read', { timeout: 300000 }, async () => {
  const s = SHELVES[0], { found } = score(s, (await read(photo(s))).map((g) => g.text))
  assert.ok(found >= 55, `${found} titles of ${s.books.length}`)
})
