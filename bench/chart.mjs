// node bench/chart.mjs -> bench/chart.svg (for the README) and bench/out/chart.html (the same, with hover and a table)
// --expanded reads only results for the full public set and leaves the original chart intact.
import { shelvesFor } from './score.mjs'
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs'

const NAME = {
  shelfreader: ['shelfreader', 0],
  'shelfreader-0.1.0': ['shelfreader 0.1.0', 0], 'shelfreader-0.2.0': ['shelfreader 0.2.0', 0], 'shelfreader-0.3.0': ['shelfreader 0.3.0', 0], 'shelfreader-0.3.1': ['shelfreader 0.3.1', 0], 'shelfreader-0.4.0': ['shelfreader 0.4.0', 0], 'shelfreader-0.6.0': ['shelfreader 0.6.0', 0], 'bookshelf-reader-api': ['Bookshelf-Reader-API + Tesseract', 0],
  'open-shelves-gpt-6-luna': ['Open Shelves (Grounded SAM) + GPT-6 Luna', 1],
  'claude-opus-5-5-medium': ['Claude Opus 5.5', 2], 'claude-sonnet-5-5-medium': ['Claude Sonnet 5.5', 2], 'claude-sonnet-5-medium': ['Claude Sonnet 5', 2],
  'claude-haiku-5-5-medium': ['Claude Haiku 5.5', 2], 'gpt-6.1-terra-medium': ['GPT-6.1 Terra (medium)', 2], 'gpt-6-luna-medium': ['GPT-6 Luna', 2],
}
const KIND = ['On the device, free', 'Open-source spine cutter + a cloud model', 'Cloud model, whole photo']
const expanded = process.argv.includes('--expanded')
const shelves = shelvesFor(expanded ? 'all' : 'original')
const count = shelves.reduce((n, s) => n + s.books.length, 0)
const dir = new URL(expanded ? 'results/expanded/' : 'results/', import.meta.url), pts = []
for (const f of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
  const id = f.slice(0, -5), rows = JSON.parse(readFileSync(new URL(f, dir))), n = rows.length, [name, kind] = NAME[id] ?? [id, 2]
  if (!n || n % shelves.length || rows.some((r, i) => {
    const s = shelves[i % shelves.length]
    return s.file !== r.shelf || s.books.length !== r.books
  })) throw Error('Mismatched photo set in ' + f)
  const found = rows.reduce((a, r) => a + r.found, 0), books = rows.reduce((a, r) => a + r.books, 0)
  pts.push({ id, name, kind, found, books, pc: (100 * found) / books, cost: (1000 * rows.reduce((a, r) => a + r.dollars, 0)) / n, s: rows.reduce((a, r) => a + r.ms, 0) / n / 1000, runs: n / shelves.length })
}
pts.sort((a, b) => b.pc - a.pc)

