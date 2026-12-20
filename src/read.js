// The whole chain: photo -> spines -> text -> books. Runs in a browser, in worker.js, and in Node, in bench/.
import { centre, find, size, strip, turned } from './find.js'
import { cut, fold, folder, line, NOTHING, verdict } from './match.js'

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

// Grow along the baseline independently of the vertical margins. This
// gives clipped letters room without picking up print from the next spine.
export function extend(q, amount) {
  const [l, h] = size(q)
  return q.map((v, i) => v + (i < 2 || i >= 6 ? -1 : 1) * amount * h / l * (q[2 + i % 2] - q[i % 2]))
}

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
    const guess = way ?? (spine.cover ? null : habit(img))
    if (guess !== null) l = { ...await one(models, img, guess ? turned(q) : q), up: guess }
    // A publisher may set the author or subtitle across the spine. It need not
    // share the title's orientation, even on a very uniform shelf.
    const across = Math.abs((q[2] - q[0]) * (spine.q[2] - spine.q[0]) + (q[3] - q[1]) * (spine.q[3] - spine.q[1])) < 0.5 * size(q)[0] * size(spine.q)[0]
    if (!l || l.conf < (across ? -0.035 : way === null ? -0.15 : -0.5)) {
      const a = l && !guess ? l : await one(models, img, q), b = l && guess ? l : await one(models, img, turned(q)), up = b.conf > a.conf
      l = { ...(up ? b : a), up }
    }
    if (way === null && l.conf > -0.5 && l.text.length > 3) {
      way = l.up
      if (!spine.cover) learn(img, way)
    }
    lines.push(l)
    // A long decorative streak can be grouped with a real title.
    // Stop only if the longest remaining marks are small as well.
    if (!spine.found && l.conf < -0.8 && size(q)[0] < 0.09 * Math.max(img.w, img.h)) break
  }
  return { lines, way }
}

