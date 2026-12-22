// Finds book spines and their text lines in a photo. Images are { data: RGBA bytes, w, h }. Quads are [x0,y0, x1,y1, x2,y2, x3,y3].
const MEAN = [0.485, 0.456, 0.406], STD = [0.229, 0.224, 0.225], SHRINK = 0.25, SPINE = 0.75, TILE = 1184, OVER = 160

// Spine outlines are grown a little less than the shape of the map implies: they then fit the books more closely (measured on 41 training photos kept aside).
const GROW = (t) => t * SPINE

// Few tiles, just large enough: a photo makes four, one for each worker, so that none waits for a second round.
const cut = (len) => {
  if (len <= TILE) return [len, [0]]
  const n = Math.ceil((len - OVER) / (TILE - OVER)), side = Math.min(TILE, Math.ceil((len + (n - 1) * OVER) / n / 32) * 32)
  return [side, Array.from({ length: n }, (_, i) => Math.round((i * (len - side)) / (n - 1) / 32) * 32)]
}

// Probability maps at half size: thin middle of spines, whole spines, thin middle of text lines.
export async function heat(run, img, tick) {
  const { data, w, h } = img, W = Math.ceil(w / 32) * 32, H = Math.ceil(h / 32) * 32, mw = W / 2, mh = H / 2
  const out = [0, 1, 2].map(() => new Float32Array(mw * mh)), weight = new Float32Array(mw * mh)
  const [tw, xs] = cut(W), [th, ys] = cut(H)
  let done = 0
  await Promise.all(ys.flatMap((y0) => xs.map(async (x0) => {
    const n = tw * th, x = new Float32Array(3 * n)
    for (let y = 0, i = 0; y < th; y++) {
      const row = Math.min(h - 1, y0 + y) * w
      for (let j = 0; j < tw; j++, i++) {
        const p = (row + Math.min(w - 1, x0 + j)) * 4
        for (let c = 0; c < 3; c++) x[c * n + i] = (data[p + c] / 255 - MEAN[c]) / STD[c]
      }
    }
    const y = await run(x, [1, 3, th, tw]), a = th / 2, b = tw / 2
    for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { // tiles fade into each other
      const g = Math.min(60, i + 1, j + 1, a - i, b - j), o = (y0 / 2 + i) * mw + x0 / 2 + j
      for (let c = 0; c < 3; c++) out[c][o] += y[(c * a + i) * b + j] * g
      weight[o] += g
    }
    tick?.(++done / (xs.length * ys.length))
  })))
  for (const m of out) for (let i = 0; i < m.length; i++) m[i] /= weight[i]
  return { maps: out, w: mw, h: mh }
}

// Smallest rectangle around points: centre, direction of one side, size along and across it.
function minRect(pts) {
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const half = (ps) => { const s = []; for (const p of ps) { while (s.length > 1 && cross(s.at(-2), s.at(-1), p) <= 0) s.pop(); s.push(p) } s.pop(); return s }
  const hull = pts.length > 2 ? [...half(pts), ...half(pts.slice().reverse())] : pts
  let best = null
  for (let i = 0; i < hull.length; i++) {
    const a = hull[i], b = hull[(i + 1) % hull.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l || (l === 1 && a === b ? 1 : 0), uy = (b[1] - a[1]) / l
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9
    for (const [x, y] of hull) { const u = x * ux + y * uy, v = y * ux - x * uy; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v) }
    const area = (u1 - u0 + 1) * (v1 - v0 + 1)
    if (!best || area < best.area) { const u = (u0 + u1) / 2, v = (v0 + v1) / 2; best = { area, cx: u * ux - v * uy, cy: u * uy + v * ux, ux, uy, bw: u1 - u0, bh: v1 - v0 } }
  }
  return best
}

// Corners so that the first side is the long one, read left to right or bottom to top.
export function order(q) {
  const P = [0, 1, 2, 3].map((i) => [q[2 * i], q[2 * i + 1]]), cx = P.reduce((a, p) => a + p[0], 0) / 4, cy = P.reduce((a, p) => a + p[1], 0) / 4
  P.sort((a, b) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx))
  const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
  if (len(P[0], P[1]) < len(P[1], P[2])) P.push(P.shift())
  const dx = P[1][0] - P[0][0], dy = P[1][1] - P[0][1]
  if (Math.abs(dy) > Math.abs(dx) ? dy > 0 : dx < 0) P.push(P.shift(), P.shift())
  return P.flat()
}

