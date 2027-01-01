# Plats en 3D (Blender 4.5) : bingsu et ailes de poulet, garnitures sous plusieurs angles et petites coupelles (plats3d.js les affiche).
# blender -b --factory-startup -t 4 -P plats3d.py -- <dossier absolu> <échelle> <échantillons> <images séparées par des virgules, ou « liste »>
import os
_IMPORT = True; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'logos3d.py'), encoding='utf8').read())
from mathutils import noise
EL = rad(31.7)                                               # même plongée que le bol du jeu ; 1 unité = 100 px du plan de travail
def maillage(V, F, m, lisse=True):
    me = bpy.data.meshes.new('m'); me.from_pydata(V, [], F); me.update(); [setattr(p, 'use_smooth', lisse) for p in me.polygons]
    o = bpy.data.objects.new('m', me); COL.objects.link(o); return pose(o, m)

# ---- bol et glace
def BOLG(holdout=False):
    o = tour(0, 0, -1.28, [(0, 0), (.86, 0), (.9, .07), (.9, .18), (1.36, .42), (1.7, .82), (1.88, 1.28), (1.86, 1.32), (1.78, 1.3), (1.6, .9), (1.2, .56), (0, .46)], ar('#7fc4ea', r=.2, coat=1))
    a = tore(0, 0, .0, 1.83, .045, ar('#ffffff', r=.2)); b = tore(0, 0, -.3, 1.8, .028, ar('#ffffff', r=.3))
    fl = [bille(1.665 * sin(t), -1.665 * cos(t), -.52, 1, ar('#ffffff', r=.3), (.075, .075, .075)) for t in [i * math.tau / 26 for i in range(26)]]
    if holdout:
        for q in list(CUR): q.is_holdout = True
GLACE = {'lait': ('#f7fbff', '#ffffff'), 'mangue': ('#ffc95c', '#ffd882'), 'matcha': ('#93b060', '#aec87c'), 'choco': ('#94623f', '#ad7d5a')}
def haut(r):                                                 # profil du tas : pente douce puis sommet arrondi
    q = max(0, 1 - (r / 1.68) ** 2); return 1.74 * q ** .82
def GLACON(k):
    c, c2 = GLACE[k]; m = mat(c, .8, sub=.3, bump=.15, emi=.16); m2 = mat(c2, .7, sub=.3, emi=.3); rnd = random.Random(5); N, M = 150, 70; V, F = [(0, 0, 0)], []
    def pt(r, a):
        x, y, z = r * cos(a), r * sin(a), haut(r); n = Vector((x * .8, y * .8, .75)).normalized(); d = noise.fractal(Vector((x * 1.5, y * 1.5, z * 1.5)), 1, 2, 5) * .1 - abs(noise.noise(Vector((x * 2.6 + 9, y * 2.6, z * 2.6)))) * .2 + .07 - abs(noise.noise(Vector((x * 6, y * 6, z * 6)))) * .08
        return Vector((x, y, z)) + n * d, n
    V[0] = tuple(pt(.0001, 0)[0])
    for i in range(1, M + 1): V += [tuple(pt(1.7 * i / M, j * math.tau / N)[0]) for j in range(N)]
    F += [(0, 1 + j, 1 + (j + 1) % N) for j in range(N)]
    for i in range(M - 1): F += [(1 + i * N + j, 1 + (i + 1) * N + j, 1 + (i + 1) * N + (j + 1) % N, 1 + i * N + (j + 1) % N) for j in range(N)]
    maillage(V, F, m)
    for mm, nb in ((m, 1700), (m2, 1900)):                   # copeaux de glace, fins et recourbés
        V, F = [], []
        for _ in range(nb):
            r = 1.69 * math.sqrt(rnd.random()); a = rnd.random() * math.tau; p, n = pt(r, a); t = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))); t = (t - n * t.dot(n)).normalized(); s = n.cross(t); L, w = rnd.uniform(.02, .062), rnd.uniform(.008, .02); lv = rnd.uniform(-.004, .02); b = len(V)
            for q in range(5): f = q / 4 - .5; h = lv + rnd.random() * .004 + L * .45 * (abs(f) * 2) ** 2 * (1 if rnd.random() < 2 else 0); V += [tuple(p + t * f * L * 2 + n * h - s * w), tuple(p + t * f * L * 2 + n * h + s * w)]
            F += [(b + q * 2, b + q * 2 + 1, b + q * 2 + 3, b + q * 2 + 2) for q in range(4)]
        maillage(V, F, mm)

