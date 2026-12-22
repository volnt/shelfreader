"""Spine outlines of real photos without anybody drawing them. Every line of print belongs to a book: Segment Anything 2.1
(Apache 2.0) is asked what each line is printed on, on the whole photo and on closer views. The middles of the spines that our
first network sees are asked about too: otherwise a coloured band around the title passes for the whole book. Rectangles that several lines or
views agree on are kept; shapes it is unsure of are kept apart, so that training does not judge there.
python spines.py [photo...]  -> data/spines/<photo>.json: { "size": [w, h], "spines": [[x0, y0 ... x3, y3, score, votes]] } at most 2200 px long."""
import glob, json, os, sys, time
import cv2, numpy as np, torch
from transformers import Sam2Model, Sam2Processor
from find import heat, order, quads, torch_run
from finder import core
from lines import detect, thin

NAME, DEV, LONG = 'facebook/sam2.1-hiera-large', 'mps', 2200
SKIP = {'0001', '0405', '0413'}  # on the benchmark, or from the same author's series

def rect(m):
    """Mask -> rectangle around its largest piece, and how much of it is filled."""
    k, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8))
    if k < 2: return None
    i = 1 + int(np.argmax(st[1:, 4])); x, y, w, h, a = st[i]
    c = cv2.findContours((lab[y:y + h, x:x + w] == i).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0]; c = max(c, key=len)
    (cx, cy), (s, t), an = cv2.minAreaRect(c); s += 1; t += 1
    return cv2.boxPoints(((cx + x, cy + y), (s, t), an)), a / (s * t), a / max(1, st[1:, 4].sum())

def inter(a, b):
    r, p = cv2.intersectConvexConvex(np.float32(a), np.float32(b)); return r
area = lambda q: cv2.contourArea(np.float32(q))
iou = lambda a, b: (lambda i: i / max(1, area(a) + area(b) - i))(inter(a, b))

def views(w, h):
    """The whole photo, then windows of a half and a third of its long side."""
    out = [(0, 0, w, h)]; L = max(w, h)
    for n in (L / 2, L / 3.2):
        n = int(n)
        if n < 380: continue
        at = lambda s: [0] if s <= n * 1.1 else [round(i * (s - n) / (k - 1)) for k in [int(np.ceil((s - n * .35) / (n * .65)))] for i in range(k)]
        out += [(x, y, min(w, x + n), min(h, y + n)) for y in at(h) for x in at(w)]
    return out

def propose(sam, proc, img, lines):
    h, w = img.shape[:2]; found = []
    sure = lambda q: sum(c > .72 and inter(p, q) > .85 * area(q) for p, c in found) >= 3  # closer views only for lines still in doubt
    for x0, y0, x1, y1 in views(w, h):
        whole = (x1 - x0, y1 - y0) == (w, h); scale = 1024 / max(x1 - x0, y1 - y0)
        L = [q for q in lines if q[:, 0].min() >= x0 and q[:, 1].min() >= y0 and q[:, 0].max() < x1 and q[:, 1].max() < y1 and thin(q) * scale > 5]
        if not L or len(L := [q for q in L if not sure(q)]) < (1 if whole else 2): continue
        x = proc(images=cv2.cvtColor(img[y0:y1, x0:x1], cv2.COLOR_BGR2RGB), return_tensors='pt').to(DEV); emb = sam.get_image_embeddings(x['pixel_values']); W, H = x1 - x0, y1 - y0
        for i in range(0, len(L), 48):
            P = []
            for q in L[i:i + 48]:
                a, b = (q[0] + q[3]) / 2, (q[1] + q[2]) / 2; P.append([[(a * (1 - t) + b * t - (x0, y0)).tolist() for t in (.12, .5, .88)]])
            z = proc(original_sizes=[[H, W]], input_points=[[p[0] for p in P]], input_labels=[[[1, 1, 1]] * len(P)], return_tensors='pt').to(DEV)
            o = sam(input_points=z['input_points'], input_labels=z['input_labels'], image_embeddings=emb, multimask_output=True)
            s = o.iou_scores[0].cpu().numpy(); m = o.pred_masks[0].cpu().float()
            m = (torch.nn.functional.interpolate(m, size=(512, 512), mode='bilinear', align_corners=False) > 0).numpy(); f = np.float32([W / 512, H / 512])
            for q, sc, mk in zip(L[i:i + 48], s, m):
                for c, a in zip(sc, mk):
                    n = a.mean()
                    if c < .6 or n > .5 or n < .0004: continue
                    # cut by the edge of the view? Only the edge of the photo is real.
                    e = [(a[:, 0], x0 == 0), (a[:, -1], x1 == w), (a[0], y0 == 0), (a[-1], y1 == h)]
                    if any(v.any() and not real for v, real in e): continue
                    a = cv2.resize(a.astype(np.uint8), (int(W * min(1, 1024 / max(W, H))), int(H * min(1, 1024 / max(W, H)))), interpolation=cv2.INTER_LINEAR); r = rect(a)
                    if r is None or r[1] < .8 or r[2] < .9: continue
                    p = r[0] * (W / a.shape[1], H / a.shape[0]) + (x0, y0); p = order(p); lo = np.linalg.norm(p[1] - p[0]); t = np.linalg.norm(p[3] - p[0])
                    if t < 7 or lo < 1.6 * t or inter(p, q) < .85 * area(q): continue
                    if t * lo < 1.35 * area(q): continue  # the line itself, or its label
                    found.append((np.float32(p), float(c) * r[1]))
    return found

