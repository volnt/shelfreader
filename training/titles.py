"""Collects French titles, authors and publishers from the BnF catalogue (open licence) to draw training spines. The titles of the test set are left out, and those listed in data/exclude.txt, one per line."""
import json, os, re, time, unicodedata, urllib.parse, urllib.request, xml.etree.ElementTree as ET
PUBS = ['Gallimard','Folio','Librairie générale française','Pocket','J\'ai lu','Seuil','Points','Actes Sud','Albin Michel','Flammarion','Grasset','Fayard','Robert Laffont','Stock','Julliard','Plon','10-18','Rivages','Minuit','Payot','La Découverte','Zones','Glénat','Dargaud','Casterman','Dupuis','Delcourt','Kana','Pika','Bragelonne','Hachette','Larousse','Milan','Nathan','Bayard','École des loisirs','Presses de la Cité','Calmann-Lévy','Le Cherche Midi','Métailié','Zulma','Gallmeister','Christian Bourgois','Denoël','Mercure de France','P.O.L','Verdier','Libertalia','Eyrolles','Dunod','Marabout','Michel Lafon','XO','Belfond','Lattès','Odile Jacob','CNRS','Presses universitaires de France','Armand Colin','Hugo','Mnémos','L\'Atalante','Au diable vauvert','Cambourakis']
NS = {'s': 'http://www.loc.gov/zing/srw/', 'm': 'info:lc/xmlns/marcxchange-v2'}
key = lambda s: re.sub(r'[^a-z0-9]+', ' ', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()).strip()
os.makedirs('data', exist_ok=True); seen, out = set(), open('data/train.jsonl', 'w')
test = {key(b['title']) for s in json.load(open('../bench/shelves.json')) for b in s['books']} | ({key(l) for l in open('data/exclude.txt')} if os.path.exists('data/exclude.txt') else set())
for start in (1, 1001):
    for p in PUBS:
        for y in (1998, 2008, 2016, 2022):
            q = f'bib.publisher all "{p}" and bib.publicationdate any "{y}" and bib.language any "fre" and bib.doctype any "a"'
            u = 'https://catalogue.bnf.fr/api/SRU?version=1.2&operation=searchRetrieve&recordSchema=unimarcXchange&maximumRecords=100&startRecord=%d&query=%s' % (start // 10 + 1, urllib.parse.quote(q))
            try: root = ET.fromstring(urllib.request.urlopen(u, timeout=40).read())
            except Exception as e: print(p, y, e, flush=True); time.sleep(3); continue
            for r in root.iter('{info:lc/xmlns/marcxchange-v2}record'):
                f = lambda tag, code: [s.text for d in r.findall(f'm:datafield[@tag="{tag}"]', NS) for s in d.findall(f'm:subfield[@code="{code}"]', NS) if s.text]
                t = f('200', 'a'); a = [' '.join(x) for x in zip(f('700', 'b'), f('700', 'a'))]
                if not t or key(t[0]) in seen or key(t[0]) in test or len(t[0]) > 80: continue
                seen.add(key(t[0])); out.write(json.dumps({'title': t[0].replace('\x98', '').replace('\x9c', '').strip(), 'author': a[0] if a else '', 'publisher': p, 'volume': (f('200', 'h') or [''])[0]}, ensure_ascii=False) + '\n')
            out.flush(); time.sleep(.6)
    print('pass', start, len(seen), flush=True)
