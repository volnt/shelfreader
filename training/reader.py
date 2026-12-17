"""BiblioReader: PP-OCRv6 small (Apache 2.0, PaddlePaddle authors) retrained on French spine lettering, with a Latin-only output."""
import random, sys, time
import cv2, numpy as np, torch, torch.nn as nn, torch.nn.functional as F, yaml
from transformers import AutoConfig
from transformers.models.pp_ocrv6_small_rec.modeling_pp_ocrv6_small_rec import PPOCRV6SmallRecForTextRecognition
from synth import ALPHABET

CHARS = [''] + ALPHABET + [' ']; INDEX = {c: i for i, c in enumerate(CHARS) if c}; INDEX['‘'] = INDEX['’']

class Reader(nn.Module):
    """In: strips 48 px high, RGB... see prep(). Out: log-probabilities, one step per 8 px."""
    def __init__(self, original=False):
        super().__init__(); cfg = AutoConfig.from_pretrained('weights/rec'); self.net = PPOCRV6SmallRecForTextRecognition(cfg)
        if original:
            from safetensors.torch import load_file
            r = self.net.load_state_dict(load_file('weights/rec/model.safetensors'), strict=False); assert not [k for k in r.missing_keys if 'num_batches' not in k], r
        old = self.net.head.head; full = [''] + yaml.safe_load(open('weights/PP-OCRv6_small_rec.yml'))['PostProcess']['character_dict'] + [' '] if original else None
        self.net.head.head = nn.Linear(old.in_features, len(CHARS))
        if original:
            ids = [0] + [full.index(c) if c in full else 0 for c in CHARS[1:]]; print('new letters', [c for c, i in zip(CHARS[1:], ids[1:]) if not i])
            with torch.no_grad(): self.net.head.head.weight.copy_(old.weight[ids]); self.net.head.head.bias.copy_(old.bias[ids])
    def forward(self, x):
        h = self.net.head.encoder(self.net.model(x).last_hidden_state).last_hidden_state
        return F.log_softmax(self.net.head.head(h), 2)

prep = lambda a: ((a.astype(np.float32) / 255 - .5) / .5).transpose(2, 0, 1)  # BGR, like the original

def strip(img, q, pad=0.):
    """Cuts a text quad (reading order from its top-left) into a strip 48 px high."""
    q = np.float32(q); w, h = np.linalg.norm(q[1] - q[0]), np.linalg.norm(q[3] - q[0])
    u, v = (q[1] - q[0]) / max(w, 1e-3), (q[3] - q[0]) / max(h, 1e-3); p = pad * h; q = q + np.float32([-u - v, u - v, u + v, -u + v]) * p
    W = int(np.clip(48 * (w + 2 * p) / max(h + 2 * p, 1), 16, 1600)); return cv2.warpPerspective(img, cv2.getPerspectiveTransform(q, np.float32([[0, 0], [W, 0], [W, 48], [0, 48]])), (W, 48), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)

def joined(tx):
    """Two texts that follow each other on a spine are often found as one line: some are taught that way."""
    out = []; i = 0
    while i < len(tx):
        t, q = tx[i]; i += 1
        if i < len(tx) and random.random() < .45:
            T, Q = tx[i]; h, H = (np.linalg.norm(p[3] - p[0]) for p in (q, Q)); u = (q[1] - q[0]) / max(1e-3, np.linalg.norm(q[1] - q[0])); U = (Q[1] - Q[0]) / max(1e-3, np.linalg.norm(Q[1] - Q[0])); d = Q.mean(0) - q.mean(0); side = abs(d[0] * -u[1] + d[1] * u[0])
            a, b = ((t, q), (T, Q)) if d @ u > 0 else ((T, Q), (t, q)); gap = (b[1][0] - a[1][1]) @ u
            if u @ U > .995 and side < .3 * min(h, H) and -.2 * h < gap < 3 * max(h, H) and .55 < h / H < 1.8:
                v = np.float32([-u[1], u[0]]); P = np.concatenate([q, Q]); x, y = P @ u, P @ v; out.append((a[0] + ' ' + b[0], np.float32([u * X + v * Y for X, Y in ((x.min(), y.min()), (x.max(), y.min()), (x.max(), y.max()), (x.min(), y.max()))]))); i += 1; continue
        out.append((t, q))
    return out

def real(test):
    """Strips from real photos (real.py). One photo in ten is never used for teaching."""
    import glob, pickle; out = []
    for i, f in enumerate(sorted(glob.glob('data/strips/*.pkl'))):
        if (i % 10 == 0) == test: out += [r for r in pickle.load(open(f, 'rb')) if r[1].strip() and all(c in INDEX for c in r[1])]
    return out

