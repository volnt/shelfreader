// node docs/visuals.mjs -> docs/images/, the pictures of the README. Everything drawn on them is what shelfreader really answers.
// The books are named from a catalogue made of the reference lists of the benchmark, so these pictures show the reader, not a catalogue.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { read } from '../bench/node.mjs'
import { photo, TEST } from '../bench/score.mjs'
import { catalogue } from '../bench/catalogue.mjs'

const out = (f) => fileURLToPath(new URL('images/' + f, import.meta.url))
const file = (name) => photo({ file: name + '.jpg' })
const FONT = 'font-family="Helvetica Neue, Helvetica, Arial, sans-serif"', MONO = 'font-family="Menlo, monospace"'
const BLUE = '#338ced', AMBER = '#f2a600', INK = '#efefef', DIM = '#9c9c9c', NIGHT = '#15181d'
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const cut = (s, n) => s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s
const svg = (w, h, body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`)
const books = catalogue({ folder: '/nowhere' })
const middle = (q) => [(q[0] + q[2] + q[4] + q[6]) / 4, (q[1] + q[3] + q[5] + q[7]) / 4]

// 1. The shelf, read book after book.
async function hero(results) {
  const W = 1200, P = 760, meta = await sharp(file('programming')).metadata(), k = P / meta.width, H = Math.round(meta.height * k)
  const list = results.filter((r) => r.sure).sort((a, b) => middle(a.q)[0] - middle(b.q)[0]), row = (H - 28) / list.length
  const base = await sharp(file('programming')).resize(P, H).png().toBuffer()
  const poly = (r, more) => `<polygon points="${r.q.map((v) => (v * k).toFixed(1)).join(' ')}" ${more}/>`
  const frame = (outlined, n) => {
    let g = ''
    if (outlined) for (const r of list) g += poly(r, 'fill="none" stroke="#fff" stroke-width="2" stroke-opacity=".9"')
    list.slice(0, n).forEach((r, i) => {
      const x = Math.min(P - 16, Math.max(16, middle(r.q)[0] * k)), y = 14 + row * i + row / 2
      g += poly(r, `fill="${BLUE}" fill-opacity=".28" stroke="${BLUE}" stroke-width="3"`)
      g += `<circle cx="${x}" cy="${H - 30}" r="13" fill="${BLUE}" stroke="#fff" stroke-width="2"/><text x="${x}" y="${H - 25.5}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" ${FONT}>${i + 1}</text>`
      g += `<text x="${P + 44}" y="${y + 5}" text-anchor="end" font-size="14" font-weight="700" fill="${BLUE}" ${FONT}>${i + 1}</text>`
      g += `<text x="${P + 58}" y="${y - 2}" font-size="15" font-weight="600" fill="${INK}" ${FONT}>${esc(cut(r.book.title, 47))}</text><text x="${P + 58}" y="${y + 14}" font-size="12.5" fill="${DIM}" ${FONT}>${esc(r.book.author)}</text>`
    })
    return sharp({ create: { width: W, height: H, channels: 3, background: NIGHT } }).composite([{ input: base, left: 0, top: 0 }, { input: svg(W, H, g), left: 0, top: 0 }]).png().toBuffer()
  }
  const steps = [[false, 0, 900], [true, 0, 900], ...list.map((_, i) => [true, i + 1, 220])]
  steps.at(-1)[2] = 5000
  await sharp(await Promise.all(steps.map(([o, n]) => frame(o, n))), { join: { animated: true } }).webp({ quality: 78, effort: 5, loop: 0, delay: steps.map((s) => s[2]) }).toFile(out('demo.webp'))
}

// 2. A spine, the letters read on it, the book.
async function steps(results) {
  const picks = ['Squeak', 'The π', 'The Dylan'].map((t) => results.find((r) => r.book?.title.startsWith(t))), W = 1200, ROW = 132, TOP = 48, H = TOP + 3 * ROW + 6, meta = await sharp(file('programming')).metadata()
  const layers = [], head = (x, n, t) => `<circle cx="${x + 12}" cy="26" r="12" fill="${BLUE}"/><text x="${x + 12}" y="31" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" ${FONT}>${n}</text><text x="${x + 34}" y="31" font-size="16" font-weight="600" fill="${INK}" ${FONT}>${t}</text>`
  let g = head(24, 1, 'Find the spine') + head(520, 2, 'Read its letters') + head(850, 3, 'Name the book')
  for (const [i, r] of picks.entries()) {
    const xs = [0, 2, 4, 6].map((j) => r.q[j]), ys = [1, 3, 5, 7].map((j) => r.q[j])
    const x0 = Math.max(0, Math.round(Math.min(...xs))), x1 = Math.min(meta.width, Math.round(Math.max(...xs))), y0 = Math.max(0, Math.round(Math.min(...ys))), y1 = Math.min(meta.height, Math.round(Math.max(...ys)))
    const strip = await sharp(await sharp(file('programming')).extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 }).png().toBuffer()).rotate(-90).resize(470, 100, { fit: 'inside' }).png().toBuffer({ resolveWithObject: true })
    const y = TOP + i * ROW, mid = y + ROW / 2
    layers.push({ input: strip.data, left: 24, top: Math.round(mid - strip.info.height / 2) })
    const words = r.text.trim().split(/\s+/), lines = ['']
    for (const w of words) (lines.at(-1) + ' ' + w).length > 30 ? lines.push(w) : lines.push((lines.pop() + ' ' + w).trim())
    lines.forEach((l, j) => { g += `<text x="520" y="${mid + 5 + (j - (lines.length - 1) / 2) * 20}" font-size="15" fill="${INK}" ${MONO}>${esc(l)}</text>` })
    const title = ['']
    for (const w of r.book.title.split(' ')) (title.at(-1) + ' ' + w).length > 34 ? title.push(w) : title.push((title.pop() + ' ' + w).trim())
    const t0 = mid + 5 - title.length * 11
    title.forEach((l, j) => { g += `<text x="850" y="${t0 + j * 22}" font-size="18" font-weight="600" fill="${INK}" ${FONT}>${esc(l)}</text>` })
    g += `<text x="850" y="${t0 + title.length * 22}" font-size="14" fill="${DIM}" ${FONT}>${esc(r.book.author)}</text>`
    if (i) g += `<line x1="24" x2="${W - 24}" y1="${y}" y2="${y}" stroke="#2c323b"/>`
  }
  await sharp({ create: { width: W, height: H, channels: 3, background: NIGHT } }).composite([{ input: svg(W, H, g), left: 0, top: 0 }, ...layers]).png({ palette: true, quality: 90 }).toFile(out('how-it-works.png'))
}

