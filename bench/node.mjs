// The whole chain in Node: a photo file -> spines with their text and book. Also an example of use without a browser.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import ort from 'onnxruntime-node'
import sharp from 'sharp'
import { recognise, spines, reconcile, NOTHING } from '../src/core.js'

const model = (n) => fileURLToPath(new URL('../models/' + n, import.meta.url)), LONG = 2200 // like src/worker.js
export const network = async (file) => { const s = await ort.InferenceSession.create(file, { intraOpNumThreads: 4 }); return async (x, dims) => (await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', x, dims) }))[s.outputNames[0]].data }
export const models = { finder: await network(model('finder.onnx')), reader: await network(model('reader.onnx')), chars: JSON.parse(readFileSync(model('letters.json'))) }
export const pixels = async (file, size) => { const { data, info } = await sharp(file).rotate().resize(size, size, { fit: 'inside', withoutEnlargement: true }).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); return { data, w: info.width, h: info.height } }

export async function read(file, books = NOTHING, set = models) {
  const long = set.long || LONG, full = await pixels(file, 4000), r = Math.max(full.w, full.h) / long, small = r > 1.15 ? await pixels(file, long) : full, out = []
  const found = await spines(set, small, full.w / small.w), todo = found.map((_, i) => i)
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (let i; (i = todo.shift()) !== undefined;) {
      let g = await recognise(set, books, full, found[i])
      for (let k = 0; g.next && k < 2; k++) g = await g.next()
      out[i] = { q: found[i].q, found: found[i].found, ...g }
    }
  }))
  return books === NOTHING ? out : await reconcile(books, out)
}
if (process.argv[1] === fileURLToPath(import.meta.url)) for (const g of await read(process.argv[2])) if (g.text) console.log(g.text)
