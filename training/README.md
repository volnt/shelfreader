# Training

Written for a Mac with Apple silicon (`mps`); change `dev` in `finder.py` and `reader.py` for another machine. Run everything from this folder.

```sh
python3.12 -m venv .venv && .venv/bin/pip install -r requirements.txt
mkdir -p data weights out
.venv/bin/python titles.py              # titles from the BnF catalogue, to print on drawn spines -> data/train.jsonl
.venv/bin/python synth.py               # draws a few shelves into out/synth.jpg, to check them
.venv/bin/python finder.py 5000         # BiblioFinder, then again: finder.py 2500 --resume
.venv/bin/python photos.py 420          # free photos from Wikimedia Commons, with author and licence
.venv/bin/python real.py                # reads them with the large PP-OCRv6 -> data/strips (needs finder.pt)
.venv/bin/python reader.py 4000         # BiblioReader
# BiblioFinder's second school, on the real photos (weights/finder-v2.pt is the network taught with drawings)
.venv/bin/python spines.py              # what is each line of print on? Segment Anything 2.1 answers -> data/spines
.venv/bin/python print.py               # lines of print -> data/print
.venv/bin/python proof.py               # which of them can be read -> data/proof
.venv/bin/python teach.py 9000 lr=1e-3  # mixes real photos, real spines on drawn shelves, and drawings
.venv/bin/python export.py              # -> out/*.onnx; copy them to ../models, then "npm run sizes"
```

Put in `weights/` first, from PaddlePaddle on Hugging Face and PaddleOCR (Apache 2.0):
`PP-OCRv6_medium_det` (`.onnx` and `.yml`), `rec/config.json` and `rec/model.safetensors` (PP-OCRv6_small_rec_safetensors), and `PP-OCRv6_small_rec` and `PP-OCRv6_medium_rec`, each as `.onnx` and `.yml`.

The published networks were not made in one clean run: titles came from 120,000 French books (Paris libraries and BnF), and the reader started from a blend of an earlier round. Expect similar results, not the same weights. The finder of 0.6.0 went through three rounds of `teach.py` (3000, 4000 then 9000 steps) while the labels were being improved; it is the average of the last round at 3000, 6000 and 9000 steps.

The fonts are those found in the Mac's font folders (`_fonts()` in `synth.py`). `data/exclude.txt` keeps the titles of your test shelves out of the drawings.
