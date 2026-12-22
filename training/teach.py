"""BiblioFinder's second school: real shelves. Starts from the network taught with drawings (finder.py) and mixes
 1. real photos, with the outlines found by spines.py. Places without an outline are only judged where the first network sees no book either;
 2. collages: real spines cut out of those photos and put on drawn shelves, where every outline is known;
 3. drawn shelves, with library stickers and close views.
The lines of print of the real photos come from the large open detector (print.py).
python teach.py STEPS [name=out] [from=weights/finder-v2.pt] [lr=6e-4] [real=.5] [collage=.5] [text=1] [crop=704] [batch=8] [print=.3] [gap=4] [bold=1]"""
import glob, json, os, random, sys, time
import cv2, numpy as np, torch, torch.nn as nn, torch.nn.functional as F
import synth
from finder import Finder, MEAN, STD, core

HELD = lambda n: int(n) % 10 == 0  # one photo in ten is never shown, as in reader.py
def names(): return [n for n in (os.path.basename(p)[:-5] for p in sorted(glob.glob('data/spines/*.json'))) if not HELD(n)]
area = lambda q: cv2.contourArea(np.float32(q))
def inside(a, b): return cv2.intersectConvexConvex(np.float32(a), np.float32(b))[0] / max(1., area(a))
long = lambda q: (np.linalg.norm(q[0] - q[1]) + np.linalg.norm(q[3] - q[2])) / 2
thick = lambda q: (np.linalg.norm(q[0] - q[3]) + np.linalg.norm(q[1] - q[2])) / 2

way = lambda q: (q[1] - q[0]) / max(1., np.linalg.norm(q[1] - q[0]))
def beside(p, q):
    """Is q a neighbour of p on the same row or pile?"""
    u = way(p); d = q.mean(0) - p.mean(0)
    return abs(u @ way(q)) > .97 and abs(d @ u) < .3 * (long(p) + long(q)) and abs(d[1] * u[0] - d[0] * u[1]) < 1.4 * (thick(p) + thick(q))
def sort_out(d):
    """Shapes of spines.py -> (spines to teach, shapes not to judge). What is not certain goes to the second list."""
    S = [(np.float32(r[:8]).reshape(4, 2), r[8], r[9]) for r in d['spines']]; X = [np.float32(l).reshape(4, 2) for l in d['lines']]; good, doubt = [], []; A = [g[0] for g in S]
    def row(q):  # a whole row or pile: other shapes lie across it
        u = way(q); return sum(inside(p, q) > .8 and abs(u @ way(p)) < .3 and long(p) > .4 * thick(q) for p in A if p is not q) >= 3
    for g in S:
        q, s, v = g
        if long(q) <= 2 * thick(q) or row(q): doubt.append(g)
        else: (good if v >= 2 and s >= .62 or s >= .8 else doubt).append(g)
    # two books side by side taken for one
    good_ = []
    for g in good:
        q = g[0]; parts = [o for o in good if o is not g and inside(o[0], q) > .85 and long(o[0]) > .7 * long(q) and thick(o[0]) < .7 * thick(q) and o[2] >= 2]
        (doubt if any(inside(a[0], b[0]) < .15 for i, a in enumerate(parts) for b in parts[:i]) else good_).append(g)
    good = sorted(good_, key=lambda g: -area(g[0])); keep = []
    for g in good:  # a label or a picture on a spine is no book; overlapping outlines cannot both be right
        o = [k for k in keep if inside(g[0], k[0]) > .25 or inside(k[0], g[0]) > .25]
        if not o: keep.append(g)
        elif not any(inside(g[0], k[0]) > .8 for k in o): doubt.append(g)
    Q = [k[0] for k in keep]; out = []; T = np.median([thick(q) for q in Q]) if Q else 0; bad = {id(q) for q in Q if len(Q) > 8 and thick(q) > 3.5 * T}
    def inline(p, q):  # panels of one binding, one after the other
        u = way(p); d = q.mean(0) - p.mean(0); return abs(u @ way(q)) > .97 and .75 < thick(p) / thick(q) < 1.33 and abs(d[1] * u[0] - d[0] * u[1]) < .3 * thick(p) and abs(d @ u) < .5 * (long(p) + long(q)) + .8 * min(long(p), long(q)) and min(long(p), long(q)) < 5 * thick(p)
    bad |= {id(q) for q in Q if any(p is not q and inline(p, q) for p in Q)}
    while True:  # bands stand next to bands: one next to a whole spine of the same width gives the others away
        more = [q for q in Q if id(q) not in bad and any(p is not q and beside(p, q) and .75 < thick(p) / thick(q) < 1.33 and (long(p) > 1.5 * long(q) or id(p) in bad and .9 < long(p) / long(q) < 1.1) for p in Q if thick(p) <= 3.5 * T)]
        if not more: break
        bad |= {id(q) for q in more}
    for q in Q:
        if id(q) in bad: doubt.append((q,)); continue
        near = [p for p in Q if p is not q and beside(q, p)]; like = [p for p in near if .65 < long(p) / long(q) < 1.55]
        print_ = any(inside(x, q) > .8 for x in X)
        band = len(near) >= 2 and long(q) < .62 * np.median([long(p) for p in near])  # the printed part of a two-coloured binding
        alone = not like and long(q) < .35 * max(d['size'])  # signs, planks
        (doubt if band or alone or not (print_ or len(like) >= 2) else out).append((q,) if band or alone or not (print_ or len(like) >= 2) else q)
    return out, [k[0] for k in doubt]

