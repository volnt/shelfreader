// The larger open models (PP-OCRv6 medium, Apache 2.0, see training/README.md), to compare each step of shelfreader with.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { quads } from '../src/find.js'
import { network } from './node.mjs'

const W = (n) => fileURLToPath(new URL('../training/weights/' + n, import.meta.url))

// A reader for read.js: { reader, chars }. size: 'medium', 'small' (the original PP-OCRv6, before our training) or 'tiny'.
export async function reader(size = 'medium') {
  const n = `PP-OCRv6_${size}_rec`, yml = readFileSync(W(n + '.yml'), 'utf8'), list = yml.slice(yml.indexOf('character_dict:')).split('\n').slice(1), chars = ['']
  for (const l of list) { const m = /^\s*- ?(.*)$/.exec(l); if (!m) break; const c = m[1]; chars.push(/^'.*'$/.test(c) ? c.slice(1, -1).replaceAll("''", "'") : /^".*"$/.test(c) ? JSON.parse(c) : c) }
  chars.push(' ')
  return { reader: await network(W(n + '.onnx')), chars }
}

// Lines of text of a picture ({ data, w, h }, RGBA) -> [{ q, conf }], in its pixels.
export async function texts(size = 'medium') {
  const net = await network(W(`PP-OCRv6_${size}_det.onnx`)), M = [0.485, 0.456, 0.406], S = [0.229, 0.224, 0.225]
  return async ({ data, w, h }) => {
    const W = Math.ceil(w / 32) * 32, H = Math.ceil(h / 32) * 32, n = W * H, x = new Float32Array(3 * n)
    for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) for (let c = 0; c < 3; c++) x[c * n + y * W + X] = (data[(Math.min(h - 1, y) * w + Math.min(w - 1, X)) * 4 + 2 - c] / 255 - M[c]) / S[c]
    const p = await net(x, [1, 3, H, W])
    return quads({ w: W, h: H }, p, 0.2, 12, (a, b) => (1.4 * a * b) / (a + b)).filter((t) => t.conf > 0.45).map((t) => ({ ...t, q: t.q.map((v) => v / 2) })) // quads() counts in half pixels
  }
}
