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
| `book` | `i`, `text`, `book`, `sure`, `others`, `hint` (the line read best, to search with), `more` (a second look will follow) |
| `first`, `done` | |

`read` rejects with a `ShelfError` whose `code` is `unreadable`, `small`, `offline` or `failed`. `reader.stop()` gives up on the current photo.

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

## In Node

[`bench/node.mjs`](bench/node.mjs) runs the same code with onnxruntime-node:

```sh
npm install && node bench/node.mjs photo.jpg
```

## How good is it?

`node bench/score.mjs -v` gives **58 titles read of 73** on a [bookshop photo](test/photos/books-on-a-shelf-2.jpg) that no network was trained on, from the letters alone, without a catalogue. With a French catalogue, on one private shelf of 43 books, about 31 are found (28 to 33 depending on the crop), 23 to 28 of them marked as sure, and 0 or 1 marked as sure by mistake.

With that same French catalogue on the English bookshop photo, where nearly every answer can only be wrong, one book is marked as sure by mistake; the other guesses are offered as questions.

**Two shelves are not a benchmark.** More photos with their list of books are the most useful contribution: see [`bench/shelves.json`](bench/shelves.json).

## Training

See [`training/`](training).

## Licence

Code and networks: [Apache 2.0](LICENSE). BiblioReader comes from PP-OCRv6 by the PaddlePaddle authors ([NOTICE](NOTICE)). Photo authors: [CREDITS.md](CREDITS.md).
