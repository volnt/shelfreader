// Reads a shelf photo on the device, away from the screen's thread. The photo never leaves the device: with a remote catalogue, only the letters read do.
import { Catalogue, NOTHING } from './match.js'
import { remote } from './remote.js'
import { reconcile } from './shelf.js'
import { recognise, spines } from './read.js'

const LONG = 2200 // about what the finder sees; the letters are read in the full photo. Barely larger photos stay as they are: shrinking by 1% only blurs them.

// Kept on the device after the first time. "base" names one set of files: a new one replaces the old files.
async function fetchAll({ base, files, cache }, tick) {
  const mine = cache + ' ' + base, c = await caches.open(mine).catch(() => null), got = {}
  for (const k of (await caches.keys().catch(() => []))) if (k.startsWith(cache + ' ') && k !== mine) caches.delete(k)
  const total = Object.values(files).reduce((a, [, size]) => a + size, 0)
  await Promise.all(Object.entries(files).map(async ([key, [name, size]]) => {
    let blob = await (await c?.match(base + name))?.blob().catch(() => null)
    if (blob?.size !== size) { // first time, or a download that was cut
      const r = await fetch(base + name), parts = []
      if (!r.ok) throw new Error(name + ' ' + r.status)
      for (const reader = r.body.getReader(); ;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); tick(value.length / total) }
      blob = new Blob(parts)
      if (blob.size !== size) throw new Error(name + ' has ' + blob.size + ' bytes, not ' + size)
      await c?.put(base + name, new Response(blob)).catch(() => {}) // no room left: downloaded again next time
    }
    got[key] = await blob.arrayBuffer()
  }))
  return got
}

// Several single-core workers instead of one engine with threads: the Android web view has no threads. Phones rarely have more than 4 fast cores.
const CREW = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1))
async function hands(files) {
  const idle = [], queue = [], jobs = new Map()
  let last = 0
  const next = () => { while (idle.length && queue.length) { const j = queue.shift(); idle.shift().postMessage(j, [j.x.buffer]) } }
  const ask = (go) => new Promise((ok, no) => { jobs.set(++last, { ok, no }); go(last) })
  await Promise.all(Array.from({ length: CREW }, () => {
    const w = new Worker(new URL('./hand.js', import.meta.url), { type: 'module' })
    w.onmessage = ({ data: { id, y, error } }) => { const j = jobs.get(id); jobs.delete(id); idle.push(w); error ? j.no(new Error(error)) : j.ok(y); next() }
    w.onerror = (e) => { for (const j of jobs.values()) j.no(new Error(e.message || 'hand')); jobs.clear() }
    return ask((id) => w.postMessage({ id, files }))
  }))
  return (net) => (x, dims) => ask((id) => { queue.push({ id, net, x, dims }); next() })
}

let ready, job = 0 // only the last photo is worked on
async function load(setup) {
  let part = 0
  // With a server, the catalogue is downloaded only if the server cannot be reached.
  const { titles, codes, ...models } = setup.files, text = new TextDecoder(), book = (f) => f.titles ? new Catalogue(text.decode(f.titles), new Uint8Array(f.codes)) : NOTHING
  const f = await fetchAll(setup.remote ? { ...setup, files: models } : setup, (d) => { part += d; postMessage({ step: 'load', part: Math.min(1, part) }) })
  const run = await hands({ wasm: f.engine, finder: f.finder, reader: f.reader })
  const books = !setup.remote ? book(f) : remote({ url: setup.remote, fallback: titles ? async () => book(await fetchAll({ ...setup, files: { titles, codes } }, () => {})) : NOTHING })
  return { models: { finder: run('finder'), reader: run('reader'), chars: JSON.parse(text.decode(f.letters)) }, books }
}

function pixels(bmp, w, h) {
  const c = new OffscreenCanvas(w, h), g = c.getContext('2d', { willReadFrequently: true })
  g.imageSmoothingQuality = 'high'; g.drawImage(bmp, 0, 0, w, h)
  return { data: g.getImageData(0, 0, w, h).data, w, h }
}

onmessage = async ({ data: { id, bmp, ...setup } }) => {
  const mine = job = id, say = (m) => postMessage({ id, ...m }), gone = () => mine !== job
  try {
    if (!setup.files) return // asked to stop
    const { models, books } = await (ready ||= load(setup))
    if (!bmp) return // only getting ready
    const r = Math.max(bmp.width, bmp.height) / LONG, k = r > 1.15 ? r : 1, full = pixels(bmp, bmp.width, bmp.height)
    const found = await spines(models, k > 1 ? pixels(bmp, Math.round(bmp.width / k), Math.round(bmp.height / k)) : full, k, (part) => say({ step: 'find', part }))
    bmp.close()
    if (gone()) return
    say({ step: 'spines', spines: found.map((s) => ({ q: s.q, found: s.found, cover: !!s.cover })) })
    // Twice as many spines at once as there are hands, so that none waits for work.
    const all = (list, f) => Promise.all(Array.from({ length: 2 * CREW }, async () => { for (let i; !gone() && (i = list.shift()) !== undefined;) await f(i) }))
    const tell = (i, { book, sure, also, others, text, hint, next }) => gone() || say({ step: 'book', i, found: found[i].found, cover: !!found[i].cover, book, sure, also, others, text, hint, more: !!next })
    // Every spine once, outlined ones first: that is the answer. Then a second look at the doubtful ones, while the person sorts the list.
    const got = []
    await all(found.map((_, i) => i).sort((a, b) => found[b].found - found[a].found || a - b), async (i) => tell(i, got[i] = await recognise(models, books, full, found[i])))
    if (gone()) return
    say({ step: 'first' })
    for (let round = 0; round < 2; round++) await all(got.flatMap((r, i) => r.next ? [i] : []), async (i) => tell(i, got[i] = await got[i].next()))
    if (!gone() && books !== NOTHING) {
      const results = got.map((r, i) => ({ ...r, q: found[i].q, found: found[i].found }))
      const revised = await reconcile(books, results)
      revised.forEach((r, i) => { if (r !== results[i]) tell(i, r) })
    }
    if (!gone()) say({ step: 'done' })
  } catch (e) { ready = null; say({ step: 'error', message: String(e?.message || e) }) }
}
