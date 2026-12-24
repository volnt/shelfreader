# Benchmark

How many of the titles on a photo does a reader find? **32 [photos](photos) from Wikimedia Commons, 582 [books](shelves.json)**, in several languages: rows, piles, covers, library stickers, reflections.

## Results

shelfreader 0.6.0, without a catalogue, on an Apple M1 Max:

| Photos | Titles read | | Mean time per photo |
|---|---:|---:|---:|
| 16 original | 324 of 361 | 90 % | 2.2 s |
| 16 added later | 179 of 221 | 81 % | 1.7 s |
| **All 32** | **503 of 582** | **86 %** | **1.9 s** |

In Chrome, with the same workers as an Android web view, it reads 502 titles in 3.3 s: see [browser/](browser). Phones are slower and not measured yet.

### Against other readers

On the 16 original photos. The others have not been run on the 16 added later.

![Titles found against the cost of 1,000 photos. shelfreader 0.6.0 finds 90 % for free, next to cloud models from 82 % to 96 %](chart.svg)

| Reader | Titles read | | 1,000 photos | Time per photo |
|---|---:|---:|---:|---:|
| Claude Opus 5.5 | 347 | 96 % | $48 | 11.2 s |
| GPT-6.1 Terra | 338 | 94 % | $7.0 | 11.7 s |
| Claude Sonnet 5.5 | 336 | 93 % | $20 | 6.4 s |
| Claude Haiku 5.5 | 325 | 90 % | $1.9 | 10.9 s |
| **shelfreader 0.6.0** | **324** | **90 %** | **free** | **2.2 s** |
| Claude Sonnet 5 | 315 | 87 % | $17 | 5.7 s |
| GPT-6 Luna | 296 | 82 % | $0.64 | 10.3 s |
| [Open Shelves](https://github.com/capjamesg/cv-book-svg) + GPT-6 Luna | 285 | 79 % | $0.85 | 16.0 s |
| [Bookshelf-Reader-API](https://github.com/LakshyaKhatri/bookshelf-reader-api) + Tesseract | 41 | 11 % | free | 8.3 s |

### With a catalogue

When the catalogue holds the books of the photos, among 400,000 others, shelfreader names 520 of the 582 books. It is sure of 422 answers, and 419 of those are right. A catalogue that lacks the books cannot name them: see [what to expect](../docs/catalogue.md#does-a-bigger-catalogue-help).

### Spine outlines

On 449 spines of 30 photos ([spines.json](spines.json)):

| Version | Outlined | Closely |
|---|---:|---:|
| 0.5.1 | 91 % | 59 % |
| 0.6.0 | 94 % | 86 % |

*Outlined* is an overlap (IoU) of at least one half, *closely* of three quarters. Segment Anything drew the reference and a large model checked it. The training outlines were made the same way, which may favour 0.6.0.

## Read these numbers with care

- **The original 16 photos guided shelfreader's tuning.** The cloud models had no such help.
- **One of them helped train the letter reader:** `books-on-a-shelf-2.jpg`, 73 books. Without it, the total is 442 of 509 (87 %). Versions of this page before 0.6.0 wrongly said no benchmark photo had been used.
- **The lists of books have no independent check.** Those of the original 16 were typed from enlarged photos with the help of a large model, which may favour large models.
- **Only titles count**, and approximately: a wrong volume number can go unnoticed, and the position of the book is not checked.
- **Each reader ran once,** on 18 December 2026, or 22 December for shelfreader 0.6.0.
- **On French books the sample is tiny:** 17 of 26 titles on the three French photos added later.

## Method

- **A title is read** when at least three quarters of its letters are there, whatever the spaces. Every reader is scored by [the same rule](score.mjs).
- **Every identifiable copy counts once.** Fragments too unclear to judge are listed as `optional` and not counted.
- **Cloud models** get one request per photo at medium effort, through the `claude` and `codex` commands. Their time includes the network, and for OpenAI the start of the command.
- **Cost** is the tokens of the photo and question at [list price](price.mjs), without discounts. OpenAI prices come from price trackers, December 2026.
- **Open Shelves** used GPT-4 with Vision, now retired: GPT-6 Luna reads instead. Bookshelf-Reader-API only cuts the photo: Tesseract reads the pieces. See [others/](others).

Raw answers of every reader are in [results/](results).

## Run it again

```sh
npm install
node bench/run.mjs -v                # all 32 photos
node bench/run.mjs set=original -v   # the 16 of the comparison
node bench/spines.mjs -v             # spine outlines
node bench/chart.mjs                 # redraws chart.svg from the saved results
node docs/visuals.mjs                # redraws the pictures of the README
```

Cloud models use your own quota: `node bench/run.mjs --model claude-haiku-5-5 -v`.

With a catalogue in `bench/out/cat/` ([how to build one](../docs/catalogue.md#where-to-find-books)):

```sh
node bench/quality.mjs -v              # your catalogue alone
node bench/quality.mjs --augmented -v  # with the books of the photos added
```

This check is stricter: exact title, and the author's surname. It prints the books named (`strict`), then the right answers (`correct`) among those it was `sure` of.

### On your own photos

Put photos in `bench/out/private/photos/`, which Git ignores, and describe them in `bench/out/private/shelves.json`:

```json
[{ "file": "sample.jpg", "books": [
  { "spine": [50, 20, 50, 400, 40], "title": "Voyage", "author": "Martin", "volume": "2" },
  { "spine": [100, 20, 100, 390, 50] }
] }]
```

`spine` holds the two ends of its middle line, then its width, in pixels of the upright photo reduced to 4000 px at most. Leave out the title when you cannot read it. Then run `node bench/located.mjs -v`.