// Connected areas of the map -> full rectangles in photo pixels (the middle grown back).
// cut: areas that fill less of their rectangle than this are lines of print joined end to end or by bridges; they are traced apart.
export function quads({ w, h }, m, thr, least, grow = (t) => t / (1 - 2 * SHRINK) - t, cut = 0) {
  const seen = new Uint8Array(w * h), stack = new Int32Array(w * h), out = []
  const box = (pts, n, sum) => {
    const r = minRect(pts), bw = r.bw + 1, bh = r.bh + 1, g = grow(Math.min(bw, bh), Math.max(bw, bh))
    const a = (bw + g), b = (bh + g), cx = (r.cx + 0.5) * 2, cy = (r.cy + 0.5) * 2, q = []
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) q.push(cx + i * a * r.ux - j * b * r.uy, cy + i * a * r.uy + j * b * r.ux)
    return { q: order(q), conf: sum / n, fill: n / (bw * bh) }
  }
  for (let s = 0; s < w * h; s++) {
    if (seen[s] || m[s] <= thr) continue
    let n = 0, top = 0, sum = 0
    const edge = [], all = []
    stack[top++] = s; seen[s] = 1
    while (top) {
      const i = stack[--top], x = i % w, y = (i / w) | 0
      let inner = 0
      n++; sum += m[i]
      if (cut) all.push(i)
      for (let d = 0; d < 4; d++) {
        const X = x + (d === 0) - (d === 1), Y = y + (d === 2) - (d === 3)
        if (X < 0 || Y < 0 || X >= w || Y >= h) continue
        const j = Y * w + X
        if (m[j] <= thr) continue
        inner++
        if (!seen[j]) { seen[j] = 1; stack[top++] = j }
      }
      if (inner < 4) edge.push([x, y])
    }
    if (n < least) continue
    const t = box(edge, n, sum)
    if (t.fill >= cut || n < 3 * least) { out.push(t); continue }
    const apart = (px, k) => { // each piece is checked again, along its own direction
      for (const p of trace(px, w)) {
        if (p.length < least) continue
        const b = box(p.map((i) => [i % w, (i / w) | 0]), p.length, p.reduce((a, i) => a + m[i], 0))
        b.fill < cut && k < 3 && p.length < px.length && p.length >= 3 * least ? apart(p, k + 1) : out.push(b)
      }
    }
    apart(all, 0)
  }
  return out
}

// Pixels of one area -> pixels of each line in it. The area is walked along its main direction in steps of 2 pixels; in each step,
// runs across are matched to the line that was closest in the previous steps. A jump across starts another line.
export function trace(px, w) {
  let mx = 0, my = 0
  for (const i of px) { mx += i % w; my += (i / w) | 0 }
  mx /= px.length; my /= px.length
  let xx = 0, xy = 0, yy = 0
  for (const i of px) { const x = (i % w) - mx, y = ((i / w) | 0) - my; xx += x * x; xy += x * y; yy += y * y }
  const a = 0.5 * Math.atan2(2 * xy, xx - yy), ux = Math.cos(a), uy = Math.sin(a)
  const bins = new Map()
  for (const i of px) {
    const x = (i % w) - mx, y = ((i / w) | 0) - my, u = Math.floor((x * ux + y * uy) / 2), v = y * ux - x * uy
    let b = bins.get(u); if (!b) bins.set(u, (b = [])); b.push([v, i])
  }
  const lines = [], live = []
  for (const u of [...bins.keys()].sort((p, q) => p - q)) {
    const col = bins.get(u).sort((p, q) => p[0] - q[0]), runs = []
    for (const [v, i] of col) { const r = runs.at(-1); if (r && v - r.hi <= 1.5) { r.hi = v; r.px.push(i) } else runs.push({ lo: v, hi: v, px: [i] }) }
    for (const r of runs) {
      const c = (r.lo + r.hi) / 2, t = r.hi - r.lo + 1
      let best = null
      for (const l of live) if (u - l.u <= 2 && Math.abs(l.c - c) < Math.max(1.5, 0.35 * Math.max(t, l.t)) && Math.abs(l.t - t) < Math.max(2, 0.35 * l.t) && (!best || Math.abs(l.c - c) < Math.abs(best.c - c))) best = l
      if (best && best.u < u) { best.px.push(...r.px); best.c = 0.7 * best.c + 0.3 * c; best.t = 0.92 * best.t + 0.08 * t; best.u = u }
      else { const l = { c, t, u, px: [...r.px] }; live.push(l); lines.push(l) }
    }
  }
  return lines.map((l) => l.px)
}

