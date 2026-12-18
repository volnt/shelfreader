// The matcher alone, on perfectly read spines and a tiny catalogue.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Catalogue, NOTHING, fold, pack, verdict } from '../src/core.js'

const LET = ' abcdefghijklmnopqrstuvwxyz0123456789', N = LET.length + 1
const clean = (s) => { const t = fold(s), regret = new Float32Array(2 * t.length * N).fill(8); [...t].forEach((c, i) => { regret[2 * i * N + LET.indexOf(c) + 1] = 0; regret[(2 * i + 1) * N] = 0 }); return { steps: 2 * t.length, regret, text: t, conf: 0 } }
const BOOKS = [
  { title: 'Une femme', author: 'Annie Ernaux', isbn: '9782070382118', popularity: 4 }, { title: 'Cyrano de Bergerac', author: 'Edmond Rostand', isbn: '9782253005674', popularity: 5 },
  { title: 'Hamnet', author: 'Maggie O’Farrell', isbn: '9782714491558', popularity: 3 }, { title: 'Le bouclier arverne', author: 'René Goscinny', series: 'Astérix', volume: 11, isbn: '9782012101432', popularity: 5 },
  { title: 'Naruto', author: 'Masashi Kishimoto', series: 'Naruto', volume: 3, isbn: '2871294275', popularity: 5 }, { title: 'Naruto', author: 'Masashi Kishimoto', series: 'Naruto', volume: 4, isbn: '2871294283', popularity: 5 },
  { title: 'Dune', author: 'Frank Herbert', isbn: '9782266320481', popularity: 6 }, { title: 'Les vêtements', author: 'Manon Paulic', isbn: '9791036300000', popularity: 1 },
]
const { titles, codes } = pack(BOOKS), books = new Catalogue(titles, codes)
const find = (...spine) => verdict(books.match(spine.map(clean)))

test('a packed catalogue gives the books back', () => {
  const all = Array.from({ length: books.n }, (_, i) => books.work(i))
  assert.equal(all.length, BOOKS.length); assert.equal(all[0].title, 'Dune') // most popular first
  for (const b of BOOKS.filter((b) => b.isbn.length === 13 && b.isbn.startsWith('978'))) assert.ok(all.some((w) => w.isbn === b.isbn && w.author === b.author), b.title)
  assert.equal(all.find((w) => w.title === 'Les vêtements').isbn.slice(0, 12), '979103630000')
  assert.equal(all.find((w) => w.volume === '3').isbn.slice(0, 12), '978287129427')
  assert.throws(() => pack([{ title: 'x', isbn: '12' }]), /not an ISBN/)
})
test('title and author name the book', () => {
  for (const [title, ...spine] of [['Une femme', 'ANNIE ERNAUX', 'Une femme', 'folio'], ['Cyrano de Bergerac', 'Edmond Rostand', 'Cyrano de Bergerac'], ['Hamnet', 'Maggie O’Farrell', 'Hamnet'], ['Dune', 'Dune', 'Frank Herbert', 'POCKET'], ['Le bouclier arverne', 'Astérix', 'Le bouclier arverne', '11']]) {
    const { book, sure } = find(...spine); assert.equal(book?.title, title); assert.ok(sure, title)
  }
})
test('the number on the spine picks the volume', () => { assert.equal(find('Naruto', '3', 'Masashi Kishimoto').book.volume, '3'); assert.equal(find('Naruto', '4', 'Masashi Kishimoto').book.volume, '4') })
test('an unknown book is not named', () => { assert.equal(find('Quantum chromodynamics', 'Zbigniew Wright').sure, false); assert.deepEqual(verdict(NOTHING.match([clean('Dune')])), { book: null, sure: false }) })
test('a subtitle does not break a tie in favour of extra title words', () => {
  const { titles, codes } = pack([
    { title: 'HTML et CSS', author: 'Jon Duckett', isbn: '9781234567890' },
    { title: 'HTML & CSS', author: 'Jon Duckett', isbn: '9781234567891' },
  ])
  const r = new Catalogue(titles, codes).match(['HTML & CSS', 'Design and build websites', 'Jon Duckett'].map(clean))
  assert.equal(verdict(r).book?.title, 'HTML & CSS')
})
test('a title can fill many rows, with repeated words on separate rows', () => {
  const title = 'English French French English Dictionary'
  const { titles, codes } = pack([{ title, isbn: '9781234567890' }, ...BOOKS])
  const dictionary = new Catalogue(titles, codes)
  const rows = ['Dictionary', 'French', 'English'].map(clean)
  assert.equal(verdict(dictionary.match(rows, rows)).book, null)
  assert.equal(verdict(dictionary.match([...rows, clean('English'), clean('French')])).book?.title, title)
})
test('a missing end of a title can give a suggestion but never a sure answer', () => {
  const title = 'The Dylan Reference Manual'
  const { titles, codes } = pack([{ title, author: 'Shalit', isbn: '9781234567890' }, ...BOOKS])
  const catalogue = new Catalogue(titles, codes)
  const r = verdict(catalogue.match(['Reference Manual', 'Shalit'].map(clean)))
  assert.equal(r.book?.title, title)
  assert.equal(r.sure, false)
  assert.equal(verdict(catalogue.match([clean('Manual')])).book, null)
})