def merge(found):
    """Same rectangle seen from several lines or views: one, with its votes."""
    groups = []
    for p, s in sorted(found, key=lambda x: -x[1]):
        for g in groups:
            if iou(p, g['q'][0]) > .72: g['q'].append(p); g['s'].append(s); break
        else: groups.append({'q': [p], 's': [s]})
    out = [(np.average(g['q'], axis=0, weights=g['s']) if len(g['q']) > 1 and max(np.abs(p - g['q'][0]).max() for p in g['q']) < 60 else g['q'][0], max(g['s']), len(g['q'])) for g in groups]
    out.sort(key=lambda x: -(x[1] + .06 * min(5, x[2])))
    return [np.r_[np.float32(p).ravel(), s, v] for p, s, v in out]

def middles(run, img):
    out = []
    for k in (1, .5):
        a = img if k == 1 else cv2.resize(img, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
        out += [np.float32(core(np.float32(order(q)), .22) / k) for q, c, f in quads(heat(run, a)[0], .5, 60) if f > .6 and c > .6]
    return [q for q in out if np.linalg.norm(q[1] - q[0]) > 1.6 * thin(q)]

if __name__ == '__main__':
    import onnxruntime as ort
    o = ort.SessionOptions(); o.intra_op_num_threads = 4; det = ort.InferenceSession('weights/PP-OCRv6_medium_det.onnx', o)
    proc = Sam2Processor.from_pretrained(NAME); sam = Sam2Model.from_pretrained(NAME).to(DEV).eval(); first = torch_run('weights/finder-v2.pt'); OUT = os.environ.get('OUT', 'data/spines'); os.makedirs(OUT, exist_ok=True); t0 = time.time()
    rich = lambda f: (lambda p: len(np.load(p)) if os.path.exists(p) else 0)(f.replace('photos', 'lines').replace('.jpg', '.npy'))  # most print first
    for k, f in enumerate(sys.argv[1:] or sorted(glob.glob('data/photos/*.jpg'), key=lambda f: -min(80, rich(f)))):
        n = os.path.basename(f)[:-4]; out = f'{OUT}/{n}.json'
        if n in SKIP or os.path.exists(out): continue
        img = cv2.imread(f); z = min(1, LONG / max(img.shape[:2])); img = cv2.resize(img, None, fx=z, fy=z, interpolation=cv2.INTER_AREA) if z < 1 else img
        a = [q for q, c in detect(det, img)]; b = [q * 2 for q, c in detect(det, cv2.resize(img, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)) if thin(q) > 12]
        with torch.no_grad(): found = propose(sam, proc, img, [np.float32(q) for q in a + b] + middles(first, img))
        r = merge(found); json.dump({'size': [img.shape[1], img.shape[0]], 'lines': [[round(float(v), 1) for v in q.ravel()] for q in a + b], 'spines': [[round(float(v), 3) for v in p] for p in r]}, open(out, 'w')); print(n, len(a), 'lines', len(found), 'shapes', len(r), 'spines', f'{time.time() - t0:.0f}s', flush=True)
