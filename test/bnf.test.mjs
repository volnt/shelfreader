import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Catalogue, pack } from '../src/core.js'
import { build, isbn, records } from '../bench/bnf.mjs'

const pad = (n, width) => String(n).padStart(width, '0')
function record(id, title, { lang = 'fre', medium = 'Texte imprimé', surname = 'Été', series } = {}) {
  const fields = [['010', 'a' + id], ['101', 'a' + lang], ['200', 'a' + title + '$b' + medium], ['700', 'a' + surname + '$bZoé']]
  if (series) fields.push(['461', 't' + series])
  let dir = '', data = ''
  for (const [tag, value] of fields) {
    const field = '  \x1f' + value.replaceAll('$', '\x1f') + '\x1e'
    dir += tag + pad(Buffer.byteLength(field), 4) + pad(Buffer.byteLength(data), 5)
    data += field
  }
  const base = 25 + dir.length, length = base + Buffer.byteLength(data) + 1
  return Buffer.from(pad(length, 5) + 'cam  22' + pad(base, 5) + '   450 ' + dir + '\x1e' + data + '\x1d')
}

test('BnF checks ISBN-10 including X and both ISBN-13 prefixes', () => {
  assert.equal(isbn('2-268-02329-x'), '226802329X')
  assert.equal(isbn('978-2-37652-747-3'), '9782376527473')
  assert.equal(isbn('979-10-427-0360-8'), '9791042703608')
  for (const bad of ['2-268-02329-1', '9782376527474', '9791042703609', '', '123']) assert.equal(isbn(bad), undefined)
})

test('UNIMARC uses byte offsets, strips sort controls and distinguishes titles and volumes', () => {
  const id = '9782376527473'
  const buf = Buffer.concat([
    record(id, '\x98La \x9cforêt$hTome 2$iL’été'),
    record(id, 'Suite', { series: 'La forêt$v3' }),
    record(id, 'English', { lang: 'eng' }),
    record(id, 'Audio', { medium: 'Enregistrement sonore' }),
    record('9782376527474', 'Invalid'),
  ])
  assert.deepEqual([...records(buf)], [
    { isbn: id, title: 'L’été', author: 'Zoé Été', series: 'La forêt', volume: '2' },
    { isbn: id, title: 'Suite', author: 'Zoé Été', series: 'La forêt', volume: '3' },
  ])
  assert.throws(() => [...records(buf.subarray(0, -1))], /invalid UNIMARC/)
})

test('expansion preserves base records, coalesces editions and ranks before limiting additions', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'shelfreader-bnf-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const base = join(dir, 'base'), output = join(dir, 'expanded')
  mkdirSync(base)
  const original = pack([{ title: 'Origine', author: 'Zoé Été', isbn: '9780306406157', popularity: 3.5 }])
  writeFileSync(join(base, 'titles.txt'), original.titles)
  writeFileSync(join(base, 'codes.bin'), original.codes)
  writeFileSync(join(dir, 'sample.Unimarc_2709.UTF8'), Buffer.concat([
    record('0-306-40615-2', 'Same ISBN'),
    record('9782376527473', 'Autre'),
    record('9791042703608', 'Été'),
    record('226802329X', 'Ete'),
    record('2844851479', 'Origine'),
  ]))
  build(dir, output, base, 1)
  const c = new Catalogue(readFileSync(join(output, 'titles.txt'), 'utf8'), readFileSync(join(output, 'codes.bin')))
  assert.equal(c.n, 2)
  assert.deepEqual(c.work(0), new Catalogue(original.titles, original.codes).work(0))
  assert.equal(c.work(1).title, 'Été')
  assert.equal(c.work(1).isbn, '9791042703608')
  assert.equal(c.work(1).pop, 0)
  assert.throws(() => build(dir, output, base), { code: 'EEXIST' })
})
