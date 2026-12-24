# Catalogues

Letters on spines are often misread. A catalogue, any list of books with an ISBN, turns them into a title, an author and an ISBN. shelfreader compares each book with the *probability* of every letter, so it can recover from mistakes.

| | In a file | On a server |
|---|---|---|
| Good for | One language, up to a few hundred thousand books | Every language, millions of books |
| Works offline | Yes | No, unless you add a file as a fallback |
| What leaves the device | Nothing | The letters read, never the photo |

No catalogue comes with this repository. [Some are open](#where-to-find-books).

## In a file

List your books, as a JSON array or one JSON object per line:

```json
[{ "title": "Le Petit Prince", "author": "Antoine de Saint-Exupéry", "isbn": "9782070612758", "popularity": 7 }]
```

`title` and `isbn` are required. `author`, `series` and `volume` help. `popularity`, from 0 to 7.9, decides when a spine fits several books.

```sh
npx shelfreader pack books.json public/shelf-1
```

This prints the option to give to `createReader`:

```js
const reader = createReader({
  base: '/shelf-1/',
  catalogue: { titles: ['titles.txt', 16938900], codes: ['codes.bin', 1994130] },
})
```

About 400,000 French books take 19 MB before compression.

## On a server

The phone sends the letters it read on each spine, grouped in about 80 requests for a full shelf.

```js
// server (Node)
import { readFileSync } from 'node:fs'
import { Catalogue } from 'shelfreader/core'
import { answer } from 'shelfreader/remote'

const books = new Catalogue(readFileSync('titles.txt', 'utf8'), readFileSync('codes.bin'))

// POST /api/books, JSON in and out
const reply = (body) => answer(books, body)
```

```js
// browser
const reader = createReader({ base: '/shelf-1/', remote: '/api/books' })
```

Add `catalogue` as well and it is downloaded, then used, only when the server cannot be reached. `reader.warm()` sends a GET to the same address, to wake a sleeping server.

**What to expect:** six million books take 3.4 GB of memory and load in about 20 seconds. A photo costs about 12 seconds of server CPU.

## Where to find books

| Source | Books | Licence |
|---|---|---|
| [Open Library](https://openlibrary.org/developers/dumps) | Every language | CC0 |
| [Bibliothèque nationale de France](https://api.bnf.fr/index.php/fr/notices-bibliographiques-de-la-bibliographie-nationale-francaise) | French | Licence Ouverte |
| Loans of the Paris libraries | French, with popularity | ODbL |

Their licences apply to the catalogue you make from them.

**From Open Library:** [`bench/openlibrary.mjs`](../bench/openlibrary.mjs) keeps one book per work and language, in the Latin alphabet, ranked by readers and editions. The steps are at the top of the script. All of it takes a machine with about 40 GB of memory.

**From the BnF:** download one year of *Livres* in **Unimarc UTF8** (about 4 GB) and put the `.UTF8` files in `bench/out/bnf/`. Then, from a clone of this repository:

```sh
node --max-old-space-size=6144 bench/bnf.mjs bench/out/bnf bench/out/my-catalogue - 400000
```

The last two arguments are a catalogue to add to (`-` for none) and a limit on the number of books added. The output folder must be new.

## Does a bigger catalogue help?

Only if it holds the books of the shelf. On the 582 books of the [benchmark](../bench/README.md), mostly not French, shelfreader 0.5.0 gave:

| Catalogue | Books named |
|---|---:|
| French | 50 |
| French and Open Library, 6.4 million books | 322, of which 212 with the exact title |

On a private shelf of 43 French books, both named 36: 29 sure, none of them wrong.