// Geometry: a narrow "free" column at the left, then a log scale of dollars for 1,000 photos.
const W = 820, H = 520, L = 64, R = 24, T = 44, B = 64, FREE = 70, GAP = 22, lo = 0.1, hi = 100
const xs = (c) => c === 0 ? L + FREE / 2 : L + FREE + GAP + ((Math.log10(c) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo))) * (W - L - R - FREE - GAP)
const ys = (p) => T + (1 - p / 100) * (H - T - B)
const money = (c) => c === 0 ? 'free' : c < 1 ? `$${c.toFixed(2)}` : c < 10 ? `$${c.toFixed(1)}` : `$${Math.round(c)}`
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
let g = ''
for (const p of [0, 20, 40, 60, 80, 100]) g += `<line class="grid" x1="${L}" x2="${W - R}" y1="${ys(p)}" y2="${ys(p)}"/><text class="tick" x="${L - 8}" y="${ys(p) + 4}" text-anchor="end">${p} %</text>`
for (const c of [0.1, 1, 10, 100]) g += `<line class="grid" x1="${xs(c)}" x2="${xs(c)}" y1="${T}" y2="${H - B}"/><text class="tick" x="${xs(c)}" y="${H - B + 18}" text-anchor="middle">${money(c)}</text>`
g += `<text class="tick" x="${xs(0)}" y="${H - B + 18}" text-anchor="middle">free</text>`
g += `<line class="axis" x1="${L}" x2="${L + FREE}" y1="${H - B}" y2="${H - B}"/><line class="axis" x1="${L + FREE + GAP}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/>`
g += `<path class="axis" d="M${L + FREE + 4} ${H - B + 5} l6 -10 M${L + FREE + 11} ${H - B + 5} l6 -10"/>`
g += `<text class="title" x="${(L + FREE + GAP + W - R) / 2}" y="${H - 18}" text-anchor="middle">Cost of 1,000 photos at list price (log scale)</text>`
g += `<text class="title" transform="translate(16 ${(T + H - B) / 2}) rotate(-90)" text-anchor="middle">Titles found, ${count} books on ${shelves.length} photos</text>`
// The versions of shelfreader, joined in order.
const ver = pts.filter((p) => p.id.startsWith('shelfreader-')).sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }))
if (ver.length > 1) g += `<path class="ver" d="${ver.map((p, i) => `${i ? 'L' : 'M'}${xs(p.cost)} ${ys(p.pc)}`).join(' ')}"/>`
// Labels beside their point: the first spot, right or left and a little up or down, that covers no point and no other label.
// Versions of shelfreader with the same score share one label; the last version is in bold.
const dots = pts.map((p) => [xs(p.cost), ys(p.pc)]), boxes = [], lab = [], last = ver.at(-1)
for (const p of [...pts].sort((a, b) => b.pc - a.pc)) {
  const same = ver.filter((v) => ver.includes(p) && v.found === p.found && v.cost === p.cost)
  if (same.length && same[0] !== p) { lab.push({ p, x: xs(p.cost), y: ys(p.pc), name: '', right: true, ly: ys(p.pc) + 4 }); continue }
  const x = xs(p.cost), y = ys(p.pc), title = same.length > 1 ? `${p.name} to ${same.at(-1).name.split(' ').pop()}` : p.name, name = `${title} ${p.pc.toFixed(0)} %`, w = name.length * (p === last ? 7 : 6.4)
  let best
  for (const dy of [0, -14, 14, -28, 28, -42, 42]) for (const right of [true, false]) {
    if (best) break
    const x0 = right ? x + 11 : x - 11 - w, x1 = x0 + w, ly = y + 4 + dy, y0 = ly - 10, y1 = ly + 2
    if (x0 < L || x1 > W - R || y0 < 22 || y1 > H - B) continue
    if (dots.some(([u, v]) => u > x0 - 7 && u < x1 + 7 && v > y0 - 7 && v < y1 + 7)) continue
    if (boxes.some((q) => x0 < q[2] && q[0] < x1 && y0 < q[3] && q[1] < y1)) continue
    best = { p, x, y, name, right, ly }; boxes.push([x0, y0, x1, y1])
  }
  lab.push(best ?? { p, x, y, name, right: true, ly: y + 4 })
}
for (const l of lab) {
  const p = l.p, lx = l.right ? l.x + 11 : l.x - 11
  g += `<g class="pt" data-id="${p.id}">`
  if (Math.abs(l.ly - 4 - l.y) > 4) g += `<path class="lead" d="M${l.x + (l.right ? 6 : -6)} ${l.y} L${lx + (l.right ? -3 : 3)} ${l.ly - 4}"/>`
  g += `<circle class="hit" cx="${l.x}" cy="${l.y}" r="14"/><circle class="dot k${p.kind}" cx="${l.x}" cy="${l.y}" r="6"/>`
  g += `<text class="label${p === last ? ' last' : ''}" x="${lx}" y="${l.ly.toFixed(1)}" text-anchor="${l.right ? 'start' : 'end'}">${esc(l.name)}</text></g>`
}
const legend = KIND.map((k, i) => `<g transform="translate(${L + 8 + [0, 170, 450][i]} 10)"><circle class="dot k${i}" cx="0" cy="0" r="5"/><text class="tick" x="10" y="4">${k}</text></g>`).join('')
const STYLE = `.grid{stroke:#e7e7e7;stroke-width:1}.axis{stroke:#c2c2c2;stroke-width:1;fill:none}.tick{fill:#666;font:12px system-ui,-apple-system,"Segoe UI",sans-serif;font-variant-numeric:tabular-nums}.title{fill:#666;font:12px system-ui,-apple-system,"Segoe UI",sans-serif}.label{fill:#191919;font:12px system-ui,-apple-system,"Segoe UI",sans-serif}.last{font-weight:700}.dot{stroke:#fff;stroke-width:2}.k0{fill:#257de0}.k1{fill:#f47230}.k2{fill:#00b894}.hit{fill:transparent}.lead{stroke:#c2c2c2;stroke-width:1;fill:none}.ver{stroke:#84b9f3;stroke-width:2;fill:none}
@media (prefers-color-scheme:dark){.bg{fill:#191919}.grid{stroke:#303030}.axis{stroke:#474747}.tick,.title{fill:#9c9c9c}.label{fill:#efefef}.lead{stroke:#474747}.ver{stroke:#1757ac}.dot{stroke:#191919}.k0{fill:#338ced}.k1{fill:#e76624}.k2{fill:#00a888}}`
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Titles found against cost, for each reader"><style>${STYLE}</style><rect class="bg" width="${W}" height="${H}" fill="#fff"/>${legend}${g}</svg>`
mkdirSync(new URL('out/', import.meta.url), { recursive: true })
writeFileSync(new URL(expanded ? 'out/expanded.svg' : 'chart.svg', import.meta.url), svg)

