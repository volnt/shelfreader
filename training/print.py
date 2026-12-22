"""Lines of print of the real photos, as the large open detector sees them at the size the finder works at (PP-OCRv6 medium,
Apache 2.0) -> data/print/*.npy: 8 corners and a confidence. python print.py [part/parts]"""
import glob, os, sys
import cv2, numpy as np, onnxruntime as ort
from lines import detect
o = ort.SessionOptions(); o.intra_op_num_threads = 2; run = ort.InferenceSession('weights/PP-OCRv6_medium_det.onnx', o); os.makedirs('data/print', exist_ok=True)
k, n = map(int, (sys.argv[1] if len(sys.argv) > 1 else '0/1').split('/'))
have = lambda f: not os.path.exists(f.replace('photos', 'spines').replace('.jpg', '.json'))  # those with outlines first
for f in sorted(glob.glob('data/photos/*.jpg'), key=have)[k::n]:
    out = f.replace('photos', 'print').replace('.jpg', '.npy')
    if os.path.exists(out): continue
    im = cv2.imread(f); z = min(1, 2200 / max(im.shape[:2])); im = cv2.resize(im, None, fx=z, fy=z, interpolation=cv2.INTER_AREA) if z < 1 else im
    np.save(out, np.float32([np.r_[np.float32(q).ravel(), c] for q, c in detect(run, im)]).reshape(-1, 9))
