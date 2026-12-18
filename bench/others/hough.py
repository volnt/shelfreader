# Bookshelf-Reader-API (github.com/LakshyaKhatri/bookshelf-reader-api, MIT) on the bench photos.
# Its spine cutter is used as it is: the photo is shrunk to 500 px wide, Canny edges, vertical Hough lines, one crop
# between two lines. The project leaves the reading to another service; here Tesseract reads each crop, turned both ways,
# and the side with the better confidence is kept. To be kind to it, crops are cut from the full photo, not the 500 px one.
# python hough.py <clone of bookshelf-reader-api> <photo>... > texts.json
import sys, json, time, cv2, numpy as np, pytesseract
sys.path.insert(0, sys.argv[1]); import spine_detection as sd

def read(crop):
    best = ('', -1)
    for r in (cv2.ROTATE_90_CLOCKWISE, cv2.ROTATE_90_COUNTERCLOCKWISE):
        im = cv2.rotate(crop, r)
        d = pytesseract.image_to_data(im, lang='eng+fra+spa+deu', config='--psm 6', output_type=pytesseract.Output.DICT)
        w = [(t, float(c)) for t, c in zip(d['text'], d['conf']) if t.strip() and float(c) > 30]
        c = sum(x[1] for x in w) / len(w) if w else -1
        if c > best[1]: best = (' '.join(x[0] for x in w), c)
    return best[0]

out = {}
for f in sys.argv[2:]:
    t = time.time(); img = cv2.imread(f); h, w = img.shape[:2]; small = sd.resize_img(img); k = w / 500
    pts = [((round(a * k), round(b * k)), (round(c * k), round(d * k))) for (a, b), (c, d) in sd.detect_spines(small)]
    pts = [((x1, h if y1 else 0), (x2, h if y2 else 0)) for (x1, y1), (x2, y2) in pts]
    texts = [read(c) for c in sd.get_cropped_images(img, pts) if c.shape[0] > 20 and c.shape[1] > 8]
    out[f.split('/')[-1]] = {'texts': [x for x in texts if x], 'spines': len(texts), 'ms': round(1000 * (time.time() - t))}
    print(f, len(texts), 'spines', file=sys.stderr)
print(json.dumps(out))
