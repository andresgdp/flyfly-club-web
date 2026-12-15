"""Genera src/data/mapa-granada.json: calles reales (OpenStreetMap, norte arriba)
alrededor de Fly Fly y cuatro rutas de llegada en carro (norte, sur, este, oeste)
calculadas con OSRM sobre los datos de OSM (respeta sentidos viales).

Uso:  uv run --with requests python scripts/build-map.py
"""
import json, math, pathlib, requests

VENUE = (3.4613807, -76.5334463)          # lat, lon (ficha de Google Maps de FLY FLY)
R = 430                                   # metros desde el centro hasta el borde del mapa
W = H = 800
FAR = 1600                                # distancia de los orígenes de ruta (m)
UA = {'User-Agent': 'map-builder/1.0'}
OUT = pathlib.Path(__file__).resolve().parents[1] / 'src' / 'data' / 'mapa-granada.json'

lat0, lon0 = VENUE
KX = math.cos(math.radians(lat0)) * 111320
KY = 110540
S = (W / 2) / R

def proj(lat, lon):
    return (W / 2 + (lon - lon0) * KX * S, H / 2 - (lat - lat0) * KY * S)

def offset(dx_m, dy_m):
    return (lat0 + dy_m / KY, lon0 + dx_m / KX)

def d_of(pts):
    return 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts)

def length(pts):
    return sum(math.dist(a, b) for a, b in zip(pts, pts[1:]))

# ---------- streets ----------
pad = R * 1.6
s_, w_ = offset(-pad, -pad); n_, e_ = offset(pad, pad)
q = f"""[out:json][timeout:60];
way["highway"~"^(trunk|primary|secondary|tertiary|unclassified|residential|living_street|trunk_link|primary_link|secondary_link|tertiary_link)$"]({s_},{w_},{n_},{e_});
out geom;"""
def overpass(query):
    import time
    for attempt in range(4):
        for url in ('https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'):
            r = requests.post(url, data={'data': query}, headers=UA, timeout=90)
            if r.ok and r.text.lstrip().startswith('{'):
                return r.json()['elements']
        time.sleep(10)
    raise SystemExit('Overpass no respondió')
ways = overpass(q)
MAJOR = {'trunk', 'primary', 'secondary', 'trunk_link', 'primary_link', 'secondary_link'}
roads = []
for w in ways:
    pts = [proj(g['lat'], g['lon']) for g in w['geometry']]
    hw = w['tags'].get('highway', '')
    if not any(-80 <= x <= W + 80 and -80 <= y <= H + 80 for x, y in pts):
        continue
    roads.append({'d': d_of(pts), 'name': w['tags'].get('name', ''), 'cls': 'major' if hw in MAJOR else 'minor', '_pts': pts})

# ---------- labels: longest straight run of each named street inside the view ----------
def inside(p, m=40):
    return m <= p[0] <= W - m and m <= p[1] <= H - m

def dev(p, a, b):
    (x1, y1), (x2, y2) = a, b
    L = math.dist(a, b) or 1
    return abs((x2 - x1) * (y1 - p[1]) - (x1 - p[0]) * (y2 - y1)) / L

best = {}
for r in roads:
    if not r['name']:
        continue
    pts = r['_pts']
    for i in range(len(pts)):
        if not inside(pts[i]):
            continue
        for j in range(i + 1, len(pts)):
            if not inside(pts[j]) or any(dev(pts[k], pts[i], pts[j]) > 3 for k in range(i + 1, j)):
                break
            L = math.dist(pts[i], pts[j])
            if L > best.get(r['name'], (0,))[0]:
                best[r['name']] = (L, pts[i], pts[j], r['cls'])
labels = []
MUST = ('Calle 17 Norte',)  # the venue's own street always gets a label
for name, (L, a, b, cls) in sorted(best.items(), key=lambda kv: (kv[0] not in MUST, kv[1][3] != 'major', -kv[1][0])):
    text = name.replace('Norte', 'norte')
    if L < len(text) * 7.6 - 16:
        continue
    if a[0] > b[0]:
        a, b = b, a
    # keep labels apart
    mid = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    if any(math.dist(mid, l['_mid']) < 120 for l in labels):
        continue
    ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L  # stretch a little so long names never clip
    a, b = (a[0] - ux * 14, a[1] - uy * 14), (b[0] + ux * 14, b[1] + uy * 14)
    labels.append({'d': d_of([a, b]), 'text': text, '_mid': mid})
    if len(labels) >= 7:
        break

# ---------- routes ----------
def clip_tail(pts):
    """Keep the final stretch that lies inside the map, starting where it enters the frame."""
    i = len(pts) - 1
    while i > 0 and inside(pts[i - 1], 6):
        i -= 1
    tail = pts[i:]
    if i > 0:  # interpolate the entry point on the frame edge
        (x1, y1), (x2, y2) = pts[i - 1], pts[i]
        lo, hi = 0.0, 1.0
        for _ in range(30):
            m = (lo + hi) / 2
            if inside((x1 + (x2 - x1) * m, y1 + (y2 - y1) * m), 6): hi = m
            else: lo = m
        tail = [(x1 + (x2 - x1) * hi, y1 + (y2 - y1) * hi)] + tail
    return tail

routes = []
for rid, label, (dx, dy) in [('norte', 'Desde el norte', (0, FAR)), ('sur', 'Desde el sur', (0, -FAR)),
                             ('este', 'Desde el este', (FAR, 0)), ('oeste', 'Desde el oeste', (-FAR, 0))]:
    olat, olon = offset(dx, dy)
    url = f'https://router.project-osrm.org/route/v1/driving/{olon},{olat};{lon0},{lat0}?overview=full&geometries=geojson'
    coords = requests.get(url, headers=UA, timeout=60).json()['routes'][0]['geometry']['coordinates']
    pts = clip_tail([proj(la, lo) for lo, la in coords])
    # drop near-duplicate points
    clean = [pts[0]]
    for p in pts[1:]:
        if math.dist(p, clean[-1]) > 0.8: clean.append(p)
    routes.append({'id': rid, 'label': label, 'd': d_of(clean), 'len': round(length(clean)), 'start': [round(clean[0][0], 1), round(clean[0][1], 1)]})

for r in roads: r.pop('_pts')
for l in labels: l.pop('_mid')
data = {'w': W, 'h': H, 'metersRadius': R, 'center': list(VENUE), 'roads': roads, 'labels': labels,
        'routes': routes, 'venue': [round(c, 1) for c in proj(lat0, lon0)]}
OUT.write_text(json.dumps(data, ensure_ascii=False), encoding='utf-8')
print('roads', len(roads), 'labels', [l['text'] for l in labels], 'routes', [(r['id'], r['len']) for r in routes])
