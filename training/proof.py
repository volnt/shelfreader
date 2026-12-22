"""Which lines of print.py can be read? The large open reader (PP-OCRv6 medium, Apache 2.0) tries each one, both ways up:
picture frames, gilt ornaments and edges of pages have no letters. -> data/proof/*.npy: one number a line, its confidence, 0 when
fewer than two letters. python proof.py [part/parts]"""
import glob, os, sys
import cv2, numpy as np, onnxruntime as ort, yaml
from reader import strip
o = ort.SessionOptions(); o.intra_op_num_threads = 1; run = ort.InferenceSession('weights/PP-OCRv6_medium_rec.onnx', o); os.makedirs('data/proof', exist_ok=True)
D = [''] + [str(c) for c in yaml.safe_load(open('weights/PP-OCRv6_medium_rec.yml'))['PostProcess']['character_dict']] + [' ']
def read(p):
    h, w = p.shape[:2]; w = int(np.clip(w * 48 / h, 16, 1600)); a = cv2.resize(p, (w, 48), interpolation=cv2.INTER_AREA if h > 48 else cv2.INTER_CUBIC); a = cv2.copyMakeBorder(a, 0, 0, 0, -w % 16 + 16, cv2.BORDER_REPLICATE)
    y = run.run(None, {run.get_inputs()[0].name: (a.astype(np.float32) / 127.5 - 1).transpose(2, 0, 1)[None]})[0][0]; k = y.argmax(1); c = y.max(1); on = (k > 0) & np.r_[True, k[1:] != k[:-1]]; s = ''.join(D[i] for i in k[on])
    return (float(c[on].mean()) if sum(x.isalnum() for x in s) >= 2 else 0.), s
if __name__ == '__main__':
    k, n = map(int, (sys.argv[1] if len(sys.argv) > 1 else '0/1').split('/'))
    for f in sorted(glob.glob('data/print/*.npy'))[k::n]:
        out = f.replace('print', 'proof')
        if os.path.exists(out): continue
        P = np.load(f); im = cv2.imread(f.replace('print', 'photos').replace('.npy', '.jpg')); z = min(1, 2200 / max(im.shape[:2])); im = cv2.resize(im, None, fx=z, fy=z, interpolation=cv2.INTER_AREA) if z < 1 else im; R = []
        for p in P:
            q = p[:8].reshape(4, 2); w, h = int(np.linalg.norm(q[1] - q[0])), int(np.linalg.norm(q[3] - q[0]))
            if min(w, h) < 5: R.append((0, '')); continue
            s = cv2.warpPerspective(im, cv2.getPerspectiveTransform(np.float32(q), np.float32([[0, 0], [w, 0], [w, h], [0, h]])), (w, h), borderMode=cv2.BORDER_REPLICATE); T = [s, s[::-1, ::-1]]
            if w < 1.5 * h: T += [np.rot90(s), np.rot90(s, 3)]
            R.append(max(map(read, T)))
        if '-v' in sys.argv: print(f, [(round(c, 2), t, round(float(p[8]), 2)) for (c, t), p in zip(R, P)])
        np.save(out, np.float32([r[0] for r in R]))
