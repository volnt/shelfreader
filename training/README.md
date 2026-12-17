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
.venv/bin/python export.py              # -> out/*.onnx; copy them to ../models, then "npm run sizes"
```

Put in `weights/` first, from PaddlePaddle on Hugging Face and PaddleOCR (Apache 2.0):
`rec/config.json` and `rec/model.safetensors` (PP-OCRv6_small_rec_safetensors), and `PP-OCRv6_small_rec` and `PP-OCRv6_medium_rec`, each as `.onnx` and `.yml`.

The published networks were not made in one clean run: titles came from 120,000 French books (Paris libraries and BnF), and the reader started from a blend of an earlier round. Expect similar results, not the same weights.

The fonts are those found in the Mac's font folders (`_fonts()` in `synth.py`). `data/exclude.txt` keeps the titles of your test shelves out of the drawings.
