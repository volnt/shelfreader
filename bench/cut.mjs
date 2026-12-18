// The N most popular books of a packed catalogue: node bench/cut.mjs FROM TO N
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
const [from, to, N] = process.argv.slice(2), codes = readFileSync(from + '/codes.bin'), total = codes.length / 5, n = Math.min(+N, total)
const text = readFileSync(from + '/titles.txt')
let end = 0
for (let i = 0; i < n; i++) { end = text.indexOf(10, end) + 1; if (!end) { end = text.length + 1; break } }
mkdirSync(to, { recursive: true })
writeFileSync(to + '/titles.txt', text.subarray(0, end - 1))
writeFileSync(to + '/codes.bin', Buffer.concat([codes.subarray(0, 4 * n), codes.subarray(4 * total, 4 * total + n)]))
console.log(n, 'of', total, 'books')
