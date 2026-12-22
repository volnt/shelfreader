# Public benchmark

The [32 photos](photos/) have 582 scored book instances. The original 16 photos were used during development. The 16 in `set=extension` were selected and annotated after 0.4.0, before running that version on them. They come from [Wikimedia Commons](../CREDITS.md), with no matching source pages among the 409 photos used for OCR training or strip evaluation. **One of the original 16 does have one:** `books-on-a-shelf-2.jpg` (73 books) is also training photo 0405, whose strips taught BiblioReader. An earlier version of this page missed it. BiblioFinder was never taught with it, nor with two photos of the same series by the same author. Three new library photos come from the same library as two original photos. Scenes and languages are unevenly represented.

Run `node bench/run.mjs` for all 32 or add `set=extension` for the 16 additions. Full runs go in `bench/results/expanded/`: [0.6.0](results/expanded/shelfreader-0.6.0.json). Use `node bench/chart.mjs --expanded` to compare them. The original chart and results remain separate. [Shelfreader 0.4.0 results](results/expanded/shelfreader-0.4.0.json) include one text-only run per photo.

The reference lists follow visible titles, with one entry per physical book. Some titles obscured by stickers could be checked against records such as [Eating & Designing](https://www.agricolajerez.com/es/product/eating-designing-grafica-en-restaurantes) and [The Illusion of Life II](https://libcat.canterbury.ac.nz/Record/1788796). Other checks included [C’était Broadway](https://www.cercle-enseignement.com/Ouvrages/Gallimard/Folio/C-etait-Broadway) and [Chamalo et sa baby-sitter](https://www.ricochet-jeunes.org/livres/chamalo-et-sa-baby-sitter). Some obscure titles, diacritics and partial credits may still need corrections. Authors are only used by the stricter catalogue check.

## Spine outlines

`node bench/spines.mjs` compares the outlines with [spines.json](spines.json): 449 spines of 30 of the public photos. Segment Anything 2.1 drew them from the lines of print, then every one was looked at (by a large model, not a person) and the wrong ones removed: two books in one, stickers, a window. The list is not complete, so an outline elsewhere is not counted as wrong. The same method made the training outlines, so its habits may favour 0.6.0. `found` is an overlap of at least half (IoU 0.5), `close` three quarters.

| | Found | Close | Pieces of a spine |
|---|---:|---:|---:|
| 0.5.1 | 407 (90.6 %) | 265 (59.0 %) | 43 |
| 0.6.0 | 420 (93.5 %) | 388 (86.4 %) | 21 |

The settings and the network were chosen on 41 training photos kept aside, which are less tidy than the public ones. Their reference is what larger models see, not what a person typed. 19 of them have outlines (504 spines), 37 lines of print to outline, 30 lines sure enough to compare the letters.

| 41 photos kept aside | 0.5.1 | 0.6.0 |
|---|---:|---:|
| Spines found | 58.1 % | 79.4 % |
| Lines of print outlined | 60 % | 79 % |
| Lines of print read (three quarters of the letters) | 608/737 | 676/737 |

The final choice between three close candidates also looked at the public titles and the private shelves.

## What 0.6.0 changes

- A finder taught with real photos ([model card](../MODEL_CARD.md)).
- Two lines of large letters joined like a ladder are parted.
- Lines holding only a publisher, a collection or words about the edition no longer count against a title. The better finder reads more of them.

Both versions with the 398,826 records plus the reference books of the photos, stricter matches, run on the same day:

| | 0.5.1 | 0.6.0 |
|---|---:|---:|
| Original 16 | 346/361 | 336/361 |
| 16 added later | 168/221 | 184/221 |
| All 32 | 514/582 | 520/582 |
| Confident and correct | 398 of 401 | 419 of 422 |

**The original photos went down.** The rules around the previous network had been tuned on them. The private French shelves also lost a little: 33 to 32 works of 40, 48 to 46 spines detected. Both missing spines are books lying under another one. The three confident answers that differ from the lists are the same kind in both versions, for instance a volume number.

## Original shelf recognition experiment

This comparison uses the original 16 public photos in [shelves.json](shelves.json) and the two existing ONNX networks. The baseline is a local rerun of commit `69ed5ee`. The reader uses no paid services and downloads no extra weights. These photos informed the changes, including photos marked `final`. Treat the scores as regression measurements. A fresh set of French shelves is needed to estimate accuracy on unseen books.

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

## Reproduce the original comparison

Run from the repository root with dependencies installed. For the catalogue runs below, use the original 398,826 records in `bench/out/cat/{titles.txt,codes.bin}` or pass `--catalogue=bench/out/cat-398826` to `quality.mjs`. Its contents affect both coverage and ranking.

```sh
node bench/run.mjs set=original -v
node bench/quality.mjs set=original --french -v
node bench/quality.mjs set=original --augmented --french -v
node bench/quality.mjs set=original --augmented -v
```

The catalogue tool reports the number of compatible references, then the original title count (`found`), stricter count (`strict`), total returned (`answers`), and stricter matches among confident results (`correct` out of `sure`). Use `-v` to see unmatched predictions. The catalogue used above is excluded from Git. Its SHA-256 digests are recorded for comparisons.

```text
4761267ec2f55f22eb9a9b2576bb11210417935e5c59709fd8d265e6046ab67d  codes.bin
e72cef6d1e12a2b2af93be4e2c1401e8270074cbafc33b71802072b73a4f3b1d  titles.txt
```

## French catalogue expansion

The [Bibliothèque nationale de France retrospective book export](https://api.bnf.fr/index.php/fr/notices-bibliographiques-de-la-bibliographie-nationale-francaise) supplies bibliographic metadata for the expansion. This run used the 2025 Livres release, files `P174_0_20260114.Unimarc_2709.UTF8` through `P174_27_20260114.Unimarc_2709.UTF8`. The original 398,826 records and their popularity bytes are unchanged. The importer reads no photos, benchmark titles or reference authors.

On the same three photos containing French titles, with **no** reference books added, both expansions found all 27 references that had a compatible record. The compact version recovered *La cendre et le feu*, *Enquête aux Archives Freud* and *Si on me touche, je n'existe plus*. Five of its seven tentative suggestions failed the strict check. The remaining 13 references include English books and multi-work titles. The measurements below use all 40 references.

| Local catalogue | Records | Packed MB | Strict matches | Correct among confident | Seconds for 3 photos |
|---|---:|---:|---:|---:|---:|
| Original | 398,826 | 18.9 | 24/40 | 23/23 | 13.3 |
| Compact | 798,826 | 39.5 | 27/40 | 25/25 | 14.2 |
| Full | 1,597,430 | 81.8 | 27/40 | 25/25 | 16.2 |

Times are single local Node runs after warm-up, excluding catalogue loading and indexing. Packed size is the combined byte count of the two files before compression. The reader needs additional memory for its search index. The compact build was selected after comparing these photos. Results on new shelves and phones may differ.

### Matching with more candidates

The larger catalogue introduced competing titles. A book about *Le Petit Prince* included the author's name and the title of the original in its own title. The matcher now prefers exact author and title lines when a longer reconstructed title needs words missing from the spine. A poorly aligned competitor can still prevent a confident answer while allowing a strong tentative suggestion.

With the compact catalogue **plus all 361 reference books**, the final rerun scored 350/361 on approximate titles, 349/361 on strict matches and 282/282 on confident matches. These counts match the original augmented run. Total suggestions increased from 359 to 364, so five more tentative suggestions failed the strict check. Run `node bench/quality.mjs set=original --augmented` with the compact catalogue to repeat this separate test.

### Build a catalogue

1. On the BnF page, open the Livres download and select one year's **Unimarc UTF8** directory. Put the extracted `.Unimarc_2709.UTF8` files in `bench/out/bnf/`. The 28 source files used here take about 4 GB. Keep the BnF attribution and release date with any copy you distribute and check the terms for your base data.
2. Run the importer from the repository root. Each output directory must be new. For these examples, `bench/out/cat-398826` contains the original pair of files identified by the hashes above. Omit the base to build from the BnF alone, or use `-` as the base to apply a limit without a starting catalogue.
3. Use the resulting `titles.txt` and `codes.bin` together. The importer prints their byte sizes for `createReader`. The default benchmark directory is `bench/out/cat`. Use `--catalogue` to test any other directory.

```sh
node --max-old-space-size=6144 bench/bnf.mjs bench/out/bnf bench/out/cat bench/out/cat-398826 400000
node --max-old-space-size=6144 bench/bnf.mjs bench/out/bnf bench/out/cat-full bench/out/cat-398826
node bench/quality.mjs set=original --french
node bench/quality.mjs set=original --french --catalogue=bench/out/cat-full
node bench/quality.mjs set=original --french --catalogue=bench/out/cat-398826
```

The importer selects printed French monographs with a personal author and a checksum-valid ISBN. It takes the first valid ISBN, the first personal author in fields 700 or 701, the main title or named part, and numeric volume information when present. Publisher collection numbers are ignored. It skips existing ISBNs and groups editions by normalized title, author, series and volume. New works rank by the number of distinct editions times `1 + log(1 + author count in the base)`. The optional limit applies to additions only. The reader keeps the original records first and gives all new works zero popularity. A returned ISBN identifies a representative edition and may differ from the physical copy.

## Local photos with labelled spines

Run `node bench/located.mjs --catalogue=bench/out/cat-398826 -v` to score
a private set against the original Bibliopote catalogue. The default without
the flag is `bench/out/cat`. The reader receives only the photo and catalogue.
Personal photos, annotations and results stay in the ignored directory
`bench/out/private/`. They are separate from the public photos.

Put images in `photos/` under that directory and write `shelves.json` there
as an array of shelves. For example, a shelf with two spines could be recorded as

```json
[{"file":"sample.jpg","books":[
  {"spine":[50,20,50,400,40],"title":"Voyage","author":"Martin","volume":"2"},
  {"spine":[100,20,100,390,50]}
]}]
```

Each spine gives the two endpoints of its centreline and its width in pixels
in the upright reader image (long side limited to 4000 px). Omit the title
when uncertain. Use a volume when multiple books share a title. Each box
or text region is assigned by centre and direction to at most one spine.
A detection means at least one book outline centred on the spine. This
does not measure outline accuracy. Loose text alone can identify a book.

The report in `results.json` counts detections across all annotated spines.
Coverage, work matches and correct matches use only labelled references.
A work needs the normalized title and credited surname, using the same
rules as `quality.mjs`. A correct match also requires any specified volume.
Both include suggestions for review. Neither checks the exact edition.

## Spine separation regression check

The local three-photo set was used to tune the detector. Its 48 annotated
spines include eight with uncertain titles, scored only for detection.
With the original Paris catalogue, the change from 0.3.1 recovered nine
outlines (39 to 48) and six title, author and volume matches (24 to 30
of 40, including tentative suggestions). Five extra outlines remained in
both runs, including four fragments of another shelf. Detection here
measures recall at annotated locations. It does not imply perfect segmentation.

In a local Node run on those photos, OCR calls rose from 775 to 822,
and elapsed time from 9.1 to 9.9 seconds. On the 16 public photos with
the original catalogue plus their references, strict matches stayed at
349/361. Confident matches went from 282/282 to 283/283. Both runs took
about 75 seconds. These single runs do not establish phone performance.
