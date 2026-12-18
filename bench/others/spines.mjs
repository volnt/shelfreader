// Open Shelves / clickable bookshelves, step 2: each spine cut by grounded.py is read by a vision model, with the
// project's own question. Its model, GPT-4 with Vision, is retired; a current small one stands in (gpt-6-luna by default).
// Spines go 20 at a time in one request instead of one request each: same pictures, less waiting.
// node others/spines.mjs <dir from grounded.py> [model]  -> results/open-shelves-<model>.json
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { codex } from '../codex.mjs'
import { SHELVES, score } from '../score.mjs'
import { PRICE } from '../price.mjs'

const [dir, model = 'gpt-6-luna'] = process.argv.slice(2), times = JSON.parse(readFileSync(join(dir, 'times.json'))), rows = []
const ASK = (n) => `These ${n} pictures are book spines, in order. For each one: read the text on the book spine. Only say the book cover title and author if you can find them. Say the book that is most prominent. Format: [title] [author], with no punctuation. Answer with a JSON array of ${n} strings, "" when nothing can be read, and no other text.`
for (const s of SHELVES) {
  const d = join(dir, s.file), files = readdirSync(d).sort().map((f) => join(d, f)), texts = []
  let ms = times[s.file], input = 0, output = 0
  for (let i = 0; i < files.length; i += 20) {
    const part = files.slice(i, i + 20)
    for (let k = 0; ; k++) try {
      const r = await codex(part, { model, ask: ASK(part.length) }), a = JSON.parse(r.books.slice(r.books.indexOf('['), r.books.lastIndexOf(']') + 1))
      texts.push(...a.map(String)); ms += r.ms; input += r.input; output += r.output; break
    } catch (e) { if (k === 2) throw e }
  }
  const [pi, po] = PRICE[model], p = score(s, texts.filter(Boolean)), dollars = (input * pi + output * po) / 1e6
  rows.push({ shelf: s.file, set: s.set, run: 0, books: s.books.length, texts, ms, dollars, input, output, ...p })
  console.log(`${s.file.padEnd(26)} ${String(p.found).padStart(3)} of ${String(s.books.length).padEnd(3)} ${files.length} spines  ${(ms / 1000).toFixed(1)} s  $${dollars.toFixed(4)}`)
}
const sum = (k) => rows.reduce((a, r) => a + r[k], 0)
console.log(`ALL ${sum('found')} of ${sum('books')} = ${(100 * sum('found') / sum('books')).toFixed(1)} %, ${(sum('ms') / rows.length / 1000).toFixed(1)} s and $${(sum('dollars') / rows.length).toFixed(4)} a photo`)
writeFileSync(new URL(`../results/open-shelves-${model}.json`, import.meta.url), JSON.stringify(rows, null, 1))
