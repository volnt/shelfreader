"""Draws fake French bookshelves with the true outline of every spine and every text line."""
import glob, json, random, sys
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont

ALPHABET = list("0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZàâäæçèéêëîïôöœùûüÿÀÂÄÆÇÈÉÊËÎÏÔÖŒÙÛÜñáíóúãõåøšžčćłÁÍÓÚÑØŠŽ.,;:!?'’\"«»()[]-–—/&+*°%@#€…")
BOOKS = []
def books():
    if not BOOKS: BOOKS.extend(json.loads(l) for l in open('data/train.jsonl'))
    return BOOKS
LOGOS = ['folio', 'POCKET', 'Points', 'J\'ai lu', 'Le Livre de Poche', 'nrf', 'ACTES SUD', 'Babel', '10/18', 'Seuil', 'GF', 'PUF', 'Glénat', 'Rivages', 'Grasset', 'Stock', 'FAYARD', 'PAYOT', 'Zones', 'libertalia', 'Albin Michel', 'Flammarion', 'Gallimard', 'JC Lattès', 'PLON']

def _fonts():
    bad = ('Symbol', 'Webding', 'Wingding', 'Dingbat', 'Ornament', 'Braille', 'LastResort', 'Emoji', 'Bodoni Orn', 'STIXNon', 'STIXInt', 'STIXVar', 'STIXSiz', 'Keyboard', 'Apple Symbols')
    good = []
    for p in sorted(glob.glob('/System/Library/Fonts/Supplemental/*.[to]t[fc]') + glob.glob('/System/Library/Fonts/*.ttc') + glob.glob('/Library/Fonts/*.[to]tf')):
        if any(b in p for b in bad): continue
        for i in range(6 if p.endswith('ttc') else 1):
            try:
                f = ImageFont.truetype(p, 40, index=i); miss = bytes(f.getmask('￿')); got = [bytes(f.getmask(c)) for c in 'éÉàçaAgG8']
                if all(g != miss and any(g) for g in got) and len(set(got)) == len(got): good.append((p, i))
            except Exception: break
    return good
FONTS = []
def font(size):
    if not FONTS: FONTS.extend(_fonts())
    p, i = random.choice(FONTS); return ImageFont.truetype(p, max(6, int(size)), index=i)

def colour():
    r = random.random()
    if r < .38: b = random.randint(205, 252); return tuple(int(np.clip(b - random.randint(0, 22) * k, 0, 255)) for k in (0, .6, 1.3))
    if r < .52: b = random.randint(5, 50); return tuple(b + random.randint(0, 14) for _ in range(3))
    return tuple(int(c * 255) for c in __import__('colorsys').hsv_to_rgb(random.random(), random.uniform(.25, 1), random.uniform(.25, 1)))
def lab(c): return cv2.cvtColor(np.float32([[c]]) / 255, cv2.COLOR_RGB2LAB)[0, 0]
def ink(bg):
    """A letter colour that can be read on bg: lighter, darker, or only of another hue (orange on purple)."""
    b = lab(bg)
    for _ in range(40):
        c = colour() if random.random() < .6 else random.choice([(15, 15, 15), (250, 250, 250), (170, 30, 30)])
        if np.linalg.norm((lab(c) - b) * (1, .55, .55)) > random.choice([22, 35, 50]): return c
    return (0, 0, 0) if sum(bg) > 380 else (255, 255, 255)
def case(s):
    r = random.random(); return s.upper() if r < .42 else s

def line_image(*a):
    try: return _line_image(*a)
    except OSError: return None  # a few fonts fail at some sizes