// 3. Harder photos.
async function gallery(all) {
  const names = [['piles', 'Stacked in piles'], ['kitchen', 'Thin spines'], ['fantasy-flash', 'Dark shelf, flash'], ['sidewalk', 'Loose, showing a cover']]
  const w = 594, h = 396, G = 12, W = 2 * w + G, H = 2 * (h + G) + 34, layers = []
  let g = ''
  for (const [i, [name, label]] of names.entries()) {
    const m = await sharp(file(name)).metadata(), k = Math.max(w / m.width, h / m.height), dx = (m.width * k - w) / 2, dy = (m.height * k - h) / 2, left = (i % 2) * (w + G), top = (i >> 1) * (h + G)
    let o = `<rect width="${w}" height="${h}" fill="#000" fill-opacity=".18"/>`
    for (const r of all[name].filter((r) => r.book)) o += `<polygon points="${r.q.map((v, j) => (v * k - (j % 2 ? dy : dx)).toFixed(1)).join(' ')}" fill="${r.sure ? BLUE : AMBER}" fill-opacity=".2" stroke="${r.sure ? BLUE : AMBER}" stroke-width="2.5" ${r.sure ? '' : 'stroke-dasharray="6 4"'}/>`
    o += `<rect x="12" y="${h - 42}" width="${label.length * 8.2 + 24}" height="30" rx="15" fill="${NIGHT}" fill-opacity=".88"/><text x="24" y="${h - 22}" font-size="15" font-weight="600" fill="#fff" ${FONT}>${label}</text>`
    layers.push({ input: await sharp(await sharp(file(name)).resize(w, h, { fit: 'cover' }).toBuffer()).composite([{ input: svg(w, h, o) }]).png().toBuffer(), left, top })
  }
  const y = H - 24
  g += `<rect width="${W}" height="${H}" fill="${NIGHT}"/><rect x="16" y="${y - 7}" width="22" height="14" fill="${BLUE}" fill-opacity=".3" stroke="${BLUE}" stroke-width="2.5"/><text x="48" y="${y + 5}" font-size="15" fill="${INK}" ${FONT}>Named, sure</text>`
  g += `<rect x="170" y="${y - 7}" width="22" height="14" fill="${AMBER}" fill-opacity=".3" stroke="${AMBER}" stroke-width="2.5" stroke-dasharray="6 4"/><text x="202" y="${y + 5}" font-size="15" fill="${INK}" ${FONT}>Named, to be checked</text>`
  await sharp(svg(W, H, g)).composite(layers).flatten({ background: NIGHT }).jpeg({ quality: 84, mozjpeg: true }).toFile(out('gallery.jpg'))
}

