# Décors 3D des jeux d'évasion (Blender 4.5). Chaque objet est posé d'après son rectangle à l'écran (repère 1600 × 900).
# blender -b --factory-startup -t 4 -P evasion3d.py -- <dossier> <echelle> <echantillons> <travaux séparés par des virgules>
import bpy, bmesh, sys, math, json, os, random, time
from mathutils import Vector
A = sys.argv[sys.argv.index('--') + 1:]; OUT, ECH, SPP, JOBS = A[0], float(A[1]), int(A[2]), A[3].split(',')
ICI = os.path.dirname(os.path.abspath(__file__)); _s = open(os.path.join(ICI, 'restaurant3d.py'), encoding='utf8').read()
exec(_s[_s.index('def rgb('):_s.index('JEUX = {')])   # mêmes outils de modelage que les restaurants
F, HOR, OEIL, MUR, LAR, HAU = 1600.0, 400.0, 1.5, 7.5, 1600, 900   # le sol touche le mur à y = 720
X = lambda px, d: (px - 800) * d / F
Z = lambda py, d: OEIL - (py - HOR) * d / F
PROF = lambda py, z=0: F * (OEIL - z) / (py - HOR)      # distance d'un point de hauteur z vu à la ligne py
def rect(x, y, w, h, d, ep, m, bev=.015, seg=3):         # boîte dont la face avant occupe ce rectangle, à la distance d
    return bloc(X(x + w / 2, d), d + ep / 2, Z(y + h / 2, d), w * d / F, ep, h * d / F, m, bev, seg=seg)
def tourne(objs, cx, cy, cz, ax, ang):                    # fait pivoter un groupe autour d'un point
    from mathutils import Matrix
    bpy.context.view_layer.update(); M = Matrix.Translation((cx, cy, cz)) @ Matrix.Rotation(ang, 4, ax) @ Matrix.Translation((-cx, -cy, -cz))
    for o in objs: o.matrix_world = M @ o.matrix_world
LAITON = lambda: mat('#d9a441', .28, 1)
ACIER = lambda: mat('#b9bfc8', .3, .9)
def bois(c, ax='x', r=.42): return mat(c, r, bois=ax, coat=.18)

def mur(coul, trous=(), larg=15):
    o = bloc(0, MUR + .1, 2, larg, .2, 5.2, mat(coul, .85, bump=.06), 0)
    for x, y, w, h in trous:
        bpy.ops.mesh.primitive_cube_add(size=1, location=(X(x + w / 2, MUR), MUR + .1, Z(y + h / 2, MUR))); k = bpy.context.object; k.scale = (w * MUR / F, 1, h * MUR / F); k.hide_render = True
        m = o.modifiers.new('t', 'BOOLEAN'); m.object = k; m.operation = 'DIFFERENCE'; m.solver = 'EXACT'
def teinte(c, q): h = c.lstrip('#'); return '#' + ''.join('%02x' % min(255, int(int(h[i:i + 2], 16) * q)) for i in (0, 2, 4))
def plancher(c, larg=.3):
    r = random.Random(4); x = -6.6
    while x < 6.6:
        y = 2.4 - r.random() * 1.5
        while y < MUR: L = 1.5 + r.random(); bloc(x, y + L / 2, -.02, larg - .008, L - .008, .04, mat(teinte(c, r.choice([.84, .94, 1.03, 1.13])), .4, bois='y', coat=.15), .006, seg=1); y += L
        x += larg
def lambris(c, haut, ax='z', trous=()):                  # trous : portes, en pixels (gauche, droite)
    h = Z(haut, MUR); b = [-6.5] + [X(v, MUR) for t in trous for v in t] + [6.5]
    for x0, x1 in zip(b[::2], b[1::2]):
        n = max(1, round((x1 - x0) / .283)); p = (x1 - x0) / n; m = (x0 + x1) / 2; [bloc(x0 + (i + .5) * p, MUR - .02, h / 2, p - .01, .05, h, bois(c, ax), .014, seg=2) for i in range(n)]
        bloc(m, MUR - .05, h, x1 - x0, .13, .07, bois(teinte(c, 1.1)), .02); bloc(m, MUR - .05, .07, x1 - x0, .1, .15, bois(teinte(c, .9)), .02)
def aire(p, vers, t, w, c):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = w; l.color = rgb(c)[:3]; l.size = t; o = bpy.data.objects.new('a', l); o.location = p; o.rotation_euler = (Vector(vers) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); COL.objects.link(o); return l
def point(p, w, c, r=.12):
    l = bpy.data.lights.new('p', 'POINT'); l.energy = w; l.color = rgb(c)[:3]; l.shadow_soft_size = r; o = bpy.data.objects.new('p', l); o.location = p; COL.objects.link(o); return l
def ciel(c, k):
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = rgb(c); b.inputs[1].default_value = k
def livre(x, y, z, ep, prof, h, c, pench=0):              # livre debout, dos tourné vers nous
    m = mat(c, .55, bump=.05, coat=.1); o = bloc(x, y, z + h / 2, ep, prof, h, m, .012); q = [o] + [bloc(x, y - prof / 2 - .001, z + h * f, ep * .86, .004, .012, mat('#e6c476', .4, .6), .001, seg=1) for f in (.16, .82)]
    if pench: tourne(q, x, y, z, 'Y', pench)