// Badly read lines again: other margins, then as two rows of print taken for one. more: other readings of the same print.
async function slow(models, img, { lines, way }) {
  const out = [], more = [], long = Math.max(img.w, img.h)
  for (let l of lines) {
    const q = l.q, [len, h] = size(q) // already the right way up
    if (len < 0.028 * long || (l.conf < -1.6 && letters(l) < 3)) { out.push(l); continue }
    if (l.conf < -0.035 && l.conf > -0.55 && len > 2.5 * h && len >= 0.04 * long) {
      const wide = await one(models, img, extend(q, 0.93), -0.03)
      const gained = letters(wide) - letters(l)
      const better = wide.conf > l.conf + 0.035 || (gained >= 2 && wide.conf > l.conf - 0.05)
      if (better && wide.conf > -0.18 && gained >= 0 && (l.conf < -0.1 || wide.text.includes(l.text) || gained >= 2)) {
        more.push(l)
        l = { ...wide, up: l.up }
      }
    }
    if (l.conf < -0.35 && len > 2 * h) {
      const b = await one(models, img, q, LOOK), better = b.conf > l.conf + 0.05, rest = better ? l : b
      if (rest.conf > -0.9 && letters(rest) > 3) more.push(rest)
      if (better) l = b
    }
    if (l.conf < -0.15 && len < 9 * h && h >= 12 && len >= 0.04 * long) {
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
  if (l >= 3 * t) for (const pad of BANDS) for (const Q of way === null ? [q, turned(q)] : [way ? turned(q) : q]) {
    const r = await one(models, img, Q, pad)
    if (letters(r) > 4 && r.conf > -0.9) out.push(r)
    if (letters(r) >= 12 && r.conf > -0.035) return out
  }
  return out
}

// A strong centre can stop just short of the first word. Read the leading
// half separately, extending along the book without picking up adjacent rows.
async function leading(models, img, spine, way) {
  const q = way ? turned(spine.q) : spine.q, [l, h] = size(q)
  if (way === null || l < 3.5 * h) return []
  const point = (u, v) => [0, 1].map((i) => q[i] + u * (q[2 + i] - q[i]) + v * (q[6 + i] - q[i]))
  const a = -1.6 * h / l, b = 0.58, out = []
  for (const p of [0, 0.26]) {
    const crop = [...point(a, p), ...point(b, p), ...point(b, 1 - p), ...point(a, 1 - p)]
    const r = await one(models, img, crop, 0)
    if (letters(r) >= 3 && r.conf > -0.15) out.push(r)
  }
  return out
}

const identify = async (catalogue, lines, more) => { const r = await catalogue.match(lines, more); return { ...verdict(r), others: r.slice(0, 6), lines } }
const ALSO = 0.3 // part of the print left unexplained by the book found, above which the print may hold a second book
// Two books taken for one spine: their print reads as one line. Each cut of a long line is tried, and a book is looked for on both sides.
async function two(catalogue, r, spine) {
  const w = r.book, own = r.lines
  if (spine.cover || !w || w.left < ALSO || !catalogue.match) return r
  // Two copies side by side can share an outline. Only count a second copy
  // if each half independently identifies the same title AND surname.
  if (spine.found && w.author && w.cl < 0.4 && own.length >= 4) {
    const q = spine.q, [x, y] = centre(q), [l, h] = size(q)
    const groups = [[], []]
    for (const line of own) {
      const [u, v] = centre(line.q)
      const d = ((v - y) * (q[2] - q[0]) - (u - x) * (q[3] - q[1])) / l
      if (Math.abs(d) > 0.1 * h && letters(line) >= 4) groups[+(d > 0)].push(line)
    }
    const surname = fold(w.author).split(' ').at(-1)
    if (surname.length >= 4 && groups.every((g) => g.length >= 2 && g.some((line) => line.text.split(' ').includes(surname)))) {
      const pair = await Promise.all(groups.map(async (g) => verdict(await catalogue.match(g))))
      if (pair.every((p) => p.sure && p.book.isbn === w.isbn)) return { ...r, ...pair[0], also: pair[1] }
    }
  }
  let best = null
  for (let j = 0; j < own.length; j++) {
    const l = own[j]
    if (!l.at || l.text.split(' ').length < 3) continue
    for (let i = l.text.indexOf(' '); i > 0; i = l.text.indexOf(' ', i + 1)) {
      const [a, b] = cut(l, i), rest = own.filter((_, k) => k !== j)
      if (a.text.replace(/ /g, '').length < 4 || b.text.replace(/ /g, '').length < 4) continue
      // Test the suffix first. Most are subtitles or publishers, so we can
      // usually skip the more expensive search over all the remaining lines.
      const y = verdict(await catalogue.match([b]))
      if (!y.book || (!y.sure && (y.book.s < 30 || y.book.ct > 0.8 || y.book.left > 0.4))) continue
      const x = verdict(await catalogue.match([a, ...rest]))
      if (!x.book || x.book.isbn === y.book.isbn) continue
      if (r.sure && !x.sure && x.book.s < 30) continue
      const s = x.book.s + y.book.s
      if (s > w.s + 4 && (!best || s > best.s)) best = { s, x, y: { ...y, sure: y.sure && !y.book.moved && fold(y.book.title).length > 12 } } // half a line is little to go on
    }
  }
  if (best) return { ...r, ...best.x, also: best.y }
  // Or another well read title of the list fits the part left over: "cloud computing in easy steps internet for seniors".
  const mine = new Set(fold(w.title).split(' ')), print = own.reduce((a, l) => a + l.text.replace(/ /g, '').length, 0)
  const z = r.others.find((z) => fold(z.title) !== fold(w.title) && z.ct < 0.3 && z.s > 28 && (z.s > 0.5 * w.s || z.ct < 0.1) && ((u) => u >= 6 && w.left * print >= 0.8 * u)(fold(z.title).split(' ').filter((x) => !mine.has(x)).join('').length))
  return z ? { ...r, also: { book: z, sure: false } } : r
}

// A partly hidden title can leave its first letter after the author and
// the last letters on the far side of the obstruction. Only suggest a
// candidate when both ends agree, in addition to the complete author.
export function interrupted(book, lines) {
  if (!book || book.cl > 0.4 || book.ct > 2.4 || book.s < 25) return false
  const name = fold(book.author), t = fold(book.title).replaceAll(' ', '')
  if (name.length < 8 || !name.includes(' ') || t.length < 9) return false
  const visible = lines.filter((l) => l.conf > -0.15)
  return visible.some((l) => l.text.startsWith(name + ' ') && l.text.length > name.length + 1 && t.startsWith(l.text.slice(name.length + 1).replaceAll(' ', '')) &&
    visible.some((last) => last !== l && letters(last) >= 4 && t.endsWith(last.text.replaceAll(' ', ''))))
}

// On small print the detector can merge adjacent rows or read a short word
// upside down. Recheck a narrower strip. Overlapping readings go into extra,
// never into the count of independent letters on the spine.
async function retry(models, catalogue, img, spine, first, choice) {
  const { q } = spine, [length, height] = size(q)
  if (choice.sure || choice.also || length < 70 || length > 650 || length < 3 * height) return
  const best = choice.others[0]
  if (!choice.book && interrupted(best, first.lines)) return { ...choice, book: best, sure: false }
  if (choice.book && choice.book.ct < 1) return
  const lines = first.lines.filter((l) => size(l.q)[0] >= 34 && size(l.q)[0] >= 1.8 * size(l.q)[1])
  if (!lines.length) return
  const extra = [], add = async (q, pad) => {
    const l = await one(models, img, q, pad)
    if (letters(l) >= 4 && l.conf > -0.9) extra.push(l)
  }
  const up = habit(img) ?? first.way ?? false
  // Spend another catalogue lookup only when we have author evidence or a
  // suspiciously short reading that might be upside down.
  const short = lines.length === 1 && letters(lines[0]) <= size(lines[0].q)[0] / size(lines[0].q)[1]
  if (!short && !choice.others.some((w) => w.cl < 0.6 && w.s > 22)) return
  if (lines.every((l) => letters(l) < 3)) return
  for (const l of lines.slice(0, 3)) {
    const [len, h] = size(l.q)
    if (h > 40 || (l.conf > -0.1 && len < 2.5 * h)) continue
    const Q = l.up !== up ? turned(l.q) : l.q
    if (l.conf < -0.12 || l.up !== up || letters(l) < 6) await add(Q, -0.19)
    if (lines.length === 1 && l.up === up && letters(l) <= len / h && len >= 5 * h)
      await add(turned(l.q), -0.19)
    if (h >= 20 && l.conf < -0.3 && len < 6 * h) {
      await add(band(Q, 0, 0.5), 0.04)
      await add(band(Q, 0.5, 1), 0.04)
    }
  }
  if (height >= 24) await add(up ? turned(q) : q, -0.365)
  if (!extra.length) return
  const ranked = await catalogue.match(lines, extra), w = ranked[0]
  if (!w) return
  const show = (book) => ({ ...choice, book, sure: false, others: ranked.slice(0, 6) })
  if (verdict(ranked).book && w.cl < 0.55 && w.ct < 0.85 && w.s >= 28 && (!choice.book || w.s > choice.book.s + 4)) return show(w)
  // Two readings agree on a surname and a title. Require a
  // separate line of print as well, so an author alone can't pick the book.
  if (!choice.book && best?.isbn === w.isbn && best.cl < 0.4 && w.cl < 0.4 && w.s >= 30 && w.ct < 1.4 &&
      lines.length >= 2 && w.s > (ranked[1]?.s ?? 0) + 4) return show(w)
}

// OCR starts with the longest line to learn the orientation. Restore top-to-bottom
// order for labels printed as a stack of short rows across the spine.
export function readingOrder(lines, spine) {
  const first = lines.find((l) => l.text && l.conf > -0.3)
  if (!first || !spine.found || lines.length < 2) return lines
  const p = spine.q, q = first.q, [l] = size(q)
  const ux = (q[2] - q[0]) / l, uy = (q[3] - q[1]) / l
  if (Math.abs(ux * (p[2] - p[0]) + uy * (p[3] - p[1])) > 0.3 * size(p)[0]) return lines
  const row = ({ q }) => { const [x, y] = centre(q); return y * ux - x * uy }
  return lines.slice().sort((a, b) => row(a) - row(b))
}

// One spine, from its picture to its book. The first answer comes fast. When it is not sure, "next" looks again, which takes
// three times longer and seldom finds a sure book: the caller shows what it has before.
export async function recognise(models, catalogue, img, spine) {
  const first = await quick(models, img, spine), answer = (r, next) => ({ ...r, cover: !!spine.cover, next, text: readingOrder(r.lines, spine).map((l) => l.text).filter(Boolean).join(' '),
    hint: r.lines.filter((l) => l.conf > -0.25 && letters(l) > 5).sort((a, b) => letters(b) - letters(a))[0]?.text || '' }) // the line read best, to search with
  const r = await two(catalogue, await identify(catalogue, first.lines), spine)
  if (r.sure || (!spine.found && !first.lines.some((l) => letters(l) > 3 && l.conf > -0.7))) return answer(r)
  return answer(r, async () => {
    const { lines, more } = await slow(models, img, first)
    const unchanged = !more.length && lines.length === first.lines.length && lines.every((l, i) => l === first.lines[i])
    const b = unchanged ? r : await two(catalogue, await identify(catalogue, lines, more), spine)
    const best = b.sure || !r.book || b.others[0]?.s > r.others[0].s ? b : r
    // A gap in the text map can cut a word in two. Read across it if the ends line up.
    if (!spine.found && !best.book) for (const a of lines) for (const b of lines) {
      if (a === b || a.conf < -0.25 || b.conf < -0.25 || letters(a) + letters(b) < 12) continue
      const p = a.q, q = b.q, h = size(p)[1]
      if (Math.abs(size(q)[1] - h) > 0.2 * h || Math.hypot(p[2] - q[0], p[3] - q[1]) > 1.5 * h || Math.hypot(p[4] - q[6], p[5] - q[7]) > 1.5 * h) continue
      const l = await one(models, img, [...p.slice(0, 2), ...q.slice(2, 6), ...p.slice(6)])
      if (l.conf > -0.25 && letters(l) > letters(a) + letters(b)) return answer(await identify(catalogue, [l, ...lines.filter((x) => x !== a && x !== b)]))
    }
    if (best.sure || best.also || !spine.found || size(spine.q)[0] < 3 * size(spine.q)[1]) return answer(best)
    const longest = best.lines.reduce((n, l) => l.conf > -0.3 ? Math.max(n, letters(l)) : n, 0)
    const unreadable = !best.book && longest < 5
    // A row of widely spaced letters may be detected as many tiny lines.
    // In text-only mode the full spine is useful only for short fragments.
    if (catalogue === NOTHING && longest >= 10) return answer(best)
    return answer(best, async () => {
      const extra = await whole(models, img, spine, first.way)
      const c = extra.length ? await identify(catalogue, lines, [...more, ...extra]) : best
      const choice = c.sure || !best.book || (c.book && c.book.ct < 0.8 && c.book.s > best.book.s + 6) ? c : best
      if (choice.sure) return answer(choice)
      if (catalogue !== NOTHING) {
        const revised = await retry(models, catalogue, img, spine, first, choice)
        if (revised) return answer(revised)
      }
      if (unreadable || catalogue === NOTHING) {
        const clear = extra.find((l) => letters(l) >= Math.max(7, 2 * longest) && l.conf > -0.12)
        if (clear) return answer(await identify(catalogue, [clear]))
        if (!unreadable) return answer(best)
      }
      if (!choice.book || choice.book.ct > 1) {
        const prefix = await leading(models, img, spine, first.way)
        for (const l of prefix) {
          if (lines.some((v) => v.text.includes(l.text))) continue
          // The new reading overlaps existing lines. It can support a candidate
          // but never count twice towards the amount of print explained.
          if (catalogue === NOTHING) {
            if (l.conf > -0.07 && letters(l) >= 6) return answer(await identify(catalogue, [l, ...lines]))
            continue
          }
          const ranked = await catalogue.match(lines, [l]), hit = verdict(ranked)
          if (hit.sure) return answer({ ...hit, lines, others: ranked.slice(0, 6) })
          // Clutter elsewhere can hide a perfectly legible title. Accept a
          // crop's own candidate only for an exact prefix or surname support.
          const solo = verdict(await catalogue.match([l])).book
          if (!solo) continue
          const book = ranked.find((w) => w.isbn === solo.isbn)
          if (!book) continue
          const title = fold(book.title)
          const exact = title.length >= 8 && (l.text + ' ').startsWith(title + ' ')
          if (exact || (book.cl < 0.8 && book.ct < 0.55)) {
            return answer({ book, sure: false, lines, others: [book, ...ranked.filter((w) => w !== book).slice(0, 5)] })
          }
        }
      }
      return answer(choice)
    })
  })
}
