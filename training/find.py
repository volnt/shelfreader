"""Runs BiblioFinder on a photo: spine quads, and the text lines inside each one."""
import sys, time
import cv2, numpy as np
from finder import MEAN, STD, SHRINK

def heat(run, img, T=960, O=160):
    """Probability maps (3, h/2, w/2) of a BGR photo, tile by tile."""
    h, w = img.shape[:2]; H, W = -(-h // 32) * 32, -(-w // 32) * 32; img = cv2.copyMakeBorder(img, 0, H - h, 0, W - w, cv2.BORDER_REPLICATE); out, n = np.zeros((3, H // 2, W // 2), np.float32), np.zeros((H // 2, W // 2), np.float32) + 1e-6
    at = lambda L: [0] if L <= T else [int(round(i * (L - T) / (k - 1) / 32)) * 32 for k in [-(-(L - O) // (T - O))] for i in range(k)]
    for y in at(H):
        for x in at(W):
            t = img[y:y + T, x:x + T]; p = run(((t[:, :, ::-1].astype(np.float32) / 255 - MEAN) / STD).transpose(2, 0, 1)[None].astype(np.float32))[0]
            a, b = t.shape[0] // 2, t.shape[1] // 2; g = np.minimum(np.minimum(np.arange(b), np.arange(b)[::-1])[None] + 1, np.minimum(np.arange(a), np.arange(a)[::-1])[:, None] + 1).clip(1, 60).astype(np.float32)
            out[:, y // 2:y // 2 + a, x // 2:x // 2 + b] += p * g; n[y // 2:y // 2 + a, x // 2:x // 2 + b] += g
    return (out / n)[:, :(h + 1) // 2, :(w + 1) // 2]

def quads(m, thr, area, s=SHRINK):
    """Connected cores -> full rectangles (core grown back), as 4 corners in photo pixels, with a confidence."""
    out = []; k, lab, st, _ = cv2.connectedComponentsWithStats((m > thr).astype(np.uint8), connectivity=4)
    for i in range(1, k):
        x, y, w, h, a = st[i]
        if a < area: continue
        c = cv2.findContours((lab[y:y + h, x:x + w] == i).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0][0]; (cx, cy), (bw, bh), an = cv2.minAreaRect(c); bw += 1; bh += 1; t, l = min(bw, bh), max(bw, bh)
        full = t / (1 - 2 * s); g = full - t; p = cv2.boxPoints(((cx + x + .5, cy + y + .5), (bw + g, bh + g), an)) * 2
        out.append((p, float(m[lab == i].mean()) if a < 4000 else float(m[y:y + h, x:x + w][lab[y:y + h, x:x + w] == i].mean()), a / (bw * bh)))
    return out

def order(p):
    """Corners so that the first side is the long one, read left to right or bottom to top."""
    p = p[np.argsort(np.arctan2(*(p - p.mean(0)).T[::-1]))]  # clockwise on screen
    if np.linalg.norm(p[0] - p[1]) < np.linalg.norm(p[1] - p[2]): p = np.roll(p, -1, 0)
    d = p[1] - p[0]
    return np.roll(p, 2, 0) if (d[1] > 0 if abs(d[1]) > abs(d[0]) else d[0] < 0) else p

def find(run, img):
    m = heat(run, img); sp = [(order(q), c, f) for q, c, f in quads(m[0], .5, 60) if f > .55]; tx = [(order(q), c) for q, c, f in quads(m[2], .4, 14) if min(np.linalg.norm(q[0] - q[1]), np.linalg.norm(q[1] - q[2])) >= 5]; lines = [[] for _ in sp]; loose = []
    for q, c in tx:
        o = q.mean(0).astype(np.float32); d = [cv2.pointPolygonTest(s[0].astype(np.float32), (float(o[0]), float(o[1])), True) for s in sp]; i = int(np.argmax(d)) if d else -1
        (lines[i] if d and d[i] > -2 else loose).append((q, c))
    return sp, lines, loose, m

def torch_run(path='weights/finder.pt'):
    import torch; from finder import Finder
    net = Finder(); net.load_state_dict(torch.load(path, weights_only=True)); net.eval()
    def run(x):
        with torch.no_grad(): return net(torch.from_numpy(x)).sigmoid().numpy()
    return run

def draw(img, sp, lines, loose, path):
    a = img.copy()
    for k, (q, c, f) in enumerate(sp): cv2.polylines(a, [np.int32(q)], True, (0, 200, 0), 2, cv2.LINE_AA)
    for ls in lines + [loose]:
        for q, c in ls: cv2.polylines(a, [np.int32(q)], True, (0, 0, 255) if ls is not loose else (255, 0, 255), 1, cv2.LINE_AA)
    cv2.imwrite(path, a)

if __name__ == '__main__':
    img = cv2.imread(sys.argv[1]); z = float(sys.argv[2]) if len(sys.argv) > 2 else 1.; img = cv2.resize(img, None, fx=z, fy=z, interpolation=cv2.INTER_CUBIC if z > 1 else cv2.INTER_AREA); t = time.time(); r = find(torch_run(), img); print(len(r[0]), 'spines', sum(map(len, r[1])), 'lines', len(r[2]), 'loose', round(time.time() - t, 1), 's'); draw(img, *r[:3], 'out/find.jpg')