# ---- garnitures : une fonction par ingrédient, v = numéro de variante, environ 1 unité de rayon
def profil(L, k=1): return [(x * k, z * k) for x, z in L] + [(-x * k, z * k) for x, z in L[::-1]]
FR = [(.0 + .8 * math.sin(math.pi * q) ** .72 * (.55 + .5 * q), -1.0 + 1.72 * q ** .92 - .1 * max(0, q - .86) / .14) for q in [i / 22 for i in range(1, 22)]]
def FRAISE():
    L = [(0, 0), (.16, .03), (.34, .18), (.6, .6), (.8, 1.05), (.84, 1.3), (.72, 1.58), (.4, 1.74), (0, 1.72)]; tour(0, 0, -1.0, L, mat('#ea2438', .18, coat=1, sub=.1)); g = mat('#ffd76a', .4)
    for j, (z, q) in enumerate(((.32, .4), (.6, .59), (.88, .72), (1.16, .81), (1.42, .8))): [bille(q * cos(a + j * .37), q * sin(a + j * .37), z - 1, 1, g, (.03, .03, .05)) for a in [i * math.tau / (6 + j) for i in range(6 + j)]]
    m, m2 = mat('#3fae3a', .45, sub=.1), mat('#8ad86a', .5); INC(lambda: [FEUILLE(i * math.tau / 7, .62, .25, m, m2) for i in range(7)], 0, 0, .72); fil([(0, 0, .75), (.03, 0, .95), (.1, 0, 1.08)], .045, m)
def b_dautay(v):
    if v == 1: INC(FRAISE, 0, 0, 0, .5, .95, .4, -.5); return
    def f():
        PO(profil(FR), mat('#e8203a', .18, coat=1), .06, .5, .2); PO(profil(FR, .84), mat('#ff8a8e', .25, coat=1, sub=.2), -.2, .06, .02); PO(profil([(.27 * math.sin(math.pi * q) ** .8, -.6 + 1.0 * q) for q in [i / 14 for i in range(1, 14)]]), mat('#ffe2dc', .35, coat=.8, sub=.3), -.235, .05, .02)
        [BA((s * a, z), (s * b, z + .06), .01, '#ffd0cc', -.232) for s in (-1, 1) for z, a, b in ((-.42, .22, .34), (-.2, .28, .45), (.02, .3, .53), (.22, .27, .54), (.42, .2, .44))]
    INC(f, 0, 0, 0, (-.35, 0, .5)[v % 3], 1, 0, -.42)
def b_xoaid(v):
    m = mat(('#ffb21e', '#ffc02e', '#ffa814')[v % 3], .32, coat=.45, sub=.35, bump=.05)
    for x, y, z, e, r in (((0, 0, 0, 1.25, .5),), ((-.1, 0, 0, 1.2, -.35),), ((0, 0, 0, 1.15, 1.0),))[v % 3]: o = bloc(x, y, z, e, e * .95, e * .86, m, .34, r, seg=10)
def b_mochi(v): INC(lambda: (bloc(0, 0, 0, 1.4, 1.3, .95, mat('#f3dcae', .85, sub=.25, bump=.12), .4, 0, seg=8), bloc(0, 0, .06, 1.38, 1.28, .9, mat('#d9a862', .98, bump=.6), .4, 0, seg=8), [bille(.6 * (random.Random(i).random() - .5) * 2, -.66 + .02 * i % .1, .3 * (random.Random(i + 9).random() - .5) * 2, .035, mat('#c08a42', 1)) for i in range(16)]), 0, 0, 0, 0, 1, (.5, -.45)[v % 2])
AM = [(1.05 * cos(t) * (1 - .22 * sin(t)) * .62, 1.0 * sin(t)) for t in [i * math.tau / 40 for i in range(40)]]
def b_hanhnhan(v): INC(lambda: (PO(AM, mat('#b8763a', .7), .03, .1, .03), PO([(x * .9, z * .92) for x, z in AM], mat('#fff0cc', .55, sub=.3, coat=.2), -.02, .1, .03), BA((0, -.55), (.02, .5), .02, '#f0d8a4', -.075)), 0, 0, 0, (.5, -.9, 1.7)[v % 3], 1, (0, .3, -.2)[v % 3], (-.7, -.95, -.5)[v % 3])
def b_kem(v):
    rnd = random.Random(2); m = mat('#fff0c8', .5, sub=.35, coat=.35, bump=.35); N, M = 72, 40; V, F = [], []
    for i in range(M + 1):
        for j in range(N):
            a, b = j * math.tau / N, pi * i / M; p = Vector((sin(b) * cos(a), sin(b) * sin(a), cos(b))); k = 1 + .05 * noise.fractal(p * 2.6, 1, 2, 4) + (.2 + .1 * noise.noise(p * 5)) * math.exp(-((p.z + .42) / .13) ** 2); V.append((p.x * k, p.y * k, max(-.62, p.z * (k if p.z > 0 else 1))))
    F = [(i * N + j, i * N + (j + 1) % N, (i + 1) * N + (j + 1) % N, (i + 1) * N + j) for i in range(M) for j in range(N)]; maillage(V, F, m)
    for _ in range(46): a, b = rnd.random() * math.tau, rnd.uniform(.1, 1.7); bille(1.01 * sin(b) * cos(a), 1.01 * sin(b) * sin(a), 1.01 * cos(b), .014, mat('#5a3a20', .8))
