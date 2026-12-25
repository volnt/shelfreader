// Bundle the real module workers and time through 'done', including retries.
import { build } from 'vite'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { Catalogue } from '../../src/core.js'
import { answer } from '../../src/remote.js'
import { createServer } from 'node:http'
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { shelvesFor, photo, score } from '../score.mjs'
import files from '../../src/files.js'

const [, , tag = 'browser', set = 'test'] = process.argv
if (!/^[a-zA-Z0-9_-]+$/.test(tag)) throw Error('Use a filename stem for the run')
// Catalogue mode exercises the last round of corrections in the worker.
// Keep these results entirely separate from the public OCR measurements.
const smoke = tag === 'catalogue'
if (smoke && !process.argv[3]) throw Error('Provide a directory with titles.txt and codes.bin')
const shelves = smoke ? shelvesFor('train').filter(s => s.file === 'french-pile.jpg') : shelvesFor(set)
const dist = 'bench/out/web'
await build({ configFile: false, publicDir: false, logLevel: 'error', worker: { format: 'es' },
  build: { outDir: dist, emptyOutDir: true, rollupOptions: {
    input: 'src/index.js', preserveEntrySignatures: 'strict', output: { entryFileNames: 'reader.js' }
  } } })
const routes = new Map()
for (const name of readdirSync(dist, { recursive: true })) if (name.endsWith('.js')) routes.set('/' + name, dist + '/' + name)
for (const [name] of Object.values(files)) routes.set('/model/' + name, 'bench/out/assets/' + name)
for (const shelf of shelves) routes.set('/' + shelf.file, photo(shelf))
const server = createServer((req, res) => {
  if (req.url === '/') return res.end('<!doctype html>')
  const path = routes.get(req.url)
  if (req.url === '/favicon.ico') { res.writeHead(204); return res.end() }
  if (!path) { console.error('Not found:', req.url); res.writeHead(404); return res.end() }
  res.setHeader('content-type', path.endsWith('.js') ? 'text/javascript' : path.endsWith('.jpg') ? 'image/jpeg' : 'application/octet-stream')
  res.end(readFileSync(path))
})
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
let browser
try {
  browser = await chromium.launch({ executablePath: process.env.CHROME })
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  await page.goto('http://127.0.0.1:' + server.address().port)
  let lookups = 0
  if (smoke) {
    const catalogue = new Catalogue(readFileSync(set + '/titles.txt', 'utf8'), readFileSync(set + '/codes.bin'))
    await page.route('**/lookup', route => {
      const body = route.request().postDataJSON()
      lookups += body.calls.length
      return route.fulfill({ json: answer(catalogue, body) })
    })
  }
  await page.evaluate(async smoke => {
    const { createReader } = await import('/reader.js')
    globalThis.reader = createReader({ base: '/model/', remote: smoke ? '/lookup' : undefined })
  }, smoke)
  console.log('Chrome', browser.version())
  const scan = file => page.evaluate(async name => {
    const blob = await (await fetch('/' + name)).blob()
    return new Promise((resolve, reject) => {
      const t = performance.now(), results = [], matches = []
      let first
      reader.read(blob, m => {
        if (m.step === 'book') { results[m.i] = m.text; matches[m.i] = m.book?.isbn }
        if (m.step === 'first') first = Math.round(performance.now() - t)
        if (m.step === 'done') {
          if (first === undefined) return reject(Error('Scan failed'))
          resolve({ first, ms: Math.round(performance.now() - t), texts: results.filter(Boolean), matches: matches.filter(Boolean) })
        }
      }).catch(reject)
    })
  }, file)
  if (!smoke) await scan(shelves[0].file)
  const rows = []
  for (const s of shelves) {
    const { matches, ...r } = await scan(s.file)
    if (errors.length) throw Error(errors.join('\n'))
    if (smoke) {
      assert.ok(lookups > 0 && matches.length > 0, 'Expected a catalogue match')
      console.log(s.file, lookups, 'lookups,', matches.length, 'matches through done')
      continue
    }
    const result = { shelf: s.file, set: s.set, books: s.books.length, ...r, ...score(s, r.texts) }
    console.log(s.file, result.found, s.books.length, r.first, r.ms)
    rows.push(result)
    writeFileSync('bench/out/' + tag + '.json', JSON.stringify(rows))
  }
} finally { await browser?.close(); server.close() }