export const size = (q) => [Math.hypot(q[2] - q[0], q[3] - q[1]), Math.hypot(q[6] - q[0], q[7] - q[1])] // along, across
export const centre = (q) => [(q[0] + q[4]) / 2, (q[1] + q[5]) / 2]
// How deep a point is inside a quad, negative outside.
function depth(q, x, y) {
  const [l, t] = size(q), [cx, cy] = centre(q), ux = (q[2] - q[0]) / l, uy = (q[3] - q[1]) / l, u = Math.abs((x - cx) * ux + (y - cy) * uy) - l / 2, v = Math.abs((y - cy) * ux - (x - cx) * uy) - t / 2
  return u > 0 && v > 0 ? -Math.hypot(u, v) : -Math.max(u, v)
}

// Text lines that belong to one spine whose outline was missed: same direction, on the same axis, close to each other.
function gather(lines, { gap = 2.5, level = 0.45 } = {}) {
  const groups = []
  for (const l of lines.sort((a, b) => size(b.q)[0] - size(a.q)[0])) {
    const [len, th] = size(l.q), [x, y] = centre(l.q)
    const g = groups.find((ls) => ls.some((k) => {
      const [L, T] = size(k.q), [X, Y] = centre(k.q), ux = (k.q[2] - k.q[0]) / L, uy = (k.q[3] - k.q[1]) / L, vx = (l.q[2] - l.q[0]) / len, vy = (l.q[3] - l.q[1]) / len
      const along = Math.abs((x - X) * ux + (y - Y) * uy) - (L + len) / 2, across = Math.abs((y - Y) * ux - (x - X) * uy)
      return ux * vx + uy * vy > 0.97 && Math.max(T, th) < 3 * Math.min(T, th) && across < level * Math.max(T, th) && along < gap * Math.max(T, th) && along > -0.3 * Math.min(L, len)
    }))
    g ? g.push(l) : groups.push([l])
  }
  return groups
}

// Two copies side by side can share an outline. Look for corresponding
// author lines with separate titles, or two long lines well apart with
// one against the edge. Keep an ordinary title and subtitle together.
export function separatePrint(spine) {
  const { q, lines } = spine, [l, h] = size(q)
  if (lines.length < 2 || l < 3 * h || spine.cover) return [spine]
  const [x, y] = centre(q), u = (q[2] - q[0]) / l, v = (q[3] - q[1]) / l
  const offsets = lines.map((p) => {
    const [X, Y] = centre(p), [L, H] = size(p)
    return { p, x: (X - x) * u + (Y - y) * v, y: (Y - y) * u - (X - x) * v, L, H }
  })
  const aligned = offsets.filter((a) => a.L > 0.15 * l && slant(a.p, q) > 0.98 && a.H > 0.09 * h)
  for (const a of aligned) for (const b of aligned) {
    const gap = b.y - a.y
    if (gap < 0.29 * h || gap < 0.9 * Math.max(a.H, b.H)) continue
    const mid = (a.y + b.y) / 2
    if (aligned.some((c) => Math.abs(c.y - mid) < 0.09 * h)) continue
    const edge = Math.max(-a.y, b.y) > 0.37 * h && gap > 0.48 * h &&
      Math.min(a.L, b.L) > 0.32 * l && Math.max(a.L, b.L) > 0.55 * l && Math.min(a.H, b.H) > 0.19 * h
    const repeated = Math.abs(a.x - b.x) < 0.05 * l && Math.abs(a.L - b.L) < 0.04 * l &&
      [a, b].every((t) => aligned.some((c) => Math.abs(c.y - t.y) < 0.08 * h && Math.abs(c.x - t.x) > 0.27 * l && c.L > 0.25 * l))
    if (!edge && !repeated) continue
    const boundary = q.slice(0, 4).map((z, i) => z + (0.5 * h + mid) * (i % 2 ? u : -v))
    return [
      { ...spine, q: [...q.slice(0, 4), ...boundary.slice(2), ...boundary.slice(0, 2)], lines: offsets.filter((t) => t.y < mid).map((t) => t.p) },
      { ...spine, q: [...boundary, ...q.slice(4)], lines: offsets.filter((t) => t.y >= mid).map((t) => t.p) }
    ]
  }
  return [spine]
}

