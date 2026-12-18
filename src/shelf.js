// Resolve competing readings after all spines have had their second look.
// Keep the original indices and OCR text so the browser can update its overlays.
import { centre, size } from './find.js'
import { fold, verdict } from './match.js'

// Measure separation in the coordinate system of the longer box. Two parallel
// neighbours can carry identical titles, so centre distance alone isn't enough.
function aligned(a, b, overlap) {
  if (size(a)[0] < size(b)[0]) return aligned(b, a, overlap)
  const [l, h] = size(a), [L, H] = size(b)
  const ux = (a[2] - a[0]) / l, uy = (a[3] - a[1]) / l
  if (Math.abs(ux * (b[2] - b[0]) + uy * (b[3] - b[1])) < 0.97 * L) return false
  const [x, y] = centre(a), [X, Y] = centre(b)
  const across = Math.abs((X - x) * uy - (Y - y) * ux)
  const gap = Math.abs((X - x) * ux + (Y - y) * uy) - (l + L) / 2
  return overlap ? across < 0.35 * Math.max(h, H) && gap < -0.5 * L
    : across < 0.55 * Math.max(h, H) && gap < Math.max(l, 4 * h)
}

// Two volumes with the same title may be shelved together. If the number
// is visible on just one of them, suggest the remaining volume on the other.
// Never confirm a number by elimination: libraries can have duplicate copies.
function otherVolume(r, results) {
  const [a, b, next] = r.others
  if (!r.found || !a?.volume || !b?.volume || a.volume === b.volume || a.title !== b.title ||
      !a.author || a.author !== b.author || (next && next.s > b.s - 3)) return null
  if ([a, b].some((w) => w.vol > 0 || w.ct > 0.1 || w.cl > 0.4)) return null
  const seen = new Set()
  for (const other of results) {
    const w = other.book
    if (!other.sure || !other.found || w?.vol <= 0 || w?.title !== a.title || w.author !== a.author) continue
    const [x, y] = centre(r.q), [X, Y] = centre(other.q)
    if (Math.hypot(X - x, Y - y) < 2 * Math.max(size(r.q)[1], size(other.q)[1]) && !aligned(r.q, other.q, true)) seen.add(w.volume)
  }
  if (seen.has(a.volume) === seen.has(b.volume)) return null
  return seen.has(a.volume) ? b : a
}

async function weakMatch(catalogue, r) {
  const w = r.book, title = fold(w.title), n = title.replaceAll(' ', '').length
  const printed = r.lines.some((l) => l.text === title && l.conf > -0.25)
  let conflict = false
  if (w.cl > 1.1) for (const l of r.lines) if (l.conf > -0.15 && l.text !== title && l.text.includes(' ') && await catalogue.isAuthor?.(l.text)) { conflict = true; break }
  if (conflict) return true
  const words = title.split(' ')
  // A low score can still be explained by a long subtitle, provided the
  // title itself appears on its own line(s).
  if (w.s < 0 && !printed && !words.every((word) => r.lines.some((l) => l.text === word))) return true
  if (w.ct > 0.9 && w.cl > 1.1 && !words.some((word) => word.length >= 4 && r.text.includes(word))) return true
  if (w.s < 18 && w.ct > 0.6 && n < 10) return true
  if (w.ca <= 1.1) return false
  if (w.left > 0.6 && !printed && w.ct > 0 && n < 16 && !words.some((word) => word.length >= 4 && r.lines.some((l) => l.text === word))) return true
  if (n < 7 && !(printed && r.found)) return true
  if (!r.found && w.ct > 0.6 && n > r.text.length * 1.4) return true
  if (w.left > 0.6 && w.ct > 0 && n < 12 && !printed) return true
  return w.s < 18 && w.ct > 0.6 && w.left > 0
}

// A surname alone can put a book on the shortlist even when the title ended up
// outside the spine. Require a whole title (or main title) on the other piece.
export async function reconcile(catalogue, results) {
  const out = results.slice(), pairs = []
  const loose = results.filter((r) => !r.sure && !r.also && r.text?.length >= 4)
  for (const author of loose) {
    for (const w of author.others) {
      if (w.cl > 0.4 || !w.author) continue
      const title = fold(w.title.split(':', 1)[0])
      if (title.length < 5) continue
      for (const part of loose) {
        if (part === author || (part.found && author.found) || !part.lines.some((l) => l.text === title && l.conf > -0.3)) continue
        if (!aligned(part.q, author.q, false)) continue
        const lines = [...part.lines, ...author.lines], ranked = await catalogue.match(lines)
        const hit = verdict(ranked)
        if (hit.book?.isbn !== w.isbn || hit.book.s < 24) continue
        if ([part, author].some((r) => r.book && r.book.s >= hit.book.s)) continue
        pairs.push({ part, author, hit, others: ranked.slice(0, 6) })
      }
    }
  }
  // Strongest first. No fragment can be used to confirm two unrelated books.
  for (const { part, author, hit, others } of pairs.sort((a, b) => b.hit.book.s - a.hit.book.s)) {
    const i = out.indexOf(part), j = out.indexOf(author)
    if (i < 0 || j < 0) continue
    out[i] = { ...part, ...hit, others }
    out[j] = { ...author, book: null, sure: false }
  }
  for (let i = 0; i < out.length; i++) {
    const r = out[i], w = r.book
    if (!w) {
      if (r !== results[i]) continue
      const book = otherVolume(r, results)
      if (book) out[i] = { ...r, book, sure: false }
      continue
    }
    // Several distinct titles by the same author on one spine may form an
    // omnibus missing from the catalogue. Never confirm a component's ISBN.
    if (r.also) {
      const other = r.also.book
      if (w.author && w.author === other.author && w.title !== other.title && w.left > 0.4) {
        out[i] = { ...r, sure: false, also: { ...r.also, sure: false } }
      }
      continue
    }
    // Keep weak guesses among the alternatives.
    if (!r.sure && await weakMatch(catalogue, r)) {
      out[i] = { ...r, book: null }
      continue
    }
    const duplicate = out.some((other, j) => other.book?.isbn === w.isbn &&
      (other.sure > r.sure || (other.sure === r.sure && (other.book.s > w.s || (other.book.s === w.s && j < i)))) &&
      aligned(r.q, other.q, true))
    if (duplicate) out[i] = { ...r, book: null, sure: false }
  }
  return out
}
