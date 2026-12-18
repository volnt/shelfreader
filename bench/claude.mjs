// The same job given to a large vision model, through the Claude Code command line signed in on this machine.
// claude(file, { model, effort }) -> { books: [{ title, author }], ms: time of the service alone, input, output: tokens }
import { spawn } from 'node:child_process'
import { tmpdir } from 'node:os'
import sharp from 'sharp'

export const ASK = 'List every book on the shelves of this photo whose title you can read on its spine, one entry per physical book (two copies: two entries). Copy the title as printed. Do not guess a title you cannot read. Answer with JSON only, no other text: [{"title": "...", "author": "..."}]'
export const SIZE = 2576 // longest side sent, in pixels: more would only be shrunk by the service

export async function claude(file, { model, effort = 'medium' }) {
  const data = (await sharp(file).rotate().resize(SIZE, SIZE, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 90 }).toBuffer()).toString('base64')
  const p = spawn('claude', ['-p', '--model', model, '--effort', effort, '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--strict-mcp-config', '--setting-sources', '', '--no-session-persistence', '--system-prompt', 'You read book spines.'], { cwd: tmpdir(), stdio: ['pipe', 'pipe', 'inherit'] })
  p.stdin.end(JSON.stringify({ type: 'user', message: { role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data } }, { type: 'text', text: ASK }] } }) + '\n')
  let out = ''
  for await (const c of p.stdout) out += c
  const lines = out.trim().split('\n').map((l) => JSON.parse(l)), r = lines.findLast((l) => l.type === 'result')
  if (!r || r.is_error) throw new Error(r?.result || 'no answer')
  const text = r.result, books = JSON.parse(text.slice(text.indexOf('['), text.lastIndexOf(']') + 1))
  const u = r.usage // the command line caches its request, which a single call to the API would not: everything sent is counted as plain input
  return { books, ms: r.duration_api_ms, input: u.input_tokens + u.cache_creation_input_tokens + u.cache_read_input_tokens, output: u.output_tokens }
}
