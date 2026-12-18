# Shelf recognition experiment

This comparison uses the 16 public photos in [shelves.json](shelves.json) and the two existing ONNX networks. The baseline is a local rerun of commit `69ed5ee`. The reader uses no paid services and downloads no extra weights. These photos informed the changes, including photos marked `final`. Treat the scores as regression measurements. A fresh set of French shelves is needed to estimate accuracy on unseen books.

## Results on 361 books

| Measurement | Baseline | Updated |
|---|---:|---:|
| Text alone, original title rule | 297 | 309 |
| Catalogue with reference books, original title rule | 331 | 350 |
| Catalogue with reference books, stricter matches | 326 | 349 |
| Stricter matches among all returned books | 326/439 | 349/359 |
| Stricter matches among confident books | 255/255 | 282/282 |

The augmented catalogue contains the 398,826 local records plus 361 benchmark entries, including their authors and artificial ISBNs. This measures identification with known coverage. Only the text-alone row is comparable to readers given just the photos.

In local Node runs, the average wall time per photo after warm-up was about 4.3 seconds before and 3.5 seconds after for text alone, and 6.7 seconds before and 4.8 seconds after with the augmented catalogue. Timing varies with machine load. The text-only run used 5,938 OCR calls, down from 6,556. Phone performance remains unmeasured.

## Three photos containing French titles

The subset consists of `french-pile.jpg`, `boite-a-livres.jpg` and `autism-french-english.jpg`. All 40 reference books count, including English titles.

| Measurement | Baseline | Updated |
|---|---:|---:|
| Text alone, original title rule | 33/40 | 40/40 |
| Augmented catalogue, stricter matches | 35/40 | 40/40 |
| Local catalogue only, original title rule | 24/40 | 23/40 |
| Local catalogue only, stricter matches | 22/40 | 24/40 |
| Local catalogue only, stricter matches among all returned books | 22/57 | 24/31 |
| Local catalogue only, stricter matches among confident books | 19/19 | 23/23 |

Only 24 references have a compatible record in the local catalogue under the stricter rule. The updated reader returned all 24. One was a tentative volume suggestion. Seven additional suggestions did not match the reference list. Review tentative results before saving them.

The [original scorer](score.mjs) measures approximate title text. For example, it can count a longer title by a different author and miss a volume number stored separately. The [stricter check](quality.mjs) requires an exact normalized title, allows a separate volume field and checks for the last word of the reference author in the candidate author field when provided. It counts each reference once and prioritizes confident answers. Neither check establishes the exact edition or verifies the position of each book.

## Reproduce

Run from the repository root with dependencies installed. Catalogue runs require a packed catalogue at `bench/out/cat/{titles.txt,codes.bin}`. Its contents affect both coverage and ranking.

```sh
node bench/run.mjs -v
node bench/quality.mjs --french -v
node bench/quality.mjs --augmented --french -v
node bench/quality.mjs --augmented -v
```

The catalogue tool reports the number of compatible references, then the original title count (`found`), stricter count (`strict`), total returned (`answers`), and stricter matches among confident results (`correct` out of `sure`). Use `-v` to see unmatched predictions. The catalogue used above is excluded from Git. Its SHA-256 digests are recorded for comparisons.

```text
4761267ec2f55f22eb9a9b2576bb11210417935e5c59709fd8d265e6046ab67d  codes.bin
e72cef6d1e12a2b2af93be4e2c1401e8270074cbafc33b71802072b73a4f3b1d  titles.txt
```