def plante(x, y, z, k, c=('#3f8f45', '#57a852', '#2f7a3d'), n=22, pot='#c86a40'):
    tour(x, y, z, [(.13 * k, 0), (.17 * k, .02), (.21 * k, .3 * k), (.23 * k, .34 * k), (.2 * k, .35 * k), (.18 * k, .31 * k), (0, .31 * k)], mat(pot, .6, coat=.1))
    for q in range(n): random.seed(q); feuille(x, y, z + .3 * k, (.75 + random.random() * .35) * k, .075 * k, q * 2.4, .35 + random.random() * .45, mat(c[q % 3], .42, sub=.08, coat=.1), .95)
def cadenas(px, py, d, w, c='#dca83a', trou=True):        # w : largeur en pixels
    k = w * d / F; x, z = X(px, d), Z(py, d); tore(x, d + k * .2, z + k * .42, k * .33, k * .085, mat('#d5d8de', .2, 1), (math.pi / 2, 0, 0)); [cyl(x + s * k * .33, d + k * .2, z + k * .3, k * .085, k * .3, mat('#d5d8de', .2, 1), bev=0) for s in (-1, 1)]
    bloc(x, d + k * .2, z - k * .1, k, k * .42, k * .84, mat(c, .28, .9 if c == '#dca83a' else 0, coat=.4), k * .12)
    if trou: cyl(x, d - k * .012, z - k * .04, k * .11, .006, mat('#241a08', .6), rot=(math.pi / 2, 0, 0), bev=0); bloc(x, d - k * .012, z - k * .2, k * .09, .006, k * .26, mat('#241a08', .6), 0)

