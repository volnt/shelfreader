// How many titles of a shelf are read? Usage: node bench/score.mjs [-v]. The letters alone are scored here: no catalogue helps.
// A title counts as read when one spine holds at least three quarters of its letters, in words with at most one wrong letter in four. Spaces are ignored.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { read } from './node.mjs'
import { fold } from '../src/core.js'

// Fewest wrong letters to find the word somewhere in the text.
const errors = (word, text) => { let p = new Array(text.length + 1).fill(0); for (let i = 1; i <= word.length; i++) { const q = [i]; for (let j = 1; j <= text.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (word[i - 1] !== text[j - 1])); p = q } return Math.min(...p) }
export function part(title, text) { // of the letters of the title. Spaces do not count, and words under four letters only when there is no longer one
  const all = fold(title).split(' '), long = all.filter((w) => w.length > 3), words = long.length ? long : [all.join('')], t = text.replaceAll(' ', '')
  const n = (list) => list.reduce((a, w) => a + w.length, 0)
  return n(words.filter((w) => errors(w, t) <= w.length / 4)) / n(words)
}

export async function score(shelf, verbose) {
  const got = await read(fileURLToPath(new URL('../test/photos/' + shelf.file, import.meta.url))), free = got.map((g) => g.text), missed = []
  // Best pairs first, each spine used once: two copies of a book need two spines.
  const pairs = shelf.books.flatMap((b, i) => free.map((t, j) => [part(b.title, t), i, j])).filter((p) => p[0] >= 0.75).sort((a, b) => b[0] - a[0] || free[a[2]].length - free[b[2]].length), I = new Set(), J = new Set()
  for (const [, i, j] of pairs) if (!I.has(i) && !J.has(j)) { I.add(i); J.add(j) }
  shelf.books.forEach((b, i) => I.has(i) || missed.push(b.title))
  if (verbose) console.log('not read:', missed.join(' | '))
  return { books: shelf.books.length, outlined: got.filter((g) => g.found).length, read: I.size }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) for (const s of JSON.parse(readFileSync(new URL('shelves.json', import.meta.url)))) {
  const t = Date.now(), r = await score(s, process.argv.includes('-v')); console.log(`${s.file}: ${r.read} titles read of ${r.books}, ${r.outlined} spines outlined, ${((Date.now() - t) / 1000).toFixed(0)} s`)
}
