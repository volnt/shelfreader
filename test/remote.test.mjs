// A catalogue on a server gives the same books as on the device, and the device's own takes over when the server is gone.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Catalogue, fold, pack, verdict } from '../src/core.js'
import { answer, remote } from '../src/remote.js'

const LET = ' abcdefghijklmnopqrstuvwxyz0123456789', N = LET.length + 1
const clean = (s) => { const t = fold(s), regret = new Float32Array(2 * t.length * N).fill(8); [...t].forEach((c, i) => { regret[2 * i * N + LET.indexOf(c) + 1] = 0; regret[(2 * i + 1) * N] = 0 }); return { steps: 2 * t.length, regret, text: t, conf: 0 } }
const { titles, codes } = pack([{ title: 'Une femme', author: 'Annie Ernaux', isbn: '9782070382118', popularity: 4 }, { title: 'Dune', author: 'Frank Herbert', isbn: '9782266320481', popularity: 6 }, { title: 'The Hobbit', author: 'J. R. R. Tolkien', isbn: '9780261103344', popularity: 6 }])
const books = new Catalogue(titles, codes), wire = (b) => JSON.parse(JSON.stringify(b))

test('lookups made together travel together and give the same books', async () => {
  let posts = 0
  const far = remote({ post: async (b) => { posts++; return wire(answer(books, wire(b))) } })
  const spines = [['Une femme', 'ANNIE ERNAUX'], ['The Hobbit', 'Tolkien'], ['Dune', 'Frank Herbert']].map((s) => s.map(clean))
  const got = await Promise.all(spines.map((s) => far.match(s)))
  assert.equal(posts, 1)
  got.forEach((r, i) => assert.equal(verdict(r).book.isbn, verdict(books.match(spines[i])).book.isbn))
  assert.equal(await far.isAuthor('frank herbert'), true)
})
test('without the server, the fallback catalogue answers, loaded once', async () => {
  let loads = 0
  const far = remote({ post: async () => { throw new Error('offline') }, fallback: async () => { loads++; return books } })
  assert.equal(verdict(await far.match([clean('Dune'), clean('Frank Herbert')])).book.title, 'Dune')
  assert.equal(verdict(await far.match([clean('The Hobbit')])).book.title, 'The Hobbit')
  assert.equal(loads, 1)
})