// Without a book outline, a pair of centred words sometimes belongs
// together across rows. Do not steal long words from a continuous line.
// Keep at most two rows per stack to avoid chaining across the shelf.
export function looseGroups(lines, opt, long) {
  const edges = [], used = new Set(), groups = []
  // Only protect close, substantial continuations. A distant sticker
  // or a short logo along the same baseline can belong to another book.
  const substantial = lines.filter(({ q }) => size(q)[0] >= 0.06 * long && size(q)[0] >= 3 * size(q)[1])
  const continuous = new Set(gather(substantial, { gap: 0.5 }).filter((g) => g.length > 1).flat())
  const candidates = lines.filter((a) => {
    const [l, h] = size(a.q)
    return l > 1.7 * h && l >= 0.04 * long && a.conf >= 0.6 && (l < 0.09 * long || !continuous.has(a))
  })
  for (const [i, a] of candidates.entries()) {
    const [l, h] = size(a.q), { distance } = axis(a.q)
    for (let j = 0; j < i; j++) {
      const b = candidates[j], [L, H] = size(b.q)
      if (slant(a.q, b.q) < 0.98 || Math.max(h, H) > 1.65 * Math.min(h, H)) continue
      const [x, y] = distance(b.q), t = (h + H) / 2
      if (x > 0.28 * Math.max(l, L) || y < 0.6 * t || y > 1.55 * t) continue
      if (Math.max(l, L) > 5 * t && (Math.min(l, L) < 0.09 * long || y > 1.1 * t)) continue
      edges.push({ a, b, cost: x / Math.max(l, L) + y / t })
    }
  }
  for (const { a, b } of edges.sort((a, b) => a.cost - b.cost)) {
    if (used.has(a) || used.has(b)) continue
    used.add(a)
    used.add(b)
    groups.push([a, b])
  }
  return [...groups, ...gather(lines.filter((l) => !used.has(l)), opt)]
}

// One quad around several, in the direction of the first.
function around(qs) {
  const q = qs[0], l = size(q)[0], ux = (q[2] - q[0]) / l, uy = (q[3] - q[1]) / l
  let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9
  for (const p of qs) for (let i = 0; i < 8; i += 2) { const u = p[i] * ux + p[i + 1] * uy, v = p[i + 1] * ux - p[i] * uy; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v) }
  return [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].flatMap(([u, v]) => [u * ux - v * uy, u * uy + v * ux])
}

const slant = (a, b) => { const [l] = size(a), [m] = size(b); return Math.abs(((a[2] - a[0]) * (b[2] - b[0]) + (a[3] - a[1]) * (b[3] - b[1])) / l / m) }
const half = ({ data, w, h }) => {
  const W = w >> 1, H = h >> 1, out = new Uint8ClampedArray(W * H * 4)
  for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++, o += 4) for (let c = 0, i = (2 * y * w + 2 * x) * 4; c < 4; c++, i++) out[o + c] = (data[i] + data[i + 4] + data[i + 4 * w] + data[i + 4 * w + 4]) / 4
  return { data: out, w: W, h: H }
}
const bounds = (q) => [Math.min(q[0], q[2], q[4], q[6]), Math.min(q[1], q[3], q[5], q[7]), Math.max(q[0], q[2], q[4], q[6]), Math.max(q[1], q[3], q[5], q[7])]
// Part of quad a that lies inside quad b, from a grid of points.
function inside(a, b) {
  const A = bounds(a), B = bounds(b)
  if (A[0] > B[2] || B[0] > A[2] || A[1] > B[3] || B[1] > A[3]) return 0
  let n = 0
  for (let i = 0.5; i < 12; i++) for (let j = 0.5; j < 4; j++) { const u = i / 12, v = j / 4; if (depth(b, a[0] + (a[2] - a[0]) * u + (a[6] - a[0]) * v, a[1] + (a[3] - a[1]) * u + (a[7] - a[1]) * v) > 0) n++ }
  return n / 48
}
// Two looks at the photo: small print is found at full size, large titles and thick spines at half size.
function blend(a, b, large) {
  const thin = (t) => size(t.q)[1], out = []
  const B = b.filter((t) => thin(t) >= large), A = a.filter((t) => !B.some((k) => inside(t.q, k.q) > 0.5 && (thin(t) < 0.75 * thin(k) || inside(k.q, t.q) < 0.75 || k.conf > t.conf)))
  out.push(...A, ...B.filter((k) => !A.some((t) => inside(k.q, t.q) > 0.5 || inside(t.q, k.q) > 0.5)))
  return out
}
// Look for distinct centres under a bridge in the spine map.
function separate(m, spines, texts) {
  const cores = quads(m, m.maps[0], 0.98, 60).filter(({ q, fill }) => fill > 0.55 && size(q)[0] > 3.5 * size(q)[1])
  // Two thin neighbours side by side can share an outline. Both must run most of its length.
  spines = spines.flatMap((s) => {
    const [l, h] = size(s.q)
    const inner = cores.filter(({ q }) => depth(s.q, ...centre(q)) > 0 && size(q)[0] > 0.7 * l && size(q)[1] < 0.8 * h && slant(q, s.q) > 0.98)
    return inner.length > 1 ? inner : [s]
  })
  // Adjacent piles can also touch end to end.
  const pairs = []
  for (const a of cores) for (const b of cores) {
    const q = a.q, p = b.q
    if (a === b || slant(p, q) < 0.98) continue
    const [l, h] = size(q), [L, H] = size(p)
    if (Math.min(l, L) < 0.45 * Math.max(l, L)) continue
    const x = (q[2] + q[4]) / 2, y = (q[3] + q[5]) / 2, r = Math.max(h, H)
    if (Math.hypot(x - (p[0] + p[6]) / 2, y - (p[1] + p[7]) / 2) < r) pairs.push({ a, b, x, y, r })
  }
  // One gap could be a break in the middle of a book. Look for another pair meeting nearby.
  const ends = [...new Set(pairs.filter((p) => pairs.some((t) => t.a !== p.a && t.b !== p.b && Math.hypot(t.x - p.x, t.y - p.y) < 3 * p.r)).flatMap(({ a, b }) => [a, b]))]
  const keep = spines.filter(({ q }) => ends.filter(({ q: p }) => depth(q, ...centre(p)) > 0).length < 2)
  // A low-confidence bridge can swallow an entire row. Keep strong centres that
  // have no surviving outline, including isolated books printed across the spine.
  const long = Math.max(m.w, m.h) * 2
  const rescue = cores.filter(({ q }) => {
    const [l, h] = size(q)
    // A partially visible spine needs an aligned text line spanning the core.
    return l > 0.13 * long || (l > 0.1 * long && texts.some(({ q: p }) => {
      const [L, H] = size(p)
      return L > 0.8 * l && L < 1.2 * l && H < h && slant(p, q) > 0.97 && depth(q, ...centre(p)) > 0
    }))
  })
  return [...keep, ...[...new Set([...ends, ...rescue])].filter(({ q }) => !keep.some(({ q: p }) => depth(p, ...centre(q)) > 0))]
}