def b_banhquy(v):
    c = mat('#4a2e24', .7, bump=.35, coat=.15)
    def f():
        for s in (-1, 1):
            cyl(0, 0, s * .22, 1, .24, c, bev=.05); [bille(.93 * cos(a), .93 * sin(a), s * .23, 1, c, (.09, .09, .13)) for a in [i * math.tau / 30 for i in range(30)]]
        cyl(0, 0, 0, .9, .22, mat('#fffaf0', .5, sub=.2), bev=.06); tore(0, 0, .345, .66, .03, c); [bille(.42 * cos(a), .42 * sin(a), .34, 1, c, (.13, .06, .05), (0, 0, a)) for a in [i * math.tau / 8 for i in range(8)]]; bille(0, 0, .34, .1, c, (1, 1, .5))
    INC(f, 0, 0, 0, (.28, -.35, .1)[v % 3], 1, 0, (.75, 1.05, .35)[v % 3])
def FEUILLE(a, L, inc, m, m2):
    V, F, n, w = [], [], 16, 6
    for i in range(n + 1):
        f = i / n; q = L * .36 * sin(pi * min(1, f * .94 + .05)) ** .8 * (1 + .1 * (i % 2)); x = L * f * cos(inc * (1 - f * .8)); z = L * (sin(inc) * f - .28 * f * f)
        for j in range(-w, w + 1): u = j / w; V.append((x, u * q, z + abs(u) * q * .42 + .02 * sin(f * 26 + abs(u) * 5) * abs(u)))
    k = 2 * w + 1; F = [(i * k + j, (i + 1) * k + j, (i + 1) * k + j + 1, i * k + j + 1) for i in range(n) for j in range(k - 1)]
    def f():
        o = maillage(V, F, m); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .02; fil([V[i * k + w] for i in range(0, n + 1, 4)], .016, m2)
    INC(f, 0, 0, 0, 0, 1, a)
def b_bacha(v):
    m, m2, m3 = mat('#3fae3a', .4, coat=.5, sub=.12), mat('#8ad86a', .5), mat('#66c84e', .4, coat=.5, sub=.12); d = v * .5
    [FEUILLE(d + a, 1.05, .35, m, m2) for a in (-.35, 1.0, 2.2, 3.5, 4.6)]; [FEUILLE(d + a, .7, .85, m3, m2) for a in (.4, 2.4, 4.2)]; FEUILLE(d + 5.2, .45, 1.25, m3, m2)
def b_viet(v): INC(lambda: (bille(0, 0, 0, 1, mat('#3a4fae', .55, coat=.15, bump=.08), (1.03, 1.03, .93)), tore(0, 0, .86, .24, .07, mat('#2b3a86', .6)), bille(0, 0, .84, 1, mat('#1c2658', .8), (.2, .2, .06)), [bille(.32 * cos(a), .32 * sin(a), .9, 1, mat('#4a60c0', .6), (.13, .09, .05), (0, -.4, a)) for a in [i * math.tau / 5 for i in range(5)]]), 0, 0, 0, (.35, -.6)[v % 2], 1, 0, (.35, .6)[v % 2])
def b_kiwi(v):
    def f():
        cyl(0, 0, 0, 1, .26, mat('#8a6a3a', .9, bump=.5), bev=.05); cyl(0, 0, .02, .95, .26, mat('#86c832', .3, coat=.4, sub=.25), bev=.04); cyl(0, 0, .025, .7, .262, mat('#a6dc4c', .3, coat=.4, sub=.25), bev=.02); bille(0, 0, .14, 1, mat('#f4f6cc', .3, coat=.8, sub=.2), (.27, .22, .05))
        [bille(r * cos(a), r * sin(a), .165, 1, mat('#17140f', .25, coat=1), (.055, .028, .025), (0, 0, a)) for i, a in enumerate([i * math.tau / 22 for i in range(22)]) for r in ((.42,) if i % 2 else (.52,))]; [fil([(.3 * cos(a), .26 * sin(a), .158), (.86 * cos(a), .86 * sin(a), .15)], .012, mat('#d6f08a', .3)) for a in [i * math.tau / 18 + .1 for i in range(18)]]
    INC(f, 0, 0, 0, (.3, -.4, 0)[v % 3], 1, 0, (.55, .85, .25)[v % 3])
def b_tranchau(v): bille(0, 0, 0, 1, mat('#2a140c', .08, coat=1, sub=.12)); 
def tas(n, f, r=1.0, h=.5, g=3):                              # petit tas : f(i) construit un morceau, posé en spirale
    rnd = random.Random(g)
    for i in range(n): d = r * math.sqrt((i + .3) / n); a = i * 2.4; tourne(lambda: f(i), rnd.random() * 6, rnd.uniform(-.4, .4), (d * cos(a), d * sin(a), h * (1 - (d / r) ** 2) + .1), rnd.uniform(.9, 1.1))
