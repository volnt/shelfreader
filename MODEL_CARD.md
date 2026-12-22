# Model card

## BiblioFinder (`models/finder.onnx`, 5.8 MB)

Outlines book spines and lines of text. MobileNetV3-large, started from the torchvision ImageNet weights, with a light decoder.

- **In:** `x`, RGB, `1 × 3 × H × W`, sides multiple of 32, ImageNet mean and deviation. Made for photos about 2200 px long, cut in tiles.
- **Out:** `y`, three probability maps at half size: the thin middle of spines, whole spines, the thin middle of text lines.
- **Taught with:** first, drawn shelves (`training/synth.py`): rows, piles, large and stacked print, glossy streaks, lamp light. Since 0.6.0, also real photos of Wikimedia Commons ([CREDITS.md](CREDITS.md)), 114 for spines and 136 more for print (`training/teach.py`).
- **Nobody outlined those spines.** Every line of print belongs to a book: the large open detector PP-OCRv6 medium finds the print, and Segment Anything 2.1 (Meta, Apache 2.0) is asked what each line is printed on. Outlines that several lines or views agree on are kept; doubtful ones are not judged. A line of print counts when the larger PP-OCRv6 reader can read it, which leaves out gilt ornaments and picture frames. Real spines are also cut out and shelved again on drawn shelves.
- **On 41 photos kept aside**, compared with what those larger models see: 79 % of spines outlined (0.5.1: 58 %), 66 % closely (21 %).

## BiblioReader (`models/reader.onnx`, 6.2 MB)

Reads one line of print. PP-OCRv6 small (PaddlePaddle authors, Apache 2.0), retrained, with its output cut down to Latin letters.

- **In:** `x`, BGR, `n × 3 × 48 × W`, scaled to −1…1.
- **Out:** `y`, a probability for each letter of `letters.json`, one step every 8 px. The first letter means "nothing" (CTC).
- **Taught with:** drawn spines, and strips cut out of 368 free photos of Wikimedia Commons ([CREDITS.md](CREDITS.md)). Nobody typed the text of those strips: the larger open PP-OCRv6 medium read them, and only lines it was sure of were kept.
- **On strips of 41 other photos:** 6 % of letters wrong, 71 % of lines perfect, compared with what the larger model reads. Lines the larger model was unsure of are not counted, so real life is harder.

## Good to know

- Made for French shelves. English works too. Other alphabets do not.
- Mixed layouts use a geometric check on the maps. The reader looks for crosswise text on wide upright regions and keeps adjacent covers separate. Test with `node bench/mixed.mjs --catalogue=bench/out/cat-398826` using the original Paris catalogue. The three generated layouts share titles and artwork and measure regressions only.
- Weak on: decorated lettering, thin or far away spines (under about 12 px of letter height), reflections, spines partly hidden, and books lying with their title on the cover only.
- A book lying under another, with part of its spine hidden, can be joined to its neighbour.
- The public benchmark has 32 photos. One of them, `books-on-a-shelf-2.jpg`, is also among the photos BiblioReader was taught with. The comparison with cloud readers covers the original 16. See the [README](README.md) for scores on both sets.
- Some training photos are under CC BY-SA. The networks do not contain the photos. We publish the weights under Apache 2.0 and name every author; if your use depends on how share-alike applies to trained weights, take your own advice.
- Fonts used for the drawings were those installed on a Mac. They are not distributed here.
