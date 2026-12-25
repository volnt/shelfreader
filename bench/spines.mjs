// Are the spines outlined? node bench/spines.mjs [model=finder.onnx] [-v]
// Compares the outlines of find() with training/shelves/spines.json: spines of the training shelves outlined by Segment Anything 2.1 and
// checked by eye. Not every spine is listed there, so an outline elsewhere is not counted as wrong.
//   found: one outline shares at least half of its area with the spine (IoU 0.5). close: three quarters.
//   pieces: other outlines lying mostly inside one spine of the list.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { find } from '../src/find.js'

const corners = (q) => [0, 1, 2, 3].map((i) => [q[2 * i], q[2 * i + 1]])
const cross = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])
const area = (P) => Math.abs(P.reduce((s, p, i) => { const n = P[(i + 1) % P.length]; return s + p[0] * n[1] - n[0] * p[1] }, 0)) / 2
// Area shared by two convex quads.
export function shared(a, b) {
  let P = corners(a)
  const Q = corners(b), mid = [0, 1].map((k) => Q.reduce((s, p) => s + p[k], 0) / 4)
  for (let i = 0; i < 4 && P.length; i++) {
    const u = Q[i], v = Q[(i + 1) % 4], side = Math.sign(cross(u, v, mid)), out = []
    P.forEach((p, j) => {
      const n = P[(j + 1) % P.length], s = side * cross(u, v, p), t = side * cross(u, v, n)
      if (s >= 0) out.push(p)
      if (s * t < 0) out.push([0, 1].map((k) => p[k] + (s / (s - t)) * (n[k] - p[k])))
    })
    P = out
  }
  return P.length > 2 ? area(P) : 0
}

// Each outline serves one spine, best pairs first.
export function compare(spines, outlines) {
  const pairs = spines.flatMap((q, a) => outlines.map((p, b) => { const s = shared(q, p), B = area(corners(p)); return { a, b, iou: s / (area(corners(q)) + B - s), inside: s / B } })).sort((x, y) => y.iou - x.iou)
  const got = new Map(), used = new Set()
  for (const { a, b, iou } of pairs) if (iou >= 0.5 && !got.has(a) && !used.has(b)) { got.set(a, iou); used.add(b) }
  return { spines: spines.length, found: got.size, close: [...got.values()].filter((v) => v >= 0.75).length, pieces: outlines.filter((_, b) => !used.has(b) && pairs.some((p) => p.b === b && p.inside > 0.5)).length }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { models, network, pixels } = await import('./node.mjs'), { photo } = await import('./score.mjs')
  const file = process.argv.find((a) => a.startsWith('model='))?.slice(6), run = file ? await network(file) : models.finder, total = {}
  for (const s of JSON.parse(readFileSync(new URL('../training/shelves/spines.json', import.meta.url)))) {
    const im = await pixels(photo(s), 2200), k = im.w / s.size[0], r = compare(s.spines.map((q) => q.map((v) => v * k)), (await find(run, im)).filter((g) => g.found && !g.cover).map((g) => g.q))
    for (const [key, v] of Object.entries(r)) total[key] = (total[key] || 0) + v
    if (process.argv.includes('-v')) console.log(s.file.padEnd(28), `${r.found} of ${r.spines}, close ${r.close}, pieces ${r.pieces}`)
  }
  const p = (v) => (100 * v / total.spines).toFixed(1) + ' %'
  console.log(`ALL found ${total.found} of ${total.spines} = ${p(total.found)}, close ${total.close} = ${p(total.close)}, pieces ${total.pieces}`)
}
