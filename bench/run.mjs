// node bench/run.mjs [-v]                          scores shelfreader on every shelf, from the letters alone
// node bench/run.mjs --claude <model> [runs] [-v]  the same with a large vision model (needs the claude command, signed in; uses your quota)
import { writeFileSync, mkdirSync } from 'node:fs'
import { SHELVES, photo, score } from './score.mjs'

const args = process.argv.slice(2), v = args.includes('-v'), c = args.indexOf('--claude'), runs = c >= 0 ? +args[c + 2] || 1 : 1, rows = []
const PRICE = { input: 4, output: 20 } // dollars per million tokens, list price of Claude Opus 5.5 in December 2026. Change it with the model.
let go
if (c >= 0) {
  const { claude } = await import('./claude.mjs')
  go = async (s) => { const r = await claude(photo(s), { model: args[c + 1] }); return { texts: r.books.map((b) => b.title), ms: r.ms, dollars: (r.input * PRICE.input + r.output * PRICE.output) / 1e6, input: r.input, output: r.output } }
} else {
  const { read } = await import('./node.mjs')
  await read(photo(SHELVES[0])) // the first run also starts the engine
  go = async (s) => { const t = Date.now(), r = await read(photo(s)); return { texts: r.map((g) => g.text).filter(Boolean), ms: Date.now() - t, dollars: 0 } }
}
for (let n = 0; n < runs; n++) for (const s of SHELVES) {
  const r = await go(s), p = score(s, r.texts); rows.push({ shelf: s.file, run: n, books: s.books.length, ...r, ...p })
  console.log(`${s.file.padEnd(26)} ${String(p.found).padStart(3)} of ${s.books.length}  ${(r.ms / 1000).toFixed(1).padStart(5)} s${c >= 0 ? `  $${r.dollars.toFixed(3)}  ${p.extra.length} titles that are not on the shelf` : ''}`)
  if (v) console.log('   missed:', p.missed.join(' | '), c >= 0 ? '\n   extra: ' + p.extra.join(' | ') : '')
}
const sum = (k) => rows.reduce((a, r) => a + r[k], 0)
console.log(`ALL ${sum('found')} of ${sum('books')} = ${(100 * sum('found') / sum('books')).toFixed(0)} %, ${(sum('ms') / rows.length / 1000).toFixed(1)} s and $${(sum('dollars') / rows.length).toFixed(3)} a photo`)
mkdirSync(new URL('out/', import.meta.url), { recursive: true }); writeFileSync(new URL(c >= 0 ? 'out/claude.json' : 'out/shelfreader.json', import.meta.url), JSON.stringify(rows, null, 1))
