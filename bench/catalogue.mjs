// A catalogue for the benchmark: one you give (titles.txt and codes.bin in bench/out/cat, for example the Paris one of Bibliopote),
// plus every book of shelves.json, so that the catalogue knows the books like it would in real life.
import { readFileSync, existsSync } from 'node:fs'
import { Catalogue } from '../src/core.js'
import { pack } from '../src/pack.js'
import { SHELVES } from './score.mjs'
const F = new URL('out/cat/', import.meta.url)
export function catalogue({ shelves = true } = {}) { // shelves: false for the given catalogue alone
  const books = []
  if (existsSync(new URL('titles.txt', F))) {
    const c = new Catalogue(readFileSync(new URL('titles.txt', F), 'utf8'), readFileSync(new URL('codes.bin', F)))
    for (let i = 0; i < c.n; i++) { const w = c.work(i); books.push({ ...w, popularity: w.pop }) }
  }
  let n = 0
  if (shelves) for (const s of SHELVES) for (const b of s.books) books.push({ title: b.title, author: b.author || '', isbn: '979' + String(1e9 + n++).slice(1) + '0', popularity: 2 })
  const { titles, codes } = pack(books)
  return new Catalogue(titles, codes)
}
