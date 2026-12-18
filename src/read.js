// The whole chain: photo -> spines -> text -> books. Runs in a browser, in worker.js, and in Node, in bench/.
import { find, size, strip, turned } from './find.js'
import { cut, fold, folder, line, verdict } from './match.js'

// small: the photo at the size the finder was trained for. Quads come back in pixels of the full photo, k times bigger.
export async function spines(models, small, k, tick) {
  const up = (q) => q.map((v) => v * k)
  return (await find(models.finder, small, tick, models.opt)).map((s) => ({ ...s, q: up(s.q), lines: s.lines.map(up) }))
}

const LOOK = -0.15 // a tighter cut, tried on badly read lines. More cuts than this one found nothing more.
const BANDS = [-0.1, -0.2, -0.3] // the same for a whole spine
// Part of a line, between two heights from 0 to 1.
const band = (q, a, b) => [0, 1].map((i) => [0, 1].map((c) => [a, b].map((k) => q[2 * i + c] + (q[6 - 2 * i + c] - q[2 * i + c]) * k))).flat(2).reduce((o, v, n) => { o[[0, 6, 1, 7, 2, 4, 3, 5][n]] = v; return o }, [])
const letters = (l) => l.text.replaceAll(' ', '').length

async function one(models, img, q, pad) {
  const to = (models.to ||= folder(models.chars)), L = models.chars.length, s = strip(img, q, pad), p = await models.reader(s.x, [1, 3, 48, s.w])
  return { ...line(p, p.length / L, L, to), q }
}

// Books of one shelf are mostly printed the same way up: that way is tried first, and the other only if it reads badly.
const habit = (img) => { const { up = 0, down = 0 } = img.ways || {}; return up + down < 4 ? null : up > 4 * down ? true : down > 4 * up ? false : null }
const learn = (img, way) => { (img.ways ||= { up: 0, down: 0 })[way ? 'up' : 'down']++ }

// Reads each line once. The longest one tells which way up the spine is printed, the others follow unless they read badly.
async function quick(models, img, spine) {
  const lines = []
  let way = null
  for (const q of spine.lines.filter((q) => size(q)[0] > 1.6 * size(q)[1]).sort((a, b) => size(b)[0] - size(a)[0])) { // the rest are logos and specks
    let l
    const guess = way ?? habit(img)
    if (guess !== null) l = { ...await one(models, img, guess ? turned(q) : q), up: guess }
    if (!l || l.conf < (way === null ? -0.25 : -0.5)) {
      const a = l && !guess ? l : await one(models, img, q), b = l && guess ? l : await one(models, img, turned(q)), up = b.conf > a.conf
      l = { ...(up ? b : a), up }
    }
    if (way === null && l.conf > -0.5 && l.text.length > 3) learn(img, way = l.up)
    lines.push(l)
    if (!spine.found && l.conf < -0.8) break // wood grain, shadows: no outline, and its longest line says nothing
  }
  return { lines, way }
}

// Badly read lines again: other margins, then as two rows of print taken for one. more: other readings of the same print.
async function slow(models, img, { lines, way }) {
  const out = [], more = []
  for (let l of lines) {
    const q = l.q, [len, h] = size(q) // already the right way up
    if (l.conf < -1.6 && letters(l) < 3) { out.push(l); continue } // no print there
    if (l.conf < -0.35 && len > 2 * h) {
      const b = await one(models, img, q, LOOK), better = b.conf > l.conf + 0.05, rest = better ? l : b
      if (rest.conf > -0.9 && letters(rest) > 3) more.push(rest)
      if (better) l = b
    }
    if (l.conf < -0.15 && len < 9 * h && h >= 12) {
      let two = null, half = null
      for (const Q of way === null ? [q, turned(q)] : [q]) {
        const pair = [await one(models, img, band(Q, 0, 0.52), 0.04), await one(models, img, band(Q, 0.48, 1), 0.04)], conf = Math.min(pair[0].conf, pair[1].conf)
        if (pair.every((x) => letters(x) > 3) && (!two || conf > two.conf)) two = { pair, conf }
        for (const x of pair) if (x.conf > Math.max(-0.5, l.conf + 0.3, half?.conf ?? -9) && letters(x) > 4) half = x
      }
      if (two && two.conf > -0.75 && letters(two.pair[0]) + letters(two.pair[1]) > 1.3 * letters(l)) { out.push(...two.pair); continue }
      if (half) l = half
    }
    out.push(l)
  }
  return { lines: out, more }
}

