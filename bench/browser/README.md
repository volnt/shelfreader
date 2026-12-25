# In a real browser

Runs the public `createReader` API in headless Chrome, on the 23 [benchmark](../README.md) photos. An Android web view uses the same workers.

| | Titles read | | First pass | Everything | 95 % of photos under |
|---|---:|---:|---:|---:|---:|
| shelfreader 0.6.0 | 551 of 711 | 77 % | 4.5 s | 8.6 s | 20.6 s |

One run, on 24 December 2026, in Chrome 159 on an Apple M1 Max. Phones are slower. Times are means per photo and leave out the first download and warm-up. The [limits of the benchmark](../README.md#read-these-numbers-with-care) apply here too.

## Check the scores

No browser needed, the [answers are saved](results.json):

```sh
node bench/browser/report.mjs
```

## Run it again

From the root of the repository, with the path of your Chrome:

```sh
npm ci
npm ci --prefix bench/browser
node bin/shelfreader.mjs copy bench/out/assets
CHROME=/path/to/chrome node bench/browser/run.mjs candidate
```

Results go to `bench/out/candidate.json`. Add `train` for the tuning photos.

To check the catalogue step, give a folder with a French `titles.txt` and `codes.bin`. It must name at least one book of `french-pile.jpg`:

```sh
node bench/browser/run.mjs catalogue /path/to/catalogue
```
