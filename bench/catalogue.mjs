// A catalogue for the benchmark: one you give (titles.txt and codes.bin in bench/out/cat, for example the Paris one of Bibliopote),
// plus every book of shelves.json, so that the catalogue knows the books like it would in real life.
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { Catalogue } from '../src/core.js'
import { pack } from '../src/pack.js'
import { TEST, TRAIN } from './score.mjs'
export const defaultFolder = fileURLToPath(new URL('out/cat/', import.meta.url))
export function catalogue({ shelves = true, folder = defaultFolder } = {}) { // shelves: true for all, a selection, or false for the given catalogue alone
  const books = []
  if (existsSync(join(folder, 'titles.txt'))) {
    const c = new Catalogue(readFileSync(join(folder, 'titles.txt'), 'utf8'), readFileSync(join(folder, 'codes.bin')))
    if (!shelves) return c
    for (let i = 0; i < c.n; i++) { const w = c.work(i); books.push({ ...w, popularity: w.pop }) }
  }
  let n = 0
  if (shelves) for (const s of shelves === true ? [...TRAIN, ...TEST] : shelves) for (const b of s.books) books.push({ title: b.title, author: b.author || '', isbn: '979' + String(1e9 + n++).slice(1) + '0', popularity: 2 })
  const { titles, codes } = pack(books)
  return new Catalogue(titles, codes)
}