test('wrapped words and a title spanning more than twelve words', () => {
  const title = 'Les mésaventures fantastiques de la duchesse de Bretagne au pays des neuf couronnes'
  const { titles, codes } = pack([{ title, author: 'Amélie Dubois', isbn: '9781234567890' }, ...BOOKS])
  const c = new Catalogue(titles, codes)
  const rows = ['couronnes', 'Les mésaven', 'tures', 'fantastiques', 'de la duchesse',
    'de Bretagne', 'au pays des neuf', 'Dubois'].map(clean)
  assert.equal(verdict(c.match(rows)).book?.title, title)
  assert.notEqual(verdict(c.match(rows.slice(1))).book?.title, title)
})

test('sparse catalogue lookup clears scores, including bit 31 and the last partial word', () => {
  const { titles, codes } = pack(Array.from({ length: 67 }, (_, i) =>
    ({ title: 'Récit ' + i, isbn: String(9780000000000 + i) })))
  const c = new Catalogue(titles, codes)
  for (const i of [31, 32, 63, 66, 0, 31]) {
    assert.equal(c.near('recit ' + i, 1, new Set())[0], i)
    assert.deepEqual(c.near('zzz', 5, new Set()), [])
  }
})

test('the same crop can be rescored with different volume evidence', () => {
  const shared = ['Naruto', 'Masashi Kishimoto'].map(clean)
  for (const n of ['3', '4', '3']) assert.equal(verdict(books.match([...shared, clean(n)])).book.volume, n)
})

test('an exact author and title on separate lines beat a speculative longer title', () => {
  const author = 'Camille de Saint-Clair', title = 'Les grands chemins'
  const { titles, codes } = pack([
    { title, author, isbn: '9781234567890' },
    { title: author + ', ' + title + ' et toi', author: 'Jean Robin', isbn: '9781234567891' },
    { title: title + ' en images', author, isbn: '9781234567892' },
  ])
  const c = new Catalogue(titles, codes)
  const match = (...rows) => verdict(c.match(rows.map(clean)))
  assert.equal(match(author, title, 'Folio').book?.title, title)
  assert.equal(match(author, title, 'en images').book?.title, title + ' en images')
})

test('poor title alignments can block confidence without hiding a clear suggestion', () => {
  const best = { title: 'Les longues journées', author: '', ct: 0.4, cl: 9, left: 0, s: 35 }
  const poor = { ...best, title: 'La vie au fil des jours', ct: 1.7, s: 34 }
  assert.deepEqual(verdict([best, poor]), { book: best, sure: false })
  assert.equal(verdict([best, { ...poor, ct: 0.7 }]).book, null)
})
