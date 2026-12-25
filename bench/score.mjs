// How many titles are found? The same rule for every reader: each one gives a list of texts, one per spine or per book.
// A title is found when one text holds at least three quarters of its letters, in words with at most one wrong letter in four.
// Spaces are ignored. Each text serves once: two copies of a book need two texts.
// A title with six letters or fewer in those words ("DNA", "The Food Lab") must stand there whole, as words of its own:
// otherwise "diamonD NAtional" would do.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { fold } from '../src/core.js'

// Two sets that share no photo and no photographer (test/split.test.mjs):
// TEST measures and nothing else: never look at its mistakes to change the reader. TRAIN is for teaching and tuning.
const load = (dir) => JSON.parse(readFileSync(new URL(dir + 'shelves.json', import.meta.url)))
export const TEST = load('./'), TRAIN = load('../training/shelves/')
export const photo = (s) => fileURLToPath(new URL((TRAIN.some((t) => t.file === s.file) ? '../training/shelves/' : './') + 'photos/' + s.file, import.meta.url))

export function shelvesFor(set = 'test') {
  if (set !== 'test' && set !== 'train') throw Error('Unknown photo set: ' + set)
  return set === 'test' ? TEST : TRAIN
}

export function saveResults(name, rows, set = 'test') {
  const dir = new URL(set === 'test' ? 'results/' : 'out/results-train/', import.meta.url) // only the test set is published
  mkdirSync(dir, { recursive: true })
  writeFileSync(new URL(name + '.json', dir), JSON.stringify(rows, null, 1))
}

// Fewest wrong letters to find the word somewhere in the text.
const errors = (word, text) => { let p = new Array(text.length + 1).fill(0); for (let i = 1; i <= word.length; i++) { const q = [i]; for (let j = 1; j <= text.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (word[i - 1] !== text[j - 1])); p = q } return Math.min(...p) }
const whole = (a, b) => { let p = Array.from({ length: b.length + 1 }, (_, j) => j); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q } return p.at(-1) }
const ARTICLE = /^(the|an?|les?|la|un|une) (?=.)/
function alone(title, text) { // the title against every run of whole words
  const t = fold(title).replace(ARTICLE, '').replaceAll(' ', ''), ws = fold(text).split(' ')
  for (let i = 0; i < ws.length; i++) for (let j = i, s = ''; j < ws.length && s.length < t.length + 2; j++) if (whole(t, (s += ws[j])) <= t.length / 4) return 1
  return 0
}
const letters = (list) => list.reduce((a, w) => a + w.length, 0)
export function part(title, text) { // of the letters of the title. Words under four letters only count when there is no longer one
  const all = fold(title).split(' '), long = all.filter((w) => w.length > 3), words = long.length ? long : [all.join('')]
  if (letters(words) <= 6) return alone(title, text)
  const t = fold(text).replaceAll(' ', '')
  return letters(words.filter((w) => errors(w, t) <= w.length / 4)) / letters(words)
}

// -> { found, missed: titles, extra: texts that are no book of this shelf (other alphabets are left out) }
export function score(shelf, texts) {
  const fits = shelf.books.map((b) => texts.map((t, j) => [part(b.title, t), j]).filter((p) => p[0] >= 0.75).sort((x, y) => y[0] - x[0]).map((p) => p[1])), owner = new Map() // text -> book
  const give = (i, seen) => fits[i].some((j) => !seen.has(j) && seen.add(j) && (!owner.has(j) || give(owner.get(j), seen)) && (owner.set(j, i), true)) // as many pairs as possible
  shelf.books.forEach((_, i) => give(i, new Set()))
  const I = new Set(owner.values()), J = new Set(owner.keys())
  const known = (t) => [...shelf.books.map((b) => b.title), ...(shelf.optional || [])].some((x) => part(x, t) >= 0.75 || part(t, x) >= 0.75)
  return { found: I.size, missed: shelf.books.filter((_, i) => !I.has(i)).map((b) => b.title), extra: texts.filter((t, j) => !J.has(j) && fold(t) && !known(t)) }
}
