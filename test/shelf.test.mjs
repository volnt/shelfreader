// From a real photo to titles, with the networks of this repository.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { score } from '../bench/score.mjs'

test('a real shelf is read', { timeout: 300000 }, async () => {
  const [shelf] = JSON.parse(readFileSync(new URL('../bench/shelves.json', import.meta.url))), r = await score(shelf)
  assert.ok(r.read >= 55, `${r.read} titles of ${r.books}`)
})
