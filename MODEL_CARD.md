# Model card

## BiblioFinder (`models/finder.onnx`, 5.8 MB)

Outlines book spines and lines of text. MobileNetV3-large, started from the torchvision ImageNet weights, with a light decoder.

- **In:** `x`, RGB, `1 × 3 × H × W`, sides multiple of 32, ImageNet mean and deviation. Made for photos about 2200 px long, cut in tiles.
- **Out:** `y`, three probability maps at half size: the thin middle of spines, whole spines, the thin middle of text lines.
- **Taught with:** drawn shelves only (`training/synth.py`): rows, piles, large and stacked print, glossy streaks, lamp light. It never saw a real shelf: adding crops of real photos outlined by PP-OCRv6 medium made it worse (`training/lines.py`, kept for later tries).

## BiblioReader (`models/reader.onnx`, 6.2 MB)

Reads one line of print. PP-OCRv6 small (PaddlePaddle authors, Apache 2.0), retrained, with its output cut down to Latin letters.

- **In:** `x`, BGR, `n × 3 × 48 × W`, scaled to −1…1.
- **Out:** `y`, a probability for each letter of `letters.json`, one step every 8 px. The first letter means "nothing" (CTC).
- **Taught with:** drawn spines, and strips cut out of 368 free photos of Wikimedia Commons ([CREDITS.md](CREDITS.md)). Nobody typed the text of those strips: the larger open PP-OCRv6 medium read them, and only lines it was sure of were kept.
- **On strips of 41 other photos:** 6 % of letters wrong, 71 % of lines perfect, compared with what the larger model reads. Lines the larger model was unsure of are not counted, so real life is harder.

## Good to know

- Made for French shelves. English works too. Other alphabets do not.
- Mixed layouts use a geometric check on the existing maps. The reader looks for crosswise text on wide upright regions and keeps adjacent covers separate. The network weights are unchanged. Test with `node bench/mixed.mjs --catalogue=bench/out/cat-398826` using the original Paris catalogue. The three generated layouts share titles and artwork and measure regressions only.
- Weak on: decorated lettering, thin or far away spines (under about 12 px of letter height), reflections, spines partly hidden, and books lying with their title on the cover only.
- The public benchmark has 32 photos. The comparison with cloud readers covers the original 16. See the [README](README.md) for scores on both sets.
- Some training photos are under CC BY-SA. The networks do not contain the photos. We publish the weights under Apache 2.0 and name every author; if your use depends on how share-alike applies to trained weights, take your own advice.
- Fonts used for the drawings were those installed on a Mac. They are not distributed here.
