// From the text lines of one spine to a book of the catalogue. Letters are compared by probability, not by the single best guess.
const LET = ' abcdefghijklmnopqrstuvwxyz0123456789', N = LET.length + 1 // class 0 is "nothing"
const IDX = new Uint8Array(128)
for (let i = 0; i < LET.length; i++) IDX[LET.charCodeAt(i)] = i + 1
export const fold = (s) => s.toLowerCase().replace(/’/g, "'").replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/ß/g, 'ss').normalize('NFD').replace(/[^\x00-\x7f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim() // eslint-disable-line no-control-regex

// Which plain letter each letter of the reader belongs to. Punctuation counts as a space.
export const folder = (chars) => chars.map((c, i) => (i ? IDX[(fold(c) || ' ').charCodeAt(0)] : 0))

// (steps x letters) probabilities -> one line: log probabilities of plain letters, best guess, and how sure the reader is.
export function line(p, steps, letters, to) {
  const lp = new Float32Array(steps * N), regret = new Float32Array(steps * N)
  let text = '', last = 0, sum = 0, n = 0
  const at = [] // step of each letter of text
  for (let t = 0; t < steps; t++) {
    for (let c = 0; c < letters; c++) lp[t * N + to[c]] += p[t * letters + c]
    let k = 0
    for (let c = 0; c < N; c++) { const v = (lp[t * N + c] = Math.log(lp[t * N + c] + 1e-6)); if (v > lp[t * N + k]) k = c }
    const b = lp[t * N + k]
    for (let c = 0; c < N; c++) regret[t * N + c] = b - lp[t * N + c]
    if (k) { sum += b; n++; if (k !== last) { text += LET[k - 1]; at.push(t) } }
    last = k
  }
  const lead = text.length - text.trimStart().length
  return { steps, regret, text: text.trim(), at: at.slice(lead, lead + text.trim().length), conf: n ? sum / n : -9 }
}

// The same line cut in two at a space of its text: [before, after], each a line of its own.
export function cut(l, i) {
  const s = l.at[i], a = { ...l, steps: s, regret: l.regret.subarray(0, s * N), text: l.text.slice(0, i).trim(), at: l.at.slice(0, i) }, k = i + 1
  return [a, { ...l, steps: l.steps - s, regret: l.regret.subarray(s * N), text: l.text.slice(k), at: l.at.slice(k).map((t) => t - s) }]
}

// Cost of reading a word somewhere in the line, against the reader's own best guess. Free start and end.
const D = new Float64Array(400)
function align({ regret, steps }, s) {
  const m = 2 * s.length
  if (m > 398 || s.length > steps) return 1e9
  D.fill(1e9, 0, m + 1); D[0] = 0
  let out = 1e9
  for (let t = 0; t < steps; t++) {
    const g = t * N, blank = regret[g]
    for (let j = Math.min(m, 2 * t + 1); j > 0; j--) { // downwards, so that D[j-1] and D[j-2] are still the previous step
      let v = Math.min(D[j], D[j - 1])
      if (j & 1) { const c = s.charCodeAt(j >> 1); if (j > 2 && s.charCodeAt((j >> 1) - 1) !== c && D[j - 2] < v) v = D[j - 2]; D[j] = v + regret[g + IDX[c]] }
      else D[j] = v + blank
    }
    if (D[m - 1] < out) out = D[m - 1]
  }
  return out
}

// A title read in runs of words, in any order and on any line: "persisted she", "solitary practitioner a guide for the wicca".
// A short word inside the title may go unread ("facebook marketing dummies"). Each run after the first costs 2.
function pieces(ws, R, lines) {
  const n = ws.length, K = Math.min(n, Math.max(3, lines)), best = Array.from({ length: n + 1 }, () => new Array(K + 1).fill(1e9))
  // A repeated word needs evidence on separate lines, not two readings of the same print.
  for (const w of new Set(ws)) {
    const count = ws.filter((p) => p === w).length
    if (count > 1 && R(w).slice(0, lines).filter((c) => c < 1.5 * w.length).length < count) return 1e9
  }
  best[0][0] = 0
  for (let i = 0; i < n; i++) for (let k = 0; k <= K; k++) {
    const b = best[i][k]
    if (b >= 1e9) continue
    if (ws[i].length < 4 && i && i < n - 1) best[i + 1][k] = Math.min(best[i + 1][k], b + 2.2 * ws[i].length)
    if (k < K) for (let j = i + 1; j <= n; j++) best[j][k + 1] = Math.min(best[j][k + 1], b + Math.min(...R(ws.slice(i, j).join(' '))) + (k ? 2 : 0))
  }
  return Math.min(...best[n])
}

// A title printed across a narrow spine can wrap at any letter, even in the middle
// of a word. Account for each printed token once. Short connecting words are often
// absent from the line detector. Numbers and distinctive words must survive.
function wrapped(words, tokens, n) {
  const available = tokens.slice()
  let missing = 0, hits = 0, breaks = 0, typo = 0
  for (const word of words) {
    const i = available.indexOf(word)
    if (i >= 0) { available.splice(i, 1); hits++; continue }
    // One wrong letter in a longer word, supported by two other intact words.
    if (!typo && word.length >= 5 && words.length >= 3) {
      const j = available.findIndex((v) => {
        if (v.length !== word.length) return false
        let errors = 0
        for (let k = 0; k < v.length; k++) if (word[k] !== v[k] && ++errors > 1) return false
        return true
      })
      if (j >= 0) { available.splice(j, 1); typo++; continue }
    }
    let split = false
    for (let k = 3; k <= word.length - 3; k++) {
      const a = available.indexOf(word.slice(0, k)), b = available.lastIndexOf(word.slice(k))
      if (a < 0 || b < 0 || a === b) continue
      available.splice(Math.max(a, b), 1)
      available.splice(Math.min(a, b), 1)
      hits++; breaks++; split = true
      break
    }
    if (!split) {
      if (word.length >= 4 || /[0-9]/.test(word)) return Infinity
      missing += word.length
    }
  }
  return hits >= 2 && missing <= 0.3 * n ? 2 * missing + 2 * breaks + hits - 1 + 6 * typo : Infinity
}

const code = (s, i) => (IDX[s.charCodeAt(i)] * N + IDX[s.charCodeAt(i + 1)]) * N + IDX[s.charCodeAt(i + 2)]

const SHORT = 100 // books kept per search: a big catalogue needs more
export const NOTHING = { match: () => [] } // no catalogue: spines are read, no book is named

export class Catalogue {
  // text: one book per line, "title\tauthor\tseries\tvolume", most popular first. bin: 4 bytes of ISBN and 1 of popularity per book.
  constructor(text, bin) {
    this.text = text
    const n = (this.n = bin.length / 5), at = (this.at = new Uint32Array(n + 1)), CODES = N * N * N, count = new Uint32Array(CODES + 1), stamp = new Int32Array(CODES).fill(-1)
    this.bin = bin; this.pop = new Float32Array(n); this.norm = new Float32Array(n); this.vol = new Uint16Array(n)
    const folded = new Array(n)
    for (let i = 0, p = 0; i < n; i++) {
      at[i] = p
      const e = text.indexOf('\n', p), end = e < 0 ? text.length : e, f = (folded[i] = ' ' + fold(text.slice(p, text.lastIndexOf('\t', end - 1))) + ' ')
      this.vol[i] = +text.slice(text.lastIndexOf('\t', end - 1) + 1, end) || 0
      p = end + 1; this.pop[i] = bin[4 * n + i] / 32
      for (let j = 0; j < f.length - 2; j++) { const c = code(f, j); if (stamp[c] !== i) { stamp[c] = i; count[c + 1]++ } }
    }
    at[n] = text.length + 1
    for (let c = 0; c < CODES; c++) count[c + 1] += count[c]
    const rows = (this.rows = new Uint32Array(count[CODES])), next = count.slice()
    this.start = count; this.idf = new Float32Array(CODES)
    for (let c = 0; c < CODES; c++) this.idf[c] = count[c + 1] > count[c] ? Math.log(n / (count[c + 1] - count[c])) : 0
    stamp.fill(-1)
    for (let i = 0; i < n; i++) {
      const f = folded[i]
      let s = 0
      for (let j = 0; j < f.length - 2; j++) { const c = code(f, j); if (stamp[c] !== i) { stamp[c] = i; rows[next[c]++] = i; s += this.idf[c] ** 2 } }
      this.norm[i] = s ** 0.4 + 8 // (length ** .5) ** .8
    }
    this.score = new Float32Array(n)
    this.touched = new Uint32Array(Math.ceil(n / 32))
    this.queries = new WeakMap()
    this.authors = new Map() // last name -> books, most popular first
    for (let i = 0, p; i < n; i++) {
      const a = fold(text.slice((p = text.indexOf('\t', at[i]) + 1), text.indexOf('\t', p))), l = a.slice(a.lastIndexOf(' ') + 1)
      if (l.length > 3) { const b = this.authors.get(l); b ? b.length < 60 && b.push(i) : this.authors.set(l, [i]) }
    }
  }
  work(i) {
    const [t, a, s, n] = this.text.slice(this.at[i], this.at[i + 1] - 1).split('\t'), v = (this.bin[4 * i] | (this.bin[4 * i + 1] << 8) | (this.bin[4 * i + 2] << 16) | (this.bin[4 * i + 3] << 24)) >>> 0
    const d = (v >>> 30 ? '979' : '978') + String(v & 0x3fffffff).padStart(9, '0'), k = [...d].reduce((x, c, j) => x + c * (1 + 2 * (j & 1)), 0)
    return { title: t, author: a, series: s, volume: n, isbn: d + ((10 - (k % 10)) % 10), pop: this.pop[i] }
  }
  isAuthor(t) {
    return (this.authors.get(t.slice(t.lastIndexOf(' ') + 1)) || []).some((i) => fold(this.work(i).author) === t)
  }
  // Books sharing the rarest groups of three letters with the text.
  near(s, n, numbers) {
    s = ' ' + s + ' '
    const sc = this.score, touched = this.touched, codes = new Set()
    for (let j = 0; j < s.length - 2; j++) codes.add(code(s, j))
    // Groups found in more than one book in eight weigh little and cost the most: skipped when the text has enough others.
    const many = this.n / 8, rare = [...codes].filter((c) => this.start[c + 1] - this.start[c] <= many).length >= 4
    for (const c of codes) {
      if (rare && this.start[c + 1] - this.start[c] > many) continue
      const v = this.idf[c] ** 2
      for (let k = this.start[c]; k < this.start[c + 1]; k++) {
        const i = this.rows[k]
        sc[i] += v
        touched[i >>> 5] |= 1 << (i & 31)
      }
    }
    const best = []
    let least = 0
    // Visit only matching records, in catalogue order so ties still favour popular editions.
    for (let b = 0; b < touched.length; b++) for (let mask = touched[b]; mask; mask &= mask - 1) {
      const i = 32 * b + 31 - Math.clz32(mask & -mask)
      if (!sc[i]) continue
      const v = (sc[i] / this.norm[i]) * (1 + 0.03 * this.pop[i]) * (this.vol[i] && numbers.has(this.vol[i]) ? 1.6 : 1)
      sc[i] = 0
      if (best.length < n || v > least) {
        best.push([v, i])
        if (best.length >= 2 * n) { best.sort((a, b) => b[0] - a[0]); best.length = n; least = best[n - 1][0] }
      }
    }
    touched.fill(0)
    return best.sort((a, b) => b[0] - a[0]).slice(0, n).map((b) => b[1])
  }
  // lines of one spine, and other readings of the same print (whole) -> [{ s: score, ct: cost per title letter, ca: cost per author letter, ...book }] best first
  match(lines, whole = []) {
    const fit = (l) => l.text.replace(/[ \d]/g, '').length >= 3 && l.conf > -0.9, own = lines.filter(fit), J = own.length, ls = [...own, ...whole.filter(fit)]
    if (!ls.length) return []
    const numbers = new Set(lines.filter((l) => l.conf > -0.7).flatMap((l) => l.text.match(/\d+/g) || []).map(Number))
    // A crop occurs in several hypotheses. Reuse its shortlist only for the same volume hints.
    const key = [...numbers].join(',')
    const ids = new Set(J > 1 ? this.near(own.map((l) => l.text).join(' '), SHORT, numbers) : [])
    for (const l of ls) {
      const count = J === 1 && l === own[0] ? SHORT : l.text.length >= 5 ? (SHORT * 2) / 3 : 0
      if (!count) continue
      let hit = this.queries.get(l)
      if (!hit || hit.key !== key || hit.text !== l.text) {
        hit = { key, text: l.text, ids: this.near(l.text, SHORT, numbers) }
        this.queries.set(l, hit)
      }
      for (const i of hit.ids.slice(0, count)) ids.add(i)
    }
    for (const l of ls) for (const w of l.text.split(' ')) for (const i of this.authors.get(w) || []) ids.add(i)
    const tokens = lines.filter((l) => l.conf > -0.5).flatMap((l) => l.text.split(' '))
    const print = new Set(own.filter((l) => l.conf > -0.25).map((l) => l.text.replaceAll(' ', '')))
    const cost = new Map(), R = (s) => { let r = cost.get(s); if (!r) cost.set(s, (r = ls.map((l) => align(l, s)))); return r }
    const long = (l) => l.text.replace(/\bcollectif\b| /g, '').length, // "Collectif" stands for the author
      read = Math.max(1, own.reduce((a, l) => a + (l.conf > -0.3 && imprint(l.text) ? 0 : long(l)), 0), ...ls.slice(J).map(long)), out = []
    for (const i of ids) {
      const w = this.work(i), t = fold(w.title), n = t.replaceAll(' ', '').length
      if (!n) continue
      let ct = Math.min(...R(t))
      const ws = t.split(' ')
      if (J > 1) for (let k = 1; ws.length > 2 && k < ws.length; k++) { // long titles may be printed on two rows
        const x = R(ws.slice(0, k).join(' ')), y = R(ws.slice(k).join(' '))
        for (let a = 0; a < J; a++) for (let b = 0; b < J; b++) if (a !== b) ct = Math.min(ct, x[a] + y[b] + 1.5)
      }
      let moved = false, wrappedTitle = false
      if (ws.length > 1 && ws.length < 12) { const c = pieces(ws, R, J); if (c < ct - 0.5) { ct = c; moved = true } }
      if (ct > 0.25 * n && J > 1 && n >= 10 && ws.length >= 2) {
        const c = wrapped(ws, tokens, n)
        if (c < ct) { ct = c; moved = wrappedTitle = true }
      }
      // An end of the title may be hidden. Require whole lines of print and keep the guess unsure.
      if (ct > n && n >= 7 && ws.length > 1 && ws.length < 12 && new Set(ws).size === ws.length) for (let k = 1; k < ws.length; k++) {
        for (const part of [ws.slice(0, k), ws.slice(k)]) {
          const s = part.join(''), missing = n - s.length
          if (missing > 1 && (s.length < 12 || part.length < 2)) continue
          const c = Math.max(0.55 * n, 2.2 * missing + 2)
          if (c < ct && (print.has(s) || (part[0] === ws[0] && print.has(s + ws[k][0])) || part.every((p) => print.has(p)))) { ct = c; moved = true }
        }
      }
      // The surname must be readable, the other names then add to the evidence.
      const names = fold(w.author).split(' ').filter((p) => p.length > 2 && !ws.includes(p)).map((p) => ({ p, n: p.length, c: Math.min(...R(p)) / p.length }))
      const main = names.slice(-2).reduce((a, p) => (!a || p.c < a.c ? p : a), null), ca = main?.c ?? 9
      const seen = ca < 1.5 ? names.slice(-3).filter((p) => p.c < 1.5) : main ? [main] : [], na = seen.reduce((a, p) => a + p.n, 0), au = seen.reduce((a, p) => a + Math.max(0, 2.2 - p.c) * Math.min(p.n, 9), 0)
      // A printed main title and the surname can stand alone when a catalogue
      // adds a subtitle. Keep these matches tentative.
      const mainTitle = w.title.includes(':') ? fold(w.title.split(':', 1)[0]) : t
      const mainOnly = names.at(-1)?.c < 0.4 && ct > n && mainTitle !== t && mainTitle.length >= 6 && print.has(mainTitle.replaceAll(' ', ''))
      if (mainOnly) { ct = 0.8 * n; moved = true }
      // Series and volume: "One Piece 63" is another book than "One Piece 62".
      const serie = fold(w.series), sn = serie.replaceAll(' ', '').length, sc = sn > 2 ? Math.min(...R(serie)) / sn : 9, se = sc < 1.2 ? (2.2 - sc) * sn : 0
      const vol = w.volume ? (numbers.has(+w.volume) ? 5 : -2) : 0
      // evidence: letters explained, minus what reading this title costs, minus letters left unexplained
      const rest = read - (au ? na : 0) - (se ? sn : 0), more = au + se + vol + 0.9 * w.pop, extra = Math.max(0, rest - n)
      // A clearly read title can have a subtitle missing from the catalogue.
      const subtitle = extra > n && n >= 7 && ws.length > 1 && (own.some((l) => l.text === t) || ws.every((p) => own.some((l) => l.text === p)))
      const credited = ca < 0.4 && n >= 6 && own.some((l) => (' ' + l.text + ' ').includes(' ' + t + ' '))
      const full = (credited ? 10 : 0) + (mainOnly ? 1.8 * mainTitle.length : 2.2 * n - ct) + more - 0.55 * extra + (subtitle || wrappedTitle ? 9 : 0)
      // Comics often print only the series and the number.
      const short = se && vol > 0 ? more - 0.55 * Math.max(0, rest) : -99
      out.push({ ...w, ...(short > full ? { ct: sc, s: short } : { ct: ct / n, s: full }), ca, cl: names.at(-1)?.c ?? 9, vol, moved, left: extra / read })
    }
    // A longer book title can include both an author's name and the title of
    // their work. Prefer the two exact lines over a reconstruction which needs
    // additional words that aren't printed (e.g. a commentary or adaptation).
    const printed = new Set(own.filter((l) => l.conf > -0.15).map((l) => l.text))
    if (printed.size >= 2) {
      const exact = out.filter((w) => w.ct === 0 && w.cl === 0 && printed.has(fold(w.title)) && printed.has(fold(w.author)))
        .map((w) => fold(w.title)).filter((t) => t.length >= 6)
      if (exact.length) for (const w of out) {
        if (!w.moved || w.vol > 0) continue
        const title = fold(w.title)
        if (exact.some((t) => (' ' + title + ' ').includes(' ' + t + ' ')) &&
            title.split(' ').some((word) => !tokens.includes(word))) w.s -= 20
      }
    }
    // "Sylvia Plath" on a spine is the author far more often than a book about the author.
    const by = new Set(out.map((w) => fold(w.author)))
    const writer = (t) => by.has(t) || this.isAuthor(t)
    for (const w of out) { const t = fold(w.title); if ((t.includes(' ') && writer(t)) || /^(le )?collectif$/.test(t)) w.s -= 25 }
    return out.sort((a, b) => b.s - a.s)
  }
}

// Publishers, collections and words about the edition. A line made of nothing else says nothing against a title.
const IMPRINT = new Set(`edition editions editeur editeurs publisher publishers publishing publications press books book series collection
bestselling bestseller bestsellers international new york times paperback hardcover illustrated revised texte integral inedit roman romans
poche livre folio gallimard jeunesse hachette flammarion grasset fayard seuil points babel actes sud albin michel robert laffont julliard plon stock
minuit pocket jailu denoel larousse bordas nathan casterman dargaud dupuis glenat delcourt rivages payot belin hatier magnard milan bayard
penguin vintage picador harpercollins harper collins bantam doubleday knopf anchor macmillan faber bloomsbury routledge springer wiley pearson mcgraw hill
oreilly addison wesley prentice hall oxford cambridge university harvard princeton yale mit norton scribner schuster simon random house taschen phaidon
suhrkamp fischer rowohlt reclam insel hanser dtv planeta alianza anagrama mondadori einaudi feltrinelli adelphi de du le la les et and the of a`.split(/\s+/))
export const imprint = (text) => { const ws = text.split(' '); return ws.every((w) => IMPRINT.has(w) || /^\d+(st|nd|rd|th|e|eme)?$/.test(w)) && ws.some((w) => w.length > 3 && IMPRINT.has(w)) }

const LEFT = 0.3 // part of the print that a title alone may leave unexplained: "The Intelligent Enneagram" is not "Intelligent ?"
// -> { book, sure } ; book is null when nothing fits well enough to be shown
export function verdict(r) {
  if (!r.length) return { book: null, sure: false }
  const w = r[0], t = fold(w.title), n = t.replaceAll(' ', '').length
  // Another volume of the same series counts as another book, unless the number was read on the spine.
  const different = (x) => fold(x.title) !== t || (x.volume && w.volume && x.volume !== w.volume && w.vol <= 0)
  const other = r.find(different)?.s ?? -99, rival = r.find((x) => fold(x.title) === t && fold(x.author) !== fold(w.author))?.s ?? -99
  // A poor title alignment can still score well on length. Keep it as a
  // competitor for confidence, but let a clear reading through for review.
  const alternative = w.ct < 0.6 && n >= 10 && w.s - other <= 1.5
    ? r.find((x) => x.ct < 1.4 && different(x))?.s ?? -99 : other
  const good = w.ct < 1.1 && w.s - other > 3, clear = w.s - rival > 2
  // A lone surname on a spine is the author, not a book called like that. And a few garbled letters can fit many short titles: hence the least score.
  const self = !t.includes(' ') && n > 5 && fold(w.author).split(' ').some((p) => p.startsWith(t.slice(0, 5)))
  return { book: good || (w.ct < 1.4 && w.s - alternative > 1.5 && n > 5) ? w : null, sure: good && !self && (!w.moved || w.ct < 0.5) && ((w.cl < 1.1 && (w.s > 32 || w.vol > 0) && n >= 4) || (clear && w.left < LEFT && ((n >= 14 && w.ct < 0.6) || (n >= 10 && w.ct < 0.3 && w.s - other > 10)))) }
}