// A broad, patchy component can be two books joined by a short bridge.
// Average along its length so that the gap survives even where they touch.
function splitPair(m, q) {
  const [l, h] = size(q), [x, y] = centre(q)
  const thick = h / (1 + SPINE)
  if (l < 2 * h || thick < 16) return []
  const ux = (q[2] - q[0]) / l, uy = (q[3] - q[1]) / l
  const point = (u, v) => [x + ux * u - uy * v, y + uy * u + ux * v]
  // Undo the padding in quads(). Sample 41 offsets across the original
  // component. Require two sustained bands separated by a clear trough.
  const length = l - thick * SPINE, bands = []
  let start
  for (let i = 0; i <= 40; i++) {
    let sum = 0
    for (let j = 0; j < 48; j++) {
      const [a, b] = point(length * ((j + 0.5) / 48 - 0.5), thick * (i - 20) / 40)
      if (a >= 0 && b >= 0 && a < 2 * m.w && b < 2 * m.h) sum += m.maps[0][(b >> 1) * m.w + (a >> 1)]
    }
    if (sum / 48 >= 0.55) start ??= i
    else if (start != null) {
      if (i - start >= 4) bands.push([start, i - 1])
      start = null
    }
  }
  if (start != null && 41 - start >= 4) bands.push([start, 40])
  if (bands.length !== 2 || bands[1][0] - bands[0][1] < 4) return []
  const offsets = bands.map(([a, b]) => thick * (a + b - 40) / 80)
  const half = (offsets[1] - offsets[0]) / 2, end = length / 2 + half
  return offsets.map((v) => [...point(-end, v - half), ...point(end, v - half), ...point(end, v + half), ...point(-end, v + half)])
}

// Distances along and across a spine's axis, independent of shelf orientation.
function axis(q) {
  const [l, h] = size(q), [x, y] = centre(q), ux = (q[2] - q[0]) / l, uy = (q[3] - q[1]) / l
  const distance = (p) => {
    const [X, Y] = centre(p)
    return [Math.abs((X - x) * ux + (Y - y) * uy), Math.abs((Y - y) * ux - (X - x) * uy)]
  }
  const narrow = (width) => q.map((a, i) => a + (i < 4 ? 1 : -1) * (h - width) / 2 * (i % 2 ? ux : -uy))
  return { distance, narrow }
}

