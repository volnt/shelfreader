// Bundle the real module workers and time through 'done', including retries.
import { build } from 'vite'
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { shelvesFor, photo, score } from '../score.mjs'
import files from '../../src/files.js'

const [, , tag = 'browser', set = 'all'] = process.argv
if (!/^[a-zA-Z0-9_-]+$/.test(tag)) throw Error('Use a filename stem for the run')
const shelves = shelvesFor(set)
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
  if (!path) { res.writeHead(404); return res.end() }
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
  await page.evaluate(async () => {
    const { createReader } = await import('/reader.js')
    globalThis.reader = createReader({ base: '/model/' })
  })
  console.log('Chrome', browser.version())
  const scan = file => page.evaluate(async name => {
    const blob = await (await fetch('/' + name)).blob()
    return new Promise((resolve, reject) => {
      const t = performance.now(), results = []
      let first
      reader.read(blob, m => {
        if (m.step === 'book') results[m.i] = m.text
        if (m.step === 'first') first = Math.round(performance.now() - t)
        if (m.step === 'done') {
          if (first === undefined) return reject(Error('Scan failed'))
          resolve({ first, ms: Math.round(performance.now() - t), texts: results.filter(Boolean) })
        }
      }).catch(reject)
    })
  }, file)
  await scan(shelves[0].file)
  const rows = []
  for (const s of shelves) {
    const r = await scan(s.file)
    if (errors.length) throw Error(errors.join('\n'))
    const result = { shelf: s.file, set: s.set, books: s.books.length, ...r, ...score(s, r.texts) }
    console.log(s.file, result.found, s.books.length, r.first, r.ms)
    rows.push(result)
    writeFileSync('bench/out/' + tag + '.json', JSON.stringify(rows))
  }
} finally { await browser?.close(); server.close() }
