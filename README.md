# shelfreader

Reads the books on a shelf from **one photo**, entirely on the device: in a browser, in a web view, or in Node. No server, no API key, and the photo never leaves the phone.

```
photo ──▶ BiblioFinder ──▶ spines, covers and text lines ──▶ BiblioReader ──▶ letters ──▶ your catalogue ──▶ books
           5.8 MB                                      6.2 MB                       (optional)
```

Both networks are small and included in [`models/`](models). What they can and cannot do is in the [model card](MODEL_CARD.md).

A single photo can mix upright front covers and spines. Keep the titles
and authors readable. The reader groups print on each cover using the same
detector and OCR as for spines. Artwork alone cannot identify a book.

## In a browser

```sh
npm install shelfreader
npx shelfreader copy public/shelf-1     # the two networks and the engine, 27 MB, downloaded once by each visitor
```

```js
import { createReader } from 'shelfreader'

const reader = createReader({ base: '/shelf-1/' })
reader.warm()                           // optional: gets ready before the photo is taken

await reader.read(file, (m) => {        // file: what <input type="file"> gives
  if (m.step === 'spines') draw(m.spines)             // [{ q: [x0,y0, … x3,y3], found, cover }] in pixels of the photo
  if (m.step === 'book') show(m.i, m.text, m.book)    // one book was read
})
```

`read` resolves once every region was looked at. Doubtful ones then get a second look, with more `book` messages until `done`.

| step | comes with |
|---|---|
| `photo` | `blob`, `w`, `h`: a light copy for the screen |
| `load`, `find` | `part`, from 0 to 1 |
| `spines` | `spines`: outlines `q`, `cover` for face-out books, `found` is false for text outside any outline |
| `book` | `i`, `cover`, `text`, `book`, `sure`, optional `also`, `others`, `hint` (the line read best, to search with), `more` (a second look will follow) |
| `first`, `done` | |

`read` rejects with a `ShelfError` whose `code` is `unreadable`, `small`, `offline` or `failed`. `reader.stop()` gives up on the current photo.

Replace the previous result for index `i` on each `book` message, including when `book` becomes null. A final check across the shelf can revise earlier guesses up to `done`. If two books share an outline, `also` holds the second result as `{ book, sure }`.

It starts module workers with `new URL('./worker.js', import.meta.url)`, which Vite and webpack 5 understand. With Vite, add `optimizeDeps: { exclude: ['shelfreader'] }` and `worker: { format: 'es' }`.

**Change the name of the folder** (`shelf-2`, …) whenever a file in it changes: files are kept on the device under that name.

## Naming the books

Letters on spines are often misread. A catalogue fixes most of it: every book is compared with the *probability* of each letter, not with the best guess. Bring any list of books that have an ISBN:

```sh
npx shelfreader pack books.json public/shelf-1
# books.json: [{ "title", "author", "series", "volume", "isbn", "popularity" }, …]   popularity from 0 to 7.9
```

It prints the `catalogue` option to give to `createReader`. `sure` is strict on purpose: show those as found, and the others as a question. A catalogue of 213,000 French titles takes 19 MB before compression.

No catalogue comes with this repository. Open ones exist, for instance the loans of the Paris libraries (ODbL) or the BnF catalogue (Licence Ouverte). Their licences apply to what you make of them.

