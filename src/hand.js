// One pair of hands: runs the two networks on one processor core. worker.js starts several of them.
import * as ort from 'onnxruntime-web/wasm'
let nets
onmessage = async ({ data: { files, id, net, x, dims } }) => {
  try {
    if (files) {
      ort.env.wasm.wasmBinary = files.wasm; ort.env.wasm.numThreads = 1
      const open = (b) => ort.InferenceSession.create(new Uint8Array(b))
      nets = open(files.finder).then(async (finder) => ({ finder, reader: await open(files.reader) })) // one after the other: the engine starts only once
      await nets
      return postMessage({ id })
    }
    const y = (await (await nets)[net].run({ x: new ort.Tensor('float32', x, dims) })).y.data.slice()
    postMessage({ id, y }, [y.buffer])
  } catch (e) { postMessage({ id, error: String(e?.message || e) }) }
}
