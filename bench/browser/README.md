# In a real browser

Runs the public `createReader` API in headless Chrome, on the 32 [benchmark](../README.md) photos. An Android web view uses the same workers.

| Version | Titles read | | First pass | Everything | 95 % of photos under |
|---|---:|---:|---:|---:|---:|
| 0.5.1 | 474 of 582 | 81 % | 2.7 s | 4.5 s | 8.0 s |
| **0.6.0** | **502 of 582** | **86 %** | **2.0 s** | **3.3 s** | **6.2 s** |

One run each, on 22 December 2026, in Chrome 159 on an Apple M1 Max. Phones are slower. Times are means per photo and leave out the first download and warm-up. The [limits of the benchmark](../README.md#read-these-numbers-with-care) apply here too.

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
CHROME=/path/to/chrome node bench/browser/run.mjs candidate all
```

Results go to `bench/out/candidate.json`. Replace `all` with `original` or `extension` for half of the photos.

To check the catalogue step, give a folder with a French `titles.txt` and `codes.bin`. It must name at least one book of `french-pile.jpg`:

```sh
node bench/browser/run.mjs catalogue /path/to/catalogue
```
