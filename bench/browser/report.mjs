// Check the recorded browser readings against the same scorer as Node.
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { score, TEST } from '../score.mjs'

const rows = JSON.parse(readFileSync(process.argv[2] ?? new URL('results.json', import.meta.url)))
assert.deepEqual(rows.map((r) => r.shelf), TEST.map((s) => s.file))
for (const [i, r] of rows.entries()) {
  assert.ok(r.ms >= r.first && r.first > 0)
  assert.equal(r.found, score(TEST[i], r.texts).found, r.shelf)
}
const sum = (k) => rows.reduce((n, r) => n + r[k], 0), books = TEST.reduce((n, s) => n + s.books.length, 0)
console.log({
  titles: sum('found') + '/' + books, recall: (100 * sum('found') / books).toFixed(1) + '%',
  meanFirstMs: Math.round(sum('first') / rows.length), meanDoneMs: Math.round(sum('ms') / rows.length),
  p95DoneMs: rows.map((r) => r.ms).sort((a, b) => a - b)[Math.ceil(rows.length * 0.95) - 1],
})
