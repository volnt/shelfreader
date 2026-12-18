// Bookshelf-Reader-API with Tesseract: scores the texts written by hough.py.  node others/hough.mjs out/hough.json
import { readFileSync, writeFileSync } from 'node:fs'
import { SHELVES, score } from '../score.mjs'
const got = JSON.parse(readFileSync(process.argv[2])), rows = SHELVES.map((s) => { const g = got[s.file]; return { shelf: s.file, set: s.set, run: 0, books: s.books.length, texts: g.texts, ms: g.ms, dollars: 0, ...score(s, g.texts) } })
for (const r of rows) console.log(`${r.shelf.padEnd(26)} ${String(r.found).padStart(3)} of ${r.books}`)
const sum = (k) => rows.reduce((a, r) => a + r[k], 0)
console.log(`ALL ${sum('found')} of ${sum('books')} = ${(100 * sum('found') / sum('books')).toFixed(1)} %, ${(sum('ms') / rows.length / 1000).toFixed(1)} s a photo`)
writeFileSync(new URL('../results/bookshelf-reader-api.json', import.meta.url), JSON.stringify(rows, null, 1))
