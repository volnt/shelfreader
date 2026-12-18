// Build a catalogue in every Latin-script language from the Open Library dumps (CC0), on top of an existing one.
// node --max-old-space-size=40000 bench/openlibrary.mjs OLDIR OUTPUT [BASE|-] [MAX_ADDITIONS]
// OLDIR holds ol_editions.txt.gz, ol_works.txt.gz and ol_authors.txt.gz from openlibrary.org/developers/dumps.
// One book per work and language, with one ISBN of that language. Books of BASE come first and keep their ISBN.
import { createReadStream, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createGunzip } from 'node:zlib'
import { createInterface } from 'node:readline'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { fold } from '../src/match.js'
import { pack } from '../src/pack.js'
import { isbn } from './bnf.mjs'

async function* rows(file, keep) {
  const lines = createInterface({ input: createReadStream(file).pipe(createGunzip({ chunkSize: 1 << 20 })), crlfDelay: Infinity })
  let n = 0
  for await (const line of lines) {
    if (++n % 5e6 === 0) console.error(file.split('/').pop(), n / 1e6 + 'M')
    if (keep && !keep(line)) continue
    const t = line.lastIndexOf('\t')
    try { yield JSON.parse(line.slice(t + 1)) } catch { /* a broken record */ }
  }
}

const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').replace(/\s*[/:;,.]+$/, '').trim()
// Mostly Latin letters: the reader reads nothing else.
export const latin = (s) => { const f = fold(s).replace(/ /g, ''); return f.length >= 2 && f.length >= 0.7 * s.replace(/[\s\p{P}\p{N}]/gu, '').length }
const name = (a) => clean(a?.personal_name || a?.name).replace(/^(.*), (.*)$/, '$2 $1')
const key = (title, author) => fold(title) + '|' + fold(author).split(' ').at(-1)

export function readBase(dir) {
  const titles = readFileSync(join(dir, 'titles.txt'), 'utf8').split('\n'), codes = readFileSync(join(dir, 'codes.bin')), n = titles.length
  return titles.map((line, i) => {
    const [title, author, series, volume] = line.split('\t'), v = codes.readUInt32LE(4 * i)
    const d = (v >>> 30 ? '979' : '978') + String(v & 0x3fffffff).padStart(9, '0'), k = [...d].reduce((x, c, j) => x + c * (1 + 2 * (j & 1)), 0)
    return { title, author, series, volume, isbn: d + ((10 - (k % 10)) % 10), popularity: codes[4 * n + i] / 32 }
  })
}

export async function build(dir, base = [], max = Infinity) {
  // 1. Editions with an ISBN, grouped by work and language.
  const groups = new Map(), works = new Map(), wanted = new Set()
  for await (const e of rows(join(dir, 'ol_editions.txt.gz'), (l) => l.includes('"isbn_'))) {
    const code = [...(e.isbn_13 || []), ...(e.isbn_10 || [])].map(isbn).find(Boolean)
    const title = clean(e.title)
    if (!code || !title || !latin(title)) continue
    const work = e.works?.[0]?.key || e.key, lang = (e.languages?.[0]?.key || '').split('/').pop() || '?'
    works.set(work, (works.get(work) || 0) + 1)
    const id = work + ' ' + lang, g = groups.get(id), author = e.authors?.[0]?.key
    if (author) wanted.add(author)
    // The title most editions print, with the ISBN of its most recent edition, stands for the work in that language.
    const year = +String(e.publish_date || '').match(/\d{4}/)?.[0] || 0
    if (!g) { groups.set(id, { work, author, n: 1, titles: { [title]: [1, code, year] } }); continue }
    g.n++; g.author ||= author
    const t = g.titles[title]
    if (!t) { if (Object.keys(g.titles).length < 8) g.titles[title] = [1, code, year] } else { t[0]++; if (year > t[2]) { t[1] = code; t[2] = year } }
  }
  console.error(groups.size, 'groups,', works.size, 'works')
  // 2. Authors of works whose editions name none.
  const byWork = new Map()
  const need = new Set([...groups.values()].filter((g) => !g.author).map((g) => g.work))
  for await (const w of rows(join(dir, 'ol_works.txt.gz'), (l) => need.has(l.split('\t', 2)[1]))) {
    const a = w.authors?.[0]?.author?.key || w.authors?.[0]?.key
    if (a) { byWork.set(w.key, a); wanted.add(a) }
  }
  // 3. Their names.
  const names = new Map()
  for await (const a of rows(join(dir, 'ol_authors.txt.gz'), (l) => wanted.has(l.split('\t', 2)[1]))) names.set(a.key, name(a))
  // 4. An edition of unknown language is left out when the work has one in a known language.
  const told = new Set([...groups.entries()].filter(([id]) => !id.endsWith(' ?')).map(([, g]) => g.work))
  const seen = new Set(base.map((b) => key(b.title, b.author))), added = []
  for (const [id, g] of groups) {
    if (id.endsWith(' ?') && told.has(g.work)) continue
    const [title, [, isbn]] = Object.entries(g.titles).sort(([a, x], [b, y]) => y[0] - x[0] || a.length - b.length)[0]
    Object.assign(g, { title, isbn }); delete g.titles
    const author = names.get(g.author || byWork.get(g.work)) || '', k = key(g.title, author)
    if (seen.has(k)) continue
    seen.add(k)
    // Popularity: editions of the whole work count most, those in this language a little.
    added.push({ title: g.title, author, series: '', volume: '', isbn: g.isbn, popularity: Math.min(7.9, 1.4 * Math.log(1 + works.get(g.work)) + 0.3 * Math.log(g.n)) })
  }
  console.error(base.length, 'kept,', added.length, 'added')
  return [...base, ...added.sort((a, b) => b.popularity - a.popularity).slice(0, max)]
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [dir, output, from = '-', max = 'Infinity'] = process.argv.slice(2)
  const books = await build(dir, from === '-' ? [] : readBase(from), +max)
  const { titles, codes } = pack(books)
  mkdirSync(output, { recursive: true })
  writeFileSync(join(output, 'titles.txt'), titles); writeFileSync(join(output, 'codes.bin'), codes)
  console.error(books.length, 'books written to', output)
}