def _line_image(text, h, col, stretch=None):
    """One text line as an RGBA picture, tight around the letters."""
    f = font(h * 1.15); sp = random.choice([0, 0, 0, 0, 0, 1, 2, 3, random.uniform(4, 22)]) * h / 40; x = 0; l, t, r, b = f.getbbox(text)
    if sp:
        w = int(sum(f.getlength(c) + sp for c in text)) + 8
    else: w = r + 8
    im = Image.new('RGBA', (max(4, w), b + 8), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    if sp:
        for c in text: d.text((x + 2, 2), c, font=f, fill=col + (255,)); x += f.getlength(c) + sp
    else: d.text((2, 2), text, font=f, fill=col + (255,))
    box = im.getbbox()
    if not box: return None
    im = im.crop(box); s = stretch or random.choice([1, 1, 1, random.uniform(.6, 1), random.uniform(1, 1.2)])
    return im.resize((max(3, int(im.width * s)), im.height), Image.LANCZOS)

box = lambda x, y, X, Y: [(x, y), (X, y), (X, Y), (x, Y)]
def spine(L, W, up=1):
    """A spine lying down (L long, W thick), text left to right. Returns picture and [(text, 4 corners in reading order)].
    up: which end is the top of the book, 1 for the right one. Words printed across the spine are upright when it stands."""
    b = random.choice(books()); bg = colour(); im = Image.new('RGBA', (L, W), bg + (255,)); d = ImageDraw.Draw(im); lines = []
    r = random.random()
    if r < .2:  # second band of colour
        x = int(L * random.uniform(.1, .9)); bg2 = colour(); d.rectangle((0, 0, x, W), fill=bg2)
    elif r < .32:  # picture-like background
        n = np.random.randint(0, 255, (random.randint(2, 5), random.randint(3, 14), 3), np.uint8); a = random.uniform(.15, .6)
        im = Image.blend(im, Image.fromarray(cv2.resize(n, (L, W), interpolation=cv2.INTER_CUBIC)).convert('RGBA'), a); d = ImageDraw.Draw(im)
    if random.random() < .12: d.rectangle((2, int(W * .12), L - 3, int(W * .88)), outline=ink(bg), width=1)
    if random.random() < .04: return im, lines
    title, author = b['title'] + (' ' + b['volume'] if b['volume'] and random.random() < .5 else ''), b['author']
    if random.random() < .3 and author: author = author.split()[-1]
    title, author = case(title), case(author)
    def put(text, x0, x1, y0, y1, centre=False):
        """Fits text in a slot."""
        if not text or x1 - x0 < 10 or y1 - y0 < 5: return x0
        avail = im.crop((x0, y0, x1, y1)).resize((1, 1)).getpixel((0, 0))[:3]
        t = line_image(text, (y1 - y0) * random.uniform(.62, 1), ink(avail))
        if t is None: return x0
        k = min(1, (x1 - x0) / t.width, (y1 - y0) / t.height); t = t.resize((max(2, int(t.width * k)), max(3, int(t.height * k))), Image.LANCZOS)
        x = x0 + ((x1 - x0 - t.width) // 2 if centre else random.randint(0, max(0, min(12, x1 - x0 - t.width)))); y = (y0 + y1 - t.height) // 2
        im.alpha_composite(t, (x, y)); lines.append((text, box(x, y, x + t.width, y + t.height))); return x + t.width
    m = int(W * random.uniform(.1, .34)); lo, hi = m, W - m; x, end = int(L * random.uniform(.02, .12)), int(L * random.uniform(.86, .98))
    if random.random() < .65:  # publisher, at one end, often small
        g = random.choice(LOGOS) if random.random() < .6 or not b['publisher'] else b['publisher'][:24]; n = int(L * random.uniform(.08, .16)); k = random.uniform(0, .25) * (hi - lo)
        if random.random() < .7: put(g, x, x + n, int(lo + k), int(hi - k)); x += n + int(L * .02)
        else: put(g, end - n, end, int(lo + k), int(hi - k)); end -= n + int(L * .02)
    elif random.random() < .5:
        c = ink(bg); rr = (hi - lo) // 2; d.ellipse((x, W // 2 - rr, x + 2 * rr, W // 2 + rr), outline=c, fill=c if random.random() < .5 else None); x += 2 * rr + 6
    def stack(words, x0, x1, most):
        """Words printed across the spine, one above the other, between x0 and x1 (x1 is nearer to the top when up is 1). Returns the room used."""
        room_ = W * random.uniform(.6, .94); h = random.uniform(.5, 1) * most; c = ink(im.crop((x0, 0, x1, W)).resize((1, 1)).getpixel((0, 0))[:3]); st = random.choice([1, 1, random.uniform(.7, 1)]); f = random.random() < .55; t = []
        state = random.getstate(); font_ = random.choice(range(10 ** 6))
        for w in words: random.seed(font_); t.append(line_image(w, h, c, st))  # same font for all
        random.setstate(state)
        if any(a is None for a in t): return 0
        k = min(1, room_ / max(a.width for a in t)); fit = random.random() < .15; t = [a.resize((max(2, int(a.width * z)), max(3, int(a.height * z))), Image.LANCZOS) for a in t for z in [min(1.6 * k, room_ / a.width) if fit else k]]
        gap = random.uniform(.15, 1.1) * h * k; need = sum(a.height + gap for a in t)
        if need > x1 - x0: return 0
        p = x1 if up > 0 else x0
        for w, a in zip(words, t):
            a = a.rotate(-90 if up > 0 else 90, expand=True); q = p - a.width if up > 0 else p; y = (W - a.height) // 2; im.alpha_composite(a, (int(q), max(0, y))); b = box(int(q), y, int(q) + a.width, y + a.height)
            lines.append((w, [b[1], b[2], b[3], b[0]] if up > 0 else [b[3], b[0], b[1], b[2]])); p = q - gap if up > 0 else q + a.width + gap
        return need
    wide = W / L
    if random.random() < (.6 if wide > .17 else .3 if wide > .11 else .04):  # thick books: title word by word, upright
        w = title.split()
        if len(w) <= 9 and max(map(len, w)) <= 14:
            if len(w) > 4 and random.random() < .5: w = [' '.join(w[i:i + 2]) for i in range(0, len(w), 2)]
            e = int((end - x) * random.uniform(.45, .75)); a, b = (x, end) if not author else (end - e, end) if (up > 0) == (random.random() < .8) else (x, x + e)
            if stack(w, a, b, W * random.uniform(.16, .42)):
                if author:
                    a, b = (x, a - 6) if a > x else (b + 6, end)
                    if random.random() < .5: stack(author.split(), a, b, W * random.uniform(.12, .3))
                    else: put(author, a, b, lo, hi)
                title = author = ''
    if random.random() < .12 and title: put(str(random.randint(1, 35000)), end - int(L * .07), end, lo, hi); end -= int(L * .08)
    if not title: pass
    elif not author: put(title, x, end, lo, hi, random.random() < .5)
    elif W > 26 and random.random() < .3:  # two rows
        mid = int(W * random.uniform(.42, .6)); a, t = (author, title) if random.random() < .5 else (title, author); c = random.random() < .5
        put(a, x, end, max(1, m // 2), mid - 1, c); put(t, x, end, mid + 1, W - max(1, m // 2), c)
    elif W > 34 and len(title) > 18 and random.random() < .5:  # title on two rows, then author
        w = title.split(); n = max(1, len(w) // 2); cut = x + int((end - x) * .62)
        put(' '.join(w[:n]), x, cut, max(1, m // 2), W // 2 - 1); put(' '.join(w[n:]), x, cut, W // 2 + 1, W - max(1, m // 2)); put(author, cut + 8, end, lo, hi)
    else:
        a, t = (author, title) if random.random() < .5 else (title, author)
        share = np.clip(len(a) / (len(a) + len(t)) + random.uniform(-.08, .08), .2, .8); cut = x + int((end - x) * share)
        k = int((hi - lo) * random.uniform(0, .3)) * (random.random() < .5); q = put(a, x, cut, lo, hi); put(t, max(q + 5, x + 10) if random.random() < .5 else cut + 5, end, lo + k // 2, hi - k // 2)
    if random.random() < .1:  # glossy: a white streak along the spine
        a = np.array(im).astype(np.float32); u, v = random.uniform(.1, .9) * L, random.uniform(.2, .8) * W; yy, xx = np.mgrid[:W, :L]
        a[..., :3] += (np.exp(-((xx - u) / (L * random.uniform(.08, .5))) ** 2 - ((yy - v) / (W * random.uniform(.04, .22))) ** 2) * random.uniform(60, 260))[..., None]; im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    if random.random() < .12:  # worn paper, creases
        for _ in range(random.randint(1, 5)): y = random.randint(0, W); d.line((0, y, L, y + random.randint(-3, 3)), fill=tuple(int(c * .8) for c in bg) + (120,))
    return im, lines

def warp(canvas, pic, quad, shade=True):
    """Pastes a picture on a quad (corners in order: start-top, end-top, end-bottom, start-bottom)."""
    h, w = pic.shape[:2]; M = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), np.float32(quad))
    x0, y0 = np.maximum(np.floor(np.min(quad, 0)).astype(int) - 1, 0); x1, y1 = np.ceil(np.max(quad, 0)).astype(int) + 2; x1, y1 = min(x1, canvas.shape[1]), min(y1, canvas.shape[0])
    if x1 <= x0 or y1 <= y0: return M
    M2 = np.float32([[1, 0, -x0], [0, 1, -y0], [0, 0, 1]]) @ M; s = (x1 - x0, y1 - y0)
    p = pic[:, :, :3].astype(np.float32)
    if shade:  # rounded spine: darker towards its edges
        u = np.linspace(-1, 1, h)[:, None, None]; p = p * (1 - random.uniform(0, .45) * np.abs(u - random.uniform(-.4, .4)) ** random.uniform(1.5, 5))
    a = cv2.warpPerspective(np.ones((h, w), np.float32), M2, s, flags=cv2.INTER_AREA)[..., None]
    roi = canvas[y0:y1, x0:x1]; roi[:] = roi * (1 - a) + cv2.warpPerspective(p, M2, s, flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE) * a
    return M
tr = lambda M, pts: cv2.perspectiveTransform(np.float32(pts)[None], M.astype(np.float32))[0]

def room(C, S):
    """Things that are not books: boards, wood with knots, smooth corners, leaves, boxes with drawings."""
    for _ in range(random.choice([0, 1, 2, 3])):  # plain or wooden boards
        w, h = (random.uniform(.03, .3) * S, S * random.uniform(.3, 1.2)) if random.random() < .6 else (S * random.uniform(.3, 1.2), random.uniform(.03, .2) * S); x, y = random.uniform(-.1, 1) * S, random.uniform(-.2, .9) * S; k = random.uniform(-.12, .12); col = np.array(random.choice([(236, 234, 228), (200, 196, 188), (170, 115, 60), (120, 80, 45), colour()]), np.float32)
        t = np.ones((max(8, int(h)), max(8, int(w)), 3), np.float32) * col * random.uniform(.5, 1.05)
        if random.random() < .5:
            H, W = t.shape[:2]; g = cv2.resize(np.random.normal(0, 1, (4, max(4, W // 4))).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) if H > W else cv2.resize(np.random.normal(0, 1, (max(4, H // 4), 4)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC); t += (g * random.uniform(3, 16))[..., None]
            for _ in range(random.randint(0, 12)): cv2.ellipse(t, (random.randrange(W), random.randrange(H)), (random.randint(1, 9), random.randint(1, 14)), 0, 0, 360, tuple(float(c) * .45 for c in col), -1, cv2.LINE_AA)
        warp(C, np.clip(t, 0, 255), [(x, y), (x + w, y + k * w), (x + w - k * h, y + h + k * w), (x - k * h, y + h)], shade=random.random() < .5)
    if random.random() < .3:  # leaves
        cx, cy = np.random.uniform(0, S, 2)
        for _ in range(random.randint(10, 70)): cv2.ellipse(C, (int(cx + random.gauss(0, S * .07)), int(cy + random.gauss(0, S * .07))), (random.randint(3, 22), random.randint(2, 8)), random.uniform(0, 180), 0, 360, tuple(float(v) for v in np.array(random.choice([(190, 170, 140), (110, 70, 40), (60, 110, 50), (150, 60, 50)])) * random.uniform(.5, 1.2)), -1, cv2.LINE_AA)
    if random.random() < .3:  # box with drawings, no words
        w, h = random.uniform(.2, .6) * S, random.uniform(.05, .15) * S; x, y = random.uniform(0, .7) * S, random.uniform(0, .9) * S; cv2.rectangle(C, (int(x), int(y)), (int(x + w), int(y + h)), tuple(float(v) for v in colour()), -1); n = random.randint(3, 8)
        for i in range(n):
            for _ in range(random.randint(2, 6)): cv2.circle(C, (int(x + (i + .5) * w / n + random.gauss(0, h * .12)), int(y + h / 2 + random.gauss(0, h * .15))), random.randint(2, max(3, int(h * .16))), tuple(float(v) for v in colour()), random.choice([-1, 1, 2]), cv2.LINE_AA)

def shelf(S=1024):
    """(photo BGR uint8, [spine quads], [(text, quad)])"""
    wall = np.array(random.choice([colour(), (225, 222, 215), (150, 110, 70)]), np.float32)
    C = np.ones((S, S, 3), np.float32) * wall * random.uniform(.3, 1); C += cv2.resize(np.random.normal(0, 14, (9, 9, 3)).astype(np.float32), (S, S), interpolation=cv2.INTER_CUBIC)
    if random.random() < .3: C += np.sin(np.arange(S) * random.uniform(.02, .3) + random.random() * 6)[None, :, None] * random.uniform(2, 12)  # wood
    room(C, S); sp, tx = [], []; size = random.choice([random.uniform(190, 330), random.uniform(330, 640), random.uniform(640, 1000), random.uniform(900, 1600)]); piles = random.random() < .14; y = random.uniform(.2, 1.05) * size
    flip = random.random() < .3  # English style, top to bottom
    while y < S + size * .6:
        x = random.uniform(-30, S * .15); lean = 0.; base = size * random.uniform(.6, .9); typ = size * random.uniform(.055, .12); tidy = random.random() < .4
        C[int(max(0, min(S, y))):int(max(0, min(S, y + size * .05)))] = np.array(random.choice([(235, 235, 232), (140, 100, 60), tuple(wall)])) * random.uniform(.6, 1.05)
        while x < S + 20:
            r = random.random()
            if piles and r < .85:  # several piles side by side, nearly touching
                w, yy, high = size * random.uniform(.55, .95), y, y - size * random.uniform(.4, 1.3); slope = random.uniform(-.03, .03) * w
                while yy > high:
                    t = size * random.uniform(.035, .15); im, ls = spine(max(60, int(w * 1.5)), max(10, int(t * 1.5)), random.choice([1, 1, 1, -1])); dx, e = random.choice([0, random.uniform(-.03, .03)]) * size, random.choice([0, 0, random.uniform(0, .12)]) * size; b = random.uniform(-.004, .004) * w
                    q = [(x + dx, yy - t), (x + dx + w - e, yy - t + slope + b), (x + dx + w - e, yy + slope), (x + dx, yy)]
                    if e > 3: cv2.fillPoly(C, [np.int32([q[1], (x + w, q[1][1] - 3), (x + w, q[2][1] - 3), q[2]])], tuple(float(v) for v in np.array([225, 212, 190]) * random.uniform(.4, 1)))  # end of the pages
                    M = warp(C, np.array(im), q); sp.append(np.float32(q)); tx += [(s, tr(M, b)) for s, b in ls]; yy -= t + random.choice([0, 1, 2])
                x += w + random.choice([0, 1, 4, random.uniform(0, .1) * size]); continue
            if r < .03: x += size * random.uniform(.1, .8); lean = 0; continue
            if r < .05:  # flat pile
                w, yy = size * random.uniform(.5, .85), y
                for _ in range(random.randint(1, 5)):
                    t = size * random.uniform(.04, .12); im, ls = spine(max(60, int(w * 2)), max(10, int(t * 2))); dx = random.uniform(-.04, .04) * size
                    q = [(x + dx, yy - t), (x + dx + w, yy - t + random.uniform(-2, 2)), (x + dx + w, yy), (x + dx, yy)]; M = warp(C, np.array(im), q); sp.append(np.float32(q)); tx += [(s, tr(M, b)) for s, b in ls]; yy -= t + 1
                x += w + 8; continue
            h = base * (random.uniform(.97, 1.03) if tidy else random.uniform(.72, 1.15)); t = max(7, typ * random.choice([random.uniform(.35, .8), random.uniform(.6, 1.4), random.uniform(1.2, 2.6)]))
            if random.random() < .06: lean = random.uniform(-.28, .28)
            elif random.random() < .25: lean = 0
            turn = flip ^ (random.random() < .05); k = min(3, max(1.15, 26 / t)); im, ls = spine(int(h * k), max(8, int(t * k)), -1 if turn else 1); pic = np.array(im)
            up, side = np.array([np.sin(lean), -np.cos(lean)]), np.array([np.cos(lean), np.sin(lean)]); o = np.array([x, y - random.choice([0, 0, 0, random.uniform(0, 12)])]); j = lambda: np.random.uniform(-1, 1, 2)
            a, b, c, d = o, o + side * t, o + side * t + up * h + j(), o + up * h + j()  # bottom-left, bottom-right, top-right, top-left
            if random.random() < .5:  # paper edge seen from above
                e = size * random.uniform(.01, .07); cv2.fillPoly(C, [np.int32([d, c, c + (random.uniform(-4, 4), -e), d + (random.uniform(-4, 4), -e)])], tuple(float(v) for v in np.array([225, 212, 190]) * random.uniform(.45, 1)))
            q = [c, b, a, d] if turn else [a, d, c, b]
            q = [q[0], q[1], q[2], q[3]]
            M = warp(C, pic, q); sp.append(np.float32(q)); tx += [(s, tr(M, b)) for s, b in ls]
            if random.random() < .5: cv2.line(C, tuple(int(v) for v in b), tuple(int(v) for v in c), (12, 12, 12), 1, cv2.LINE_AA)
            x += t / max(.5, np.cos(lean)) + random.choice([0, 0, .5, 1, 2])
        for _ in range(random.choice([0, 0, 1, 2])):  # things in front
            c = (int(random.uniform(0, S)), int(y - random.uniform(0, .3) * size)); ax = (int(size * random.uniform(.03, .16)), int(size * random.uniform(.03, .2))); col = tuple(float(v) for v in colour())
            m = np.zeros((S, S), np.uint8); cv2.ellipse(m, c, ax, random.uniform(0, 180), 0, 360, 1, -1); C[m > 0] = col
            keep = lambda q: cv2.mean(m, cv2.fillPoly(np.zeros((S, S), np.uint8), [np.int32(q)], 1))[0] < .35
            sp = [q for q in sp if abs(q.mean(0)[1] - c[1]) > size or keep(q)]; tx = [(s, q) for s, q in tx if abs(q.mean(0)[1] - c[1]) > size or keep(q)]
        y += size * random.uniform(1.05, 1.5)
    # camera: turn, perspective, light, blur, noise, compression
    j = S * random.choice([.01, .04, .09]); src = np.float32([[0, 0], [S, 0], [S, S], [0, S]]); P = cv2.getPerspectiveTransform(src, src + np.random.uniform(-j, j, (4, 2)).astype(np.float32))
    C = cv2.warpPerspective(C, P, (S, S), borderMode=cv2.BORDER_REPLICATE); sp = [tr(P, q) for q in sp]; tx = [(s, tr(P, q)) for s, q in tx]
    C = np.clip(C, 0, 255) * cv2.resize(np.random.uniform(random.uniform(.35, .9), 1.12, (3, 3)).astype(np.float32), (S, S), interpolation=cv2.INTER_CUBIC)[..., None] * np.random.uniform(.82, 1.12, 3)
    if random.random() < .15: C = C * np.array([1.05, random.uniform(.78, .95), random.uniform(.35, .75)])  # lamp light
    if random.random() < .25: gx, gy = np.random.uniform(0, S, 2); yy, xx = np.mgrid[:S, :S]; C += (np.exp(-((xx - gx) ** 2 + (yy - gy) ** 2) / (2 * (S * random.uniform(.03, .15)) ** 2)) * random.uniform(40, 150))[..., None]  # reflection
    return degrade(C)[:, :, ::-1], sp, tx

def degrade(C):
    h, w = C.shape[:2]; C = np.clip(C, 0, 255).astype(np.float32)
    if random.random() < .6: k = random.uniform(.5, .95); C = cv2.resize(cv2.resize(C, None, fx=k, fy=k, interpolation=cv2.INTER_AREA), (w, h), interpolation=random.choice([cv2.INTER_LINEAR, cv2.INTER_CUBIC]))
    if random.random() < .6: C = cv2.GaussianBlur(C, (0, 0), random.uniform(.3, 1.3))
    if random.random() < .2: n = random.choice([3, 5]); K = np.zeros((n, n), np.float32); cv2.line(K, (0, random.randrange(n)), (n - 1, random.randrange(n)), 1); C = cv2.filter2D(C, -1, K / max(K.sum(), 1))
    if random.random() < .3: C = C + random.uniform(.5, 1.5) * (C - cv2.GaussianBlur(C, (0, 0), 1.5))  # phone sharpening
    C = np.clip((C / 255).clip(0, None) ** random.uniform(.75, 1.35) * 255 + np.random.normal(0, random.uniform(0, 9), C.shape), 0, 255).astype(np.uint8)
    return cv2.imdecode(cv2.imencode('.jpg', C, [1, random.randint(45, 95)])[1], 1) if random.random() < .7 else C

if __name__ == '__main__':
    import os, time; os.makedirs('out', exist_ok=True); random.seed(int(sys.argv[1]) if len(sys.argv) > 1 else 0); np.random.seed(0); font(10); print(len(FONTS), 'fonts'); t = time.time(); rows = []
    for _ in range(4):
        im, sp, tx = shelf(); im = im.copy(); raw = im.copy()
        for q in sp: cv2.polylines(im, [np.int32(q)], True, (0, 255, 0), 1)
        for _, q in tx: cv2.polylines(im, [np.int32(q)], True, (0, 0, 255), 1)
        rows.append(np.hstack([raw, im]))
    print((time.time() - t) / 4, 's each'); cv2.imwrite('out/synth.jpg', np.vstack([np.hstack(rows[:2]), np.hstack(rows[2:])])[::2, ::2])
