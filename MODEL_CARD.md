# Model card

Two small networks work one after the other. Both are under Apache 2.0.

| | BiblioFinder | BiblioReader |
|---|---|---|
| Job | Outlines spines and lines of text | Reads one line of text |
| File | `models/finder.onnx`, 5.8 MB | `models/reader.onnx`, 6.2 MB |
| Based on | MobileNetV3-large (torchvision) | PP-OCRv6 small (PaddlePaddle) |

## Good to know

- **Made for French shelves.** English works too. Alphabets other than Latin do not.
- **Weak on** decorated lettering, thin or distant spines (letters under about 12 px high), reflections and half-hidden spines. Artwork alone cannot identify a book.
- **Piles:** a book lying under another, partly hidden, can be joined to its neighbour.
- **Benchmark overlap:** `books-on-a-shelf-2.jpg`, one of the 32 benchmark photos, also helped train BiblioReader.

Scores are in the [benchmark](https://github.com/volnt/shelfreader/blob/main/bench/README.md).

## BiblioFinder

| | |
|---|---|
| Input `x` | RGB, `1 × 3 × H × W`, sides multiple of 32, ImageNet mean and deviation. Photos about 2200 px long, cut in tiles |
| Output `y` | Three probability maps at half size: middle of spines, whole spines, middle of text lines |
| Trained on | Drawn shelves, then 250 real photos from Wikimedia Commons |
| On 41 photos kept aside | 79 % of spines outlined, 66 % closely |

Nobody outlined the real spines by hand. PP-OCRv6 medium found the lines of text, and Segment Anything 2.1 was asked what each line is printed on. Outlines that several lines or views agree on were kept. The score above compares with those larger models, not with a person.

## BiblioReader

| | |
|---|---|
| Input `x` | BGR, `n × 3 × 48 × W`, scaled to −1…1 |
| Output `y` | A probability for each letter of `letters.json`, one step every 8 px. The first letter means "nothing" (CTC) |
| Trained on | Drawn spines, and strips cut from 368 photos of Wikimedia Commons |
| On strips of 41 other photos | 6 % of letters wrong, 71 % of lines perfect |

PP-OCRv6 medium read the real strips, and only lines it was sure of were kept, in training and in the score above. Real life is harder.

## Training data

- Every photo and author is named in [CREDITS.md](CREDITS.md). The networks do not contain the photos.
- Some photos are under CC BY-SA. If your use depends on how share-alike applies to trained weights, take your own advice.
- Drawn shelves used the fonts of a Mac, which are not distributed here.
