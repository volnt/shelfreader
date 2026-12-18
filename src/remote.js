// A catalogue that lives on a server: only the letters read on each spine leave the device, never the photo.
// Lookups made at about the same time travel together. When the server cannot be reached, `fallback` answers instead.
import { NOTHING } from './match.js'

const N = 38 // letters of a line, as in match.js
const KEEP = 40 // books returned per lookup: enough for every later decision about the first ones
const bytes = (a) => { let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s) }
const unbytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))

// How sure the reader was of each letter, to a sixteenth: 4 times smaller than floats and no visible change in the results.
export const packLine = (l) => ({ t: l.text, c: l.conf, s: l.steps, r: bytes(Uint8Array.from(l.regret.subarray(0, l.steps * N), (v) => Math.min(255, Math.round(v * 16)))) })
export const unpackLine = (l) => ({ text: l.t, conf: l.c, steps: l.s, regret: Float32Array.from(unbytes(l.r), (v) => v / 16) })

// Server side: { lines: [packed], calls: [[own ids], [whole ids]], authors: [text] } -> { books: [[book]], authors: [bool] }
export function answer(catalogue, { lines = [], calls = [], authors = [] }) {
  const all = lines.map(unpackLine)
  return {
    books: calls.map(([own, whole = []]) => catalogue.match(own.map((i) => all[i]), whole.map((i) => all[i])).slice(0, KEEP)),
    authors: authors.map((t) => !!catalogue.isAuthor?.(t)),
  }
}

// post(body) -> answer; by default a JSON POST to url. fallback: a catalogue, or a function giving one (called once, the first time the server fails).
export function remote({ url, fallback = NOTHING, post, wait = 12 }) {
  post ||= async (body) => {
    const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
    if (!r.ok) throw new Error('catalogue ' + r.status)
    return r.json()
  }
  let queue = [], timer = null, spare = null
  const backup = () => spare ||= Promise.resolve(typeof fallback === 'function' ? fallback() : fallback).catch(() => NOTHING)
  const local = async (j) => { const c = await backup(); return j.author !== undefined ? !!c.isAuthor?.(j.author) : c.match(j.own, j.whole) }
  const flush = async () => {
    const jobs = queue; queue = []; timer = null
    const ids = new Map(), lines = [], id = (l) => { let i = ids.get(l); if (i === undefined) { ids.set(l, (i = lines.length)); lines.push(packLine(l)) } return i }
    const calls = [], authors = []
    for (const j of jobs) j.author !== undefined ? authors.push(j.author) : calls.push([j.own.map(id), j.whole.map(id)])
    try {
      const r = await post({ lines, calls, authors })
      let c = 0, a = 0
      for (const j of jobs) j.done(j.author !== undefined ? r.authors[a++] : r.books[c++])
    } catch {
      backup()
      for (const j of jobs) j.done(local(j))
    }
  }
  const ask = (job) => spare ? local(job)
    : new Promise((done) => { queue.push({ ...job, done }); if (queue.length >= 64) { clearTimeout(timer); flush() } else timer ||= setTimeout(flush, wait) })
  return {
    remote: true,
    match: (own, whole = []) => ask({ own, whole }),
    isAuthor: (author) => ask({ author }),
  }
}
