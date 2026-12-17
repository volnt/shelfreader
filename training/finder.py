"""BiblioFinder: outlines book spines and text lines in a shelf photo. Trained only on drawn shelves (synth.py)."""
import math, os, random, sys, time
import cv2, numpy as np, torch, torch.nn as nn, torch.nn.functional as F
from torchvision.models import mobilenet_v3_large, MobileNet_V3_Large_Weights

SHRINK = .25  # each outline is drawn thinner by this share of its thickness on every side, so neighbours stay apart
MEAN, STD = np.array([.485, .456, .406], np.float32), np.array([.229, .224, .225], np.float32)

class Finder(nn.Module):
    """MobileNetV3 + light decoder. In: RGB. Out at half size: spine core, whole spine, text core (logits)."""
    def __init__(self, pretrained=False):
        super().__init__()
        self.body = mobilenet_v3_large(weights=MobileNet_V3_Large_Weights.IMAGENET1K_V2 if pretrained else None).features[:16]
        self.taps, ch, d = (1, 3, 6, 12, 15), (16, 24, 40, 112, 160), 64  # strides 2, 4, 8, 16, 32
        self.side = nn.ModuleList(nn.Conv2d(c, d if i else 24, 1) for i, c in enumerate(ch))
        block = lambda i, o: nn.Sequential(nn.Conv2d(i, i, 5, padding=2, groups=i, bias=False), nn.BatchNorm2d(i), nn.Conv2d(i, o, 1, bias=False), nn.BatchNorm2d(o), nn.Hardswish())
        self.mix = nn.ModuleList([block(d, 24), block(d, d), block(d, d), block(d, d)]); self.last = nn.Sequential(block(24, 24), nn.Conv2d(24, 24, 3, padding=1), nn.Hardswish(), nn.Conv2d(24, 3, 1))
    def forward(self, x):
        f = []
        for i, l in enumerate(self.body):
            x = l(x)
            if i in self.taps: f.append(x)
        y = self.side[4](f[4])
        for i in (3, 2, 1): y = self.mix[i](F.interpolate(y, scale_factor=2., mode='nearest') + self.side[i](f[i]))
        return self.last(F.interpolate(self.mix[0](y), scale_factor=2., mode='bilinear', align_corners=False) + self.side[0](f[0]))

def core(q, s=SHRINK):
    """The quad made thinner and shorter by s times its thickness on every side."""
    a, b, c, d = q; t = (np.linalg.norm(a - d) + np.linalg.norm(b - c)) / 2; L = max(1e-3, (np.linalg.norm(a - b) + np.linalg.norm(d - c)) / 2); u = min(.45, s * t / L)
    at = lambda x, y: (a * (1 - x) + b * x) * (1 - y) + (d * (1 - x) + c * x) * y
    return np.float32([at(u, s), at(1 - u, s), at(1 - u, 1 - s), at(u, 1 - s)])

def targets(sp, tx, S):
    fill = lambda qs: [cv2.fillConvexPoly(m, np.int32(np.round((q / 2 - .25) * 16)), 1, cv2.LINE_8, 4) for q in qs]
    T = np.zeros((3, S // 2, S // 2), np.uint8)
    for k, qs in ((0, [core(q) for q in sp]), (1, sp), (2, [core(q) for _, q in tx if min(np.linalg.norm(q[0] - q[3]), np.linalg.norm(q[1] - q[2])) >= 4])): m = T[k]; fill(qs)
    return T

class Shelves(torch.utils.data.IterableDataset):
    def __init__(self, seed, crop=576): self.seed, self.crop = seed, crop
    def __iter__(self):
        import synth; w = torch.utils.data.get_worker_info(); s = self.seed * 100 + (w.id if w else 0); random.seed(s); np.random.seed(s); cv2.setNumThreads(1); n = self.crop; pool = []
        while True:
            S = random.choice([768, 1024]); im, sp, tx = synth.shelf(S); T = targets(sp, tx, S)
            for _ in range(3 if S > 800 else 2):
                y, x = random.randrange(0, S - n, 2), random.randrange(0, S - n, 2); pool.append((im[y:y + n, x:x + n, ::-1], T[:, y // 2:(y + n) // 2, x // 2:(x + n) // 2]))
            while len(pool) > 24:
                a, t = pool.pop(random.randrange(len(pool)))
                if random.random() < .12: a, t = np.rot90(a, 1, (0, 1)), np.rot90(t, 1, (1, 2))
                yield torch.from_numpy(a.copy()).permute(2, 0, 1), torch.from_numpy(t.copy())

def loss_of(p, t):
    t = t.float(); w = torch.tensor([3., 1., 3.], device=p.device)[None, :, None, None]
    b = F.binary_cross_entropy_with_logits(p, t, pos_weight=w.expand_as(p)[:, :, :1, :1].mean(0)); s = p.sigmoid(); i = (s * t).sum((0, 2, 3)); d = 1 - (2 * i + 1) / (s.sum((0, 2, 3)) + t.sum((0, 2, 3)) + 1)
    return b + d.mean(), d

if __name__ == '__main__':
    steps, dev = int(sys.argv[1]), 'mps'; torch.manual_seed(0); net = Finder(True).to(dev); print(sum(p.numel() for p in net.parameters()) / 1e6, 'M weights', flush=True)
    data = iter(torch.utils.data.DataLoader(Shelves(int(time.time()) % 10000), batch_size=12, num_workers=6, prefetch_factor=4)); m, s = (torch.tensor(v, device=dev)[None, :, None, None] for v in (MEAN, STD))
    if os.path.exists('weights/finder.pt') and '--resume' in sys.argv: net.load_state_dict(torch.load('weights/finder.pt', weights_only=True))
    LR = 7e-4 if '--resume' in sys.argv else 2e-3; opt = torch.optim.AdamW(net.parameters(), LR, weight_decay=1e-4); sch = torch.optim.lr_scheduler.OneCycleLR(opt, LR, steps, pct_start=.08); t0 = time.time(); run = []
    for k in range(steps):
        x, t = next(data); l, d = loss_of(net((x.to(dev).float() / 255 - m) / s), t.to(dev)); opt.zero_grad(); l.backward(); nn.utils.clip_grad_norm_(net.parameters(), 2.); opt.step(); sch.step(); run.append([l.item(), *d.tolist()])
        if k % 100 == 99: print(k + 1, np.round(np.mean(run[-100:], 0), 3), f'{time.time() - t0:.0f}s', flush=True)
        if k % 500 == 499 or k == steps - 1: torch.save({a: b.cpu() for a, b in net.state_dict().items()}, 'weights/finder.pt')
