// node bench/run.mjs [-v]                                       scores shelfreader on every shelf, from the letters alone
// node bench/run.mjs --model <id> [--effort <e>] [runs] [-v]    the same with a large vision model, through the claude command
//   (claude-… models) or the codex command (gpt-… models), signed in on this machine: uses your own quota
// The answers go to bench/results/<name>.json, read by bench/chart.mjs.
import { writeFileSync, mkdirSync } from 'node:fs'
import { SHELVES, photo, score } from './score.mjs'

import { PRICE } from './price.mjs'
const args = process.argv.slice(2), v = args.includes('-v'), flag = (k) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : undefined }
const model = flag('--model') ?? flag('--claude'), effort = flag('--effort') ?? 'medium', runs = +args.find((a) => /^\d+$/.test(a)) || 1, rows = []
const only = args.find((a) => a.startsWith('set='))?.slice(4)
let go, name = flag('--name') ?? 'shelfreader'
if (model) {
  if (!PRICE[model]) throw new Error('no price for ' + model)
  const [pi, po] = PRICE[model], ask = model.startsWith('gpt') ? (await import('./codex.mjs')).codex : (await import('./claude.mjs')).claude
  name = `${model}-${effort}`
  go = async (s) => { const r = await ask(photo(s), { model, effort }); return { texts: r.books.map((b) => b.title), ms: r.ms, dollars: (r.input * pi + r.output * po) / 1e6, input: r.input, output: r.output } }
} else {
  const { read } = await import('./node.mjs')
  await read(photo(SHELVES[0])) // the first run also starts the engine
  go = async (s) => { const t = Date.now(), r = await read(photo(s)); return { texts: r.map((g) => g.text).filter(Boolean), ms: Date.now() - t, dollars: 0 } }
}
for (let n = 0; n < runs; n++) for (const s of SHELVES.filter((s) => !only || s.set === only)) {
  let r
  for (let k = 0; ; k++) try { r = await go(s); break } catch (e) { if (k === 2) { console.log(s.file, 'failed:', e.message); r = { texts: [], ms: 0, dollars: 0, failed: true }; break } }
  const p = score(s, r.texts); rows.push({ shelf: s.file, set: s.set, run: n, books: s.books.length, ...r, ...p })
  console.log(`${s.file.padEnd(26)} ${String(p.found).padStart(3)} of ${String(s.books.length).padEnd(3)} ${(r.ms / 1000).toFixed(1).padStart(5)} s${model ? `  $${r.dollars.toFixed(4)}  ${p.extra.length} titles that are not on the shelf` : ''}`)
  if (v) console.log('   missed:', p.missed.join(' | '), model ? '\n   extra: ' + p.extra.join(' | ') : '')
}
const sum = (k) => rows.reduce((a, r) => a + (r[k] || 0), 0)
console.log(`ALL ${sum('found')} of ${sum('books')} = ${(100 * sum('found') / sum('books')).toFixed(1)} %, ${(sum('ms') / rows.length / 1000).toFixed(1)} s and $${(sum('dollars') / rows.length).toFixed(4)} a photo`)
mkdirSync(new URL('results/', import.meta.url), { recursive: true }); writeFileSync(new URL(`results/${name}.json`, import.meta.url), JSON.stringify(rows, null, 1))