# ------------------------------------------------------------ La classe
MURC, LAMB = '#5b82b8', '#8f6242'
def classeA(e):
    d = MUR; mur(MURC, [(990, 100, 420, 390)]); plancher('#9a6b43'); lambris(LAMB, 516)
    b = mat('#efe7d8', .45, coat=.2); [rect(x, 86, 18, 418, d - .07, .2, b) for x in (977, 1405)]; rect(977, 84, 446, 18, d - .07, .2, b); rect(962, 488, 476, 18, d - .24, .34, b, .025)
    rect(1194, 100, 12, 390, d - .02, .06, b, .01); rect(990, 270, 420, 11, d - .016, .05, b, .008)
    t = mat('#c8553f', .9, bump=.1)                        # rideaux et tringle
    for a, z in ((968, 992), (1412, 1476)): n = 2 if z - a < 40 else 5; [cyl(X(a + (i + .5) * (z - a) / n, d - .2), d - .2, (Z(58, d) + Z(515, d)) / 2, .05, Z(58, d) - Z(515, d), t, .062, .02) for i in range(n)]
    cyl(X(1216, d - .2), d - .2, Z(56, d - .2), .02, 2.5, LAITON(), rot=(0, math.pi / 2, 0)); [bille(X(x, d - .2), d - .2, Z(56, d - .2), .045, LAITON()) for x in (944, 1488)]
    c = bois('#a56a38'); rect(168, 138, 644, 24, d - .1, .1, c, .02); rect(168, 468, 644, 26, d - .1, .1, c, .02); [rect(x, 158, 24, 314, d - .094, .09, bois('#a56a38', 'z'), .012) for x in (168, 788)]
    rect(186, 156, 608, 318, d - .05, .04, mat('#1f5a4a', .8, bump=.03), .004); rect(168, 492, 644, 13, d - .22, .2, c, .015)
    for x, w, q in ((298, 34, '#fbfbf5'), (346, 26, '#f7a9b4'), (380, 18, '#ffe27a')): cyl(X(x + w / 2, d - .2), d - .17, Z(486, d - .17), .017, w * d / F, mat(q, .9), rot=(0, math.pi / 2, 0), bev=.004)
    rect(690, 474, 66, 11, d - .21, .1, mat('#3d3a44', .9, bump=.2)); rect(690, 484, 66, 8, d - .21, .1, bois('#d9b27c'), .008)
    def affiche():
        rect(835, 180, 120, 170, d - .02, .012, mat('#f6ead0', .8), .002, 1); y = d - .035; k = d / F; R = (math.pi / 2, 0, 0)
        cyl(X(873, y), y, Z(223, y), 20 * k, .01, mat('#e2503f', .6), rot=R, bev=.002); cyl(X(922, y), y, Z(226, y), 24 * k, .01, mat('#3b7fd0', .6), rot=(math.pi / 2, 0, 0), bev=.002, v=3); rect(855, 267, 34, 34, y - .005, .01, mat('#f2bb3d', .6), .002)
        texte('?', X(920, y), y, Z(284, y), .3, mat('#4a3626', .6), ep=.004); bille(X(895, y), y - .02, Z(188, y), .025, mat('#d8342c', .3, coat=.5))
    tourne(groupe(affiche), X(895, d), d, Z(265, d), 'Y', .03)
    f = 4.6; hb = Z(712, f); fo = PROF(668, hb)            # bureau du professeur
    bloc(X(600, f), (f + fo) / 2, hb - .03, 830 * f / F, fo - f + .04, .07, bois('#b97a45'), .025); rect(210, 724, 780, 230, f + .05, fo - f - .1, bois('#8a5732'), .02)
    for x, w in ((250, 300), (600, 350)): rect(x, 744, w, 200 if x > 300 else 104, f + .025, .05, bois('#9c6438'), .02)
    if e == 'tiroir':
        def tiroir():
            m = bois('#9c6438'); g = f - .42; x0, x1 = X(258, f), X(542, f); z1 = Z(748, f); z0 = Z(846, f)
            bloc((x0 + x1) / 2, f - .16, z0 + .03, x1 - x0, .5, .02, bois('#d9b27c'), .004); [bloc(x, f - .16, (z0 + z1) / 2 - .01, .02, .5, z1 - z0 - .04, bois('#c79458', 'y'), .006) for x in (x0, x1)]
            bloc((x0 + x1) / 2, g, (z0 + z1) / 2, x1 - x0 + .06, .045, z1 - z0 + .02, m, .015); bille((x0 + x1) / 2, g - .05, (z0 + z1) / 2, .028, LAITON()); rect(262, 748, 276, 90, f + .02, .02, mat('#1c110a', .9), 0)
            bloc((x0 + x1) / 2 - .1, f - .16, z0 + .05, .3, .2, .006, mat('#f8f1df', .8), .001, .2)
        tiroir()
    else: bille(X(400, f), f - .02, Z(808, f), .028, LAITON()); rect(392, 758, 16, 22, f + .012, .02, LAITON(), .006); rect(398, 764, 4, 9, f + .006, .01, mat('#1a1208', .6), 0)
    bille(X(775, f), f - .02, Z(812, f), .028, LAITON())
    y = 5.0                                                # registre sur un pupitre incliné
    def reg():
        w = 150 * y / F; bloc(X(440, y), y, 0, w, .3, .025, mat('#2f5f9e', .5, coat=.2), .01); bloc(X(440, y), y - .003, .02, w - .03, .28, .022, mat('#fbf5e4', .8), .006)
        [bloc(X(440, y) + .01, y + .105 - i * .036, .0325, w - .1 - (i % 3) * .05, .004, .001, mat('#6d8fc4', .7), 0) for i in range(7)]; [tore(X(440, y) - w / 2 + .03 + i * .044, y + .14, .02, .017, .0035, ACIER(), (0, math.pi / 2, 0)) for i in range(10)]
    g = groupe(reg); tourne(g, X(440, y), y, 0, 'X', .82); [setattr(o, 'location', o.location + Vector((0, .06, hb + .125))) for o in g]
    bloc(X(440, y), y + .14, hb + .055, .4, .2, .1, bois('#d9a866'), .015)
    cyl(X(560, 4.85), 4.85, hb + .014, .011, .24, mat('#f2b632', .4, coat=.3), rot=(0, math.pi / 2, .5), v=6, bev=0)
    x = X(650, 4.95); bloc(x, 4.98, hb + .115, .19, .08, .23, mat('#c4303a', .4, coat=.4), .008, -.12); bloc(x - .002, 4.936, hb + .115, .14, .006, .17, mat('#f4d9a0', .4, .3), .003, -.12)
    for i in range(6): bloc(X(722, 4.9) + i * .003, 4.88 - i * .002, hb + .008 + i * .008, .18, .26, .007, mat('#fdfaf2', .5, coat=.3), .003, .1 + i * .03, 2)
    bloc(X(722, 4.9) + .018, 4.87, hb + .053, .145, .215, .002, mat('#c4303a', .4, coat=.3), .001, .28, 1)
    tour(X(828, 5.05), 5.05, hb, [(0, 0), (.06, 0), (.065, .01), (.065, .14), (.058, .14), (.055, .02), (0, .02)], mat('#5fb0a8', .35, coat=.5)); [cyl(X(828, 5.05) + (i - 2) * .018, 5.05 + (i % 2) * .02, hb + .15, .008, .2, mat(q, .4), rot=(0, (i - 2) * .1, 0), v=6, bev=0) for i, q in enumerate(('#f2b632', '#e2503f', '#3b7fd0', '#58b05c', '#f08ab0'))]
    q = X(910, 4.95); tour(q, 4.95, hb, [(0, .012), (.03, 0), (.06, .03), (.068, .07), (.05, .115), (.02, .12), (0, .108)], mat('#dd2f2f', .25, coat=.6)); cyl(q, 4.95, hb + .13, .004, .04, bois('#5a3a20', 'z'), rot=(0, .3, 0), bev=0); feuille(q, 4.95, hb + .13, .07, .02, .3, .4, mat('#5cb04a', .5), .6)
    y = 5.1; zt = Z(812, y); xc = X(1250, y)               # tabouret et cartable
    cyl(xc, y + .05, zt - .035, .44, .07, bois('#b97a45'), bev=.025); [cyl(xc + a * .28, y + .05 + b * .22, zt / 2 - .1, .035, zt + .2, bois('#8a5732', 'z'), .04) for a in (-1, 1) for b in (-1, 1)]
    r = mat('#d8382f', .62, bump=.07); r2 = mat('#b32a25', .6, bump=.07); w = 212 * y / F; h = 208 * y / F
    bloc(xc, y + .1, zt + h / 2, w, .36, h, r, .13, seg=8); bloc(xc, y - .02, zt + h * .74, w + .012, .2, h * .5, r2, .1, seg=8); bloc(xc, y - .1, zt + h * .24, w * .72, .14, h * .34, r2, .055, seg=6)
    for s in (-1, 1): bloc(xc + s * .2, y - .125, zt + h * .56, .055, .02, h * .42, mat('#5b2f1c', .6, bump=.1), .008); bloc(xc + s * .2, y - .14, zt + h * .42, .075, .015, .06, LAITON(), .008)
    tore(xc, y + .1, zt + h, .13, .026, mat('#5b2f1c', .6), (math.pi / 2, 0, 0)); bloc(xc, y - .125, zt + h * .24 + .075, w * .6, .008, .012, LAITON(), .003); cadenas(1250, 716, y - .2, 44)
    plante(X(75, 6.7), 6.7, 0, 1.25);
    if e != 'eclair':
        ciel('#5f7fc0', .3); point((X(600, 5.6), 5.5, Z(168, 5.6)), 95, '#ffc988', .16); aire((-1.5, .8, 3.6), (0, 6.5, .9), 3, 120, '#ffe2bd'); aire((X(1200, 9), 9.2, 3.1), (X(1150, 5), 4.6, 0), 1.5, 330, '#8fb4ff'); aire((3.6, 1.6, 3), (1.6, 6, .5), 2, 45, '#9fbcff')
    else: ciel('#000000', 0); aire((X(1200, 9), 9.2, 3.1), (X(1100, 5), 4.4, 0), 1.6, 1500, '#cfe0ff')
