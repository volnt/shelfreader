// Finds book spines and their text lines in a photo. Images are { data: RGBA bytes, w, h }. Quads are [x0,y0, x1,y1, x2,y2, x3,y3].
const MEAN = [0.485, 0.456, 0.406], STD = [0.229, 0.224, 0.225], SHRINK = 0.25, TILE = 1184, OVER = 160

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
function quads({ w, h }, m, thr, least) {
  const seen = new Uint8Array(w * h), stack = new Int32Array(w * h), out = []
  for (let s = 0; s < w * h; s++) {
    if (seen[s] || m[s] <= thr) continue
    let n = 0, top = 0, sum = 0
    const edge = []
    stack[top++] = s; seen[s] = 1
    while (top) {
      const i = stack[--top], x = i % w, y = (i / w) | 0
      let inner = 0
      n++; sum += m[i]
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
    const r = minRect(edge), bw = r.bw + 1, bh = r.bh + 1, t = Math.min(bw, bh), g = t / (1 - 2 * SHRINK) - t
    const a = (bw + g), b = (bh + g), cx = (r.cx + 0.5) * 2, cy = (r.cy + 0.5) * 2, q = []
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) q.push(cx + i * a * r.ux - j * b * r.uy, cy + i * a * r.uy + j * b * r.ux)
    out.push({ q: order(q), conf: sum / n, fill: n / (bw * bh) })
  }
  return out
}

export const size = (q) => [Math.hypot(q[2] - q[0], q[3] - q[1]), Math.hypot(q[6] - q[0], q[7] - q[1])] // along, across
export const centre = (q) => [(q[0] + q[4]) / 2, (q[1] + q[5]) / 2]
// How deep a point is inside a quad, negative outside.
function depth(q, x, y) {
  const [l, t] = size(q), [cx, cy] = centre(q), ux = (q[2] - q[0]) / l, uy = (q[3] - q[1]) / l, u = Math.abs((x - cx) * ux + (y - cy) * uy) - l / 2, v = Math.abs((y - cy) * ux - (x - cx) * uy) - t / 2
  return u > 0 && v > 0 ? -Math.hypot(u, v) : -Math.max(u, v)
}

// Text lines that belong to one spine whose outline was missed: same direction, on the same axis, close to each other.
function gather(lines) {
  const groups = []
  for (const l of lines.sort((a, b) => size(b.q)[0] - size(a.q)[0])) {
    const [len, th] = size(l.q), [x, y] = centre(l.q)
    const g = groups.find((ls) => ls.some((k) => {
      const [L, T] = size(k.q), [X, Y] = centre(k.q), ux = (k.q[2] - k.q[0]) / L, uy = (k.q[3] - k.q[1]) / L, vx = (l.q[2] - l.q[0]) / len, vy = (l.q[3] - l.q[1]) / len
      const along = Math.abs((x - X) * ux + (y - Y) * uy) - (L + len) / 2, across = Math.abs((y - Y) * ux - (x - X) * uy)
      return ux * vx + uy * vy > 0.97 && Math.max(T, th) < 3 * Math.min(T, th) && across < 0.45 * Math.max(T, th) && along < 4 * Math.max(T, th) && along > -0.3 * Math.min(L, len)
    }))
    g ? g.push(l) : groups.push([l])
  }
  return groups
}

// One quad around several, in the direction of the first.
function around(qs) {
  const q = qs[0], l = size(q)[0], ux = (q[2] - q[0]) / l, uy = (q[3] - q[1]) / l
  let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9
  for (const p of qs) for (let i = 0; i < 8; i += 2) { const u = p[i] * ux + p[i + 1] * uy, v = p[i + 1] * ux - p[i] * uy; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v) }
  return [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].flatMap(([u, v]) => [u * ux - v * uy, u * uy + v * ux])
}

const slant = (a, b) => { const [l] = size(a), [m] = size(b); return Math.abs(((a[2] - a[0]) * (b[2] - b[0]) + (a[3] - a[1]) * (b[3] - b[1])) / l / m) }
// -> [{ q, lines: [quad], found }] one entry per spine that carries text. found: its outline was seen, not only its text.
export async function find(run, img, tick) {
  const m = await heat(run, img, tick), texts = quads(m, m.maps[2], 0.4, 14).filter((t) => Math.min(...size(t.q)) >= 5)
  let spines = quads(m, m.maps[0], 0.5, 60).filter((s) => s.fill > 0.7).map((s) => ({ ...s, lines: [] }))
  // Walls and planks are sometimes taken for a giant spine: books of one shelf are never that different in thickness.
  const thick = spines.filter((s) => size(s.q)[0] > 4 * size(s.q)[1]).map((s) => size(s.q)[1]).sort((a, b) => a - b), usual = thick[thick.length >> 1]
  if (usual) spines = spines.filter((s) => size(s.q)[1] < 3.3 * usual)
  const loose = []
  for (const t of texts) {
    const [x, y] = centre(t.q), [l, h] = size(t.q)
    if (usual && h > 1.6 * usual) continue // wood grain, shadows
    let best = null, d = -2
    for (const s of spines) {
      const k = depth(s.q, x, y)
      // Along the spine, or across it if it fits in its thickness.
      if (k > d && (slant(s.q, t.q) > 0.97 || l < 1.15 * size(s.q)[1]) && h < 1.2 * size(s.q)[1]) { d = k; best = s }
    }
    best ? best.lines.push(t.q) : loose.push(t)
  }
  return [...spines.filter((s) => s.lines.length).map((s) => ({ q: s.q, lines: s.lines, found: true })), ...gather(loose).map((g) => ({ q: around(g.map((l) => l.q)), lines: g.map((l) => l.q), found: false }))]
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
