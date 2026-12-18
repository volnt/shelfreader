// Where is each book lost? The three steps of shelfreader, each compared with what larger open models do on the same photo.
// node bench/stages.mjs [set=tune|final|all] [only=<part of a file name>] [-v]
//  1. spines: the finder outlines spines and their lines of text. Checked by reading the lines found by PP-OCRv6 medium det with our own reader.
//  2. reading: our reader on our lines. Checked with PP-OCRv6 medium rec on the lines of PP-OCRv6 medium det.
//  3. catalogue: from the letters read to a book. Checked with a catalogue that knows every book of the shelf, and with the real one alone.
import { existsSync } from 'node:fs'
import { SHELVES, photo, part } from './score.mjs'
import { models, read, pixels } from './node.mjs'
import { recognise } from '../src/read.js'
import { size } from '../src/find.js'
import { NOTHING } from '../src/match.js'
import { fold } from '../src/match.js'
import * as big from './big.mjs'
import { catalogue } from './catalogue.mjs'

const opt = Object.fromEntries(process.argv.slice(2).map((a) => a.split('='))), has = (k) => k in opt
const all = catalogue(), real = existsSync(new URL('out/cat/titles.txt', import.meta.url)) ? catalogue({ shelves: false }) : null
const main = (t) => fold(t.split(/[:(.]/)[0]) // without the subtitle
const known = new Set(real ? real.text.split('\n').map((l) => main(l.slice(0, l.indexOf('\t')))) : [])
const theirs = { ...models, ...(await big.reader('medium')) }, detect = await big.texts()
const STEPS = ['found', 'catalogue', 'cut', 'spines', 'reading', 'nobody']
const NAMES = { found: 'named', catalogue: 'read, not named', cut: 'spines cut wrong', spines: 'spine or line missed', reading: 'misread', nobody: 'no model reads it' }

// Each line of the large detector, read by a reader, alone and with its neighbour (titles on two rows).
async function lines(file, set) {
  const small = await pixels(file, 2200), full = await pixels(file, 4000), k = full.w / small.w, qs = (await detect(small)).map((t) => t.q.map((v) => v * k)), out = [], todo = qs.map((_, i) => i)
  await Promise.all(Array.from({ length: 8 }, async () => { for (let i; (i = todo.shift()) !== undefined;) out[i] = (await recognise(set, NOTHING, full, { q: qs[i], lines: [qs[i]], found: false })).text || '' }))
  const mid = (q) => [(q[0] + q[2] + q[4] + q[6]) / 4, (q[1] + q[3] + q[5] + q[7]) / 4], texts = [...out]
  for (let i = 0; i < qs.length; i++) for (let j = 0; j < qs.length; j++) {
    const [a, b] = [mid(qs[i]), mid(qs[j])], h = Math.max(size(qs[i])[1], size(qs[j])[1])
    if (i !== j && Math.hypot(a[0] - b[0], a[1] - b[1]) < 2.5 * h) texts.push(out[i] + ' ' + out[j])
  }
  return texts
}

const total = Object.fromEntries(STEPS.map((k) => [k, 0]))
let books = 0, inReal = 0, namedReal = 0
console.log('photo'.padEnd(28), STEPS.map((k) => k.padStart(9)).join(''), '  real catalogue: has / named')
for (const s of SHELVES.filter((s) => (!opt.only || s.file.includes(opt.only)) && ((opt.set || 'all') === 'all' || s.set === opt.set))) {
  const r = await read(photo(s), all), mine = r.map((g) => g.text || ''), named = r.flatMap((g) => [g.book, g.also?.book].filter(Boolean).map((b) => b.title))
  const ours = await lines(photo(s), models), big = await lines(photo(s), theirs), byReal = real ? (await read(photo(s), real)).flatMap((g) => [g.book, g.also?.book].filter(Boolean).map((b) => b.title)) : []
  const long = mine.filter((t) => t.replaceAll(' ', '').length > 3), fits = (t, texts) => texts.some((x) => part(t, x) >= 0.75), count = Object.fromEntries(STEPS.map((k) => [k, []]))
  for (const b of s.books) {
    const t = b.title
    const step = fits(t, named) ? 'found' : fits(t, mine) ? 'catalogue'
      : long.some((a, i) => long.some((c, j) => j > i && part(t, a) > 0.2 && part(t, c) > 0.2 && part(t, a + ' ' + c) >= 0.75)) ? 'cut'
      : fits(t, ours) ? 'spines' : fits(t, big) ? 'reading' : 'nobody'
    count[step].push(t)
    if (known.has(main(t))) { inReal++; if (fits(t, byReal)) namedReal++ }
  }
  books += s.books.length
  for (const k of STEPS) total[k] += count[k].length
  const inCat = s.books.filter((b) => known.has(main(b.title))).length, nr = s.books.filter((b) => known.has(main(b.title)) && fits(b.title, byReal)).length
  console.log(s.file.padEnd(28), STEPS.map((k) => String(count[k].length).padStart(9)).join(''), `   ${inCat} / ${nr}`)
  if (has('-v')) for (const k of STEPS.slice(1)) if (count[k].length) console.log(`   ${NAMES[k]}: ${count[k].join(' | ')}`)
}
console.log('ALL'.padEnd(28), STEPS.map((k) => String(total[k]).padStart(9)).join(''), `   ${inReal} / ${namedReal}`)
console.log(`\nOf ${books} books:`)
for (const k of STEPS) console.log(`  ${NAMES[k].padEnd(22)} ${String(total[k]).padStart(4)}  ${(100 * total[k] / books).toFixed(0).padStart(3)} %`)
if (real) console.log(`  in the real catalogue  ${String(inReal).padStart(4)}  ${(100 * inReal / books).toFixed(0).padStart(3)} %, of which ${namedReal} named with it alone`)
