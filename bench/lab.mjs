// Where are books lost? Runs the chain with parts swapped for larger open models, or with other settings, and sorts the misses.
// node bench/lab.mjs [finder=ours|big] [model=file] [reader=ours|big|small] [long=pixels] [only=<part of a file name>] [set=final|all] [draw] [cat] [-v]
// cat: name books with a catalogue (bench/catalogue.mjs) instead of scoring the letters read.
// The large models (PP-OCRv6, Apache 2.0) are expected in training/weights, see training/README.md.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import * as big from './big.mjs'
import sharp from 'sharp'
import { SHELVES, photo, score, part } from './score.mjs'
import { models, read, pixels, network } from './node.mjs'

const opt = Object.fromEntries(process.argv.slice(2).map((a) => a.split('='))), has = (k) => k in opt
const set = { ...models }
if (opt.model) set.finder = await network(opt.model) // another finder.onnx
if (opt.reader && opt.reader !== 'ours') Object.assign(set, await big.reader(opt.reader === 'big' ? 'medium' : 'small')), delete set.to
if (opt.long) set.long = +opt.long
set.opt = Object.fromEntries(Object.entries(opt).filter(([k, v]) => v && !isNaN(v)).map(([k, v]) => [k, +v])) // settings of find(): two, large, wide, gap, level...
if (opt.finder === 'big') set.opt.texts = await big.texts()

const books = has('cat') ? (await import('./catalogue.mjs')).catalogue() : undefined, rows = []
for (const s of SHELVES.filter((s) => (!opt.only || s.file.includes(opt.only)) && (opt.set === 'all' || s.set === (opt.set || 'tune')))) {
  const t = Date.now(), r = await read(photo(s), books, set), ms = Date.now() - t, texts = books ? r.flatMap((g) => [g.book, g.also?.book].filter(Boolean).map((b) => b.title)) : r.map((g) => g.text).filter(Boolean), p = score(s, texts)
  const why = { glued: [], pieces: [], misread: [] }, long = texts.filter((t) => t.length > 3)
  for (const m of p.missed) (texts.some((t) => part(m, t) >= 0.75) ? why.glued : long.some((a, i) => long.some((b, j) => j > i && part(m, a) > 0.2 && part(m, b) > 0.2 && part(m, a + ' ' + b) >= 0.75)) ? why.pieces : why.misread).push(m)
  const known = (t) => s.books.some((b) => part(b.title, t) >= 0.75 || part(t, b.title) >= 0.75), sure = r.flatMap((g) => [g.sure && g, g.also?.sure && g.also].filter(Boolean)), bad = sure.filter((g) => !known(g.book.title)), named = r.flatMap((g) => [g.book && g, g.also?.book && g.also].filter(Boolean)), wrong = named.filter((g) => !known(g.book.title)).length
  rows.push({ shelf: s.file, books: s.books.length, found: p.found, ms, why, texts, sure: sure.length - bad.length, bad: bad.length })
  console.log(`${s.file.padEnd(30)} ${String(p.found).padStart(3)} of ${String(s.books.length).padEnd(3)} ${(ms / 1000).toFixed(1).padStart(5)} s   glued ${why.glued.length}  pieces ${why.pieces.length}  misread ${why.misread.length}${books ? `   sure ${sure.length - bad.length}, wrong sure ${bad.length}, wrong unsure ${wrong - bad.length}` : ''}`)
  if (books && has('-v') && bad.length) console.log('   WRONG:', bad.map((g) => `${g.lines?.map((l) => l.text).join(" / ")} -> ${g.book.title} [${(g.others || []).slice(0, 3).map((o) => o.title + " s" + o.s.toFixed(1) + " ct" + o.ct.toFixed(2) + " left" + o.left.toFixed(2)).join("; ")}]`).join(' | '))
  if (has('-v')) for (const k in why) if (why[k].length) console.log(`   ${k}: ${why[k].join(' | ')}`)
  if (has('draw')) {
    const f = await pixels(photo(s), 4000), poly = (q, c, w) => `<polygon points="${q.map((v) => v.toFixed(0)).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}"/>`
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${f.w}" height="${f.h}">${r.map((g) => poly(g.q, g.found ? '#0c0' : '#f0f', 5) + g.lines.map((l) => poly(l.q, '#f00', 2)).join('') + `<text x="${g.q[0]}" y="${g.q[1]}" font-size="22" fill="#ff0" stroke="#000" stroke-width="3" paint-order="stroke">${(g.text || '-').slice(0, 45)}</text>`).join('')}</svg>`
    mkdirSync(new URL('out/draw/', import.meta.url), { recursive: true })
    await sharp(photo(s)).rotate().composite([{ input: Buffer.from(svg) }]).jpeg({ quality: 85 }).toFile(fileURLToPath(new URL('out/draw/' + s.file, import.meta.url)))
  }
}
const sum = (f) => rows.reduce((a, r) => a + f(r), 0)
console.log(`ALL ${sum((r) => r.found)} of ${sum((r) => r.books)} = ${(100 * sum((r) => r.found) / sum((r) => r.books)).toFixed(1)} %   glued ${sum((r) => r.why.glued.length)}  pieces ${sum((r) => r.why.pieces.length)}  misread ${sum((r) => r.why.misread.length)}   ${(sum((r) => r.ms) / rows.length / 1000).toFixed(1)} s a photo`)