def FLAQUE(c, r=1.15):
    m = mat(c, .05, coat=1, sub=.1); bille(0, 0, 0, 1, m, (r, r * .95, .2)); [bille(r * .8 * cos(a), r * .8 * sin(a), -.03, 1, m, (.34, .3, .13)) for a in (.4, 1.5, 2.9, 3.9, 4.9, 5.7)]
def b_dodo(v): FLAQUE('#7a1a1e'); m = [mat(c, .1, coat=1, sub=.1) for c in ('#9a2a2c', '#84201f', '#ae3a38')]; tas(26, lambda i: (bille(0, 0, 0, 1, m[i % 3], (.27, .19, .19)), bille(0, -.17, .05, 1, mat('#f0d8c8', .5), (.07, .03, .025))), 1.0, .62)
def b_mxoai(v): FLAQUE('#ffa61e'); m = [mat(c, .08, coat=1, sub=.3) for c in ('#ffb428', '#ff9e14', '#ffc648')]; tas(19, lambda i: bloc(0, 0, 0, .42, .4, .36, m[i % 3], .15, 0, seg=6), .98, .6)
def b_mdau(v):
    FLAQUE('#d01c3a'); m = [mat(c, .08, coat=1, sub=.2) for c in ('#e42a48', '#d01a3a', '#f04a62')]; p = mat('#ff9aa4', .15, coat=1, sub=.2)
    tas(15, lambda i: (tour(0, 0, -.26, [(0, 0), (.12, .03), (.25, .24), (.27, .4), (.16, .5), (0, .5)], m[i % 3]), i % 3 == 0 and bille(0, 0, .22, 1, p, (.17, .17, .05)), [bille(.25 * cos(a), .25 * sin(a), .02, .02, mat('#ffe27a', .5)) for a in (0, 1.6, 3.1, 4.7)]), .95, .6)
# ---- ailes de poulet : chair en argile claire (le jeu la teinte selon la cuisson et la sauce), os à part
def CROUTE(L, brille, c='#f0f0f0'):                          # boules fondues ensemble, puis croûte irrégulière
    b = bmesh.new()
    for x, y, z, q in L: bmesh.ops.create_icosphere(b, subdivisions=3, radius=q, matrix=Matrix.Translation((x, y, z)))
    me = bpy.data.meshes.new('p'); b.to_mesh(me); b.free(); o = bpy.data.objects.new('p', me); COL.objects.link(o)
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .035; m.use_smooth_shade = True; m = o.modifiers.new('s', 'SMOOTH'); m.factor = .5; m.iterations = 14
    for ech, f in ((.4, .13), (.16, .075), (.05, .03)) if not brille else ((.4, .12), (.18, .045)):
        t = bpy.data.textures.new('t', 'CLOUDS'); t.noise_scale = ech; t.noise_depth = 2; m = o.modifiers.new('d', 'DISPLACE'); m.texture = t; m.strength = f * 1.5; m.mid_level = .5; m.texture_coords = 'LOCAL'
    return pose(o, mat(c, .3 if brille else .75, coat=.9 if brille else .08, sub=.08, bump=.1 if brille else .3))
def chaine(P, n=9): return [tuple(a + (b - a) * q / n for a, b in zip(P[i], P[i + 1])) for i in range(len(P) - 1) for q in range(n + 1)]
def CHAIR(n, brille):
    if n == 'canh': CROUTE(chaine([(-.92, 0, -.12, .44), (-.5, 0, .08, .52), (-.02, 0, .2, .36), (.3, -.04, .04, .43), (.66, -.06, -.26, .4), (.92, -.08, -.42, .24), (1.16, -.08, -.26, .13)]), brille)
    elif n == 'dui': CROUTE(chaine([(-.62, 0, .02, .6), (-.2, 0, .04, .52), (.3, 0, -.02, .26), (.55, 0, -.05, .19)]), brille)
    else: CROUTE([(-.34, 0, .02, .66), (.36, -.1, .08, .62), (.05, -.2, -.2, .62), (-.05, .1, .34, .52)], brille)
def OS(): m = mat('#fff4e0', .35, coat=.5, sub=.2); cyl(.82, 0, -.08, .1, .75, m, rot=(0, pi / 2 + .08, 0)); [bille(1.2, y, -.1 + z, .15, m) for y, z in ((-.07, .07), (.05, -.08))]
ROT = [(.25, -.35, .1), (-.5, .3, -.15), (2.7, .1, .15)]
def poulet(n, k, v):
    a, b, c = ROT[v]
    if k == 'os':
        INC(lambda: (CHAIR('dui', 0), OS()), 0, 0, 0, c, 1, a, b)
        for o in S.objects:
            if o.type == 'MESH' and o.name.startswith('p'): o.is_holdout = True
    else: INC(lambda: CHAIR(n, k == 'g'), 0, 0, 0, c, 1, a, b)