def lampe():
    d = 5.6; x = X(600, d); m = mat('#2f6f78', .35, .1, coat=.6); k = d / F; cyl(x, d, Z(50, d), .009, 118 * k, mat('#22252c', .6), bev=0)
    tour(x, d, Z(152, d), [(62 * k, 0), (60 * k, 6 * k), (44 * k, 24 * k), (24 * k, 40 * k), (12 * k, 46 * k), (9 * k, 54 * k), (0, 55 * k)], m); tour(x, d, Z(152, d) - .002, [(61 * k, 0), (42 * k, 22 * k), (0, 40 * k)], mat('#fff2d2', .5, emi=1.5)); bille(x, d, Z(148, d), 19 * k, mat('#ffe9b8', .3, emi=9))
    ciel('#8fa4d0', .6); aire((-1.5, 1, 3.6), (x, d, 2.4), 2, 90, '#ffe2bd'); return (520, 0, 160, 185)

ARC = dict(red='#e03a2c', orange='#f58a22', yellow='#f7d53a', green='#3fae52', blue='#2f78e0', indigo='#4334b0', violet='#a04ad0', brown='#7a4a26', black='#22222a', pink='#f58fbc', white='#f6f2e8')
def classeB(e):
    d = MUR; mur(MURC); plancher('#9a6b43'); lambris(LAMB, 516, 'z', [(126, 514)]); f = 7.08; m = bois('#a5683a', 'z'); mh = bois('#a5683a'); q = f / F; bas = PROF(400 + F * OEIL / f)
    [rect(x, 170, 20, 570, f, .4, m) for x in (120, 500)]; rect(114, 160, 412, 22, f - .03, .44, mh, .02); rect(124, 690, 392, 48, f + .02, .38, mh, .01); rect(132, 176, 376, 520, f + .37, .03, bois('#6a4022', 'z'), 0)
    [rect(138, 188 + s * 121 + 113, 364, 13, f + .01, .38, mh, .008) for s in range(4)]
    CB = ['#c14a3c', '#3b68a8', '#5a9a4c', '#c08a35', '#8a4a92', '#3f9096', '#a2603a', '#d8b050', '#d97a90', '#6d78c8']; r = random.Random(9)
    for s in range(4):
        x = 142; z = Z(188 + s * 121 + 113, f + .01); fin = 232 if s == 2 else 496
        while x < fin - 14:
            w = 15 + r.random() * 13
            if x + w > fin: break
            if s != 2 and r.random() < .07 and x < 400: x += 34; continue
            livre(X(x + w / 2, f), f + .06 + .13 + r.random() * .03, z, (w - 1.5) * q, .26, (72 + r.random() * 32) * q, r.choice(CB)); x += w
    z = Z(188 + 2 * 121 + 113, f + .01)
    if e == 'livres': [livre(X(236 + 22 * i + 11, f), f + .19, z, 20.5 * q, .26, (84 + (i * 7 % 5) * 4) * q, c) for i, c in enumerate(ARC.values())]
    if e == 'secret': rect(246, 444, 216, 98, f + .33, .03, mat('#0a0604', .9), 0); [rect(a, b, w, h, f + .2, .1, mat('#e0aa48', .4, .6), .006) for a, b, w, h in ((240, 438, 228, 7), (240, 438, 7, 106), (461, 438, 7, 106))]; tourne([rect(262, 480, 80, 50, f + .26, .008, mat('#f6e3b4', .7), .002)], X(300, f), f + .2, z, 'X', -.2)
    tour(X(170, f), f + .15, Z(160, f), [(0, 0), (.09, 0), (.13, .1), (.07, .22), (.08, .25), (.06, .25), (0, .1)], mat('#5fb0a8', .3, coat=.6)); plante(X(420, f), f + .16, Z(160, f), .42, n=16)
    k = d / F; c = d - .06; R = (math.pi / 2, 0, 0)          # horloge
    cyl(X(800, c), c, Z(230, c), 92 * k, .1, bois('#b97a45', 'z'), rot=R, bev=.03, v=72); cyl(X(800, c), c - .052, Z(230, c), 79 * k, .012, mat('#fffaf0', .5), rot=R, bev=.003, v=72); tore(X(800, c), c - .055, Z(230, c), 81 * k, .02, LAITON(), R)
    for i in range(60):
        a = i * math.tau / 60; g = i % 5 == 0; o = bloc(X(800, c) + math.sin(a) * 71 * k, c - .06, Z(230, c) + math.cos(a) * 71 * k, .016 if g else .006, .004, 11 * k if g else 6 * k, mat('#2b2418', .6), 0); o.rotation_euler = (0, a, 0)
    [texte(str(i), X(800, c) + math.sin(i * math.tau / 12) * 53 * k, c - .06, Z(230, c) + math.cos(i * math.tau / 12) * 53 * k, .1, mat('#2b2418', .6), ep=.002) for i in range(1, 13)]
    rect(1000, 160, 440, 300, d - .06, .06, mat('#c99258', .95, bump=.5, ech=3), .004)   # liège
    [rect(*r4, d - .11 + (a == 'z') * .006, .1, bois('#a56a38', a), .014) for r4, a in (((994, 152, 452, 18), 'x'), ((994, 450, 452, 18), 'x'), ((995, 167, 17, 286), 'z'), ((1428, 167, 17, 286), 'z'))]
    y = d - .075; punaise = lambda px, py, q: bille(X(px, y), y - .03, Z(py, y), .026, mat(q, .3, coat=.5))
    def mot(): rect(1022, 183, 176, 126, y, .01, mat('#ffe571', .75), .002, 1); [rect(1038, 205 + i * 15, 130 - (i * 37 % 45), 3, y - .004, .004, mat('#4a5a9a', .7), 0) for i in range(6)]; texte('♥', X(1176, y), y - .006, Z(292, y), .13, mat('#e2503f', .5), ep=.002)
    tourne(groupe(mot), X(1110, y), y, Z(245, y), 'Y', .045); punaise(1110, 190, '#d8342c')
    def edt():
        rect(1240, 182, 176, 256, y, .01, mat('#fbf8f0', .75), .002, 1); rect(1248, 190, 160, 22, y - .006, .006, mat('#3b7fd0', .6), .001, 1)
        for i in range(8): rect(1248, 222 + i * 26, 160, 1.6, y - .004, .004, mat('#9fb3d9', .7), 0); rect(1255, 230 + i * 26, 26, 6, y - .004, .004, mat('#59698c', .7), 0) if i < 7 else 0; rect(1302, 228 + i * 26, 50 + i * 29 % 48, 10, y - .004, .004, mat(CB[i], .7), .001, 1) if i < 7 else 0
        rect(1291, 222, 1.6, 184, y - .004, .004, mat('#9fb3d9', .7), 0)
    tourne(groupe(edt), X(1328, y), y, Z(310, y), 'Y', -.025); punaise(1328, 188, '#3b7fd0')
    def photo():
        rect(1022, 344, 176, 100, y, .01, mat('#ffffff', .5, coat=.3), .002, 1); rect(1030, 352, 160, 78, y - .005, .005, mat('#8fc0e8', .5), 0); rect(1030, 408, 160, 22, y - .007, .004, mat('#7cb868', .6), 0)
        for i, (px, p, h, v) in enumerate(((1052, '#f2c9a0', '#3a2418', '#e2503f'), (1078, '#c98f62', '#1c1410', '#3b7fd0'), (1107, '#f0c8a0', '#a5582a', '#58b05c'), (1135, '#8a5836', '#17100c', '#f2bb3d'), (1165, '#f5d2ae', '#1c1410', '#a04ad0'))):
            g = y - .02; bille(X(px, g), g, Z(385, g), .043, mat(h, .7), (1.08, .3, 1.1)); bille(X(px, g), g - .012, Z(388, g), .04, mat(p, .6, sub=.1), (1, .35, 1)); bille(X(px, g), g, Z(418, g), .062, mat(v, .7), (1, .3, 1.05)); [bille(X(px + s * 3.2, g), g - .028, Z(386, g), .005, mat('#1a1210', .4)) for s in (-1, 1)]
    tourne(groupe(photo), X(1110, y), y, Z(390, y), 'Y', -.05); punaise(1110, 346, '#58b05c')
    g = 6.85; rect(552, 468, 156, 16, g - .03, .5, bois('#b97a45'), .015); zt = Z(476, g); bloc(X(630, g), g + .22, zt / 2, 142 * g / F, .42, zt, bois('#8a5732', 'z'), .015)   # globe et son meuble
    for i in range(3): rect(570, 497 + i * 82, 120, 70, g - .015, .04, bois('#9c6438'), .015); bille(X(630, g), g - .04, Z(532 + i * 82, g), .024, LAITON())
    gx, gy, gz = X(630, g), g + .2, Z(400, g + .2); rg = .235; tore(gx, gy, gz, rg + .035, .012, LAITON(), R); cyl(gx, gy, zt + .035, .12, .04, bois('#a56a38'), bev=.012); cyl(gx, gy, (zt + gz - rg) / 2, .02, gz - rg - zt, LAITON(), bev=0)
    bille(gx, gy, gz, rg, mat('#3f94d8', .25, coat=.6)); rr = random.Random(5)
    for lon, lat, a, b in ((-.9, .5, .16, .11), (-.75, .15, .07, .05), (-.55, -.3, .08, .13), (.15, .55, .09, .06), (.25, .05, .1, .13), (.75, .5, .2, .1), (1.0, .1, .07, .08), (.0, 1.05, .1, .05), (-.2, -.95, .15, .05)):
        for q in range(5): u, v = lon + rr.uniform(-.13, .13), lat + rr.uniform(-.09, .09); n = Vector((math.sin(u) * math.cos(v), -math.cos(u) * math.cos(v), math.sin(v))); o = bille(*(Vector((gx, gy, gz)) + n * (rg - .004)), 1, mat('#6cb35c', .6), (a * .55, b * .55, .012)); o.rotation_euler = n.to_track_quat('Z', 'Y').to_euler()
    for a, b in ((620, 900), (960, 1240)):                   # pupitres et chaises
        f = 4.75; h = Z(740, f); fo = PROF(694, h); xm = X((a + b) / 2, f); w = (b - a) * f / F; bloc(xm, (f + fo) / 2, h, w, fo - f, .045, bois('#d39a5c'), .018); bloc(xm, (f + fo) / 2, h - .09, w - .12, fo - f - .14, .11, mat('#4d8f96', .4, coat=.3), .015)
        [cyl(xm + s * (w / 2 - .07), f + .07 + t * (fo - f - .14), h / 2 - .1, .02, h + .1, ACIER(), bev=0) for s in (-1, 1) for t in (0, 1)]
        y = fo + .25; [cyl(xm + s * .19, y + .12, .33, .017, .72, ACIER(), rot=(-.08, 0, 0), bev=0) for s in (-1, 1)]; bloc(xm, y + .14, .69, .46, .03, .2, bois('#d39a5c'), .014)
        if a == 620: bloc(xm - .15, 5.1, h + .035, .27, .2, .03, mat('#e2503f', .5), .008, .25); bloc(xm - .148, 5.1, h + .058, .25, .18, .018, mat('#f7d53a', .5), .006, .1); cyl(xm + .2, 5.0, h + .032, .009, .2, mat('#3b7fd0', .4), rot=(0, math.pi / 2, .7), v=6, bev=0)
        else: bille(xm + .16, 5.05, h + .055, .15, mat('#8a5ac8', .7, bump=.1), (1, .4, .28), (0, 0, .15)); bloc(xm - .17, 5.05, h + .03, .24, .3, .012, mat('#fbf8f0', .7), .003, -.15)
    y = PROF(822); s = y / F; xc = X(1365, y)                # corbeille
    tour(xc, y, 0, [(0, .01), (50 * s, 0), (51 * s, .01), (64 * s, 158 * s), (66 * s, 165 * s), (62 * s, 164 * s), (49 * s, .02), (0, .02)], mat('#7f8a9c', .4, .5)); [tore(xc, y, (30 + i * 45) * s, (52.5 + i * 3.7) * s, .008, mat('#5d6675', .4, .6)) for i in range(4)]
    for i, (a, b, c2, t) in enumerate(((-.1, 0, .02, .1), (.05, -.04, .04, .11), (.12, .05, 0, .09), (-.02, .08, .07, .09), (.0, -.1, .0, .08))):
        o = objet(lambda b2: bmesh.ops.create_icosphere(b2, subdivisions=3, radius=t), (xc + a, y + b, 160 * s + c2)); v = random.Random(i); [setattr(p, 'co', p.co * v.uniform(.8, 1.12)) for p in o.data.vertices]; pose(o, mat('#fdf8ea', .85), False)
    plante(X(1530, 6.6), 6.6, 0, 1.15, pot='#e0b050')
    ciel('#5f7fc0', .3); point((X(800, 5.6), 5.4, 3.35), 150, '#ffca8c', .3); aire((-1.5, .8, 3.6), (0, 6.5, .9), 3, 130, '#ffe2bd'); aire((4.2, 2.5, 3.2), (.5, 7, .6), 2, 70, '#9fbcff')

