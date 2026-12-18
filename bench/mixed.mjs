// A controlled mixed layout. No reference titles are added to the catalogue.
// Run with node bench/mixed.mjs --catalogue=bench/out/cat-398826
import assert from 'node:assert/strict'
import sharp from 'sharp'
import { catalogue, defaultFolder } from './catalogue.mjs'
import { read } from './node.mjs'
import { centre } from '../src/find.js'
import { fold } from '../src/core.js'

async function mixed(layout) {
  const spine = (x, bg, text) => `<rect x="${x}" y="82" width="70" height="486" fill="${bg}" stroke="#30231d" stroke-width="3"/><text transform="translate(${x + 45} 522) rotate(-90)" font-size="29" fill="white">${text}</text>`
  const cover = (x, bg, lines, author) => `<g transform="translate(${x},64)">
    <rect width="322" height="504" fill="${bg}" stroke="#30231d" stroke-width="3"/>
    <text x="161" y="58" font-size="26">${author}</text>
    ${lines.map((l, i) => `<text font-weight="bold" font-size="43" x="161" y="${140 + i * 52}">${l}</text>`).join('')}
    <circle cx="158" cy="362" r="80" fill="#ec8842"/><path d="M25 450 L210 280 L300 450 Z" fill="#364b56"/>
    </g>`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1152" height="640" font-family="Arial, sans-serif">
  <rect width="1152" height="640" fill="#605448"/>
  <rect y="570" width="1152" height="70" fill="#e1cfad"/>
  ${spine(32,'#335477','Madame Bovary')}${spine(104,'#803350','Triste tigre')}${spine(176,'#446632','Les Misérables')}
  <g text-anchor="middle" transform="rotate(${layout === 'tilted' ? 5 : 0},410,330)">${cover(248,'#f8eaca',['La gloire','de mon père'],'Marcel Pagnol')}
  ${layout === 'single' ? '' : cover(572,'#a4cedc',['Le château','de ma mère'],'Marcel Pagnol')}</g>
  ${layout === 'single' ? spine(572,"#923933","La peste")+spine(644,"#363837","Eragon")+spine(716,"#814251","L’Aîné")+spine(788,"#124667","Le BGG") : ''}
  ${spine(896,'#134663','Hors d’atteinte')}${spine(968,'#702340','Les fleurs du mal')}${spine(1040,'#2f5560','Le Petit Prince')}
  </svg>`
  return sharp(Buffer.from(svg)).png().toBuffer()
}

const folder = process.argv.find(arg => arg.startsWith('--catalogue='))?.slice(12) ?? defaultFolder
const books = catalogue({ folder, shelves: false })
for (const layout of ['single', 'adjacent', 'tilted']) {
  const data = await mixed(layout)
  const results = await read(data, books)
  const answers = results.filter(r => r.book).sort((a, b) => centre(a.q)[0] - centre(b.q)[0])
  const expected = ['Madame Bovary', 'Triste tigre', 'Les Misérables', 'La gloire de mon père',
    ...(layout === 'single' ? ['La peste', 'Eragon', 'L’Aîné', 'Le BGG'] : ['Le château de ma mère']),
    'Hors d’atteinte', 'Les fleurs du mal', 'Le Petit Prince']
  assert.equal(results.filter(r => r.found).length, expected.length)
  assert.deepEqual(answers.map(r => fold(r.book.title)), expected.map(fold))
  assert.deepEqual(answers.flatMap((r, i) => r.cover ? [i] : []), layout === 'single' ? [3] : [3, 4])
  assert.ok(answers.every(r => !r.also))
  console.log(layout, 'books in order', answers.length, 'front covers', answers.filter(r => r.cover).length)
}