// A ragged boundary can leave the middle of a book below the usual
// rectangularity threshold. Require its own line of print and a neighbour
// in the same row before giving it a separate outline.
function recover(m, spines, rejected, texts) {
  const added = []
  for (const { q, fill, conf } of rejected) {
    const [l, h] = size(q)
    if (conf < 0.68 || fill < 0.3) continue
    if (fill <= 0.54) {
      const pair = splitPair(m, q)
      if (pair.length && pair.every((p) => !spines.some((s) => depth(s.q, ...centre(p)) > 0) &&
        texts.some((t) => size(t.q)[0] > 0.13 * l && depth(p, ...centre(t.q)) > 0 && slant(t.q, p) > 0.97))) {
        added.push(...pair.map((p) => ({ q: p, fill, conf })))
      }
      continue
    }
    const width = h * fill // estimate mean width from the occupied area
    if (l < 2.5 * h || width < 0.1 * l) continue
    const { distance, narrow } = axis(q)
    if (!texts.some(({ q: p }) => size(p)[0] > 0.28 * l && size(p)[0] < 1.15 * l && slant(p, q) > 0.95 &&
      depth(q, ...centre(p)) > 0 && distance(p)[1] < 0.45 * width)) continue
    let row = false, duplicate = false
    for (const { q: p } of spines) {
      if (slant(p, q) < 0.94) continue
      const [u, v] = distance(p), [L, H] = size(p)
      if (u > 0.36 * (l + L)) continue
      if (v < 0.38 * (width + H * 0.75)) duplicate = true
      else if (L > 0.45 * l && L < 2.4 * l && v < 2.5 * (width + H)) row = true
    }
    if (row && !duplicate) added.push({ q: narrow(width), fill, conf })
  }
  if (!added.length) return spines
  // The original outlines were grown independently. Limit the width on
  // both sides of each new boundary before assigning the text lines.
  const all = spines.concat(added)
  return all.map((s) => {
    const { q } = s, [l, h] = size(q), { distance, narrow } = axis(q)
    let width = h
    for (const neighbour of added.includes(s) ? all : added) {
      const p = neighbour.q
      if (p === q || slant(q, p) < 0.95) continue
      const [u, v] = distance(p), [L, H] = size(p)
      if (u < 0.3 * Math.min(l, L) && v >= 0.4 * h && v > 0.5 * H) width = Math.min(width, v)
    }
    return width === h ? s : { ...s, q: narrow(width) }
  })
}

// A front cover often has its own broad component in the spine map. Look
// for print across that component before discarding oversized outlines.
// This also keeps same-height titles on neighbouring covers out of gather().
function covers(boxes, spines, texts, long) {
  const candidates = []
  for (const { q, fill, conf } of boxes) {
    const [l, h] = size(q)
    if (fill < 0.5 || conf < 0.7 || l < Math.max(100, 0.09 * long) || l > 2.3 * h || Math.abs(q[3] - q[1]) < 0.86 * l) continue
    const { distance, narrow } = axis(q)
    const rows = texts.filter(({ q: p }) => {
      const [L, H] = size(p)
      if (L < 2 * H || L < 0.22 * h || L > 1.06 * h || slant(p, q) > 0.3) return false
      const [u, v] = distance(p)
      return u < 0.45 * l && v < 0.3 * h && v + L / 2 < 0.57 * h
    })
    if (!rows.length) continue
    let blocked = false, neighbour = false, stacked = 0
    for (const { q: p } of spines) {
      const [L, H] = size(p)
      // A horizontal stack can also form a tall block of parallel text.
      if (L > 3 * H && L > 0.55 * h && slant(q, p) < 0.3 && depth(q, ...centre(p)) > 0) stacked++
      if (L < 0.55 * l || L < 3 * H || slant(q, p) < 0.95) continue
      const [u, v] = distance(p)
      if (u > 0.38 * l) continue
      if (v < 0.32 * h) blocked = true
      else if (v < h && L < 1.4 * l) neighbour = true
    }
    if (blocked || stacked >= 2) continue
    const lines = rows.map((t) => t.q).sort((a, b) => size(b)[0] - size(a)[0])
    const [L, H] = size(lines[0])
    if (L < 0.36 * h) continue
    // A lone line needs both a convincing outline and a nearby upright book.
    const title = axis(lines[0])
    const distinct = lines.slice(1).some((p) => slant(lines[0], p) > 0.97 &&
      title.distance(p)[1] > 0.75 * Math.max(H, size(p)[1]))
    if (!distinct && !(neighbour && fill > 0.7 && L > 0.5 * h && H > 0.05 * l)) continue
    const width = Math.min(h, Math.max(0.7 * h, L * 1.05))
    candidates.push({ q: narrow(width), lines, found: true, cover: true })
  }
  // Two overlapping regions claiming the same words may be pieces of one
  // thick spine. Leave those to the normal assignment, never read them twice.
  return candidates.filter((a) => !candidates.some((b) => b !== a && a.lines.some((p) => b.lines.includes(p))))
}

