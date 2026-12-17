#!/usr/bin/env node
// shelfreader copy <folder>              puts the networks and the engine in a folder of your site
// shelfreader pack <books.json> <folder> makes titles.txt and codes.bin from a list of books (a JSON array, or one JSON object per line)
// shelfreader sizes                      for this repository: writes src/files.js after a change of network or engine
import { copyFileSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { pack } from '../src/pack.js'

const here = (p) => fileURLToPath(new URL('../' + p, import.meta.url)), [what, a, b] = process.argv.slice(2)
const FILES = { finder: ['finder.onnx', here('models/finder.onnx')], reader: ['reader.onnx', here('models/reader.onnx')], letters: ['letters.json', here('models/letters.json')],
  engine: ['ort.wasm', fileURLToPath(import.meta.resolve('onnxruntime-web/ort-wasm-simd-threaded.wasm'))] }

if (what === 'copy' && a) {
  mkdirSync(a, { recursive: true })
  for (const [name, from] of Object.values(FILES)) copyFileSync(from, join(a, name))
} else if (what === 'pack' && b) {
  const text = readFileSync(a, 'utf8').trim(), { titles, codes } = pack(text[0] === '[' ? JSON.parse(text) : text.split('\n').map((l) => JSON.parse(l)))
  mkdirSync(b, { recursive: true }); writeFileSync(join(b, 'titles.txt'), titles); writeFileSync(join(b, 'codes.bin'), codes)
  console.log(`catalogue: { titles: ['titles.txt', ${Buffer.byteLength(titles)}], codes: ['codes.bin', ${codes.length}] }`)
} else if (what === 'sizes') {
  writeFileSync(here('src/files.js'), `// Written by "shelfreader sizes".\nexport default ${JSON.stringify(Object.fromEntries(Object.entries(FILES).map(([k, [n, p]]) => [k, [n, statSync(p).size]])))}\n`)
} else { console.error('shelfreader copy <folder> | pack <books.json> <folder>'); process.exitCode = 1 }