def lines(n):
    """Lines of print; the last number says how sure they are: found by the detector AND read by the reader (proof.py), else not judged."""
    f, g = f'data/print/{n}.npy', f'data/proof/{n}.npy'
    if not os.path.exists(f) or not os.path.exists(g): return None
    P = np.load(f); P[:, 8] = np.where((P[:, 8] >= .55) & (np.load(g) >= .7), 1, 0); return P
CACHE = {}
def photo(n):
    if n not in CACHE:
        if len(CACHE) > 60: CACHE.pop(random.choice(list(CACHE)))
        im = cv2.imread(f'data/photos/{n}.jpg'); z = min(1, 2200 / max(im.shape[:2])); f = f'data/spines/{n}.json'
        d = json.load(open(f)) if os.path.exists(f) else dict(size=[round(im.shape[1] * z), round(im.shape[0] * z)], spines=[], lines=[]); im = cv2.resize(im, tuple(d['size']), interpolation=cv2.INTER_AREA) if tuple(d['size']) != (im.shape[1], im.shape[0]) else im
        CACHE[n] = im, *sort_out(d), [np.float32(l).reshape(4, 2) for l in d['lines']], lines(n)
    return CACHE[n]

def grown(q, k):
    c = q.mean(0); t = thick(q); u = (q[1] - q[0]) / max(1, np.linalg.norm(q[1] - q[0])); v = (q[3] - q[0]) / max(1, np.linalg.norm(q[3] - q[0])); g = np.float32([-u - v, u - v, u + v, v - u]) * k * t
    return q + g