// The whole spine read in one go, both ways up, at several heights.
async function whole(models, img, { q }, way) {
  const out = [], [l, t] = size(q)
  if (l >= 3 * t) for (const pad of BANDS) for (const Q of way === null ? [q, turned(q)] : [way ? turned(q) : q]) { const r = await one(models, img, Q, pad); if (letters(r) > 4 && r.conf > -0.9) out.push(r) }
  return out
}

const identify = (catalogue, lines, more) => { const r = catalogue.match(lines, more); return { ...verdict(r), others: r.slice(0, 6), lines } }
const ALSO = 0.3 // part of the print left unexplained by the book found, above which the print may hold a second book
// Two books taken for one spine: their print reads as one line. Each cut of a long line is tried, and a book is looked for on both sides.
function two(catalogue, r) {
  const w = r.book, own = r.lines
  if (!w || w.left < ALSO || !catalogue.match) return r
  let best = null
  for (let j = 0; j < own.length; j++) {
    const l = own[j]
    if (!l.at || l.text.split(' ').length < 3) continue
    for (let i = l.text.indexOf(' '); i > 0; i = l.text.indexOf(' ', i + 1)) {
      const [a, b] = cut(l, i), rest = own.filter((_, k) => k !== j)
      if (a.text.replace(/ /g, '').length < 4 || b.text.replace(/ /g, '').length < 4) continue
      const x = verdict(catalogue.match([a, ...rest])), y = verdict(catalogue.match([b]))
      if (!x.book || !y.book || x.book.isbn === y.book.isbn) continue
      const s = x.book.s + y.book.s
      if (s > w.s + 4 && (!best || s > best.s)) best = { s, x, y: { ...y, sure: y.sure && !y.book.moved && fold(y.book.title).length > 12 } } // half a line is little to go on
    }
  }
  if (best) return { ...r, ...best.x, also: best.y }
  // Or another well read title of the list fits the part left over: "cloud computing in easy steps internet for seniors".
  const mine = new Set(fold(w.title).split(' ')), print = own.reduce((a, l) => a + l.text.replace(/ /g, '').length, 0)
  const z = r.others.find((z) => fold(z.title) !== fold(w.title) && z.ct < 0.3 && z.s > 15 && (z.s > 0.5 * w.s || z.ct < 0.1) && ((u) => u >= 6 && w.left * print >= 0.8 * u)(fold(z.title).split(' ').filter((x) => !mine.has(x)).join('').length))
  return z ? { ...r, also: { book: z, sure: false } } : r
}

// One spine, from its picture to its book. The first answer comes fast. When it is not sure, "next" looks again, which takes
// three times longer and seldom finds a sure book: the caller shows what it has before.
export async function recognise(models, catalogue, img, spine) {
  const first = await quick(models, img, spine), answer = (r, next) => ({ ...r, next, text: r.lines.map((l) => l.text).filter(Boolean).join(' '),
    hint: r.lines.filter((l) => l.conf > -0.25 && letters(l) > 5).sort((a, b) => letters(b) - letters(a))[0]?.text || '' }) // the line read best, to search with
  const r = two(catalogue, identify(catalogue, first.lines))
  if (r.sure || (!spine.found && !first.lines.some((l) => letters(l) > 3 && l.conf > -0.7))) return answer(r)
  return answer(r, async () => {
    const { lines, more } = await slow(models, img, first), b = two(catalogue, identify(catalogue, lines, more)), best = b.sure || !r.book || b.others[0]?.s > r.others[0].s ? b : r
    // A gap in the text map can cut a word in two. Read across it if the ends line up.
    if (!spine.found && !best.book) for (const a of lines) for (const b of lines) {
      if (a === b || a.conf < -0.25 || b.conf < -0.25 || letters(a) + letters(b) < 12) continue
      const p = a.q, q = b.q, h = size(p)[1]
      if (Math.abs(size(q)[1] - h) > 0.2 * h || Math.hypot(p[2] - q[0], p[3] - q[1]) > 1.5 * h || Math.hypot(p[4] - q[6], p[5] - q[7]) > 1.5 * h) continue
      const l = await one(models, img, [...p.slice(0, 2), ...q.slice(2, 6), ...p.slice(6)])
      if (l.conf > -0.25 && letters(l) > letters(a) + letters(b)) return answer(identify(catalogue, [l, ...lines.filter((x) => x !== a && x !== b)]))
    }
    if (best.sure || !spine.found || !first.lines.some((l) => letters(l) > 3 && l.conf > -1.2)) return answer(best)
    return answer(best, async () => {
      const c = identify(catalogue, lines, [...more, ...await whole(models, img, spine, first.way)])
      return answer(c.sure || !best.book ? c : best)
    })
  })
}