// 4. shelfreader next to well-known models, the best figure of each column in blue. `node docs/visuals.mjs chart` draws only this one.
function chart() {
  const READERS = [['shelfreader-0.6.0', 'shelfreader'], ['claude-opus-5-6-medium', 'Claude Opus 5.6*'], ['claude-opus-5-5-medium', 'Claude Opus 5.5'], ['gpt-6.1-terra-medium', 'GPT-6.1 Terra'], ['claude-sonnet-5-5-medium', 'Claude Sonnet 5.5'], ['claude-haiku-5-5-medium', 'Claude Haiku 5.5']]
  const n = TEST.reduce((a, s) => a + s.books.length, 0)
  const rows = READERS.map(([id, name]) => {
    const r = JSON.parse(readFileSync(new URL(`../bench/results/${id}.json`, import.meta.url))), sum = (k) => r.reduce((a, x) => a + (x[k] || 0), 0)
    if (r.length !== TEST.length || sum('books') !== n) throw Error('Another photo set in ' + id)
    return { name, pc: 100 * sum('found') / n, cost: 1000 * sum('dollars') / r.length, s: sum('ms') / r.length / 1000 }
  })
  const COLS = [
    ['Price', '1,000 photos', (r) => r.cost, (c) => !c ? 'Free' : '$' + (c < 1 ? c.toFixed(2) : c < 10 ? c.toFixed(1) : Math.round(c)), Math.min],
    ['Speed', 'a photo', (r) => r.s, (s) => s.toFixed(1) + ' s', Math.min],
    ['Accuracy', 'titles read', (r) => r.pc, (p) => p.toFixed(0) + ' %', Math.max],
  ].map(([name, unit, get, show, pick]) => ({ name, unit, get, show, best: pick(...rows.map(get)) }))
  const W = 820, L = 238, C = (W - L - 8) / 3, T = 62, R = 46, H = T + rows.length * R + 8
  const label = rows.map((r) => `${r.name}: ${COLS.map((c) => c.show(c.get(r)) + ' ' + c.unit).join(', ')}`).join('. ')
  for (const [mode, bg, ink, dim, line, fill, on] of [['light', '#ffffff', '#191919', '#666666', '#e4e4e4', '#dcebfc', '#0c447c'], ['dark', '#0d1117', '#efefef', '#9c9c9c', '#2c323b', '#123a66', '#cfe4fb']]) {
    const t = (x, y, s, o = '', c = ink) => `<text x="${x}" y="${y}" fill="${c}" ${o}>${esc(s)}</text>`, mid = (k) => L + C * k + C / 2
    let g = COLS.map((c, k) => t(mid(k), 26, c.name, 'text-anchor="middle" font-size="16" font-weight="700"') + t(mid(k), 46, c.unit, 'text-anchor="middle" font-size="13"', dim)).join('')
    rows.forEach((r, i) => {
      const y = T + i * R, b = i ? '' : 'font-weight="700"'
      g += `<path d="M8 ${y}H${W - 8}" stroke="${line}"/>` + t(18, y + 29, r.name, `font-size="17" ${b}`)
      COLS.forEach((c, k) => {
        const best = c.get(r) === c.best
        if (best) g += `<rect x="${L + C * k + 5}" y="${y + 5}" width="${C - 10}" height="${R - 10}" rx="6" fill="${fill}"/>`
        g += t(mid(k), y + 29, c.show(c.get(r)), `text-anchor="middle" font-size="17" ${best || !i ? 'font-weight="700"' : ''}`, best ? on : ink)
      })
    })
    writeFileSync(out(`compare-${mode}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="system-ui,-apple-system,'Segoe UI',Helvetica,sans-serif" style="font-variant-numeric:tabular-nums" role="img" aria-label="${esc(label)}"><rect width="${W}" height="${H}" rx="8" fill="${bg}"/>${g}</svg>\n`)
  }
}

chart()
if (process.argv[2] === 'chart') process.exit()
const all = {}
for (const n of ['programming', 'piles', 'kitchen', 'fantasy-flash', 'sidewalk']) all[n] = await read(file(n), books)
await Promise.all([hero(all.programming), steps(all.programming), gallery(all)])
