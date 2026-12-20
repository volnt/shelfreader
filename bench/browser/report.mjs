// Check the recorded browser readings against the same scorer as Node.
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { score, shelvesFor } from '../score.mjs'

const file = process.argv[2] ?? new URL('results.json', import.meta.url)
const rows = JSON.parse(readFileSync(file))
const shelves = shelvesFor('all')
assert.deepEqual(rows.map(r => r.shelf), shelves.map(s => s.file))

for (const [i, row] of rows.entries()) {
  const s = shelves[i]
  for (const key of ['before', 'after']) {
    const { ms, first, texts, found } = row[key]
    assert.ok(ms >= first && first > 0)
    const actual = score(s, texts)
    assert.equal(found, actual.found, s.file)
    row[key].missed = actual.missed
  }
  const lost = row.after.missed.slice(), gained = []
  for (const title of row.before.missed) {
    const j = lost.indexOf(title)
    if (j === -1) gained.push(title)
    else lost.splice(j, 1)
  }
  if (gained.length || lost.length) console.log(s.file, { gained, lost })
}

for (const set of ['original', 'extension', 'all']) {
  const subset = shelvesFor(set)
  const data = rows.filter((_, i) => subset.includes(shelves[i]))
  const total = subset.reduce((n, s) => n + s.books.length, 0)
  for (const key of ['before', 'after']) {
    const sum = field => data.reduce((n, row) => n + row[key][field], 0)
    const mean = field => Math.round(sum(field) / data.length)
    console.log(set, key, {
      titles: sum('found') + '/' + total, recall: (100 * sum('found') / total).toFixed(1) + '%',
      meanFirstMs: mean('first'), meanDoneMs: mean('ms'),
      p95DoneMs: data.map(r => r[key].ms).sort((a,b) => a - b)[Math.ceil(data.length * 0.95) - 1]
    })
  }
}
