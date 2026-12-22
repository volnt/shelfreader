# Shelf recognition in Chromium

The benchmark runs the public `createReader` API in headless Chromium. Vite builds the actual module workers. The browser decodes the JPEGs, runs both ONNX networks in WebAssembly and reports the last reading for each region. The test server listens only on loopback. The reader needs no native OCR, catalogue, external service or additional model.

Each run warms the reader once, then processes the 32 public photos in the same order. The clock starts with a local Blob and includes decoding, preview generation, detection and OCR. First pass ends at `first`. Total time ends at `done`, including retries. The clock excludes the initial model download, warm-up, reading the input file from disk and scoring. Timings are from one run per version on an M1 Max. Android uses the same worker code, but device speed and image decoding can differ.

## Verify the measurements

Run `node bench/browser/report.mjs` to check the [saved readings](results.json) with the unchanged [public title scorer](../score.mjs). No browser installation is needed for this step. A text can match only one physical copy. The metric allows partial and approximate spellings. It measures title recall and does not establish a correct author, edition, ISBN or location. These photos informed development.

## Run from the repository root

Install the regular project dependencies and the separate browser tools. Set `CHROME` to the executable of a local Chrome or Chromium install. Without that variable, Playwright uses its matching locally installed headless shell.

```sh
npm ci
npm ci --prefix bench/browser
node bin/shelfreader.mjs copy bench/out/assets
CHROME=/path/to/chrome node bench/browser/run.mjs candidate all
```

The runner overwrites `bench/out/candidate.json` after each photo. Change the name for another run. Use `original` or `extension` in place of `all` for one split.

## Check the final catalogue pass

Run `node bench/browser/run.mjs catalogue /path/to/catalogue` with a French catalogue containing `titles.txt` and `codes.bin`. This separate check scans `french-pile.jpg` and handles the worker’s HTTP lookups in Playwright using the local catalogue. It requires a match and fails on browser errors even after the initial results are visible. It does not write benchmark scores.

## Chrome results on 22 December 2026

| Version | Original 16 | Additional 16 | All 32 | Mean first pass | Mean total | 95th percentile total |
|---|---:|---:|---:|---:|---:|---:|
| 0.5.1 (9a1f6d3) | 312/361 | 162/221 | 474/582 (81.4%) | 2.670 s | 4.539 s | 8.041 s |
| 0.6.0 | 323/361 | 179/221 | 502/582 (86.3%) | 1.991 s | 3.282 s | 6.178 s |

Both ran one after the other in Chrome 159.0.8154.113. The new finder outlines fewer false lines of print in artwork, so there is less to read. Some titles are lost along the way: `report.mjs` lists them. The benchmark photos informed development, and one of them, `books-on-a-shelf-2.jpg`, was used to teach the letter reader (see [QUALITY.md](../QUALITY.md)). On 20 December, 0.5.0 (94d840a) read 465/582 in Chromium 153.
