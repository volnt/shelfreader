"""Text strips cut from real shelf photos, read by the large open model (Apache 2.0). Only lines it is sure of are kept, to teach the small reader real light and print."""
import glob, json, os, pickle, random, sys, time
import cv2, numpy as np, onnxruntime as ort
from find import find, torch_run
from reader import CHARS, prep, strip
def rec(name, threads=4):
    o = ort.SessionOptions(); o.intra_op_num_threads = threads; s = ort.InferenceSession(f'weights/PP-OCRv6_{name}_rec.onnx', o); import yaml
    ch = [''] + yaml.safe_load(open(f'weights/PP-OCRv6_{name}_rec.yml'))['PostProcess']['character_dict'] + [' ']
    def run(a):
        p = s.run(None, {'x': prep(a)[None]})[0][0]; k = p.argmax(1); keep = (k > 0) & (k != np.r_[0, k[:-1]]); on = k > 0
        return ''.join(ch[i] for i in k[keep]).strip(), float(p.max(1)[on].mean()) if on.any() else 0., float(p.max(1)[on].min()) if on.any() else 0.
    return run
if __name__ == '__main__':
    cv2.setNumThreads(2); fr, small, big = torch_run(), rec('small'), rec('medium'); ok = set(CHARS); done = set(); n = 0; os.makedirs('data/strips', exist_ok=True); t0 = time.time(); idle = 0
    while idle < 60:
        todo = [p for p in sorted(glob.glob('data/photos/*.jpg')) if p not in done and not os.path.exists(p.replace('photos', 'strips').replace('.jpg', '.pkl')) and time.time() - os.path.getmtime(p) > 2]
        if not todo: idle += 1; time.sleep(15); continue
        idle = 0
        for p in todo:
            done.add(p); img = cv2.imread(p); out = []
            if img is None: continue
            k = 2200 / max(img.shape[:2]); img = cv2.resize(img, None, fx=k, fy=k, interpolation=cv2.INTER_AREA) if k < 1 else img
            _, lines, loose, _ = find(fr, img); L = [q for l in lines for q, _ in l] + [q for q, _ in loose]; L.sort(key=lambda q: -np.linalg.norm(q[3] - q[0])); L = [q for q in L if 1.5 < np.linalg.norm(q[1] - q[0]) / np.linalg.norm(q[3] - q[0]) < 22]
            for q in L[:90]:
                h = np.linalg.norm(q[3] - q[0]); w = np.linalg.norm(q[1] - q[0])
                if h < 7 or w < 1.5 * h or w > 22 * h: continue
                a = [small(strip(img, np.roll(q, j, 0), .08)) for j in (0, 2)]; j = int(a[1][1] > a[0][1])
                if a[j][1] < .55 or len(a[j][0]) < 3: continue
                q = np.roll(q, 2 * j, 0); t, c, m = big(strip(img, q, .08)); t = t.replace('‘', '’')
                if c > .85 and m > .25 and len(t) >= 3 and all(x in ok for x in t): out.append((strip(img, q, .25), t, c, a[j][0], float(h)))
            pickle.dump(out, open(p.replace('photos', 'strips').replace('.jpg', '.pkl'), 'wb')); n += len(out); print(len(done), 'photos', n, 'lines', f'{time.time() - t0:.0f}s', [o[1] for o in out[:4]], flush=True)