You can [build a French catalogue from the BnF export](bench/QUALITY.md#french-catalogue-expansion) or add records to an existing catalogue. See [catalogue evaluation](bench/QUALITY.md) for measurements of coverage, identification and speed.

## In Node

[`bench/node.mjs`](bench/node.mjs) runs the same code with onnxruntime-node:

```sh
npm install && node bench/node.mjs photo.jpg
```

## How good is it?

The same 16 public photos (361 books) given to shelfreader, to two open-source shelf readers and to cloud vision models, with the same scoring rule (18 December 2026, one run each):

![Titles found against the cost of 1,000 photos](bench/chart.svg)

| Reader | Titles found | 1,000 photos | Time a photo | The photo |
|---|---|---|---|---|
| Claude Opus 5.5 | 347 (96 %) | $48 | 11.2 s | sent to a service |
| GPT-6.1 Terra, medium effort | 338 (94 %) | $7.0 | 11.7 s | sent to a service |
| Claude Sonnet 5.5 | 336 (93 %) | $20 | 6.4 s | sent to a service |
| Claude Haiku 5.5 | 325 (90 %) | $1.9 | 10.9 s | sent to a service |
| Claude Sonnet 5 | 315 (87 %) | $17 | 5.7 s | sent to a service |
| **shelfreader 0.4.0**, letters alone | **309 (86 %)** | **free** | **3.5 s** | **stays on the device** |
| GPT-6 Luna | 296 (82 %) | $0.64 | 10.3 s | sent to a service |
| shelfreader 0.2.0 | 287 (80 %) | free | 3.3 s | stays on the device |
| [Open Shelves](https://github.com/capjamesg/cv-book-svg): Grounding DINO + SAM, each spine read by GPT-6 Luna | 285 (79 %) | $0.85 | 16.0 s | spines sent to a service |
| shelfreader 0.1.0 | 253 (70 %) | free | 2.9 s | stays on the device |
| [Bookshelf-Reader-API](https://github.com/LakshyaKhatri/bookshelf-reader-api) + Tesseract | 41 (11 %) | free | 8.3 s | stays on the device |

**Large models read better, and the cheap ones are now very cheap.** shelfreader 0.4.0 reads more titles than the smallest cloud model, for free, without a connection and without the photo leaving the phone. With a catalogue that holds the titles of these shelves it names 350 of the 361 books (97 %), but that is not the same test as reading.

| Version | Titles read, 16 photos | Private French shelf, 43 books, with a catalogue |
|---|---|---|
| 0.1.0 | 253 (70 %) | |
| 0.2.0 | 287 (80 %) | 31 named, 26 sure, none wrong |
| 0.3.0 | 309 (86 %) | 33 named, 28 sure, none wrong |
| 0.3.1 | 309 (86 %) | 36 named, 28 sure, none wrong |
| 0.4.0 | 309 (86 %) | 36 named, 29 sure, none wrong |

Claude Opus 5.5 reads 39 to 40 books of the private shelf. 0.3.1 rereads small print and suggests titles cut in two when the author is visible: the 3 extra books are all "to check". **No test is unseen any more**: 0.3.1 was tuned on the private shelf, and from 0.3.0, the 16 public photos, including the 8 kept aside, guided the changes, so they now measure progress rather than what a new shelf would give. Before that, the 8 photos kept aside gave 104 of 129 titles with 0.2.0, against 98 with 0.1.0.

How it was measured:

- A title is found when at least three quarters of its letters are there, whatever the spaces ([`bench/score.mjs`](bench/score.mjs)). Every reader gives a list of texts and is scored by the same rule; the cloud models are asked for one entry per physical book, in one request per photo ([`bench/claude.mjs`](bench/claude.mjs), [`bench/codex.mjs`](bench/codex.mjs)).
- None of these photos was used for training. They are not larger than 2576 px. Each version of shelfreader was run again on today's photos and rule ([`bench/results/`](bench/results)); its time depends on the load of the machine. [`bench/shelves.json`](bench/shelves.json) says which photo is in which set; the answers of every reader are in [`bench/results/`](bench/results).
- Cost is the tokens of the photo and the question at list price ([`bench/price.mjs`](bench/price.mjs)), without batch or cache discounts. OpenAI prices are as reported by price trackers in December 2026. Claude models ran through the `claude` command and OpenAI models through the `codex` command, both at medium effort; the instructions these commands add are not counted. Time is what the service reports for Claude and the whole command for OpenAI, so OpenAI times include a second or so of start-up.
- shelfreader, Grounding DINO and SAM ran on an Apple M1 Max. **Phones are slower**, and were not measured properly yet.
- Claude Sonnet 4.5 was retired on 30 November 2026 and could not be run; Sonnet 5 stands in.
- Open Shelves ([`bench/others/`](bench/others)): its own spine finder (Grounding DINO asked for "book spine", Segment Anything for the outline) and its own question for each spine. GPT-4 with Vision, which it used, is retired: GPT-6 Luna reads instead, 20 spines per request. Bookshelf-Reader-API only cuts the photo along straight vertical lines and leaves the reading to another service: Tesseract reads each piece. Both are run as their authors wrote them, as far as possible; details are at the top of each script.
- **The lists of books were typed from enlarged photos with the help of a large model, and no independent person checked them.** This may favour the large models. More photos with their list are the most useful contribution.

```sh
node bench/run.mjs -v                                  # shelfreader
node bench/run.mjs --model claude-haiku-5-5 -v         # a Claude model, through the claude command: uses your own quota
node bench/run.mjs --model gpt-6-luna -v               # an OpenAI model, through the codex command
node bench/chart.mjs                                   # bench/chart.svg and bench/out/chart.html
```

## Training

See [`training/`](training).

## Licence

Code and networks: [Apache 2.0](LICENSE). BiblioReader comes from PP-OCRv6 by the PaddlePaddle authors ([NOTICE](NOTICE)). Photo authors: [CREDITS.md](CREDITS.md).
