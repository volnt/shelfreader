# Training

Makes the two networks of the [model card](../MODEL_CARD.md) again. Written for a Mac with Apple silicon: change `dev` in `finder.py`, `reader.py` and `teach.py` for another machine. Run everything from this folder.

Expect similar results, not the same weights: the published networks took several rounds while the data was being improved.

## 1. Prepare

```sh
python3.12 -m venv .venv && .venv/bin/pip install -r requirements.txt
mkdir -p data weights out
```

Put these in `weights/`, from PaddlePaddle on Hugging Face and PaddleOCR (Apache 2.0):

- `PP-OCRv6_medium_det`, `PP-OCRv6_small_rec` and `PP-OCRv6_medium_rec`, each as `.onnx` and `.yml`
- `rec/config.json` and `rec/model.safetensors`, from `PP-OCRv6_small_rec_safetensors`

## 2. Learn from drawn shelves

```sh
.venv/bin/python titles.py        # titles to print on the drawn spines
.venv/bin/python synth.py         # draws a few shelves in out/synth.jpg: have a look
.venv/bin/python finder.py 5000   # BiblioFinder, then again: finder.py 2500 --resume
```

The titles of the [test set](../bench) are never drawn. Add your own in `data/exclude.txt`, one per line.

## 3. Learn from real photos

```sh
.venv/bin/python photos.py 420    # free photos from Wikimedia Commons, with author and licence
.venv/bin/python real.py          # strips of text, read by the large PP-OCRv6
.venv/bin/python reader.py 4000   # BiblioReader

cp weights/finder.pt weights/finder-v2.pt   # BiblioFinder as taught by step 2
.venv/bin/python spines.py        # outlines of real spines, from Segment Anything 2.1
.venv/bin/python print.py         # lines of text
.venv/bin/python proof.py         # which of them can be read
.venv/bin/python teach.py 9000 lr=1e-3      # BiblioFinder again -> weights/finder-real.pt
```

## 4. Export

```sh
cp weights/finder-real.pt weights/finder.pt
.venv/bin/python export.py        # out/*.onnx
```

Copy the files to `../models`, then run `npm run sizes`.
