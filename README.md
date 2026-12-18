# shelfreader

Reads the books on a shelf from **one photo**, entirely on the device: in a browser, in a web view, or in Node. No server, no API key, and the photo never leaves the phone.

```
photo ──▶ BiblioFinder ──▶ spines and text lines ──▶ BiblioReader ──▶ letters ──▶ your catalogue ──▶ books
           5.8 MB                                      6.2 MB                       (optional)
```

Both networks are small and included in [`models/`](models). What they can and cannot do is in the [model card](MODEL_CARD.md).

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
  if (m.step === 'spines') draw(m.spines)             // [{ q: [x0,y0, … x3,y3], found }] in pixels of the photo
  if (m.step === 'book') show(m.i, m.text, m.book)    // one spine was read
})
```

`read` resolves once every spine was looked at. Doubtful ones then get a second look, with more `book` messages until `done`.

| step | comes with |
|---|---|
| `photo` | `blob`, `w`, `h`: a light copy for the screen |
| `load`, `find` | `part`, from 0 to 1 |
| `spines` | `spines`: outlines `q`; `found` is false for text outside any outline |
| `book` | `i`, `text`, `book`, `sure`, optional `also`, `others`, `hint` (the line read best, to search with), `more` (a second look will follow) |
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

See [catalogue evaluation](bench/QUALITY.md) for the latest comparison of text recognition, identification and confident matches.

## In Node

[`bench/node.mjs`](bench/node.mjs) runs the same code with onnxruntime-node:

```sh
npm install && node bench/node.mjs photo.jpg
```

## How good is it?

Compared with Claude Opus 5.5, a large vision model called over the network, on the same photos and with the same scoring rule (18 December 2026):

| | shelfreader | Claude Opus 5.5 |
|---|---|---|
| Titles read, 5 public photos, 181 books | 139 (77 %) | 180 (99 %) |
| Titles read, 16 public photos, 361 books | 287 (80 %) | not measured |
| Books named, private French shelf, 43 books | 31 (72 %) with a catalogue, 14 without | 39 to 40 (91 to 93 %) |
| Time for a photo | 4.8 s on a laptop | 9.8 s, network not counted |
| Cost of 1,000 photos | $0 | about $47 |
| The photo | stays on the device | is sent to a service |
| Without a connection | works | does not |

**The large model reads much better.** shelfreader is for when the photo should stay on the phone, when there is no connection, or when nobody can pay for each photo. A catalogue and a person who checks the list make up for part of the difference.

| Photo | Books | shelfreader | Opus 5.5 |
|---|---|---|---|
| [Programming](bench/photos/programming.jpg): close and sharp | 14 | 12 | 14 |
| [Bookshop](bench/photos/books-on-a-shelf-2.jpg): two rows | 73 | 59 | 73 |
| [Kitchen](bench/photos/kitchen.jpg): several languages | 28 | 25 | 28 |
| [Piles](bench/photos/piles.jpg): flash, leaning books | 45 | 29 | 45 |
| [Dictionaries](bench/photos/dictionaries.jpg): yellow and blurred | 21 | 14 | 20 |

How it was measured:

- A title is found when at least three quarters of its letters are there, whatever the spaces ([`bench/score.mjs`](bench/score.mjs)). On the public photos shelfreader works from the letters alone, without a catalogue.
- None of these photos was used for training. They are not larger than 2576 px.
- 8 of the 16 photos were used to tune the code, the other 8 were kept aside and scored once at the end: 104 of their 129 titles read (81 %), 110 named with the catalogue, 95 of them sure and no wrong one. [`bench/shelves.json`](bench/shelves.json) says which is which.
- With a catalogue of 213,000 French titles plus the titles of these shelves, shelfreader marks 107 of the 181 books as sure, and no wrong one. On the French shelf: 26 of 43, and no wrong one.
- shelfreader ran in Node on an Apple M1 Max, after a first run to warm up. **Phones are slower**, and were not measured properly yet.
- Opus ran three times on each photo, at its default effort, with one short request. Time is the mean of what the service reports. The cost is the tokens used at list price ($4 and $20 per million), without batch or cache discounts.
- **The lists of books were typed from enlarged photos with the help of the same large model, and no independent person checked them.** This may favour it. Five photos and one private shelf remain a small test: more photos with their list are the most useful contribution.

```sh
node bench/run.mjs -v                        # shelfreader
node bench/run.mjs --claude <model> 3 -v     # a Claude model, through the claude command: uses your own quota
```

## Training

See [`training/`](training).

## Licence

Code and networks: [Apache 2.0](LICENSE). BiblioReader comes from PP-OCRv6 by the PaddlePaddle authors ([NOTICE](NOTICE)). Photo authors: [CREDITS.md](CREDITS.md).
