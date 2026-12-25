"""Real shelf photos under free licences, from Wikimedia Commons, with author and licence kept in data/photos.json."""
import json, os, re, sys, time, urllib.parse, urllib.request
UA = {'User-Agent': 'shelfreader-photos/1.0 (https://github.com/volnt/shelfreader)'}; API = 'https://commons.wikimedia.org/w/api.php?format=json&'
def get(u, n=4):
    for i in range(n):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40).read()
        except Exception as e:
            w = int(getattr(e, 'headers', None) and e.headers.get('Retry-After') or 0) or 5 * 2 ** i
            if i == n - 1: raise
            time.sleep(min(w, 90))
def api(**q): time.sleep(.3); return json.loads(get(API + urllib.parse.urlencode(q)))
name = lambda a: re.sub(r'\W+', '', a.lower())
NO = re.compile(r'icon|speaker|empty|Holbein|painting|engraving|trompe|svg|logo|drawing|ladder|cartoon|IKEA|plan|stacks', re.I)
def crawl(roots, depth):
    seen, files, todo = set(), {}, [(r, 0) for r in roots]
    while todo:
        c, d = todo.pop(0)
        if c in seen or NO.search(c): continue
        seen.add(c); m = api(action='query', generator='categorymembers', gcmtitle=c, gcmtype='file|subcat', gcmlimit=500, prop='imageinfo', iiprop='url|size|extmetadata|mime', iiurlwidth=1920, iiextmetadatafilter='LicenseShortName|Artist').get('query', {}).get('pages', {})
        for p in m.values():
            t = p['title']
            if t.startswith('Category:'):
                if d < depth: todo.append((t, d + 1))
            elif 'imageinfo' in p and not NO.search(t):
                i = p['imageinfo'][0]; x = i.get('extmetadata', {}); l = x.get('LicenseShortName', {}).get('value', '')
                if i['mime'] == 'image/jpeg' and min(i['width'], i['height']) >= 1400 and re.match(r'CC0|CC BY|Public domain|PDM', l): files[t] = {'url': i.get('thumburl') or i['url'], 'page': i['descriptionurl'], 'licence': l, 'author': re.sub('<[^>]+>', '', x.get('Artist', {}).get('value', ''))[:120], 'from': c}
        print(c, len(files), flush=True)
    return files
if __name__ == '__main__':
    F = {**crawl(['Category:Bookshelves in France', 'Category:Public bookcases in France', 'Category:Bookshelves in Belgium', 'Category:Bookshelves in Quebec'], 1), **crawl(['Category:Details of bookshelves', 'Category:Bookshelves with comics', 'Category:Cluttered bookshelves', 'Category:Books arranged by color', 'Category:Book spines', 'Category:Bookshelves', 'Category:Bookshop shelves', 'Category:Bookshelves in Germany', 'Category:Bookshelves in the United Kingdom', 'Category:Bookshelves in Italy', 'Category:Bookshelves in Spain'], 0)}
    # Nothing of the test set, nor any other photo by its authors (checked by test/split.test.mjs).
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../bench/shelves.json')) as src: test = json.load(src)
    pages, authors = {urllib.parse.unquote(s['page']) for s in test}, {name(s['author']) for s in test}
    F = {t: f for t, f in F.items() if urllib.parse.unquote(f['page']) not in pages and not any(a in name(f['author']) for a in authors)}
    import random; os.makedirs('data/photos', exist_ok=True); random.seed(1); by = {}
    for t, f in F.items(): by.setdefault(f['from'], []).append(t)
    pick = [t for c in by for t in random.sample(by[c], min(60, len(by[c])))]; random.shuffle(pick); pick = pick[:int(sys.argv[1])]; out = []
    for i, t in enumerate(pick):
        n = f'data/photos/{i:04d}.jpg'
        try: b = get(F[t]['url']); open(n, 'wb').write(b); out.append({'file': n, 'title': t, **F[t]}); time.sleep(.5)
        except Exception as e: print('skip', t, e, flush=True)
        if i % 25 == 24: json.dump(out, open('data/photos.json', 'w'), ensure_ascii=False, indent=0); print(i + 1, flush=True)
    json.dump(out, open('data/photos.json', 'w'), ensure_ascii=False, indent=0); print('done', len(out))