def real(n):
    """A piece of a real photo and its maps; 255 means "do not judge", 254 "nothing here, if the first network agrees", 253 "a gap: matters more"."""
    only = random.random() < PRINT[0]  # photos whose books were not outlined still have lines of print
    im, S, D, _, P = photo(random.choice(printed() if only else names_()))
    if only and P is not None and len(P): q = P[random.randrange(len(P)), :8].reshape(4, 2)
    elif not S: return None
    else: q = random.choice(S)
    h, w = im.shape[:2]
    r = random.random(); k = random.uniform(.8, 1.15) if r < .45 else random.uniform(.38, .8) if r < .75 else random.uniform(1.15, 2.2)
    if not only and random.random() < .25: k = np.clip(random.uniform(.12, .3) * n / thick(q), .4, 3)  # close view of a thick book
    c = (q[0] + (q[1] - q[0]) * random.random() + (q[3] - q[0]) * random.random()) * k + np.random.uniform(-.35, .35, 2) * n; an = random.gauss(0, 4) if random.random() < .5 else 0
    M = cv2.getRotationMatrix2D((0, 0), an, 1); c = M[:, :2] @ c; M = np.float32(np.c_[M[:, :2] * k, n / 2 - c])
    a = cv2.warpAffine(cv2.GaussianBlur(im, (0, 0), .45 / k) if k < .75 else im, M, (n, n), flags=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    if random.random() < .5: a = (a - 127) * random.uniform(.6, 1.3) + 127 + random.uniform(-35, 35)
    if random.random() < .4: a = a * np.random.uniform([.5, .75, .85], 1.1)
    if random.random() < .3: a = cv2.GaussianBlur(a, (0, 0), random.uniform(.4, 1.6))
    if random.random() < .3: a = a + np.random.normal(0, random.uniform(1, 10), a.shape)
    T = np.full((3, n // 2, n // 2), 254, np.uint8); T[2] = 255; at = lambda q: q @ M[:, :2].T + M[:, 2]; fill = lambda m, q, v: cv2.fillConvexPoly(m, np.int32(np.round((q / 2 - .25) * 16)), v, cv2.LINE_8, 4)
    for q in D: fill(T[0], at(grown(q, .05)), 255); fill(T[1], at(grown(q, .05)), 255)
    S = [at(q) for q in S]
    for q in S: g = grown(q, .06); fill(T[0], g, 253); fill(T[1], g, 0)
    for q in S: fill(T[1], q, 1)
    for q in S: fill(T[0], core(q), 1)
    if P is not None and TEXT[0]:
        T[2] = 254; P = sorted(((at(grown(p[:8].reshape(4, 2), -.12)), p[8]) for p in P), key=lambda p: p[1])
        for q, c in P:
            t = min(thick(q), long(q))
            if c < .6 or t < 5: fill(T[2], q, 255)
        for q, c in P:
            t = min(thick(q), long(q))
            if c >= .6 and t >= 5: fill(T[2], grown(q, .12), 253)
        for q, c in P:
            if c >= .6 and min(thick(q), long(q)) >= 5: fill(T[2], core(q), 1)
    a = np.clip(a, 0, 255).astype(np.uint8); r = random.choice([0, 0, 0, 1, 2, 3])
    if random.random() < .3: a = cv2.imdecode(cv2.imencode('.jpg', a, [1, random.randint(45, 95)])[1], 1)
    if random.random() < .15: a, T = a[:, ::-1], T[:, :, ::-1]
    return np.rot90(a, r, (0, 1))[:, :, ::-1], np.rot90(T, r, (1, 2))
def printed():
    """Photos with print and no outlines. Never the held-out ones, nor those of the benchmark's author (spines.py)."""
    if not _p: _p.extend(n for n in (os.path.basename(p)[:-4] for p in sorted(glob.glob('data/print/*.npy'))) if not HELD(n) and n not in SKIP and not os.path.exists(f'data/spines/{n}.json') and (lines(n) if lines(n) is not None else np.zeros((1, 9)))[:, 8].sum() >= 3)
    return _p
_n = [0, []]; _p = []
def names_():
    if time.time() - _n[0] > 300: _n[:] = [time.time(), names()]  # spines.py may still be working
    return _n[1]

# Real spines for the drawn shelves.
draw = synth.spine; POOL = []
def cut_out(L, W, up):
    if len(POOL) < 250 or random.random() < .05:
        im, S, _, lines, _ = photo(random.choice(names_()))
        for q in random.sample(S, min(len(S), 12)):
            l, t = long(q), thick(q)
            if t < 16 or l < 180: continue
            k = min(1, 1400 / l); w, h = int(l * k), int(t * k); M = cv2.getPerspectiveTransform(np.float32(q), np.float32([[0, 0], [w, 0], [w, h], [0, h]])); p = cv2.warpPerspective(im, M, (w, h), flags=cv2.INTER_AREA)
            ls = [cv2.perspectiveTransform(x[None], M)[0] for x in lines if inside(x, q) > .9]; POOL.append((p[:, :, ::-1].copy(), ls))
        while len(POOL) > 400: POOL.pop(random.randrange(len(POOL)))
    if not POOL: return None
    r = L / W; p, ls = min(random.sample(POOL, min(len(POOL), 14)), key=lambda x: abs(np.log(x[0].shape[1] / x[0].shape[0] / r)))
    h, w = p.shape[:2]
    if not .55 < w / h / r < 1.8: return None
    p = cv2.resize(p, (L, W), interpolation=cv2.INTER_AREA if w > L else cv2.INTER_CUBIC); ls = [x * np.float32([L / w, W / h]) for x in ls]
    if up < 0: p = p[::-1, ::-1]; ls = [np.float32([L, W]) - x for x in ls]
    if random.random() < .3: p = np.clip(p.astype(np.float32) * np.random.uniform(.6, 1.2, 3), 0, 255).astype(np.uint8)
    return synth.Image.fromarray(np.dstack([p, np.full(p.shape[:2], 255, np.uint8)])), [('', [tuple(v) for v in x]) for x in ls]
def sticker(im, ls):
    """Shelf mark of a library: a pale label with short rows of print, near one end."""
    L, W = im.size; n = random.randint(2, 5); w = int(W * random.uniform(.55, 1.02)); l = int(min(L * .3, w * random.uniform(.7, 1.6)))
    if W < 14 or l < 12: return im, ls
    x = int(random.choice([random.uniform(.02, .15) * L, L * random.uniform(.85, .98) - l])); y = int((W - w) * random.uniform(.2, .8)); col = random.choice([(250, 250, 248), (238, 232, 215), (245, 225, 120), (240, 190, 180)])
    d = synth.ImageDraw.Draw(im); d.rectangle((x, y, x + l, y + w), fill=col + (255,)); ls = [t for t in ls if not (min(p[0] for p in t[1]) < x + l and max(p[0] for p in t[1]) > x)]
    e = l / (n + .6); r = random.random() < .75; top = random.random() < .5
    for i in range(n if r else min(2, n)):  # rows across the spine, or along it
        s = ''.join(random.choice('ABCDEFGLNPRSTZ0123456789. ') for _ in range(random.randint(2, 7))).strip() or 'R'; t = synth.line_image(s, (e if r else w / 3) * .7, (25, 25, 30))
        if t is None: continue
        if r:
            k = min(1, w * .85 / t.width, e * .8 / t.height); t = t.resize((max(2, int(t.width * k)), max(2, int(t.height * k)))).rotate(90 if top else -90, expand=True); px, py = int(x + (i + .4) * e), int(y + w * .07)
        else: k = min(1, l * .85 / t.width); t = t.resize((max(2, int(t.width * k)), max(2, int(t.height * k)))); px, py = int(x + l * .07), int(y + w * (.12 + .42 * i))
        im.alpha_composite(t, (max(0, min(L - t.width, px)), max(0, min(W - t.height, py)))); b = synth.box(px, py, px + t.width, py + t.height); ls = ls + [(s, [b[3], b[0], b[1], b[2]] if r else b)]
    return im, ls
SHARE = [.5]
def spine(L, W, up=1):
    p = random.random() < SHARE[0] and names_() and cut_out(L, W, up); im, ls = p or draw(L, W, up)
    return sticker(im, ls) if random.random() < STICK[0] else (im, ls)
STICK = [.1]; TEXT = [1]; PRINT = [0]; SKIP = {'0001', '0405', '0413'}
synth.spine = spine

class Mix(torch.utils.data.IterableDataset):
    def __init__(self, seed, crop, share, collage): self.a = seed, crop, share, collage
    def __iter__(self):
        from finder import targets
        seed, n, share, collage = self.a; w = torch.utils.data.get_worker_info(); s = seed * 100 + (w.id if w else 0); random.seed(s); np.random.seed(s); cv2.setNumThreads(1); pool = []; out = lambda a, t, r: (torch.from_numpy(a.copy()).permute(2, 0, 1), torch.from_numpy(t.copy()), r)
        while True:
            if random.random() < share:
                p = real(n)
                if p: yield out(*p, 1.)
                continue
            if len(pool) < 12:
                S = random.choice([1024, 1280]); SHARE[0] = random.choice([0, collage, 1]) if collage else 0; STICK[0] = random.choice([0, 0, .05, .8])
                im, sp, tx = synth.shelf(S)
                if random.random() < .3: k = random.uniform(1.5, 2.6); m = int(S / k); y, x = random.randrange(S - m), random.randrange(S - m); im = cv2.resize(im[y:y + m, x:x + m], (S, S), interpolation=cv2.INTER_CUBIC); o = np.float32([x, y]); f = S / m; sp = [(q - o) * f for q in sp]; tx = [(t, (q - o) * f) for t, q in tx]  # close view
                T = targets(sp, tx, S)
                for _ in range(4):
                    for _ in range(6):
                        y, x = random.randrange(0, S - n, 2), random.randrange(0, S - n, 2); t = T[:, y // 2:(y + n) // 2, x // 2:(x + n) // 2]
                        if t[1].mean() > .25 or random.random() < .06: break
                    pool.append((im[y:y + n, x:x + n, ::-1], t))
            a, t = pool.pop(random.randrange(len(pool)))
            if random.random() < .15: a, t = np.rot90(a, 1, (0, 1)), np.rot90(t, 1, (1, 2))
            yield out(a, t, 0.)

GAP = [2., 1.3]
def loss_of(p, t, old, is_real):
    ok = (t < 254); y = (t == 1).float(); gap = 1 + torch.tensor([2., 2., GAP[0]], device=t.device)[None, :, None, None] * (t == 253)
    nothing = (t == 254) & (torch.cat([old[:, :2].amax(1, keepdim=True).expand(-1, 2, -1, -1), old[:, 2:]], 1) < torch.tensor([.12, .12, .2], device=t.device)[None, :, None, None]); ok = (ok | nothing).float()
    is_real = is_real[:, None, None] > 0
    blind = is_real & (t[:, 2] == 255).flatten(1).all(1)[:, None, None]  # no lines known for this photo: what the first network says
    text = torch.where(blind, old[:, 2], y[:, 2]); y = torch.cat([y[:, :2], text[:, None]], 1); ok = torch.cat([ok[:, :2], torch.maximum(ok[:, 2:], blind[:, None].float().expand_as(ok[:, 2:]))], 1)
    w = torch.tensor([2., 1.5, GAP[1]], device=p.device)[None, :, None, None]
    b = (F.binary_cross_entropy_with_logits(p, y, pos_weight=w.expand_as(p), reduction='none') * ok * gap).sum() / ok.sum()
    s = p.sigmoid() * ok; y = y * ok; d = 1 - (2 * (s * y).sum((0, 2, 3)) + 1) / (s.sum((0, 2, 3)) + y.sum((0, 2, 3)) + 1)
    return b + d.mean(), d

if __name__ == '__main__':
    opt = dict(a.split('=') for a in sys.argv[2:]); g = lambda k, d: type(d)(opt.get(k, d)); steps, dev, name = int(sys.argv[1]), 'mps', g('name', 'finder-real')
    old, net = Finder(), Finder(); old.load_state_dict(torch.load(g('old', 'weights/finder-v2.pt'), weights_only=True)); net.load_state_dict(torch.load(g('from', 'weights/finder-v2.pt'), weights_only=True)); old.to(dev).eval(); net.to(dev).train()
    TEXT[0], PRINT[0], GAP[0], GAP[1] = g('text', 1), g('print', .3), g('gap', 4.), g('bold', 1.)
    ema = {k: v.clone() for k, v in net.state_dict().items()}; LR = g('lr', 6e-4); opt_ = torch.optim.AdamW(net.parameters(), LR, weight_decay=1e-4); sch = torch.optim.lr_scheduler.OneCycleLR(opt_, LR, steps, pct_start=.06)
    data = iter(torch.utils.data.DataLoader(Mix(int(time.time()) % 10000, g('crop', 704), g('real', .5), g('collage', .5)), batch_size=g('batch', 8), num_workers=g('workers', 6), prefetch_factor=4)); m, s = (torch.tensor(v, device=dev)[None, :, None, None] for v in (MEAN, STD)); t0 = time.time(); run = []
    for k in range(steps):
        x, t, r = next(data); x = (x.to(dev).float() / 255 - m) / s; t, r = t.to(dev), r.float().to(dev)
        with torch.no_grad(): o = old(x).sigmoid()
        l, d = loss_of(net(x), t, o, r); opt_.zero_grad(); l.backward(); nn.utils.clip_grad_norm_(net.parameters(), 2.); opt_.step(); sch.step(); run.append(torch.cat([l.detach()[None], d.detach()]))
        with torch.no_grad():
            z = min(.998, (k + 1) / (k + 10))
            for a, b in net.state_dict().items(): ema[a].mul_(z).add_(b, alpha=1 - z) if b.is_floating_point() else ema[a].copy_(b)
        if k % 50 == 49: print(k + 1, torch.stack(run[-50:]).mean(0).cpu().numpy().round(3), f'{time.time() - t0:.0f}s', flush=True); run = run[-50:]
        if k % 500 == 499 or k == steps - 1: torch.save({a: b.cpu() for a, b in ema.items()}, f'weights/{name}.pt')
