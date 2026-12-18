// Local benchmark with manually marked spines. An unlabelled spine counts
// towards detection only. The reader never sees the reference titles.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { catalogue, defaultFolder } from './catalogue.mjs'
import { fold } from '../src/core.js'
import { agrees } from './quality.mjs'

// Each prediction belongs to at most one physical copy. Project its centre
// onto the reference spine. Loose OCR lines can name a book without a box.
function locate(q, refs) {
  const x = (q[0] + q[4]) / 2, y = (q[1] + q[5]) / 2
  const dx = q[2] - q[0], dy = q[3] - q[1], length = Math.hypot(dx, dy)
  let best = Infinity, index = -1
  refs.forEach(({ spine: [x0, y0, x1, y1, width] }, i) => {
    const l = Math.hypot(x1 - x0, y1 - y0), u = (x1 - x0) / l, v = (y1 - y0) / l
    const along = (x - x0) * u + (y - y0) * v
    const offset = Math.abs((x - x0) * v - (y - y0) * u) / width
    if (along < 0 || along > l || offset > 0.5 || offset >= best) return
    if (!length || Math.abs(dx * u + dy * v) < 0.9 * length) return
    best = offset
    index = i
  })
  return index
}

export function identified(ref, book) {
  return agrees(ref, book) && (!ref.volume || String(book.volume) === String(ref.volume))
}

export function evaluate(shelf, results) {
  const rows = shelf.books.map(ref => ({ ...ref, detected: false, answers: [] }))
  const outside = []
  for (const result of results) {
    const row = rows[locate(result.q, shelf.books)]
    if (row && result.found) row.detected = true
    for (const answer of [result, result.also]) {
      if (!answer?.book) continue
      const { title, author, volume, isbn } = answer.book
      const prediction = { title, author, volume, isbn, sure: !!answer.sure }
      if (!row) outside.push(prediction)
      else row.answers.push(prediction)
    }
  }
  for (const row of rows) {
    if (!row.title) continue
    row.work = row.answers.some(book => agrees(row, book))
    row.correct = row.answers.some(book => identified(row, book))
  }
  return { file: shelf.file, rows, outside }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { read } = await import('./node.mjs')
  const root = fileURLToPath(new URL('out/private/', import.meta.url))
  const shelves = JSON.parse(readFileSync(join(root, 'shelves.json')))
  const folder = process.argv.find(arg => arg.startsWith('--catalogue='))?.slice(12) ?? defaultFolder
  const books = catalogue({ folder, shelves: false })
  const report = []
  for (const shelf of shelves) {
    const results = await read(join(root, 'photos', shelf.file), books)
    report.push(evaluate(shelf, results))
  }
  const rows = report.flatMap(s => s.rows), byTitle = new Map()
  for (const ref of rows.filter(r => r.title)) {
    const key = fold(ref.title)
    if (!byTitle.has(key)) byTitle.set(key, [])
    byTitle.get(key).push(ref)
    ref.covered = false
  }
  for (let i = 0; i < books.n; i++) {
    const book = books.work(i)
    const key = fold(book.title)
    const keys = book.volume ? [key, key + ' ' + book.volume, key + ' volume ' + book.volume] : [key]
    for (const k of keys) for (const ref of byTitle.get(k) || []) {
      if (identified(ref, book)) ref.covered = true
    }
  }
  const counts = list => ({
    spines: list.length, detected: list.filter(r => r.detected).length,
    labelled: list.filter(r => r.title).length, covered: list.filter(r => r.covered).length,
    work: list.filter(r => r.work).length, correct: list.filter(r => r.correct).length,
  })
  console.log(books.n, 'catalogue entries')
  for (const shelf of report) {
    console.log(shelf.file, counts(shelf.rows))
    if (process.argv.includes('-v')) {
      for (const r of shelf.rows) console.log(r.detected ? '+' : '-', r.title || '?', r.volume || '',
        r.correct ? 'OK' : r.answers.map(b => [b.title, b.author, b.volume].join(' ')).join(' / '))
      if (shelf.outside.length) console.log('Unplaced', shelf.outside)
    }
  }
  console.log('ALL', counts(rows))
  writeFileSync(join(root, 'results.json'), JSON.stringify({ records: books.n, counts: counts(rows), report }, null, 2))
}
