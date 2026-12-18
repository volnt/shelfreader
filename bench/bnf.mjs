// Build an offline catalogue from the BnF Livres UTF-8 UNIMARC export.
// node --max-old-space-size=6144 bench/bnf.mjs INPUT OUTPUT [BASE|-] [MAX_ADDITIONS]
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { fold } from '../src/match.js'
import { core, pack } from '../src/pack.js'

export function isbn(value) {
  const d = value.replace(/[\s-]/g, '').toUpperCase()
  if (/^\d{9}[\dX]$/.test(d)) {
    const sum = [...d].reduce((s, c, i) => s + (10 - i) * (c === 'X' ? 10 : +c), 0)
    if (sum % 11 === 0) return d
  }
  if (/^97[89]\d{10}$/.test(d) && [...d].reduce((s, c, i) => s + (i % 2 ? 3 : 1) * c, 0) % 10 === 0) return d
}

// Directory offsets and lengths are in bytes, even with multi-byte French accents.
function decimal(buf, start, n) {
  let value = 0
  for (let i = start; i < start + n; i++) {
    if (!(buf[i] >= 48 && buf[i] <= 57)) throw Error('Invalid UNIMARC directory or record length')
    value = value * 10 + buf[i] - 48
  }
  return value
}
const field = (s, key) => {
  const i = s.indexOf('\x1f' + key)
  return i < 0 ? '' : s.slice(i + 2).split('\x1f', 1)[0].replace(/[\x80-\x9f]/g, '').replace(/\s+/g, ' ').trim()
}

export function* records(buf) {
  for (let start = 0, end; start < buf.length; start = end) {
    end = start + decimal(buf, start, 5)
    const base = start + decimal(buf, start + 12, 5)
    if (base < start + 25 || (base - start - 25) % 12 || base >= end || buf[base - 1] !== 30 || buf[end - 1] !== 29) {
      throw Error('Truncated or invalid UNIMARC record at byte ' + start)
    }
    if (buf.toString('ascii', start + 6, start + 8) !== 'am') continue
    let id, language = '', title = '', writer = '', parent = ''
    for (let j = start + 24; j < base - 1; j += 12) {
      const tag = decimal(buf, j, 3)
      if (![10, 101, 200, 461, 700, 701].includes(tag)) continue
      const offset = base + decimal(buf, j + 7, 5), last = offset + decimal(buf, j + 3, 4) - 1
      if (last >= end || buf[last] !== 30) throw Error('Invalid field at byte ' + offset)
      const s = buf.toString('utf8', offset, last)
      if (tag === 10) id ||= isbn(field(s, 'a'))
      if (tag === 101) language = field(s, 'a')
      if (tag === 200) title = s
      if (tag === 461) parent ||= s
      if (tag === 700 || tag === 701) writer ||= s
    }
    if (!id || language !== 'fre' || field(title, 'b') !== 'Texte imprimé') continue
    const author = [field(writer, 'b'), field(writer, 'a')].filter(Boolean).join(' ')
    const name = field(title, 'a'), part = field(title, 'i')
    if (!fold(name) || !fold(author) || name.includes('\ufffd') || author.includes('\ufffd')) continue
    // 461 links to the parent work. 410/225 can be a numbered publisher collection.
    const number = field(parent, 'v') || field(title, 'h')
    const match = number.match(/^(?:(?:t(?:ome)?|vol(?:ume)?)\.?\s*)?\[?(\d{1,4})\]?$/i)
    const volume = match && +match[1] ? String(+match[1]) : ''
    const series = part ? name : field(parent, 't')
    yield { isbn: id, title: part || name, author, series: fold(series) === fold(part || name) ? '' : series, volume }
  }
}

const key = (book) => [fold(book.title), fold(book.author), fold(book.series), book.volume].join('\t')

export function build(input, output, base, limit = Infinity) {
  const files = readdirSync(input).filter(f => /\.Unimarc_2709\.UTF8$/i.test(f)).sort((a, b) => b.localeCompare(a, 'en', { numeric: true }))
  if (!files.length) throw Error('No BnF UNIMARC UTF-8 files in ' + input)
  const titles = base ? readFileSync(join(base, 'titles.txt'), 'utf8') : ''
  const codes = base ? readFileSync(join(base, 'codes.bin')) : Buffer.alloc(0)
  const old = codes.length / 5, seen = new Set(), works = new Map(), authors = new Map()
  const rows = titles ? titles.split('\n') : []
  if (rows.length !== old) throw Error('Mismatched base catalogue files')
  for (const [i, row] of rows.entries()) {
    const [title, author, series, volume] = row.split('\t')
    if (volume === undefined) throw Error('Malformed row ' + i)
    seen.add(codes.readUInt32LE(i * 4))
    works.set(key({ title, author, series, volume }), null)
    const a = fold(author)
    if (a) authors.set(a, (authors.get(a) || 0) + 1)
  }

  for (const file of files) {
    for (const book of records(readFileSync(join(input, file)))) {
      const id = core(book.isbn)
      if (seen.has(id)) continue
      seen.add(id)
      const k = key(book), existing = works.get(k)
      if (existing === undefined) works.set(k, { ...book, editions: 1 })
      else if (existing) existing.editions++
    }
    console.log(file, works.size, 'distinct works including base')
  }
  // Prefer repeated editions and writers already represented in the user's library.
  // Leave their original popularity scores intact and put new records after them.
  const added = []
  for (const book of works.values()) if (book) {
    book.rank = book.editions * (1 + Math.log1p(authors.get(fold(book.author)) || 0))
    added.push(book)
  }
  added.sort((a, b) => b.rank - a.rank)
  if (added.length > limit) added.length = limit
  if (!added.length) throw Error('No new books found')
  const extra = pack(added)
  const bin = Buffer.concat([codes.subarray(0, 4 * old), extra.codes.subarray(0, 4 * added.length),
    codes.subarray(4 * old), extra.codes.subarray(4 * added.length)])
  const text = titles ? titles + '\n' + extra.titles : extra.titles
  if (extra.codes.length !== added.length * 5) throw Error('Unexpected empty titles')
  mkdirSync(output)
  writeFileSync(join(output, 'titles.txt'), text)
  writeFileSync(join(output, 'codes.bin'), bin)
  console.log({ old, added: added.length, total: bin.length / 5, titles: Buffer.byteLength(text), codes: bin.length })
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [input, output, base, max] = process.argv.slice(2)
  if (!input || !output || (max && !(Number.isSafeInteger(+max) && +max > 0))) {
    throw Error('Usage: node bench/bnf.mjs INPUT OUTPUT [BASE|-] [MAX_ADDITIONS]')
  }
  build(input, output, base === '-' ? undefined : base, max ? +max : Infinity)
}