// Lines of print. Two lines of large letters are often joined here and there, like a ladder: across it, the map then dips between two bands.
export function print(m, dip = 0.85) {
  return quads(m, m.maps[2], 0.4, 14, undefined, 0.5).flatMap((t) => rungs(m, t, dip)).filter((t) => Math.min(...size(t.q)) >= 5)
}
function rungs(m, t, dip) {
  const [l, h] = size(t.q), [x, y] = centre(t.q), thick = h / 2, length = l - thick, n = Math.floor(thick / 2) // rows of the map
  if (n < 6 || length < 1.2 * thick) return [t]
  const ux = (t.q[2] - t.q[0]) / l, uy = (t.q[3] - t.q[1]) / l, rows = [], at = (i) => ((i + 0.5) / n - 0.5) * thick
  for (let i = 0; i < n; i++) {
    let sum = 0
    for (let j = 0; j < 48; j++) {
      const u = length * ((j + 0.5) / 48 - 0.5), v = at(i), a = Math.floor(x + ux * u - uy * v), b = Math.floor(y + uy * u + ux * v)
      if (a >= 0 && b >= 0 && a < 2 * m.w && b < 2 * m.h) sum += m.maps[2][(b >> 1) * m.w + (a >> 1)]
    }
    rows.push(sum / 48)
  }
  let cut = -1, low = 1
  for (let i = 2; i < n - 2; i++) {
    const side = Math.min(Math.max(...rows.slice(0, i)), Math.max(...rows.slice(i + 1)))
    if (side >= 0.5 && rows[i] / side < low) { low = rows[i] / side; cut = i }
  }
  if (low > dip) return [t]
  const parts = [[0, cut], [cut + 1, n]].map(([a, b]) => {
    const top = Math.max(...rows.slice(a, b))
    while (rows[a] < top / 2) a++
    while (rows[b - 1] < top / 2) b--
    const w = (b - a) * thick / n, v = (at(a) + at(b - 1)) / 2, L = (length + w) / 2, q = []
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) q.push(x + i * L * ux - (v + j * w) * uy, y + i * L * uy + (v + j * w) * ux)
    return { ...t, q: order(q), w }
  })
  return parts.every((p) => p.w >= 0.18 * thick && length > 1.5 * p.w) ? parts.map(({ w, ...p }) => p) : [t]
}