def retouch(a, train=True):
    """A real strip, cut again more or less tightly, with other light and sharpness."""
    h, w = a.shape[:2]; f = lambda: int(round((.25 - (random.uniform(0, .22) if train else .08)) / 1.5 * 48)); t, b, l, r = (f() for _ in range(4)); a = a[t:h - b, l:w - r]
    if train and random.random() < .5: k = random.uniform(.25, .8); a = cv2.resize(a, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
    a = cv2.resize(a, (max(16, int(a.shape[1] * 48 / a.shape[0] * (random.uniform(.85, 1.15) if train else 1))), 48), interpolation=cv2.INTER_CUBIC).astype(np.float32)
    if train:
        if random.random() < .5: a = 127 + (a - 127) * random.uniform(.35, 1.2) + random.uniform(-40, 40)
        a = a * np.random.uniform(.8, 1.2, 3).astype(np.float32)
        if random.random() < .15: a = 255 - a
        if random.random() < .5: a += np.random.normal(0, random.uniform(1, 9), a.shape)
    return np.clip(a, 0, 255).astype(np.uint8)

def batch(b):
    W = -(-max(a.shape[1] for a, _ in b) // 32) * 32; x = np.zeros((len(b), 48, W, 3), np.uint8) + 127
    for k, (a, _) in enumerate(b): x[k, :, :a.shape[1]] = a
    return torch.from_numpy(x), [t for _, t in b], torch.tensor([a.shape[1] for a, _ in b])
fits = lambda a, t: a.shape[1] // 8 >= len(t) + sum(x == y for x, y in zip(t, t[1:])) + 1 and a.shape[1] <= 1100

class Strips(torch.utils.data.IterableDataset):
    def __init__(self, seed, batch=64): self.seed, self.batch = seed, batch
    def __iter__(self):
        import synth; w = torch.utils.data.get_worker_info(); s = self.seed * 100 + (w.id if w else 0); random.seed(s); np.random.seed(s); cv2.setNumThreads(1); pool = []; R = real(False) if self.seed != 999 else []
        while True:
            for r in random.sample(R, min(len(R), 45)):
                a = retouch(r[0]); fits(a, r[1]) and pool.append((a, r[1]))
            im, _, tx = synth.shelf(1024); tx = joined(tx)
            for t, q in tx:
                h = np.linalg.norm(q[3] - q[0]); t = ''.join(c for c in t.replace('‘', '’') if c in INDEX).strip(); t = ' '.join(t.split())
                if h < 8.5 or not t or q.min() < 0 or q.max() > 1023: continue
                a = strip(im, q + np.random.normal(0, .04 * h, (4, 2)), random.uniform(0, .22))
                if not fits(a, t): continue
                pool.append((a, t))
            while len(pool) > 900:
                pool.sort(key=lambda p: p[0].shape[1]); i = random.randrange(0, len(pool) - self.batch); b = pool[i:i + self.batch]; del pool[i:i + self.batch]
                yield batch(b)

def decode(lp, width=None):
    k = lp.argmax(1); k = k if width is None else k[:max(1, width // 8)]; keep = (k > 0) & (k != np.r_[0, k[:-1]]); return ''.join(CHARS[i] for i in k[keep]).strip()

def gentle(net):
    """Training mode, but the statistics learnt on real photos stay as they are: drawings are not photos."""
    net.train()
    for m in net.modules():
        if isinstance(m, nn.BatchNorm2d): m.eval()

def score(net, data, n, dev):
    from rapidfuzz.distance import Levenshtein as L
    net.eval(); e = c = ok = m = 0
    with torch.no_grad():
        for _ in range(n):
            x, t, w = next(data); lp = net(norm(x, dev)).cpu().numpy()
            for a, b, l in zip(lp, t, w): r = decode(a, int(l)); e += L.distance(r, b); c += len(b); ok += r == b; m += 1
    gentle(net); return e / c, ok / m
norm = lambda x, dev: (x.to(dev).permute(0, 3, 1, 2).float() / 255 - .5) / .5

if __name__ == '__main__':
    steps, dev = int(sys.argv[1]), 'mps'; torch.manual_seed(0); net = Reader(True).to(dev); print(sum(p.numel() for p in net.parameters()) / 1e6, 'M weights', flush=True)
    load = lambda seed, n: iter(torch.utils.data.DataLoader(Strips(seed), batch_size=None, num_workers=n, prefetch_factor=4)); test = [next(load(999, 1)) for _ in range(1)]; held = load(999, 1); held = [next(held) for _ in range(12)]
    print('before: letter errors %.3f, perfect lines %.3f' % score(net, iter(held), 12, dev), flush=True)
    random.seed(5); T = [(retouch(r[0], False), r[1]) for r in real(True)]; T = sorted([x for x in T if fits(*x)], key=lambda x: x[0].shape[1]); T = [batch(T[i:i + 32]) for i in range(0, len(T), 32)]
    if T: print(len(T) * 32, 'held real strips, before: letter errors %.3f, perfect lines %.3f' % score(net, iter(T), len(T), dev), flush=True)
    if len(sys.argv) > 2: net.load_state_dict(torch.load(sys.argv[2], weights_only=True))
    data = load(int(time.time()) % 900, 6); LR = 1.2e-4; opt = torch.optim.AdamW(net.parameters(), LR, weight_decay=1e-3); sch = torch.optim.lr_scheduler.OneCycleLR(opt, LR, steps, pct_start=.06); t0, run = time.time(), []
    for k in range(steps):
        x, t, w = next(data); lp = net(norm(x, dev)); l = F.ctc_loss(lp.transpose(0, 1).cpu(), torch.tensor([INDEX[c] for s in t for c in s]), (w // 8).clamp(max=lp.shape[1]), torch.tensor([len(s) for s in t]), zero_infinity=True)
        opt.zero_grad(); l.backward(); nn.utils.clip_grad_norm_(net.parameters(), 3.); opt.step(); sch.step(); run.append(l.item())
        if k % 100 == 99: print(k + 1, round(float(np.mean(run[-100:])), 3), f'{time.time() - t0:.0f}s', flush=True)
        if k % 500 == 499 or k == steps - 1: print('  letter errors %.3f, perfect lines %.3f' % score(net, iter(held), 12, dev), *(['real: %.3f, %.3f' % score(net, iter(T), len(T), dev)] if T else []), flush=True); torch.save({a: b.cpu() for a, b in net.state_dict().items()}, 'weights/reader.pt')