def ASSIETTE():
    m = bs('#c98a50'); tour(0, 0, -.42, [(0, 0), (1.7, 0), (1.95, .1), (2.13, .36), (2.12, .44), (2.0, .43), (1.88, .3), (0, .26)], m, 90); [tore(0, 0, z, q, .012, mat('#7a4a26', .7)) for z, q in ((-.2, 2.06), (.02, 2.06))]
    p = .05; V, A, B, C, ix = [], [], [], [], {}
    def h(x, y): d = math.hypot(x, y); return -.03 + .05 * noise.noise(Vector((x * 1.6, y * 1.6, 3))) + .02 * noise.noise(Vector((x * 5, y * 5, 1))) + max(0, d - 1.45) ** 1.6 * 1.0 * (1 + .28 * sin(math.atan2(y, x) * 9))
    def s(i, j):
        if (i, j) not in ix: ix[i, j] = len(V); V.append((i * p, j * p, h(i * p, j * p)))
        return ix[i, j]
    for i in range(-42, 42):
        for j in range(-42, 42):
            x, y = (i + .5) * p, (j + .5) * p; an = math.atan2(y, x)
            if math.hypot(x, y) < 1.86 + .07 * sin(an * 9) + .04 * sin(an * 5 + 1): (A if (i // 5) % 2 and (j // 5) % 2 else B if (i // 5) % 2 or (j // 5) % 2 else C).append((s(i, j), s(i + 1, j), s(i + 1, j + 1), s(i, j + 1)))
    [maillage(V, F, mat(c, .7, sub=.1)) for F, c in ((A, '#ea5a48'), (B, '#f8b4a4'), (C, '#fffaf0'))]
def COUPE(plein):
    tour(0, 0, -.3, [(0, 0), (.3, 0), (.42, .3), (.46, .46), (.43, .48), (.38, .3), (0, .1)], ar('#ffffff', r=.2, coat=1))
    if plein: cyl(0, 0, .02, .41, .14, mat('#fff2cc', .25, coat=.8, sub=.3), bev=.05); fil([(.2 * cos(a) * (1 - a / 14), .2 * sin(a) * (1 - a / 14), .1) for a in [i * .5 for i in range(22)]], .03, mat('#fffaf0', .25, coat=.8)); [bille(.3 * cos(i * 2.4) * (.4 + .6 * (i % 3) / 2), .3 * sin(i * 2.4) * (.4 + .6 * (i % 3) / 2), .1, 1, ar('#4aa83a'), (.035, .02, .015), (0, 0, i)) for i in range(11)]
def TIGE(L, e, m, courbe, tw=.0, bout=None):                 # bâtonnet souple à section carrée arrondie
    V, F, n, k = [], [], 24, 16
    for i in range(n + 1):
        f = i / n * 2 - 1; x = f * L; z = courbe * (1 - f * f); q = e * (1 - .22 * max(0, abs(f) - .88) / .12) * (1 + .07 * sin(f * 5 + 1))
        for j in range(k): a = j * math.tau / k + tw * f; g = 1 / max(abs(cos(a - tw * f)), abs(sin(a - tw * f))) ** .72; V.append((x + .03 * sin(a * 2), q * g * cos(a), z + q * g * sin(a)))
    F = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(n) for j in range(k)] + [tuple(range(k))[::-1], tuple(n * k + j for j in range(k))]; o = maillage(V, F, m); return o
def b_me(v): INC(lambda: tour(0, 0, -.9, [(0, 0), (.22, .06), (.52, .6), (.58, 1.1), (.4, 1.6), (0, 1.8)], mat(('#fff0cc', '#2a2220', '#f2d8a0')[v], .45, coat=.5, sub=.1)), 0, 0, 0, (.6, -.7, 1.4)[v], 1, 0, -.6)
def b_hanhla(v):
    def f(): tour(0, 0, -.24, [(.74, 0), (.96, .01), (.98, .24), (.96, .47), (.74, .48), (.72, .24), (.74, 0)], mat('#3fae30', .3, coat=.6, sub=.15)); tour(0, 0, -.21, [(.56, 0), (.74, 0), (.75, .46), (.57, .46), (.56, 0)], mat('#c4ec92', .3, coat=.6, sub=.2)); INC(lambda: tour(0, 0, -.2, [(.3, 0), (.44, 0), (.45, .4), (.31, .4), (.3, 0)], mat('#9ad868', .3, coat=.6, sub=.2)), .12, .05, 0)
    INC(f, 0, 0, 0, (.5, -.7, .15)[v], 1, 0, (.4, .75, 1.1)[v])
def b_cucai(v):                                              # radis mariné : tranches fines qui ondulent, bord rose, et un dé juteux
    if v == 3: bl = bloc(0, 0, 0, 1.3, 1.15, .95, mat('#fbfff4', .12, coat=1, sub=.5), .3, .5, seg=8); bille(.1, -.2, .47, 1, mat('#ffffff', .05, coat=1, alpha=.5), (.3, .14, .04)); return
    a0, pl = ((.38, .2), (.52, 1.1), (-.42, 2.2))[v]; on = lambda x, y: a0 * (x * x - y * y) * .8 + .12 * sin(math.atan2(y, x) * 5 + pl) * math.hypot(x, y) ** 3
    def dis(R0, R1, m, ep, dz=0):
        N, M = 64, 14; V = [((R0 + (R1 - R0) * i / M) * cos(j * math.tau / N), (R0 + (R1 - R0) * i / M) * sin(j * math.tau / N)) for i in range(M + 1) for j in range(N)]; V = [(x, y, on(x, y) + dz) for x, y in V]
        o = maillage(V, [(i * N + j, (i + 1) * N + j, (i + 1) * N + (j + 1) % N, i * N + (j + 1) % N) for i in range(M) for j in range(N)], m); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = ep; q.offset = 0; return o
    def f():
        dis(.001, .93, mat('#fdfbff', .12, coat=1, sub=.45), .09); dis(.86, 1.0, mat('#ef5a92', .12, coat=1, sub=.25), .11); dis(.3, .34, mat('#ffe4f0', .2, coat=1), .1, .006)
        [fil([(q * cos(a), q * sin(a), on(q * cos(a), q * sin(a)) + .05) for q in (.36, .6, .84)], .011, mat('#ffd2e4', .3)) for a in [i * math.tau / 18 for i in range(18)]]
    INC(f, 0, 0, 0, (.2, -.3, .1)[v], 1, (.4, 1.4, 2.6)[v], (.55, .4, .8)[v])
def b_khoait(v): m = mat(('#f8c648', '#f2b838', '#ffd05a')[v], .55, coat=.15, sub=.15, bump=.2); INC(lambda: (TIGE(1.15, .17, m, (.16, -.12, .26)[v], .3), [bille(s * 1.12, 0, 0, 1, mat('#d8942a', .7), (.05, .13, .13)) for s in (-1, 1)]), 0, 0, 0, (.1, -.12, .05)[v], 1, (.35, -.45, .1)[v], 0)
def b_carotq(v): m = mat(('#ff8420', '#ff9430', '#f87618')[v], .22, coat=.8, sub=.25); INC(lambda: (TIGE(1.12, .16, m, (.1, .2, -.1)[v], .2), [BA((-.9, .05 + i * .06), (.9, .02 + i * .06), .006, '#ffb060', -.17) for i in (0,)]), 0, 0, 0, (-.1, .14, 0)[v], 1, (-.3, .4, .05)[v], 0)
def b_phong(v): INC(lambda: (bille(0, 0, 0, 1, mat('#e2ac62', .4, coat=.4, bump=.12), (.62, .5, 1)), bille(0, -.2, .02, 1, mat('#f4cd8c', .5, coat=.3), (.52, .36, .9)), BA((0, -.62), (.02, .6), .03, '#c88a42', -.555), bille(0, -.3, .86, .16, mat('#c88a42', .6))), 0, 0, 0, (.5, -1.0)[v], 1, 0, (-.6, -.3)[v])
def b_toi(v): INC(lambda: CROUTE([(-.4, 0, 0, .42), (.1, .1, .05, .5), (.48, -.05, 0, .36), (0, -.35, -.02, .34)], 0, ('#e8b04a', '#d89838')[v]), 0, 0, 0, (.2, -.6)[v], 1, (.3, 2)[v], .2)
def b_ot(v):
    INC(lambda: (tour(0, 0, -.2, [(.66, 0), (.98, .03), (1.0, .2), (.97, .4), (.66, .42), (.62, .2), (.66, 0)], mat('#e62a1e', .12, coat=1, sub=.1)), bloc(0, 0, 0, 1.3, .12, .2, mat('#ffc09a', .3, coat=.5), .05), [bille(.36 * cos(a), .36 * sin(a), .08, 1, mat('#ffe8a8', .4, coat=.5), (.15, .11, .06), (0, 0, a)) for a in (.7, 1.5, 2.5, 3.8, 4.7, 5.6)]), 0, 0, 0, (.35, -.5)[v], 1, 0, (.35, .8)[v])
def b_botpm(v): rnd = random.Random(v); m = [mat(c, .9, sub=.2) for c in ('#ffc93a', '#ffdc6a', '#ffb924')]; [bille(rnd.gauss(0, .42), rnd.gauss(0, .4), abs(rnd.gauss(0, .12)), rnd.uniform(.05, .17), m[i % 3]) for i in range(60)]
def b_chanh(v):
    def f():
        cyl(0, 0, 0, 1, .34, mat('#4fa52c', .35, coat=.6, bump=.15), bev=.06); cyl(0, 0, .02, .92, .33, mat('#f0f8d0', .4, coat=.4, sub=.2), bev=.03)
        for i in range(8):
            a = i * math.tau / 8; V = [(.1 * cos(a + .39), .1 * sin(a + .39), .2)] + [(q * cos(a + t), q * sin(a + t), z) for q, t, z in ((.5, .07, .2), (.8, .05, .2), (.84, .2, .2), (.85, .39, .2), (.84, .58, .2), (.8, .735, .2), (.5, .71, .2))]; o = maillage(V, [tuple(range(8))], mat('#b4e04a', .1, coat=1, sub=.3), False); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .05; b = o.modifiers.new('b', 'BEVEL'); b.width = .025; b.segments = 3
    INC(f, 0, 0, 0, (.3, -.4)[v], 1, 0, (.5, .95)[v])
def b_bap(v): INC(lambda: (tour(0, 0, -.8, [(0, 0), (.3, .04), (.5, .5), (.68, 1.05), (.6, 1.45), (.3, 1.6), (0, 1.62)], mat('#ffd02e', .15, coat=1, sub=.3)), bille(0, 0, -.7, .3, mat('#fff4c8', .5, sub=.2))), 0, 0, 0, (.7, -1.1)[v], 1, 0, -.5)
def b_nam(v):
    C = [(.95 * cos(t), .12 + .72 * sin(t)) for t in [i * pi / 18 for i in range(19)]] + [(-.86, -.04), (-.5, -.02), (-.24, -.12), (-.2, -.6), (-.26, -.88), (.26, -.88), (.2, -.6), (.24, -.12), (.5, -.02), (.86, -.04)]
    INC(lambda: (PO(C, mat('#b8895a', .5, coat=.3), .03, .26, .06), PO([(x * .9, .03 + (z - .03) * .9) for x, z in C], mat('#f8ead0', .5, sub=.3, coat=.3), -.02, .28, .05), [BA((x, .06), (x * .8, .26), .018, '#a8764a', -.165) for x in (-.6, -.45, -.3, .3, .45, .6)]), 0, 0, 0, (.35, -.5)[v], 1, 0, -.55)
VAR = dict(dautay=3, xoaid=3, mochi=2, hanhnhan=3, kem=1, banhquy=3, bacha=2, viet=2, kiwi=3, tranchau=1, dodo=1, mxoai=1, mdau=1, me=3, hanhla=3, cucai=3, khoait=3, phong=2, toi=2, ot=2, carotq=3, botpm=2, chanh=2, bap=2, nam=2)
P = {f'{n}{i}': (lambda n=n, i=i: globals()['b_' + n](i)) for n, k in VAR.items() for i in range(k)}
# ---- petits bacs de service : coupelle en céramique remplie
NB = dict(dautay=(9, .46), xoaid=(24, .27), mochi=(9, .42), hanhnhan=(34, .34), kem=(3, .62), banhquy=(6, .56), bacha=(6, .62), viet=(26, .24), kiwi=(9, .5), tranchau=(52, .17), me=(110, .11), hanhla=(30, .24), cucai=(10, .44), khoait=(15, .5), phong=(30, .23), toi=(24, .28), ot=(26, .24), carotq=(16, .5), botpm=(34, .3), chanh=(8, .48), bap=(46, .19), nam=(11, .42))
POUL = set('me hanhla cucai khoait phong toi ot carotq botpm chanh bap nam'.split())
def bac(n):
    tour(0, 0, -.72, [(0, 0), (.62, 0), (.66, .08), (1.05, .42), (1.22, .78), (1.2, .82), (1.13, .78), (.95, .44), (0, .3)], ar('#fffaf0', r=.2, coat=1)); [tore(0, 0, z, q, e, ar('#f0963a' if n in POUL else '#7fc4ea', r=.2)) for z, q, e in ((.07, 1.2, .035), (-.3, 1.035, .03))]
    if n in ('dodo', 'mxoai', 'mdau'): INC(lambda: globals()['b_' + n](0), 0, 0, 0, 0, .98); return
    k, e = NB[n]; bille(0, 0, -.2, 1, mat({'viet': '#3a4fae', 'tranchau': '#2a140c', 'xoaid': '#ffa814', 'hanhnhan': '#e8c890', 'mochi': '#d9a862', 'me': '#e8d0a0', 'botpm': '#ffc93a', 'phong': '#d8a058', 'toi': '#d89838', 'hanhla': '#58a83a', 'ot': '#c82a1e', 'bap': '#ffc82a', **FD}.get(n, '#e8dcc8'), .8), (.95, .95, .3)); r = random.Random(4); V = VAR[n]
    for i in range(k): d = .84 * math.sqrt((i + .2) / k) * (k > 1); a = i * 2.4 + .5; INC(lambda: globals()['b_' + n](i % V), d * cos(a), d * sin(a), .1 + .42 * (1 - d * d), r.uniform(-.3, .3), e, r.uniform(-.5, .5))
P.update({f'{n}{k}{v}': (lambda n=n, k=k, v=v: poulet(n, k, v)) for n in ('canh', 'dui', 'vien') for k in ('g', 'm') for v in range(3)}); P.update({f'duios{v}': (lambda v=v: poulet('dui', 'os', v)) for v in range(3)}); P['sauce'] = lambda: COUPE(1)
P.update({'bac-' + n: (lambda n=n: bac(n)) for n in VAR})

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mets3d.py'), encoding='utf8').read())
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mets3d_2.py'), encoding='utf8').read())
os.makedirs(OUT, exist_ok=True); bpy.context.preferences.edit.use_global_undo = False
if JOBS == ['liste']: print('LISTE', ' '.join(P), flush=True); JOBS = []
for job in JOBS:
    t0 = time.time(); raz(); r = S.render; cam = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', cam); COL.objects.link(o); S.camera = o; wd = bpy.data.worlds.new('w'); S.world = wd; wd.use_nodes = True; bk = wd.node_tree.nodes['Background']
    cam.type = 'ORTHO'; o.rotation_euler = (pi / 2 - EL, 0, 0); U = Vector((0, sin(EL), cos(EL))); D = Vector((0, cos(EL), -sin(EL)))
    if job == 'assiette': ASSIETTE(); o.location = U * -.06 - D * 20; cam.ortho_scale = 4.6; r.resolution_x, r.resolution_y = PX * 4, PX * 4 * 30 // 46
    elif job[:-1] in ('canhg', 'canhm', 'duig', 'duim', 'vieng', 'vienm', 'duios'): P[job](); o.location = -D * 20; cam.ortho_scale = 2.85; r.resolution_x = r.resolution_y = PX
    elif job in CADRE: f, w, h, cy, el = CADRE[job][:5]; U = Vector((0, sin(el), cos(el))); D = Vector((0, cos(el), -sin(el))); o.rotation_euler = (pi / 2 - el, 0, 0); f(); o.location = Vector((CADRE[job][5] if len(CADRE[job]) > 5 else 0, 0, 0)) + U * cy - D * 20; cam.ortho_scale = max(w, h); r.resolution_x, r.resolution_y = int(PX * w), int(PX * h)
    elif job == 'bol' or job.startswith('glace-'):
        if job == 'bol': BOLG()
        else: groupe(lambda: BOLG(True)); print('bol ok', round(time.time() - t0, 1), flush=True); GLACON(job[6:])
        o.location = U * .1 - D * 20; cam.ortho_scale = 4.4; r.resolution_x, r.resolution_y = PX * 4, PX * 4 * 36 // 44
    else:
        P[job](); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); X, Y = [], []
        for q in S.objects:
            if q.type in ('MESH', 'CURVE', 'FONT'):
                e = q.evaluated_get(dg); me = e.to_mesh(); M = e.matrix_world
                for c in me.vertices: p = M @ c.co; X.append(p.x); Y.append(p.dot(U))
                e.to_mesh_clear()
        cx, cy = (max(X) + min(X)) / 2, (max(Y) + min(Y)) / 2; w = max(max(X) - min(X), max(Y) - min(Y)) * 1.03; o.location = Vector((cx, 0, 0)) + U * cy - D * 20; cam.ortho_scale = w; r.resolution_x = r.resolution_y = PX
    r.film_transparent = True; soleil((.55, .8, -.95), 2.6, '#fff4e4', .35); soleil((-.9, .35, -.3), .8, '#cfe0ff', .8); soleil((.1, -.9, -.45), 1.3, '#fff0dc', .4); bk.inputs[0].default_value = rgb('#eaf0ff'); bk.inputs[1].default_value = .6
    r.engine = 'CYCLES'; c = S.cycles; c.device = 'CPU'; c.samples = SPP; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 5; c.transparent_max_bounces = 10; c.caustics_reflective = c.caustics_refractive = False
    r.resolution_percentage = 100; S.view_settings.view_transform = 'Khronos PBR Neutral'; S.view_settings.look = 'None'; S.view_settings.exposure = -.2
    r.image_settings.file_format = 'WEBP'; r.image_settings.color_mode = 'RGBA'; r.image_settings.quality = 88; r.threads_mode = 'FIXED'; r.threads = 4; r.filepath = os.path.join(OUT, job + '.webp'); bpy.ops.render.render(write_still=True); print('FAIT', job, round(time.time() - t0, 1), 's', flush=True)
