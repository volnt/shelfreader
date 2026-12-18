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

// A Map holds at most 2^24 entries: Open Library has more works and editions than that.
class Big {
  constructor() { this.parts = Array.from({ length: 32 }, () => new Map()) }
  part(k) { let h = 0; for (let i = k.length - 1, j = 0; i >= 0 && j < 8; i--, j++) h = (h * 31 + k.charCodeAt(i)) | 0; return this.parts[h & 31] }
  get(k) { return this.part(k).get(k) }
  set(k, v) { this.part(k).set(k, v); return this }
  has(k) { return this.part(k).has(k) }
  add(k) { this.part(k).set(k, 1); return this }
  get size() { return this.parts.reduce((a, m) => a + m.size, 0) }
  *[Symbol.iterator]() { for (const m of this.parts) yield* m }
  values() { return (function* (parts) { for (const m of parts) yield* m.values() })(this.parts) }
}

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

const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').replace(/(.{2,}?)\s*\([^()]*\)$/, '$1').replace(/\s*[/:;,.]+$/, '').trim()
// Mostly Latin letters: the reader reads nothing else.
export const latin = (s) => { const f = fold(s).replace(/ /g, ''); return f.length >= 2 && f.length >= 0.7 * s.replace(/[\s\p{P}\p{N}]/gu, '').length }
const name = (a) => clean(a?.personal_name || a?.name).replace(/^(.*), (.*)$/, '$2 $1')
const ARTICLES = new Set(['the', 'a', 'an', 'le', 'la', 'les', 'l', 'un', 'une', 'der', 'die', 'das', 'ein', 'eine', 'el', 'los', 'las', 'il', 'lo', 'gli', 'i', 'o', 'os', 'as', 'um', 'uma', 'de', 'het', 'een'])
const GUIDE = /\b(study guide|cliffs ?notes|spark ?notes|summary (of|and analysis)|analysis of|reading guide|teacher'?s guide|fiche de lecture|profil d'une|lekt\u00fcrehilfe|lekt\u00fcreschl\u00fcssel|gu\u00eda de lectura|bookrags|litcharts|workbook for|book analysis)\b/i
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
  const groups = new Big(), works = new Big(), wanted = new Big()
  for await (const e of rows(join(dir, 'ol_editions.txt.gz'), (l) => l.includes('"isbn_'))) {
    const code = [...(e.isbn_13 || []), ...(e.isbn_10 || [])].map(isbn).find(Boolean)
    // Some editions keep their leading article apart ("The " + "Hobbit").
    const title = clean(e.title_prefix ? (e.title_prefix.endsWith("'") ? e.title_prefix : e.title_prefix + ' ') + e.title : e.title)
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
  // 2. The title most editions print, with the ISBN of its most recent edition, stands for the work in that language.
  for (const g of groups.values()) {
    const [title, [, isbn]] = Object.entries(g.titles).sort(([a, x], [b, y]) => y[0] - x[0] || a.length - b.length)[0]
    g.title = title; g.isbn = isbn; delete g.titles
  }
  // 3. The work's own title wins when it only adds a leading article.
  const langs = ['eng', 'fre', 'ger', 'spa', 'ita', 'por', 'dut', 'cat', 'swe', 'dan', 'nor', 'pol', '?']
  for await (const w of rows(join(dir, 'ol_works.txt.gz'), (l) => works.has(l.split('\t', 2)[1]))) {
    const wt = clean(w.title), f = fold(wt)
    for (const lang of langs) {
      const g = groups.get(w.key + ' ' + lang)
      if (!g) continue
      const gf = fold(g.title)
      if (f !== gf && f.endsWith(' ' + gf) && ARTICLES.has(f.slice(0, -gf.length - 1))) g.title = wt
      // Editions often name the translator first: the work names the author.
      const a = w.authors?.[0]?.author?.key || w.authors?.[0]?.key
      if (a) { g.author = a; wanted.add(a) }
    }
  }
  // Readers: Open Library reading logs and ratings, a far better sign of a read book than its number of editions.
  const readers = new Big()
  for (const file of ['ol_reading-log.txt.gz', 'ol_ratings.txt.gz']) {
    const lines = createInterface({ input: createReadStream(join(dir, file)).pipe(createGunzip()), crlfDelay: Infinity })
    for await (const line of lines) { const w = line.slice(0, line.indexOf('\t')); if (works.has(w)) readers.set(w, (readers.get(w) || 0) + 1) }
  }
  // 4. Their names.
  const names = new Big()
  for await (const a of rows(join(dir, 'ol_authors.txt.gz'), (l) => wanted.has(l.split('\t', 2)[1]))) names.set(a.key, name(a))
  // 5. An edition of unknown language is left out when the work has one in a known language.
  const told = new Big()
  for (const [id, g] of groups) if (!id.endsWith(' ?')) told.add(g.work)
  const seen = new Big(), added = []
  for (const b of base) seen.add(key(b.title, b.author))
  for (const [id, g] of groups) {
    if (id.endsWith(' ?') && told.has(g.work)) continue
    const author = (g.author && names.get(g.author)) || '', k = key(g.title, author)
    // Study guides and "Rostand's Cyrano" take the letters of the book they are about.
    const surname = fold(author).split(' ').at(-1)
    if (GUIDE.test(g.title) || (surname.length > 2 && (' ' + fold(g.title) + ' ').includes(' ' + surname + ' s '))) continue
    // French books come from BASE: Open Library adds only those someone has read.
    if (seen.has(k) || (id.endsWith(' fre') && base.length && !readers.get(g.work))) continue
    seen.add(k)
    // Popularity: readers of the work count most, then its editions, then those in this language.
    added.push({ title: g.title, author, series: '', volume: '', isbn: g.isbn, popularity: Math.min(7.9, 0.7 * Math.log(1 + (readers.get(g.work) || 0)) + 0.8 * Math.log(1 + works.get(g.work)) + 0.2 * Math.log(g.n)) })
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
