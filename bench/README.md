# Benchmark

How many of the titles on a photo does a reader find? **23 [photos](photos) from Wikimedia Commons, 711 [books](shelves.json)**, in several languages: rows, piles, library stickers, reflections, upside-down spines.

## Results

Without a catalogue. Every Claude and GPT model ran at **medium** thinking effort, including the one inside Open Shelves; low, high and max were not tried. shelfreader ran on an Apple M1 Max.

![The Pareto front, for price, speed and download size: shelfreader is on all three](pareto.svg)

The blue line is the Pareto front: for each reader below it, another reads at least as many titles for the same price, time or size, or less. shelfreader is on it all three times.

| Reader | Titles read | | Average photo | 1,000 photos | Time per photo |
|---|---:|---:|---:|---:|---:|
| Claude Opus 5.6* | 671 | 94 % | 99 % | $42 | 7.3 s |
| Claude Opus 5.5 | 622 | 87 % | 94 % | $58 | 14.0 s |
| GPT-6.1 Terra | 598 | 84 % | 91 % | $8.1 | 16.9 s |
| Claude Sonnet 5.5 | 570 | 80 % | 91 % | $20 | 5.9 s |
| **shelfreader 0.6.0** | **544** | **77 %** | **84 %** | **free** | **3.0 s** |
| [PP-OCRv6 medium](https://huggingface.co/PaddlePaddle/PP-OCRv6_medium_rec), 139 MB | 515 | 72 % | 80 % | free | 7.1 s |
| Claude Sonnet 5 | 507 | 71 % | 86 % | $19 | 6.3 s |
| Claude Haiku 5.5 | 505 | 71 % | 86 % | $2.1 | 12.2 s |
| [PP-OCRv6 small](https://huggingface.co/PaddlePaddle/PP-OCRv6_small_rec), 31 MB | 502 | 71 % | 77 % | free | 2.0 s |
| [PP-OCRv6 tiny](https://huggingface.co/PaddlePaddle/PP-OCRv6_tiny_rec), 6 MB | 428 | 60 % | 67 % | free | 0.8 s |
| Apple Vision, built into macOS and iOS | 395 | 56 % | 72 % | free | 1.1 s |
| GPT-6 Luna | 278 | 39 % | 68 % | $0.68 | 12.2 s |
| [Open Shelves](https://github.com/capjamesg/cv-book-svg) + GPT-6 Luna | 252 | 35 % | 64 % | $1.0 | 21.7 s |
| [Qwen3.5-0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B), 1.75 GB | 213 | 30 % | 49 % | free | 21.3 s |
| [Bookshelf-Reader-API](https://github.com/LakshyaKhatri/bookshelf-reader-api) + Tesseract | 49 | 7 % | 12 % | free | 8.1 s |

\* Claude Opus 5.6 also typed the lists of books: see [the limits](#read-these-numbers-with-care).

*Average photo* gives every photo the same weight, whatever its number of books.

In Chrome, with the same workers as an Android web view, shelfreader reads 551 titles in 4.8 s: see [browser/](browser). Phones are slower and not measured yet.

### With a catalogue

When the catalogue holds the books of the photos, among 400,000 others, shelfreader names 564 of the 711 books. It is sure of 469 answers, and 463 of those are right. A catalogue that lacks the books cannot name them: see [what to expect](../docs/catalogue.md#does-a-bigger-catalogue-help).

## Two sets that never meet

| | Used for | Photos | Books listed |
|---|---|---:|---:|
| **Test** (this folder) | The scores above, and nothing else | 23 | 711 |
| **Training** ([shelves](../training/shelves)) | Tuning the reader | 32 | 582 |
| **Training** ([photos](../CREDITS.md)) | Teaching the networks | 409 | not listed |

- No photo and **no photographer** is in both, and no shelf was found in both. [A test](../test/split.test.mjs) checks the photos and their authors at every change.
- The test photos were chosen, and their books listed, **before** shelfreader had read any of them.
- shelfreader 0.6.0 was finished before this test set existed. On its own tuning photos it reads 86 %: the difference is why the two are kept apart.

**Please keep it that way:** never use a mistake on a test photo to improve the reader. New photos are welcome in either set, with a photographer the other does not have.

## Read these numbers with care

- **One photo holds a third of the books:** `paperback-wall.jpg`, 235 of them. shelfreader is ahead of Claude Haiku 5.5 and Sonnet 5 in total, and slightly behind both on the average photo. GPT-6 Luna gave no answer at all for that photo.
- **shelfreader reports more scraps.** It gives the letters of everything it sees: 297 texts match no book, against 15 at most for the Claude models and 1 for GPT-6.1 Terra. A catalogue filters them out.
- **The lists of books have no independent check.** Claude Opus 5.6 typed them from enlarged photos, before any reader ran. That may favour large models, and itself most of all. Of the 671 titles it then read, 659 were also read by another reader. Leaving out the other 12, it reads 94 % (659 of 699), Claude Opus 5.5 89 % and shelfreader 78 %. No reader found 26 of the titles.
- **Some titles were seen in print:** 48 of the 711, such as *Moby-Dick*, are among the 98,500 titles printed on drawn spines during training. Without them, shelfreader reads 506 of 663 (76 %).
- **Only titles count**, and approximately: a wrong volume number can go unnoticed, and the position of the book is not checked.
- **Titles in the Latin alphabet only.** The Japanese spines of `photobooks-women.jpg` are not counted.
- **Few French books**, although shelfreader was made for them.
- **The scores of PP-OCRv6 and Apple Vision are upper limits.** They give lines of text, not books: two neighbouring lines also count as one text, for titles printed on two rows.
- **Qwen3.5-0.8B repeats itself on crowded shelves,** up to 329 answers for 33 different titles. On the 14 photos where it hardly does, it reads 57 % and shelfreader 87 %. Its time would be better with the faster code that exists for other machines.
- **Few small vision models were tried.** Larger ones, from 2 billion parameters, may read more. They weigh several GB.
- **shelfreader's letter reader is not better than the PP-OCRv6 small it comes from,** only smaller. With that one instead, it reads 554 titles, within the margin of error. Its strength is finding the spines.
- **Each reader's answers come from one run,** on 24 and 25 December 2026. Times on the device were taken one reader at a time on 25 December, except Open Shelves and Bookshelf-Reader-API.

## Method

- **A title is read** when at least three quarters of its letters are there, whatever the spaces. Every reader is scored by [the same rule](score.mjs).
- **Every identifiable copy counts once.** Fragments too unclear to judge are listed as `optional` and not counted.
- **Cloud models** get one request per photo at medium thinking effort (`--effort medium` for Claude, `model_reasoning_effort="medium"` for GPT), through the `claude` and `codex` commands. Their time includes the network, and for OpenAI the start of the command.
- **Cost** is the tokens of the photo and question at [list price](price.mjs), without discounts. OpenAI prices come from price trackers, December 2026.
- **Open Shelves** used GPT-4 with Vision, now retired: GPT-6 Luna reads instead. Bookshelf-Reader-API only cuts the photo: Tesseract reads the pieces. See [others/](others).
- **PP-OCRv6, Apple Vision and Qwen3.5-0.8B** run on the same machine as shelfreader, as published: [lines.mjs](others/lines.mjs), [vision.swift](others/vision.swift) and [qwen.py](others/qwen.py).

Raw answers of every reader are in [results/](results).

## Run it again

```sh
npm install
node bench/run.mjs -v                # the test photos
node bench/run.mjs set=train -v      # the tuning photos: use these to improve the reader
node bench/spines.mjs -v             # spine outlines, on the tuning photos
node bench/chart.mjs                 # redraws chart.svg from the saved results
node bench/pareto.mjs                # redraws pareto.svg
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
