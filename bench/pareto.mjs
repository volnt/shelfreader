// node bench/pareto.mjs -> bench/pareto.svg: which readers are on the Pareto front, for price, speed and size.
// A reader is on the front when no other is at least as good on both axes, and better on one.
import { readFileSync, writeFileSync } from 'node:fs'
import { TEST } from './score.mjs'

const books = TEST.reduce((n, s) => n + s.books.length, 0)
// [results, name, kind (0 on the device, 1 cloud), megabytes to download as published]
const READERS = [
  ['shelfreader-0.6.0', 'shelfreader', 0, 12], ['pp-ocrv6-tiny', 'PP-OCRv6 tiny', 0, 6.2], ['pp-ocrv6-small', 'PP-OCRv6 small', 0, 31], ['pp-ocrv6-medium', 'PP-OCRv6 medium', 0, 139],
  ['vision', 'Apple Vision', 0, 0], ['qwen3.5-0.8b', 'Qwen3.5-0.8B', 0, 1747], ['bookshelf-reader-api', 'Bookshelf-Reader-API', 0],
  ['claude-opus-5-6-medium', 'Claude Opus 5.6*', 1], ['claude-opus-5-5-medium', 'Claude Opus 5.5', 1], ['claude-sonnet-5-5-medium', 'Claude Sonnet 5.5', 1], ['claude-sonnet-5-medium', 'Claude Sonnet 5', 1], ['claude-haiku-5-5-medium', 'Claude Haiku 5.5', 1],
  ['gpt-6.1-terra-medium', 'GPT-6.1 Terra', 1], ['gpt-6-luna-medium', 'GPT-6 Luna', 1], ['open-shelves-gpt-6-luna', 'Open Shelves', 1],
].map(([id, name, kind, mb]) => {
  const r = JSON.parse(readFileSync(new URL(`results/${id}.json`, import.meta.url))), sum = (k) => r.reduce((a, x) => a + x[k], 0)
  if (r.length !== TEST.length || sum('books') !== books) throw Error('Another photo set in ' + id)
  return { name, kind, mb, us: id.startsWith('shelfreader'), pc: 100 * sum('found') / books, s: sum('ms') / r.length / 1000, usd: 1000 * sum('dollars') / r.length }
})
export const front = (pts) => pts.filter((p) => !pts.some((q) => q.x <= p.x && q.pc >= p.pc && (q.x < p.x || q.pc > p.pc))).sort((a, b) => a.x - b.x)

