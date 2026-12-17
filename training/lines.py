"""Text lines of real photos, outlined by the large open detector (PP-OCRv6 medium, Apache 2.0), to teach BiblioFinder real light and print. -> data/lines/*.npy
One photo in ten is left out, like in reader.py."""
import glob, os, time
import cv2, numpy as np, onnxruntime as ort
from find import order

def detect(run, img):
    """-> [(quad, confidence)]"""
    h, w = img.shape[:2]; H, W = -(-h // 32) * 32, -(-w // 32) * 32; a = cv2.copyMakeBorder(img, 0, H - h, 0, W - w, cv2.BORDER_REPLICATE).astype(np.float32) / 255
    p = run.run(None, {run.get_inputs()[0].name: ((a - (.485, .456, .406)) / (.229, .224, .225)).astype(np.float32).transpose(2, 0, 1)[None]})[0][0, 0][:h, :w]; out = []
    k, lab, st, _ = cv2.connectedComponentsWithStats((p > .2).astype(np.uint8))
    for i in range(1, k):
        x, y, bw, bh, n = st[i]
        if n < 30: continue
        m = lab[y:y + bh, x:x + bw] == i; c = float(p[y:y + bh, x:x + bw][m].mean())
        if c < .45: continue
        (cx, cy), (s, t), an = cv2.minAreaRect(cv2.findContours(m.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0][0]); s += 1; t += 1; g = 1.4 * s * t / (s + t)
        out.append((order(cv2.boxPoints(((cx + x, cy + y), (s + g, t + g), an))), c))
    return out

thin = lambda q: float(np.linalg.norm(q[3] - q[0]))
def cover(a, b):
    """Part of quad a inside quad b."""
    r, p = cv2.intersectConvexConvex(np.float32(a), np.float32(b)); return r / max(1., cv2.contourArea(np.float32(a)))

if __name__ == '__main__':
    o = ort.SessionOptions(); o.intra_op_num_threads = 6; run = ort.InferenceSession('weights/PP-OCRv6_medium_det.onnx', o); os.makedirs('data/lines', exist_ok=True); t0 = time.time()
    S = [os.path.basename(p)[:-4] for p in sorted(glob.glob('data/strips/*.pkl'))]
    for k, n in enumerate(S):
        if k % 10 == 0 or os.path.exists(f'data/lines/{n}.npy'): continue
        img = cv2.imread(f'data/photos/{n}.jpg'); z = 2200 / max(img.shape[:2]); img = cv2.resize(img, None, fx=z, fy=z, interpolation=cv2.INTER_AREA) if z < 1 else img
        a, b = detect(run, img), [(q * 2, c) for q, c in detect(run, cv2.resize(img, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA))]
        b = [x for x in b if thin(x[0]) > 24]; a = [x for x in a if not any(cover(x[0], y[0]) > .5 and thin(x[0]) < .7 * thin(y[0]) for y in b)]  # large print: the half-size look is right
        a += [y for y in b if not any(cover(y[0], x[0]) > .4 or cover(x[0], y[0]) > .5 for x in a)]
        np.save(f'data/lines/{n}.npy', np.float32([np.r_[q.ravel(), c] for q, c in a]).reshape(-1, 9))
        if k % 25 == 1: print(k, len(a), f'{time.time() - t0:.0f}s', flush=True); d = img.copy(); [cv2.polylines(d, [np.int32(q)], True, (0, 0, 255) if c > .6 else (255, 0, 255), 2) for q, c in a]; cv2.imwrite(f'out/lines-{n}.jpg', d)
