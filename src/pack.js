// A list of books -> the two compact files a Catalogue reads. Popular books win when a spine fits several.
import { fold } from './match.js'
export const core = (isbn) => {
  const d = String(isbn).replace(/[^0-9Xx]/g, ''), ten = d.length === 10
  if (!ten && !/^97[89]\d{10}$/.test(d)) throw new Error('not an ISBN: ' + isbn)
  return (+d.slice(ten ? 0 : 3, ten ? 9 : 12) | ((!ten && d.startsWith('979') ? 1 : 0) << 30)) >>> 0
}
const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim()

// books: [{ title, author, series, volume, isbn, popularity }], popularity from 0 to about 7.9, best on a logarithmic scale.
export function pack(books) {
  const list = books.filter((b) => fold(clean(b.title))).map((b) => ({ ...b, popularity: Math.min(7.9, Math.max(0, b.popularity || 0)) })).sort((a, b) => b.popularity - a.popularity)
  const codes = new Uint8Array(5 * list.length), view = new DataView(codes.buffer)
  list.forEach((b, i) => { view.setUint32(4 * i, core(b.isbn), true); codes[4 * list.length + i] = Math.round(b.popularity * 32) })
  return { titles: list.map((b) => [b.title, b.author, b.series, b.volume].map(clean).join('\t')).join('\n'), codes }
}