def classeC(e):
    lum = 'lum' in e; d = MUR; mur(MURC, [(600, 140, 280, 600)]); plancher('#9a6b43'); lambris(LAMB, 516, 'z', [(84, 476), (590, 890)]); f = 6.98
    for i in range(4):                                       # casiers
        x = 80 + i * 100; m = mat('#5f93c4', .38, .15, coat=.4)
        if i == 2 and 'casier' in e:
            rect(x, 180, 5, 563, f, .5, m, .006); rect(x + 91, 180, 5, 563, f, .5, m, .006); rect(x, 180, 96, 6, f, .5, m, .006); rect(x, 734, 96, 9, f, .5, m, .006); rect(x, 180, 96, 563, f + .46, .02, mat('#2b4560', .7), 0); rect(x + 4, 300, 88, 6, f + .04, .4, m, .004)
            y = f - .19; bloc(X(x + 1, f) - .05, y, (Z(180, f) + Z(743, f)) / 2, .025, .4, 560 * f / F, mat('#77a9d8', .38, .15, coat=.4), .008); [cyl(X(x + 40 + k * 18, f), f + .2, Z(318, f), .006, .06, ACIER()) for k in range(2)]; bloc(X(x + 48, f), f + .22, Z(734, f) + .085, .22, .25, .16, mat('#e07a45', .8, bump=.1), .05)
        else:
            rect(x, 180, 97, 563, f, .5, m, .012); rect(x + 6, 188, 85, 546, f - .018, .03, mat('#6ba0d0', .36, .15, coat=.4), .012); [rect(x + 24, 208 + k * 13, 49, 6, f - .024, .02, mat('#2b4560', .6), .003) for k in range(5)]; rect(x + 24, 292, 49, 22, f - .026, .02, mat('#f6efdc', .6), .004); rect(x + 74, 436, 9, 54, f - .05, .04, ACIER(), .01)
            if i == 2: cadenas(x + 60, 512, f - .1, 36, '#d8342c', False); [rect(x + 46 + k * 7.4, 505, 5.6, 18, f - .115, .02, mat('#fbf8f0', .4), .003) for k in range(4)]; rect(x + 14, 340, 40, 40, f - .026, .01, mat('#ffe571', .7), .001)
    rect(76, 168, 408, 14, f - .03, .55, mat('#4a78a5', .4, .15), .012); bloc(X(170, f), f + .2, Z(168, f) + .14, .5, .32, .28, mat('#c99a5a', .8, bump=.1), .015); plante(X(400, f), f + .2, Z(168, f), .4, n=14)
    b = mat('#efe7d8', .45, coat=.2); [rect(x, 118, 20, 604, d - .08, .2, b) for x in (582, 878)]; rect(576, 112, 328, 26, d - .1, .22, b, .02)   # porte
    v = d + .02; [rect(*r4, v, .06, bois('#b5713f', a), .008) for r4, a in (((600, 140, 62, 580), 'z'), ((818, 140, 62, 580), 'z'), ((660, 140, 160, 38), 'x'), ((660, 353, 160, 60), 'x'), ((660, 675, 160, 45), 'x'))]
    rect(660, 410, 160, 268, v + .03, .03, bois('#9c5f34', 'z'), .01); rect(682, 432, 116, 224, v + .012, .04, bois('#b5713f', 'z'), .02); rect(652, 170, 176, 192, v + .03, .02, mat('#24406e', .08, coat=1, emi=.35 if not lum else .15), 0)
    [rect(*r4, v - .02, .04, bois('#c9854c', a), .008) for r4, a in (((652, 168, 176, 11), 'x'), ((652, 351, 176, 11), 'x'), ((652.5, 178, 10.5, 174), 'z'), ((817, 178, 10.5, 174), 'z'), ((736, 178, 7, 174), 'z'), ((662, 262, 156, 6), 'x'))]
    rect(842, 496, 22, 74, v - .02, .03, LAITON(), .008); cyl(X(853, v), v - .06, Z(522, v), .018, .09, LAITON(), rot=(math.pi / 2, 0, 0)); bloc(X(842, v), v - .1, Z(522, v), .15, .025, .03, LAITON(), .012); rect(850, 548, 6, 12, v - .026, .02, mat('#1a1208', .6), 0)
    rect(604, 712, 272, 24, d - .5, .55, mat('#5a6a4a', .95, bump=.4), .01) if False else bloc(X(740, 6.6), 6.75, .012, 1.3, .7, .025, mat('#6f8f5a', .95, bump=.5), .01)
    rect(686, 84, 108, 36, d - .12, .1, mat('#2a3038', .5), .012); rect(691, 89, 98, 26, d - .126, .02, mat('#16b357', .4, emi=1.4 if not lum else .9), .006)
    rect(908, 366, 76, 108, d - .1, .1, mat('#aab2bd', .4, .5), .015); rect(915, 373, 62, 94, d - .112, .02, mat('#8b94a1', .45, .5), .008); rect(938, 446, 18, 12, d - .12, .02, mat('#f7d53a', .5), .003); [cyl(X(px, d - .12), d - .12, Z(py, d - .12), .036, .03, mat('#2a3038', .4), rot=(math.pi / 2, 0, 0)) for px in (930, 960) for py in (395, 429)]; cyl(X(946, d), d - .04, Z(240, d), .016, 1.2, mat('#8b94a1', .4, .6))
    y = 6.7; x = X(1106, y); zb = Z(168, y); m = bois('#8a5732', 'z')   # portemanteau et veste
    cyl(x, y, zb / 2, .03, zb, m); cyl(x, y, .03, .26, .05, bois('#8a5732'), bev=.02); bille(x, y, zb + .02, .05, LAITON()); [fil([(x, y, zb - .12), (x + s * .16, y, zb - .12), (x + s * .22, y, zb + .02)], .016, m) for s in (-1, 1)]
    k = y / F; j = mat('#d2913a', .85, bump=.18); j2 = mat('#a96a28', .85, bump=.18); yv = y - .1; haut, bas = Z(196, yv), Z(520, yv); H = haut - bas
    o = tour(x, yv, bas, [(.24, 0), (.3, .01), (.285, H * .3), (.27, H * .6), (.285, H * .82), (.2, H * .94), (.1, H)], j); o.scale = (1, .42, 1)
    for s in (-1, 1):
        fil([(x + s * .2, yv, haut - .12), (x + s * .31, yv - .02, haut - .35), (x + s * .345, yv - .03, haut - .72), (x + s * .33, yv - .04, bas + .28)], .078, j); cyl(x + s * .33, yv - .04, bas + .23, .085, .1, j2, bev=.02)
        o = bloc(x + s * .075, yv - .115, haut - .1, .09, .03, .24, j2, .014); o.rotation_euler = (0, s * .42, 0)
    bloc(x, yv - .125, bas + H * .44, .02, .012, H * .8, mat('#d5d8de', .4, .6), .004); [bille(x + .035, yv - .13, bas + H * (.2 + .2 * i), .014, LAITON()) for i in range(4)]
    px = X(1072, yv); bloc(px - .0, yv - .125, Z(424, yv), .2, .03, .2, j2, .012); bloc(px, yv - .15, Z(402, yv), .21, .02, .07, j, .01); bloc(X(1142, yv), yv - .12, Z(424, yv), .17, .03, .2, j2, .012); bloc(X(1142, yv), yv - .14, Z(402, yv), .18, .02, .07, j, .01)
    if 'poche' not in e: bille(px, yv - .15, Z(428, yv), .085, j2, (1, .55, 1.05)); cyl(px + .02, yv - .16, Z(396, yv), .03, .1, mat('#3fae52', .3, .2), rot=(0, .25, 0)); cyl(px + .033, yv - .16, Z(396, yv) + .052, .012, .02, ACIER(), rot=(0, .25, 0))
    y = 6.2; k = y / F; xc = X(1390, y)                      # clavier électrique
    for s in (-1, 1): o = bloc(xc, y + .12 + s * .02, .47, .05, .035, 1.24, mat('#33363f', .4, .6), .012); o.rotation_euler = (0, s * .92, 0)
    [bloc(xc + s * .5, y + .14, .06, .08, .4, .05, mat('#22242a', .7), .015) for s in (-1, 1)]
    rect(1220, 586, 340, 78, y, .22, mat('#2f3440', .35, coat=.4), .025, 5); rect(1226, 592, 328, 26, y - .008, .02, mat('#3f4757', .4, coat=.4), .008); rect(1296, 595, 98, 21, y - .014, .02, mat('#0c1a24', .15, coat=1), .004); [cyl(X(1420 + i * 16, y), y - .018, Z(605, y), .02, .03, mat(q, .4), rot=(math.pi / 2, 0, 0)) for i, q in enumerate(('#e2503f', '#f2bb3d', '#58b05c', '#3b7fd0', '#b9bfc8', '#b9bfc8', '#b9bfc8'))]
    [rect(1231 + i * 14.5, 622, 13.4, 35, y - .02, .03, mat('#fdfaf2', .25, coat=.5), .006) for i in range(22)]; [rect(1240.5 + i * 14.5, 621, 8, 21, y - .036, .03, mat('#17181d', .3, coat=.5), .005) for i in range(21) if i % 7 in (0, 1, 3, 4, 5)]
    rect(1420, 556, 66, 34, y + .1, .01, mat('#ffe571', .7), .002)
    for a in (300, 800, 1300): rect(a - 128, 14, 256, 14, 6.6, .22, mat('#d5dae2', .4, .3), .01); rect(a - 120, 27, 240, 7, 6.63, .16, mat('#f4f8ff', .4, emi=9 if lum else 0), .008)
    if lum: ciel('#dfe8ff', .5); [aire((X(a, 6.2), 5.9, 3.0), (X(a, 6.2), 6.6, .4), 1.1, 85, '#eef4ff') for a in (300, 800, 1300)]; aire((-1, .8, 3.6), (0, 6.5, .9), 3, 170, '#fff0dc')
    else: ciel('#4563b0', .34); point((X(740, 6.7), 6.7, Z(120, 6.7)), 22, '#3dff8a', .15); aire((-2.4, 1.0, 3.6), (0, 6.8, .8), 1.6, 95, '#8fb0ff'); aire((X(740, 9), 8.9, 2.3), (X(740, 5), 4.8, 0), .8, 60, '#ffd9a0'); aire((3.4, 1.6, 2.6), (2.4, 6.6, .8), 1.4, 42, '#a9c0ff')