const W = 820, PH = 372, L = 58, R = 20, T = 62, B = 46, esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
// Where labels go when the first free spot is not the clearest: [dx, dy, anchor].
const PLACE = {
  'PP-OCRv6 small': [-4, -10, 1], 'GPT-6 Luna': [-11, 4, 1], shelfreader: [8, -14, 1], 'Claude Sonnet 5.5': [26, -13, 1], 'Claude Opus 5.6*': [0, -12, .5], 'Claude Opus 5.5': [9, -4, 0], 'GPT-6.1 Terra': [0, 22, .5], 'Claude Haiku 5.5': [10, 4, 0],
  'PP-OCRv6 medium': [0, 21, 0], 'Claude Sonnet 5': [4, 22, 1], 'Open Shelves': [0, -13, .5], 'Qwen3.5-0.8B': [0, 23, .5],
}
const FREE = {
  shelfreader: [12, -12, 0], 'PP-OCRv6 medium': [12, 7, 0], 'PP-OCRv6 small': [12, 18, 0], 'PP-OCRv6 tiny': [12, 4, 0], 'Apple Vision': [12, 8, 0], 'Qwen3.5-0.8B': [12, 4, 0], 'Bookshelf-Reader-API': [12, 4, 0],
  'GPT-6.1 Terra': [0, -13, .5], 'Claude Opus 5.6*': [0, -12, .5], 'Claude Opus 5.5': [4, 20, .5], 'Claude Sonnet 5.5': [11, 12, 0], 'Claude Sonnet 5': [12, 4, 0], 'Claude Haiku 5.5': [12, 4, 0], 'GPT-6 Luna': [0, -12, .5], 'Open Shelves': [12, 4, 0],
}
function panel(top, title, sub, pts, xs, ticks, axis, place = {}) {
  const y0 = top + PH - B, ys = (p) => y0 - (p / 100) * (PH - T - B), F = front(pts)
  let g = `<text class="h" x="${L}" y="${top + 24}">${title}</text><text class="t" x="${L}" y="${top + 43}">${sub}</text>`
  for (const p of [0, 20, 40, 60, 80, 100]) g += `<line class="grid" x1="${L}" x2="${W - R}" y1="${ys(p)}" y2="${ys(p)}"/><text class="t" x="${L - 8}" y="${ys(p) + 4}" text-anchor="end">${p} %</text>`
  for (const [v, l] of ticks) g += `<text class="t" x="${xs(v)}" y="${y0 + 18}" text-anchor="middle">${l}</text>`
  g += `<text class="t" x="${(L + W - R) / 2}" y="${y0 + 38}" text-anchor="middle">${axis}</text>`
  // The front as stairs: at each speed or size, the most titles anything reads.
  const d = F.map((p, i) => (i ? `H${xs(p.x)}V${ys(p.pc)}` : `M${xs(p.x)} ${ys(p.pc)}`)).join('') + `H${W - R}`
  g += `<path class="area" d="${d}V${y0}H${xs(F[0].x)}Z"/><path class="front" d="${d}"/>`
  const dots = pts.map((p) => [xs(p.x), ys(p.pc)]), boxes = []
  for (const p of [...pts].sort((a, b) => b.us - a.us || F.includes(b) - F.includes(a) || b.pc - a.pc)) {
    const x = xs(p.x), y = ys(p.pc), on = F.includes(p), text = `${p.name} ${p.pc.toFixed(0)} %`, w = text.length * (p.us ? 7.6 : 6.5)
    // On the front, first try above the stairs, so the line stays clear.
    const spots = [[-w / 2, -13], [-w - 9, -9], [10, -9], [10, 4], [-w - 11, 4], [10, 17], [-w / 2, 22], [-w - 9, 17], [10, 30], [-w / 2, 35], [-w - 9, -23], [10, -23]]
    const at = place[p.name], fit = at ? [x + at[0] - w * at[2], y + at[1]] : spots.map(([dx, dy]) => [x + dx, y + dy]).find(([a, b]) => a > L + 2 && a + w < W - R && !dots.some(([u, v]) => u > a - 7 && u < a + w + 7 && v > b - 16 && v < b + 8) && !boxes.some((q) => a < q[2] && q[0] < a + w && b - 11 < q[3] && q[1] < b + 3)
      && !F.some((f, i) => { // the stairs
        const fx = xs(f.x), fy = ys(f.pc), nx = i + 1 < F.length ? xs(F[i + 1].x) : W - R, py = i ? ys(F[i - 1].pc) : fy
        return (fy > b - 12 && fy < b + 4 && a < nx && a + w > fx) || (fx > a - 3 && fx < a + w + 3 && b + 3 > fy && b - 11 < py)
      })) ?? [x + 10, y + 4]
    boxes.push([fit[0], fit[1] - 11, fit[0] + w, fit[1] + 3])
    g += `<circle class="k${p.kind}${on ? '' : ' off'}" cx="${x}" cy="${y}" r="${p.us ? 8 : 6}"/><text class="l${p.us ? ' us' : on ? '' : ' dim'}" x="${fit[0].toFixed(1)}" y="${fit[1].toFixed(1)}">${esc(text)}</text>`
  }
  return { g, F }
}
const log = (lo, hi, a, b) => (v) => a + (Math.log(v / lo) / Math.log(hi / lo)) * (b - a)
const time = log(0.6, 30, L + 20, W - R - 20), LEFT = L + 60, mb = log(4, 2500, LEFT + 70, W - R - 20), size = (v) => v ? mb(v) : LEFT
const usd = log(0.5, 100, LEFT + 170, W - R - 20), dollars = (v) => v < 10 ? '$' + v.toPrecision(2) : '$' + v.toFixed(0)
const price = panel(28, 'Price against accuracy', 'Every reader. Up and to the left is better.', READERS.map((r) => ({ ...r, x: r.usd })), (v) => v ? usd(v) : LEFT, [[0, 'free'], ...[1, 2, 5, 10, 20, 50, 100].map((v) => [v, '$' + v])], 'Price of 1,000 photos at list price (log scale)', FREE)
const fast = panel(28 + PH, 'Speed against accuracy', 'Every reader. Up and to the left is better.', READERS.map((r) => ({ ...r, x: r.s })), time, [1, 2, 3, 5, 10, 20].map((v) => [v, v + ' s']), 'Time per photo (log scale)', PLACE)
const small = panel(28 + 2 * PH, 'Download against accuracy', 'Readers that run on the device, for free.', READERS.filter((r) => r.mb !== undefined).map((r) => ({ ...r, x: r.mb })), size, [[0, 'built in'], ...[6, 12, 30, 140, 1750].map((v) => [v, v < 1000 ? v + ' MB' : (v / 1000).toFixed(2) + ' GB'])], 'Size of the models to download (log scale)')
const H = 28 + 3 * PH + 26, F = `system-ui,-apple-system,'Segoe UI',Helvetica,sans-serif`
const legend = [['k0', 'On the device, free'], ['k1', 'Cloud model, paid']].map(([k, l], i) => `<circle class="${k}" cx="${L + 6 + i * 160}" cy="16" r="6"/><text class="t" x="${L + 18 + i * 160}" y="20">${l}</text>`).join('') + `<path class="front" d="M${L + 326} 16h26"/><text class="t" x="${L + 360}" y="20">Pareto front: nothing is better on both axes</text>`
const label = [['Price of 1,000 photos', price.F, (p) => p.usd ? dollars(p.usd) : 'free'], ['Speed', fast.F, (p) => p.s.toFixed(1) + ' s'], ['Download', small.F, (p) => p.mb ? p.mb + ' MB' : 'built in']].map(([n, f, u]) => `${n}, on the Pareto front: ` + f.map((p) => `${p.name} (${u(p)}, ${p.pc.toFixed(0)} %)`).join(', ')).join('. ')
const STYLE = `text{font-family:${F}}.t{fill:#666;font-size:12px}.h{fill:#191919;font-size:16px;font-weight:700}.l{fill:#191919;font-size:12.5px}.dim{fill:#777}.us{font-size:14px;font-weight:700}.grid{stroke:#ececec}.front{fill:none;stroke:#257de0;stroke-width:2}.area{fill:#257de0;fill-opacity:.07}circle{stroke:#fff;stroke-width:2}.k0{fill:#257de0}.k1{fill:#00a383}.off{fill-opacity:.45}
@media (prefers-color-scheme:dark){.bg{fill:#0d1117}.t{fill:#9c9c9c}.h,.l{fill:#efefef}.dim{fill:#9c9c9c}.grid{stroke:#262c35}.front{stroke:#338ced}.area{fill:#338ced;fill-opacity:.12}circle{stroke:#0d1117}.k0{fill:#338ced}.k1{fill:#00a888}}`
writeFileSync(new URL('pareto.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(label)}"><style>${STYLE}</style><rect class="bg" width="${W}" height="${H}" rx="8" fill="#fff"/>${legend}${price.g}${fast.g}${small.g}<text class="t" x="${L}" y="${H - 12}">* Claude Opus 5.6 also typed the lists of books it is scored against. Counting only titles another reader confirms: 94 % too.</text></svg>\n`)
console.log(label)
