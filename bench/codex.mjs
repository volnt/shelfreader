// The same job given to an OpenAI model, through the Codex command line signed in on this machine.
// codex(file, { model, effort }) -> { books, ms: wall time of the command, input, output: tokens }
// Codex adds its own instructions to every request (about 12,400 tokens). They are measured once and taken off, so the
// input counted is the photo and the question only, as a single call to the API would send.
import { spawn } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { writeFileSync } from 'node:fs'
import sharp from 'sharp'
import { ASK, SIZE } from './claude.mjs'

function run(args, prompt) {
  return new Promise((ok, no) => {
    const p = spawn('codex', ['exec', '-s', 'read-only', '--skip-git-repo-check', '--json', '-C', tmpdir(), ...args, '-'], { stdio: ['pipe', 'pipe', 'ignore'] })
    let out = ''; p.stdout.on('data', (c) => (out += c)); p.on('error', no)
    p.on('close', () => {
      const ev = out.trim().split('\n').filter((l) => l.startsWith('{')).map((l) => JSON.parse(l))
      const text = ev.filter((e) => e.type === 'item.completed' && e.item.type === 'agent_message').map((e) => e.item.text).join('\n'), u = ev.findLast((e) => e.type === 'turn.completed')?.usage
      u ? ok({ text, u }) : no(new Error('no answer: ' + out.slice(-300)))
    })
    p.stdin.end(prompt)
  })
}
const base = new Map() // model -> tokens Codex sends with an empty question
async function overhead(m) {
  if (!base.has(m)) { const r = await run(m, 'Answer with the word ok.'); base.set(m, r.u.input_tokens - 8) }
  return base.get(m)
}

export async function codex(files, { model, effort = 'medium', ask = ASK }) {
  const m = ['-m', model, '-c', `model_reasoning_effort="${effort}"`], o = await overhead(m), images = []
  for (const [i, f] of [files].flat().entries()) { const p = join(tmpdir(), `bench-${process.pid}-${i}.jpg`); writeFileSync(p, await sharp(f).rotate().resize(SIZE, SIZE, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 90 }).toBuffer()); images.push('-i', p) }
  const t = Date.now(), r = await run([...m, ...images], ask), ms = Date.now() - t
  const books = ask === ASK ? JSON.parse(r.text.slice(r.text.indexOf('['), r.text.lastIndexOf(']') + 1)) : r.text
  return { books, ms, input: r.u.input_tokens - o, output: r.u.output_tokens }
}
