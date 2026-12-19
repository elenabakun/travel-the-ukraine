# Extract the game palette from the prepared art: per role (sprite groups, textures) and overall (approved sketches).
import json, os, sys, numpy as np
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../travel-art-prepared/')
rng = np.random.default_rng(1)

def to_lab(rgb):
    c = rgb / 255.0
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = c @ M.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[:, 1] - 16, 500 * (f[:, 0] - f[:, 1]), 200 * (f[:, 1] - f[:, 2])], 1)

def pixels(path, box=None, n=60000):
    im = Image.open(A + path).convert('RGBA')
    if box: im = im.crop(box)
    a = np.asarray(im).reshape(-1, 4)
    a = a[a[:, 3] > 200][:, :3].astype(float)
    if len(a) > n: a = a[rng.choice(len(a), n, replace=False)]
    return a

def kmeans(rgb, k, it=25):
    lab = to_lab(rgb); cen = lab[rng.choice(len(lab), k, replace=False)]
    for _ in range(it):
        d = ((lab[:, None, :] - cen[None]) ** 2).sum(2); lbl = d.argmin(1)
        cen = np.array([lab[lbl == j].mean(0) if (lbl == j).any() else cen[j] for j in range(k)])
    out = []
    for j in range(k):
        m = lbl == j
        if m.sum() < len(rgb) * 0.02: continue
        col = np.median(rgb[m], 0)
        out.append(('#%02x%02x%02x' % tuple(int(v) for v in col), round(m.mean() * 100, 1), to_lab(col[None])[0].tolist()))
    return sorted(out, key=lambda x: -x[1])

groups = {
 'holes': [f'sprites/road/bump{i}.png' for i in range(1, 7)], 'humps': [f'sprites/road/hump{i}.png' for i in range(1, 5)],
 'trees': [f'sprites/objects/tree{i}.png' for i in range(1, 5)], 'bushes': ['sprites/objects/bush.png', 'sprites/objects/bush2.png'],
 'grass tufts': ['sprites/objects/grass.png', 'sprites/objects/grass2.png'], 'sunflowers': ['sprites/objects/sunflowers.png'],
 'wheat and straw': ['sprites/objects/cerial.png', 'sprites/objects/stubble.png'],
 'houses': ['sprites/objects/house1.png', 'sprites/objects/house2.png', 'sprites/objects/house3.png'], 'church': ['sprites/objects/church.png'],
 'vehicles': [f'sprites/objects/car{i}.png' for i in range(1, 7)] + ['sprites/objects/bus.png', 'sprites/objects/police.png', 'sprites/objects/track.png'],
}
for t in ['asphalt', 'patch', 'sand', 'soil', 'strawSoil', 'grass', 'forestGrass']: groups['texture ' + t] = ['textures/%s.png' % t]
K = {'vehicles': 12, 'houses': 9, 'trees': 6, 'sky': 4, 'hills': 4, 'church': 6}
res = {}
for g, files in groups.items():
    rgb = np.concatenate([pixels(f) for f in files])
    res[g] = kmeans(rgb, K.get(g, 5) if not g.startswith('texture') else 3)
res['sky (sketches)'] = kmeans(np.concatenate([pixels('reference-scenes/%s.png' % n, box=(0, 0, 1600, 150)) for n in ['crest', 'steppe', 'broken']]), 4)
res['hills (sketches)'] = kmeans(np.concatenate([pixels('reference-scenes/steppe.png', box=(820, 230, 1580, 300)), pixels('reference-scenes/broken.png', box=(500, 270, 800, 360))]), 4)
sk = np.concatenate([pixels('reference-scenes/%s.png' % n, n=40000) for n in ['sunflowers', 'crest', 'village', 'forest', 'broken', 'steppe']])
res['overall (sketches)'] = kmeans(sk, 24)
json.dump(res, open(sys.argv[1], 'w'), indent=1)
for g, cs in res.items(): print(g, ' '.join(f'{c}:{p}' for c, p, _ in cs))