const rows = pts.map((p) => `<tr><td>${esc(p.name)}</td><td>${p.found} of ${p.books}</td><td>${p.pc.toFixed(1)} %</td><td>${money(p.cost)}</td><td>${p.s.toFixed(1)} s</td></tr>`).join('')
const html = `<!doctype html><meta charset="utf-8"><title>shelfreader benchmark: cost and titles found</title><meta name="viewport" content="width=device-width">
<style>body{margin:0;background:#f9f9f9;color:#191919;font:14px system-ui,-apple-system,"Segoe UI",sans-serif}main{max-width:860px;margin:32px auto;padding:0 16px}
.card{background:#fff;border:1px solid rgba(11,11,11,.1);border-radius:12px;padding:16px;position:relative}svg{width:100%;height:auto}h1{font-size:20px;margin:0 0 4px}p{color:#666;margin:0 0 16px}
table{border-collapse:collapse;width:100%;margin-top:16px;font-variant-numeric:tabular-nums}td,th{text-align:left;padding:6px 8px;border-bottom:1px solid #e7e7e7}th{color:#666;font-weight:500}
#tip{position:absolute;pointer-events:none;background:#fff;border:1px solid rgba(11,11,11,.1);box-shadow:0 4px 16px rgba(0,0,0,.08);border-radius:8px;padding:8px 10px;font-size:13px;display:none;white-space:nowrap}
.pt:hover .dot{stroke-width:3}
@media (prefers-color-scheme:dark){body{background:#0b0b0b;color:#efefef}.card,#tip{background:#191919;border-color:rgba(255,255,255,.1)}p,th{color:#9c9c9c}td,th{border-color:#303030}}</style>
<main><h1>Titles found against cost</h1><p>${shelves.length} public photos, ${count} books, ${new Date().toISOString().slice(0, 10)}. Cost at list price, without batch or cache discounts. Time is a mean per photo.</p>
<div class="card">${svg}<div id="tip"></div></div><table><tr><th>Reader</th><th>Titles found</th><th></th><th>1,000 photos</th><th>Time a photo</th></tr>${rows}</table></main>
<script>const P=${JSON.stringify(pts)},tip=document.getElementById('tip'),card=tip.parentNode
document.querySelectorAll('.pt').forEach(e=>{const p=P.find(q=>q.id===e.dataset.id)
e.onmousemove=v=>{const b=card.getBoundingClientRect();tip.style.display='block';tip.innerHTML='<b>'+p.name+'</b><br>'+p.found+' of '+p.books+' titles ('+p.pc.toFixed(1)+' %)<br>'+(p.cost?'$'+p.cost.toFixed(2):'free')+' for 1,000 photos<br>'+p.s.toFixed(1)+' s a photo';tip.style.left=Math.min(v.clientX-b.left+14,b.width-tip.offsetWidth-8)+'px';tip.style.top=(v.clientY-b.top+14)+'px'}
e.onmouseleave=()=>tip.style.display='none'})</script>`
writeFileSync(new URL(expanded ? 'out/expanded.html' : 'out/chart.html', import.meta.url), html)
for (const p of pts) console.log(`${p.name.padEnd(44)} ${String(p.found).padStart(3)} of ${p.books}  ${p.pc.toFixed(1).padStart(5)} %  ${money(p.cost).padStart(5)}  ${p.s.toFixed(1)} s`)
