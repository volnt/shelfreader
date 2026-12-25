// Readers that run on this machine and know nothing of spines. They give lines of text, not books: to be kind to them,
// two neighbouring lines also count as one text, for titles printed on two rows. "found" is therefore the most they can claim.
// node bench/others/lines.mjs tiny|small|medium          PP-OCRv6 as published (weights: see training/README.md)
// node bench/others/lines.mjs <name> <answers.json>      the answers of vision.swift or qwen.py
import { readFileSync } from 'node:fs'
import { TEST, photo, score, saveResults } from '../score.mjs'

const [name, file] = process.argv.slice(2), rows = []
const near = (texts, at) => { // at: middle and height of each line
  const all = [...texts]
  if (at) for (const [i, a] of at.entries()) for (const [j, b] of at.entries()) if (i !== j && Math.hypot(a[0] - b[0], a[1] - b[1]) < 2.5 * Math.max(a[2], b[2])) all.push(texts[i] + ' ' + texts[j])
  return all.filter(Boolean)
}
let go
if (file) {
  const saved = JSON.parse(readFileSync(file))
  go = (s) => {
    const r = saved[s.file]
    return r.lines ? { ms: r.ms, texts: r.lines.map((l) => l.t), at: r.lines.map(({ b: [x, y, w, h] }) => [x + w / 2, y + h / 2, Math.min(w, h)]) } : r
  }
} else {
  const big = await import('../big.mjs'), { models, pixels } = await import('../node.mjs'), { recognise } = await import('../../src/read.js'), { size } = await import('../../src/find.js'), { NOTHING } = await import('../../src/match.js')
  const detect = await big.texts(name), set = { ...models, ...(await big.reader(name)) }
  go = async (s) => {
    const t = Date.now(), small = await pixels(photo(s), 2200), full = await pixels(photo(s), 4000), k = full.w / small.w
    const qs = (await detect(small)).map((l) => l.q.map((v) => v * k)), texts = [], todo = qs.map((_, i) => i)
    await Promise.all(Array.from({ length: 8 }, async () => { for (let i; (i = todo.shift()) !== undefined;) texts[i] = (await recognise(set, NOTHING, full, { q: qs[i], lines: [qs[i]], found: false })).text || '' }))
    return { ms: Date.now() - t, texts, at: qs.map((q) => [(q[0] + q[2] + q[4] + q[6]) / 4, (q[1] + q[3] + q[5] + q[7]) / 4, size(q)[1]]) }
  }
  await go(TEST[0]) // the first run also starts the engine
}
for (const s of TEST) {
  const { texts, at, ms } = await go(s), { found, missed } = score(s, near(texts, at))
  rows.push({ shelf: s.file, books: s.books.length, texts: texts.filter(Boolean), ms: Math.round(ms), dollars: 0, found, missed })
}
const sum = (k) => rows.reduce((a, r) => a + r[k], 0)
console.log(`${name}: ${sum('found')} of ${sum('books')} = ${(100 * sum('found') / sum('books')).toFixed(1)} %, ${(sum('ms') / rows.length / 1000).toFixed(1)} s a photo`)
saveResults(file ? name : 'pp-ocrv6-' + name, rows)
