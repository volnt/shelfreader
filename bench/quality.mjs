// node bench/quality.mjs [set=all|original|extension|tune|final] [--catalogue=path] [--augmented] [--french] [-v]
// The default catalogue must contain only real records. The augmented run
// isolates matching quality when all reference books are known to the reader.
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { fold } from '../src/core.js'
import { shelvesFor, photo, score } from './score.mjs'
import { catalogue, defaultFolder } from './catalogue.mjs'

// A stricter companion to score(). Allow differences in accents and punctuation,
// and separate volume metadata. Require the credited surname when supplied.
// Reference lists lack ISBNs, so this cannot measure edition accuracy.
export function agrees(ref, book) {
  const title = fold(book.title), expected = fold(ref.title)
  if (title !== expected && !(book.volume && [title + ' ' + book.volume, title + ' volume ' + book.volume].includes(expected))) return false
  if (!ref.author) return true
  const surname = fold(ref.author).split(' ').at(-1)
  return fold(book.author).split(' ').includes(surname)
}

// Count reference books with a compatible record. A single record can name
// multiple physical copies. This is coverage under agrees(), not ISBN coverage.
export function coverage(shelves, books) {
  const targets = new Map(), covered = new Set()
  for (const s of shelves) for (const ref of s.books) {
    const title = fold(ref.title)
    if (!targets.has(title)) targets.set(title, [])
    targets.get(title).push(ref)
  }
  for (let i = 0; i < books.n; i++) {
    const record = books.work(i), t = fold(record.title), v = record.volume
    for (const title of v ? [t, t + ' ' + v, t + ' volume ' + v] : [t]) {
      for (const ref of targets.get(title) || []) if (agrees(ref, record)) covered.add(ref)
    }
  }
  return covered.size
}

export function measure(s, results) {
  const answers = results.flatMap((r) => [r, r.also].filter((x) => x?.book)).sort((a, b) => Number(b.sure) - Number(a.sure))
  // Prefer the most specific reference, e.g. a numbered volume over a bare title.
  const left = s.books.slice().sort((a, b) => b.title.length - a.title.length), unmatched = []
  let sure = 0, correct = 0
  for (const { book, sure: confident } of answers) {
    if (confident) sure++
    const i = left.findIndex((ref) => agrees(ref, book))
    if (i < 0) unmatched.push({ title: book.title, author: book.author, sure: confident })
    else {
      left.splice(i, 1)
      if (confident) correct++
    }
  }
  const { found } = score(s, answers.map((x) => x.book.title))
  return { counts: { books: s.books.length, found, strict: s.books.length - left.length, answers: answers.length, correct, sure }, unmatched }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { read } = await import('./node.mjs')
  const flags = new Set(process.argv.slice(2)), augmented = flags.has('--augmented')
  const folder = [...flags].find(f => f.startsWith('--catalogue='))?.slice('--catalogue='.length) ?? defaultFolder
  if (!existsSync(join(folder, 'titles.txt'))) throw Error('Provide titles.txt and codes.bin in ' + folder)
  const selected = shelvesFor([...flags].find(f => f.startsWith('set='))?.slice(4))
  const books = catalogue({ shelves: augmented && selected, folder })
  const shelves = selected.filter((s) => !flags.has('--french') || /french|boite-a-livres/.test(s.file))
  if (!shelves.length) throw Error('No matching photos')
  console.log(augmented ? 'Catalogue with reference books' : 'Local catalogue only', books.n, 'records')
  console.log('Compatible references', coverage(shelves, books))
  const total = {}
  await read(photo(shelves[0]), books) // warm up
  for (const s of shelves) {
    const start = performance.now(), results = await read(photo(s), books)
    const ms = Math.round(performance.now() - start)
    const { counts, unmatched } = measure(s, results)
    counts.ms = ms
    for (const [k, v] of Object.entries(counts)) total[k] = (total[k] || 0) + v
    console.log(s.file, counts)
    if (flags.has('-v')) console.log('Unmatched', unmatched)
  }
  console.log('ALL', total)
}