# travail -> (construction, état, zone découpée ou None pour l'image entière)
T = {}
for n, (f, z) in {'classA': (classeA, {'': None, 'eclair': None, 'tiroir': (180, 700, 440, 200)}),
                  'classB': (classeB, {'': None, 'livres': (232, 428, 256, 122), 'secret': (232, 428, 256, 122)}),
                  'classC': (classeC, {'': None, 'lum': None, 'casier': (50, 170, 340, 640), 'casier-lum': (50, 170, 340, 640), 'poche': (1024, 340, 100, 150), 'poche-lum': (1024, 340, 100, 150)})}.items():
    for e, r in z.items(): T[n + ('-' + e if e else '')] = (f, e, r)
def camera():
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); COL.objects.link(o); o.location = (0, 0, OEIL); o.rotation_euler = (math.pi / 2, 0, 0); c.sensor_width = 36; c.lens = 36 * F / LAR; c.shift_y = -(HAU / 2 - HOR) / LAR; c.clip_end = 100; S.camera = o
os.makedirs(OUT, exist_ok=True)
for job in JOBS:
    t0 = time.time(); raz(); decoupe = job == 'classA-lampe'; zone = None
    if decoupe: zone = lampe()
    else: f, e, zone = T[job]; f(e)
    camera(); r = S.render; r.engine = 'CYCLES'; c = S.cycles; c.device = 'CPU'; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 5; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.transparent_max_bounces = 6; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4
    k = ECH * (.5 if job.endswith('eclair') else 1); r.resolution_x, r.resolution_y, r.resolution_percentage = LAR, HAU, int(100 * k); alpha = decoupe or job == 'classA'; r.film_transparent = alpha   # les vitres restent vides : le jeu y dessine la pluie
    S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Punchy'; S.view_settings.exposure = .6 if 'lum' in job else 1.0
    r.image_settings.file_format = 'WEBP'; r.image_settings.color_mode = 'RGBA' if alpha else 'RGB'; r.image_settings.quality = 88
    if zone: x, y, w, h = zone; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x = x / LAR, (x + w) / LAR; r.border_min_y, r.border_max_y = 1 - (y + h) / HAU, 1 - y / HAU
    r.threads_mode = 'FIXED'; r.threads = 4; r.filepath = os.path.join(OUT, job + '.webp'); bpy.ops.render.render(write_still=True); print('FAIT', job, round(time.time() - t0), 's', flush=True)
