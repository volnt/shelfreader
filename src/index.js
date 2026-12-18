// The browser side: opens the photo, keeps a worker busy and reports progress.
import MODELS from './files.js' // names and sizes of the networks and of the engine

const LIMIT = 4000

export class ShelfError extends Error { // code: "unreadable" (not a picture), "small", "offline" (first download impossible) or "failed"
  constructor(code, message) { super(message); this.name = 'ShelfError'; this.code = code }
}

async function open(file) {
  const img = new Image() // second way, for files the first one refuses
  const bmp = await createImageBitmap(file).catch(() => { img.src = URL.createObjectURL(file); return img.decode().then(() => createImageBitmap(img)).finally(() => URL.revokeObjectURL(img.src)) })
    .catch(() => { throw new ShelfError('unreadable', 'This file cannot be opened as a picture') })
  const k = LIMIT / Math.max(bmp.width, bmp.height)
  if (k >= 1) return bmp
  const small = await createImageBitmap(bmp, { resizeWidth: Math.round(bmp.width * k), resizeHeight: Math.round(bmp.height * k), resizeQuality: 'high' })
  bmp.close()
  return small
}

// A light copy for the screen, with the size of what is read, so that outlines land in the right place.
async function copy(bmp) {
  const k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height)), c = Object.assign(document.createElement('canvas'), { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) })
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height)
  const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.8))
  c.width = 0 // frees the memory at once on phones
  return blob
}

// base: folder, ending with "/", where the files were copied by "npx shelfreader copy". Change its name whenever a file changes.
// catalogue: { titles: [name, size], codes: [name, size] }, two files of that folder made by pack(). Without it, spines are read but not named.
// cache: name under which the files are kept on the device.
// remote: address of a catalogue server (see src/remote.js). Then the catalogue files above are only fetched when it cannot be reached.
export function createReader({ base, catalogue, cache = 'shelfreader', remote }) {
  const files = { ...MODELS, ...catalogue }, where = () => new URL(base, location.href).href
  let worker, last = 0
  const start = () => worker ||= new Worker(new URL('./worker.js', import.meta.url), { type: 'module' })
  const setup = () => ({ base: where(), files, cache, remote: remote && new URL(remote, location.href).href })
  return {
    // Gets everything ready before the photo is taken. A first download waits for the photo, unless on wifi or forced.
    async warm(force) {
      if (remote) fetch(setup().remote).then((r) => r.body?.cancel(), () => {}) // a server asleep starts loading its catalogue
      const here = (await caches.keys().catch(() => [])).includes(cache + ' ' + where())
      if (!worker && (force || here || navigator.connection?.type === 'wifi')) start().postMessage({ id: 0, ...setup() })
    },
    stop() { worker?.postMessage({ id: ++last }) },
    // on({ step, ... }) follows the work: photo, load, find, spines, book, first (every spine was looked at once), book again for
    // the doubtful ones, done. Resolves at "first".
    async read(file, on) {
      const bmp = await open(file), id = ++last
      if (Math.min(bmp.width, bmp.height) < 300) throw new ShelfError('small', 'This picture is too small')
      on({ step: 'photo', blob: await copy(bmp), w: bmp.width, h: bmp.height })
      start()
      return new Promise((resolve, reject) => {
        const stop = (message) => { worker?.terminate(); worker = null; console.error(message); on({ step: 'done' }) // when it breaks during the second look, the list stays
          reject(new ShelfError(navigator.onLine ? 'failed' : 'offline', message)) }
        worker.onmessage = ({ data }) => {
          if (data.id !== undefined && data.id !== id) return
          if (data.step === 'error') return stop(data.message)
          on(data)
          if (data.step === 'first') resolve()
        }
        worker.onerror = (e) => stop(e.message || 'worker')
        worker.postMessage({ id, bmp, ...setup() }, [bmp])
      })
    },
  }
}