// -> [{ q, lines: [quad], found, cover? }] for outlines with print and loose text.
export async function find(run, img, tick, opt = {}) {
  const look = async (im, k, tick) => {
    const m = await heat(run, im, tick), up = (l) => l.map((x) => ({ ...x, q: x.q.map((v) => v * k) }))
    const boxes = quads(m, m.maps[0], 0.5, 60, GROW)
    const texts = print(m)
    const spines = separate(m, boxes.filter((s) => s.fill > 0.7), texts)
    return { boxes, texts: up(texts), spines: up(recover(m, spines, boxes.filter((s) => s.fill <= 0.7), texts)) }
  }
  const one = await look(img, 1, tick)
  let { texts, spines } = one
  if (opt.two) {
    const two = await look(half(img), 2)
    if (opt.two & 1) texts = blend(texts, two.texts, opt.large ?? 24)
    if (opt.two & 2) spines = blend(spines, two.spines, opt.wide ?? 50)
  }
  if (opt.texts) texts = await opt.texts(img)
  spines = spines.map((s) => ({ ...s, lines: [] }))
  // Walls and planks are sometimes taken for a giant spine: books of one shelf are never that different in thickness.
  // Counted by area, so that specks do not decide. Outlines that cover less than the print itself say nothing of the shelf.
  const area = (l) => l.reduce((a, x) => a + size(x.q)[0] * size(x.q)[1], 0), thick = spines.filter((s) => size(s.q)[0] > 4 * size(s.q)[1]).sort((a, b) => size(a.q)[1] - size(b.q)[1])
  let usual = 0
  if (thick.length > 5 && area(thick) > 1.5 * area(texts.filter((t) => t.conf > 0.6))) { let left = area(thick) / 2; usual = size(thick.find((s) => (left -= area([s])) <= 0).q)[1] }
  if (usual) spines = spines.filter((s) => size(s.q)[1] < (opt.fat ?? 3.3) * usual)
  opt.seen?.({ texts, spines, usual }) // for bench/
  const faces = covers(one.boxes, spines, texts, Math.max(img.w, img.h))
  const used = new Set(faces.flatMap((f) => f.lines))
  if (faces.length) {
    // Each face replaces its broad detection and any nested outlines.
    spines = spines.filter((s) => !faces.some((f) => {
      const overlap = inside(s.q, f.q)
      return overlap > 0.6 || (overlap >= 0.45 && inside(f.q, s.q) > 0.85)
    }))
    // Drop small details of the illustration and nested captions. A longer
    // neighbouring spine keeps its own text, even when its box overlaps.
    for (const { q } of faces) {
      const [, h] = size(q)
      for (const { q: p } of texts) {
        if (size(p)[0] < 0.95 * h && depth(q, ...centre(p)) > 0.05 * h && inside(p, q) > 0.9) used.add(p)
      }
    }
  }
  const loose = []
  for (const t of texts) {
    if (used.has(t.q)) continue
    const [x, y] = centre(t.q), [l, h] = size(t.q)
    if (usual && h > (opt.tall ?? 1.6) * usual) continue // wood grain, shadows
    let best = null, d = -2
    for (const s of spines) {
      const k = depth(s.q, x, y)
      // Along the spine, or across it if it fits in its thickness.
      if (k > d && (slant(s.q, t.q) > 0.97 || l < 1.15 * size(s.q)[1]) && h < 1.2 * size(s.q)[1]) { d = k; best = s }
    }
    best ? best.lines.push(t.q) : loose.push(t)
  }
  return [...faces, ...spines.filter((s) => s.lines.length).map((s) => ({ q: s.q, lines: s.lines, found: true })).flatMap(separatePrint), ...looseGroups(loose, opt, Math.max(img.w, img.h))
    // An isolated speck outside every spine has to carry enough print to identify a book.
    .filter((g) => g.length > 1 || size(g[0].q)[0] >= 0.039 * Math.max(img.w, img.h))
    .map((g) => ({ q: around(g.map((l) => l.q)), lines: g.map((l) => l.q), found: false }))]
}
const cubic = (t) => { const a = -0.75, u = 1 - t, f = (x) => ((a + 2) * x - (a + 3)) * x * x + 1, g = (x) => ((a * x - 5 * a) * x + 8 * a) * x - 4 * a; return [g(1 + t), f(t), f(u), g(1 + u)] }
// Cuts a text line out of the photo as a straight strip 48 pixels high, ready for the reader (blue, green, red from -1 to 1).
export function strip({ data, w, h }, q, pad = 0.08) {
  const [l, t] = size(q), p = pad * t, ux = (q[2] - q[0]) / l, uy = (q[3] - q[1]) / l, vx = (q[6] - q[0]) / t, vy = (q[7] - q[1]) / t
  const L = l + 2 * p, T = t + 2 * p, W = Math.max(16, Math.min(1600, Math.floor((48 * L) / Math.max(T, 1)))), x0 = q[0] - (ux + vx) * p, y0 = q[1] - (uy + vy) * p
  const out = new Float32Array(3 * 48 * W), k = L / W, j = T / 48
  for (let y = 0; y < 48; y++) for (let x = 0; x < W; x++) {
    const X = x0 + ux * x * k + vx * y * j, Y = y0 + uy * x * k + vy * y * j, xi = Math.floor(X), yi = Math.floor(Y), cx = cubic(X - xi), cy = cubic(Y - yi)
    let r = 0, g = 0, b = 0
    for (let n = 0; n < 4; n++) {
      const row = Math.max(0, Math.min(h - 1, yi + n - 1)) * w
      for (let m = 0; m < 4; m++) { const o = (row + Math.max(0, Math.min(w - 1, xi + m - 1))) * 4, c = cx[m] * cy[n]; r += data[o] * c; g += data[o + 1] * c; b += data[o + 2] * c }
    }
    const o = y * W + x, f = (v) => Math.max(0, Math.min(255, v)) / 127.5 - 1
    out[o] = f(b); out[o + 48 * W] = f(g); out[o + 96 * W] = f(r)
  }
  return { x: out, w: W }
}
export const turned = (q) => [...q.slice(4), ...q.slice(0, 4)]
