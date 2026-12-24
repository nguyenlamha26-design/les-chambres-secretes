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

# ------------------------------------------------------------ Le bateau
VERRE = lambda c='#eef8ff', a=.18: mat(c, .05, alpha=a, coat=1)
BORD = '#94603a'
def coque(ronds=()):                                      # murs en planches, poutre, plancher ; ronds : hublots percés (x, y, rayon)
    r = random.Random(7); obs = [bloc(0, MUR + .2, 2, 15, .1, 5.2, mat('#2a180d', .9), 0)]
    for k in range(10):
        y = k * 78; o = rect(-140, y + 1.5, 1880, 75, MUR + r.random() * .012, .1, mat(teinte(BORD, r.choice([.8, .9, 1, 1.1])), .68, bois='x'), .012, 2); obs.append(o)
        [bille(X(70 + n * 370 + r.random() * 50, MUR), MUR - .002, Z(y + 18, MUR), .017, mat('#3a3a40', .4, .8), (1, .4, 1)) for n in range(5)]
    for x, y, q in ronds:
        k = cyl(X(x, MUR), MUR + .1, Z(y, MUR), q * MUR / F, 1.2, None, bev=0, rot=(math.pi / 2, 0, 0), v=96); k.hide_render = True
        for o in obs:
            c = o.modifiers.new('t', 'BOOLEAN'); c.object = k; c.operation = 'DIFFERENCE'; c.solver = 'EXACT'
    plancher('#7d5232', .34); bloc(0, MUR - .06, .07, 15, .12, .16, bois('#6a4226'), .02)
    bloc(0, MUR - .3, Z(28, MUR - .5), 15, .5, 76 * 7 / F, mat('#6a4226', .7, bois='x'), .03)
def hublot(x, y, r, d, ep=30):                            # cercle de laiton et boulons
    k = d / F; tore(X(x, d), d, Z(y, d), (r + ep * .45) * k, ep * .55 * k, LAITON(), (math.pi / 2, 0, 0)); tore(X(x, d), d - .045, Z(y, d), (r + 2) * k, 4 * k, mat('#f0c878', .2, 1), (math.pi / 2, 0, 0))
    [bille(X(x, d) + math.cos(a) * (r + ep * .5) * k, d - ep * .52 * k, Z(y, d) + math.sin(a) * (r + ep * .5) * k, 6.5 * k, mat('#f3d089', .25, 1), (1, .6, 1)) for a in [i * math.tau / 12 for i in range(12)]]
def corde(pts, r=.02): return fil(pts, r, mat('#d0ad74', .9, bump=.5, ech=2))
def rouleau(x, y, z, R=.17, n=5): [tore(x + (i % 2) * .008, y, z + .022 + i * .04, R - i * .006, .023, mat('#d0ad74', .9, bump=.5, ech=2)) for i in range(n)]
def tonneau(x, y, z, r, h, c='#a0683a'):
    tour(x, y, z, [(0, .03), (r * .78, .03), (r * .8, 0), (r * .95, h * .25), (r, h * .5), (r * .95, h * .75), (r * .8, h), (r * .74, h), (r * .74, h - .03), (0, h - .03)], bois(c, 'z')); [tore(x, y, z + h * f, r * q, .014, mat('#5c626c', .35, .85)) for f, q in ((.1, .885), (.32, .985), (.68, .985), (.9, .885))]
    for i in range(18): a = i * math.tau / 18; o = bloc(x + math.cos(a) * r * .985, y + math.sin(a) * r * .985, z + h / 2, .006, .008, h * .55, mat('#4a2c16', .8), 0); o.rotation_euler = (0, 0, a)
def fanal(x, y, d, k=1):                                  # applique : lanterne de cuivre
    g = d / F * k; X0, Z0 = X(x, d), Z(y, d); bloc(X0, MUR - .05, Z0 - 10 * g, 16 * g, .1, 90 * g, bois('#5a3820', 'z'), .01); cyl(X0, d, Z0 - 6 * g, 26 * g, 10 * g, LAITON()); cyl(X0, d, Z0 + 56 * g, 27 * g, 9 * g, LAITON(), 14 * g); cyl(X0, d, Z0 + 24 * g, 21 * g, 50 * g, mat('#ffdf9a', .2, emi=2.6), bev=.004); [cyl(X0 + math.cos(a) * 24 * g, d + math.sin(a) * 24 * g, Z0 + 25 * g, 1.8 * g, 54 * g, LAITON(), bev=0) for a in (.4, 1.4, 2.4, 3.5, 4.5, 5.5)]; tore(X0, d, Z0 + 68 * g, 8 * g, 1.8 * g, LAITON(), (math.pi / 2, 0, 0))
    bloc(X0, (d + MUR) / 2, Z0 - 14 * g, 9 * g, MUR - d, 7 * g, LAITON(), .004); return point((X0, d - .28, Z0 + 26 * g), 55, '#ffb765', .1)
def navire(e):
    coque([(1050, 300, 150)]); d = MUR - .02; hublot(1050, 300, 150, d)
    y = d - .1; k = y / F; cx, cz = X(200, y), Z(330, y); w = bois('#b9763f'); R = (math.pi / 2, 0, 0)   # barre à roue
    tore(cx, y, cz, 88 * k, 11 * k, w, R); tore(cx, y - .02, cz, 88 * k, 4 * k, LAITON(), R); cyl(cx, y, cz, 26 * k, .13, w, rot=R); cyl(cx, y - .07, cz, 13 * k, .03, LAITON(), rot=R)
    for i in range(8): a = i * math.tau / 8 + .2; cyl(cx + math.sin(a) * 66 * k, y, cz + math.cos(a) * 66 * k, 6 * k, 118 * k, w, rot=(0, a, 0)); bille(cx + math.sin(a) * 126 * k, y, cz + math.cos(a) * 126 * k, 10 * k, w, (1, 1, 1.5), (0, a, 0))
    f = 4.2; h = Z(790, f); fo = PROF(705, h); n = 5; q = (fo - f) / n; tb = lambda py: PROF(py, h)      # table en planches
    [bloc(0, f + (i + .5) * q, h - .035, 1560 * f / F, q - .006, .07, bois(teinte('#b0743f', (1, .92, 1.07, .96, 1.03)[i])), .012) for i in range(n)]; rect(60, 806, 1480, 150, f + .06, .08, bois('#7a4a28'), .02)
    def journal():
        m = mat('#7a3324', .5, bump=.1, coat=.2); bloc(0, 0, 0, .86, .5, .02, m, .012)
        for s in (-1, 1):
            for i in range(4): bloc(s * .205, 0, .014 + i * .011, .4 - i * .006, .46 - i * .006, .011, mat('#f3e6c4', .85), .004)
            [bloc(s * (.205 - (0 if s > 0 else .0)) - (i * 13 % 5) * .012, .17 - i * .045, .056, .3 - (i * 7 % 4) * .035, .006, .001, mat('#6a4a34', .8), 0) for i in range(8)]
        bloc(.13, -.05, .058, .025, .56, .004, mat('#c4303a', .6), .001)
    y = 4.86; g = groupe(journal); tourne(g, 0, 0, 0, 'X', .62); [setattr(o, 'location', o.location + Vector((X(426, y), y + .08, h + .165))) for o in g]; bloc(X(426, y), y + .16, h + .07, .5, .22, .13, bois('#7a4a28'), .015)
    y = 4.75; pv = Z(752, y)
    for i in range(5):                                    # cartes en éventail
        a = (i - 2) * .3; c = '#c4303a' if i % 2 else '#22222a'
        def carte():
            bloc(0, -i * .006, .27, .145, .004, .21, mat('#fdf9ee', .45, coat=.4), .002); texte('♠♥♣♦♠'[i], 0, -i * .006 - .004, .275, .13, mat(c, .5), ep=.001); texte('♠♥♣♦♠'[i], -.048, -i * .006 - .004, .345, .045, mat(c, .5), ep=.001)
        g = groupe(carte); tourne(g, 0, 0, 0, 'Y', a); tourne(g, 0, 0, 0, 'X', -.35); [setattr(o, 'location', o.location + Vector((X(735, y), y, pv - .04))) for o in g]
    bloc(X(735, y), y + .02, h + .03, .2, .1, .06, bois('#7a4a28'), .015)
    y = 4.9; k = y / F; cx, cz = X(925, y), Z(655, y)     # boussole dressée dans son boîtier (l'aiguille est animée par le jeu)
    cyl(cx, y + .05, cz, 62 * k, .1, LAITON(), rot=R, bev=.02, v=64); cyl(cx, y - .003, cz, 49 * k, .01, mat('#fbf3dc', .5), rot=R, bev=0, v=64); tore(cx, y - .005, cz, 52 * k, 4 * k, mat('#f3d089', .2, 1), R)
    for i in range(16): a = i * math.tau / 16; o = bloc(cx + math.sin(a) * 41 * k, y - .012, cz + math.cos(a) * 41 * k, 2.2 * k if i % 4 else 4 * k, .003, 8 * k, mat('#4a3620', .6), 0); o.rotation_euler = (0, a, 0)
    [texte(t, cx + math.sin(a) * 28 * k, y - .012, cz + math.cos(a) * 28 * k, .055, mat('#c4303a' if t == 'N' else '#4a3620', .6), ep=.001) for t, a in (('N', 0), ('E', math.pi / 2), ('S', math.pi), ('O', -math.pi / 2))]
    bloc(cx, y + .05, h + .035, .3, .2, .07, bois('#7a4a28'), .02); tore(cx, y + .05, cz + 68 * k, 9 * k, 2.5 * k, LAITON(), R)
    y = tb(760); k = y / F; x0, x1 = X(1170, y), X(1460, y); w = x1 - x0; xm = (x0 + x1) / 2; zc = Z(638, y); b = bois('#a5652f'); fer = mat('#8b919c', .32, .85)   # coffre
    bloc(xm, y + .3, (h + zc) / 2, w, .6, zc - h, b, .015); [bloc(xm, y - .004, h + (i + .97) * (zc - h) / 4, w - .01, .006, .008, mat('#4a2a14', .8), 0) for i in range(3)]
    def couvercle(r, L, m, xx):
        def demi(b2): bmesh.ops.create_cone(b2, cap_ends=True, segments=64, radius1=r, radius2=r, depth=L); bmesh.ops.bisect_plane(b2, geom=b2.verts[:] + b2.edges[:] + b2.faces[:], plane_co=(0, 0, 0), plane_no=(1, 0, 0), clear_outer=True)
        o = objet(demi, (xx, y + .3, zc), (0, math.pi / 2, 0)); o.scale = (.29 / .3, 1, 1); q = o.modifiers.new('b', 'BEVEL'); q.width = .012; q.segments = 2; q.angle_limit = .6; pose(o, m, False)
    couvercle(.3, w, b, xm)
    for px in (1207, 1423): couvercle(.312, 30 * k, fer, X(px, y)); bloc(X(px, y), y - .004, (h + zc) / 2, 30 * k, .03, zc - h, fer, .006); [bille(X(px, y), y - .022, h + (zc - h) * v, .013, mat('#d5d8de', .3, .9)) for v in (.15, .5, .85)]
    bloc(xm, y - .004, zc, w + .01, .03, .035, fer, .006); bloc(xm, y - .02, Z(657, y), 56 * k, .05, 60 * k, LAITON(), .02); cyl(xm, y - .048, Z(651, y), 6.5 * k, .008, mat('#241a08', .6), rot=R, bev=0); bloc(xm, y - .048, Z(662, y), 5 * k, .008, 18 * k, mat('#241a08', .6), 0)
    y = 4.95; x = X(130, y); cyl(x, y, h + .015, .1, .03, LAITON(), .115); cyl(x, y, h + .12, .035, .2, mat('#f8eed4', .5, sub=.3), bev=.008); bille(x, y, h + .262, .02, mat('#ffd27a', .3, emi=9), (1, 1, 2)); point((x, y - .1, h + .32), 5, '#ffb765', .03)   # bougie
    x = X(1085, 5.0); [cyl(x + s * .02, 5.0 + s * .07, h + .035, .034, .42, mat('#ecd9ac', .8), rot=(0, math.pi / 2, .25 + s * .12), bev=.004) for s in (-1, 1)]
    x = X(215, 5.0); tour(x, 5.0, h, [(0, 0), (.065, 0), (.07, .02), (.07, .2), (.03, .28), (.027, .36), (.033, .37), (0, .37)], mat('#3f7a4a', .08, alpha=.75, coat=1)); cyl(x, 5.0, h + .385, .024, .05, mat('#c99a5a', .8))
    ciel('#5a6ea8', .28); point((X(470, 5.8), 5.6, Z(235, 5.8)), 120, '#ffb765', .14); aire((-1, .8, 3.5), (0, 6.5, .9), 3, 95, '#ffdcae'); aire((X(1050, 9), 9.0, Z(230, 9)), (X(1000, 5), 4.6, .3), 1.1, 130, '#9fbcff'); aire((3.4, 1.4, 2.8), (1.8, 5.5, .6), 1.6, 45, '#ffd9a8')
def lanterne():
    d = 5.6; g = d / F; x = X(470, d); z = lambda py: Z(py, d); cyl(x, d, z(120), 2.2 * g, 118 * g, mat('#3a3030', .6), bev=0); tore(x, d, z(180), 9 * g, 2 * g, LAITON(), (math.pi / 2, 0, 0))
    tour(x, d, z(206), [(31 * g, 0), (30 * g, 3 * g), (18 * g, 14 * g), (12 * g, 20 * g), (0, 21 * g)], LAITON()); cyl(x, d, z(236), 25 * g, 58 * g, mat('#ffe3a0', .15, emi=1.6), bev=.01); cyl(x, d, z(270), 31 * g, 12 * g, LAITON(), 28 * g); [cyl(x + math.cos(a) * 28 * g, d + math.sin(a) * 28 * g, z(236), 2 * g, 62 * g, LAITON(), bev=0) for a in (-.35, -1.15, -2.0, -2.8)]
    [tore(x, d, z(p), 27.5 * g, 1.8 * g, LAITON()) for p in (222, 250)]; ciel('#a08a78', .7); aire((-1.5, 1, 3.6), (x, d, 2.2), 2, 90, '#ffe2bd'); return (400, 60, 140, 225)
def cabine(e):
    coque(); d = MUR; k = d / F; R = (math.pi / 2, 0, 0)
    rect(150, 140, 520, 360, d - .03, .02, mat('#eddcb0', .85, bump=.1), .004); [(cyl(X(410, d), d - .05, Z(p, d), 9 * k, 560 * k, bois('#7a4a28'), rot=(0, math.pi / 2, 0)), [bille(X(q, d), d - .05, Z(p, d), 13 * k, LAITON()) for q in (128, 692)]) for p in (138, 502)]; corde([(X(180, d), d - .05, Z(136, d)), (X(410, d), d - .03, Z(84, d)), (X(640, d), d - .05, Z(136, d))], .012); bille(X(410, d), d - .03, Z(84, d), .03, LAITON())
    c = bois('#a5652f'); [rect(*q, d - .06, .06, c, .012) for q in ((758, 198, 124, 14), (758, 338, 124, 14))]; [rect(*q, d - .056, .05, bois('#a5652f', 'z'), .01) for q in ((758, 211, 14, 128), (868, 211, 14, 128))]; rect(770, 210, 100, 130, d - .02, .01, mat('#a9cfe0', .6), 0); rect(770, 304, 100, 36, d - .026, .008, mat('#3f7f9a', .6), 0)   # photo
    y = d - .035; rect(796, 296, 52, 10, y, .012, mat('#8a4a2a', .6), .004); rect(821, 236, 3, 60, y, .01, bois('#7a4a28', 'z'), 0)
    v = objet(lambda b: b.faces.new([b.verts.new(p) for p in ((X(826, y), y, Z(238, y)), (X(852, y), y, Z(292, y)), (X(826, y), y, Z(292, y)))]), (0, 0, 0)); pose(v, mat('#fdf8ea', .8), False)
    for i, (p, h, s) in enumerate((('#e8b98a', '#e8e4dc', '#3b68a8'), ('#c98f62', '#1c1410', '#c4303a'), ('#f0c8a0', '#6a4020', '#f2bb3d'), ('#d9a77a', '#2a1a12', '#58a05c'))):
        g = y - .02; a = X(785 + i * 23, g); bille(a, g, Z(309, g), .037, mat(h, .7), (1.1, .3, 1.1)); bille(a, g - .012, Z(311, g), .034, mat(p, .6), (1, .35, 1)); bille(a, g, Z(332, g), .05, mat(s, .7), (1, .3, .8)); cyl(a, g - .01, Z(300, g), .036, .016, mat('#fdf9ee', .6), bev=.004)
    cyl(X(980, d), d - .04, Z(240, d), 61 * k, .09, LAITON(), rot=R, bev=.02, v=64); cyl(X(980, d), d - .088, Z(240, d), 48 * k, .01, mat('#fbf3dc', .5), rot=R, bev=0, v=64)   # baromètre
    for i in range(21): a = -2.3 + i * 4.6 / 20; o = bloc(X(980, d - .1) + math.sin(a) * 41 * k, d - .096, Z(240, d - .1) + math.cos(a) * 41 * k, 1.8 * k if i % 5 else 3.4 * k, .003, 7 * k, mat(('#3b68a8', '#4a3620', '#c4303a')[i // 7], .6), 0); o.rotation_euler = (0, a, 0)
    y = d - .5; h = Z(400, y); rect(1230, 400, 330, 13, y, .5, bois('#a5652f'), .012); [bloc(X(p, y), d - .22, h - .13, .05, .4, .18, bois('#7a4a28', 'y'), .015) for p in (1268, 1532)]   # étagère
    y += .2; g = y / F; x = X(1338, y); z = h + .035 + 33 * g; [bloc(x + s * 55 * g, y, h + .02, .04, .22, .06, bois('#7a4a28'), .01) for s in (-1, 1)]
    o = tour(x, y, z, [(0, -88 * g), (24 * g, -86 * g), (32 * g, -70 * g), (32 * g, 52 * g), (13 * g, 74 * g), (11 * g, 100 * g), (14 * g, 102 * g)], VERRE('#c8f0e4', .22)); o.rotation_euler = (0, math.pi / 2, 0); cyl(x + 104 * g, y, z, 10 * g, 14 * g, mat('#c99a5a', .8), rot=(0, math.pi / 2, 0))
    bille(x - 8 * g, y, z - 15 * g, 1, mat('#4f97c0', .4), (62 * g, 22 * g, 8 * g)); bille(x - 8 * g, y, z - 8 * g, 1, bois('#8a4a24'), (34 * g, 9 * g, 8 * g)); cyl(x - 8 * g, y, z + 8 * g, 1.2 * g, 34 * g, bois('#5a3820', 'z'), bev=0)
    for a, b, q in ((-6, 18, 26), (-12, -14, 20)): v = objet(lambda bb: bb.faces.new([bb.verts.new(p) for p in ((x + a * g, y - .01, z + (q - 4) * g), (x + (a + b) * g, y - .01, z - 4 * g), (x + a * g, y - .01, z - 4 * g))]), (0, 0, 0)); pose(v, mat('#fdf8ea', .8), False)
    x0, x1 = X(1454, y), X(1546, y); xm = (x0 + x1) / 2; zb = h + 38 * g; b = bois('#b9763f'); ouvert = e == 'boite'   # boîte en bois
    if ouvert:
        bloc(xm, y, h + .012, x1 - x0, .3, .02, b, .004); bloc(xm, y - .14, (h + zb) / 2, x1 - x0, .02, zb - h, b, .006); bloc(xm, y + .14, (h + zb) / 2, x1 - x0, .02, zb - h, b, .006); [bloc(q, y, (h + zb) / 2, .02, .3, zb - h, b, .006) for q in (x0 + .01, x1 - .01)]; bloc(xm, y, zb - .03, x1 - x0 - .04, .26, .004, mat('#7a2a30', .9), 0); bloc(xm, y + .17, zb + .13, x1 - x0 + .03, .03, .27, b, .01); bloc(xm, y + .152, zb + .13, x1 - x0 - .06, .006, .2, mat('#7a2a30', .9), .004)
    else: bloc(xm, y, (h + zb) / 2, x1 - x0, .3, zb - h, b, .01); bloc(xm, y, zb + .028, x1 - x0 + .03, .33, .055, bois('#a5652f'), .015); bloc(xm, y - .16, zb - .01, .1, .02, .1, LAITON(), .015); bloc(xm, y - .172, zb - .02, .012, .006, .04, mat('#241a08', .6), 0)
    f = 6.62; g = f / F; x0, x1 = X(700, f), X(1260, f); xm = (x0 + x1) / 2; w = x1 - x0; zh = Z(606, f); B = bois('#a5652f'); B2 = bois('#7a4a28')   # couchette
    rect(700, 606, 560, 162, f, .85, B, .02); rect(690, 590, 580, 20, f - .03, .9, B2, .015); [rect(p, 492, 18, 276, f - .02, .06, bois('#7a4a28', 'z'), .012) for p in (690, 1252)]; [bille(X(p, f), f, Z(486, f), .05, B2) for p in (699, 1261)]
    tir = e == 'tiroir'
    for p in (760, 1018):
        if p == 760 and tir:
            rect(764, 690, 232, 66, f - .004, .01, mat('#1a0f07', .9), 0); t = f - .34; z0, z1 = Z(757, f), Z(694, f); a, b = X(766, f), X(994, f); bloc((a + b) / 2, t, (z0 + z1) / 2, b - a + .03, .04, z1 - z0 + .02, B2, .012); [bloc(q, t + .17, (z0 + z1) / 2 - .01, .02, .34, z1 - z0 - .03, B, .004) for q in (a, b)]; bloc((a + b) / 2, t + .17, z0 + .02, b - a, .34, .02, B, .004); tore((a + b) / 2, t - .03, (z0 + z1) / 2, .045, .01, LAITON(), R)
            [bloc((a + b) / 2 + q, t + .17, z0 + .12, .34, .24, .1, mat(c2, .9, bump=.15), .03) for q, c2 in ((-.24, '#e9e2d2'), (.2, '#5f86b8'))]
        else: rect(p, 690, 240, 68, f - .02, .04, B2, .015); rect(p + 100, 720, 40, 9, f - .05, .03, LAITON(), .006)
    bloc(xm, f + .42, zh + .15, w - .12, .78, .2, mat('#efe6d0', .9, bump=.08), .07, seg=6); bille(X(1180, f), f + .42, zh + .32, 1, mat('#ffffff', .85, bump=.05, sub=.1), (.27, .3, .1)); o = bloc(X(905, f), f + .4, zh + .175, 390 * g, .88, .2, mat('#c4483c', .9, bump=.2), .08, seg=6)
    [bloc(X(765 + i * 62, f), f + .4, zh + .176, .035, .885, .202, mat('#f0c070', .9, bump=.2), .08, seg=6) for i in range(6)]; bloc(X(1088, f), f + .4, zh + .19, .12, .885, .205, mat('#f6eee0', .9, bump=.1), .08, seg=6)
    tonneau(X(180, 6.7), 6.7, 0, .27, .62); rouleau(X(180, 6.7), 6.7, .6, .15, 3); rouleau(X(420, 6.3), 6.3, 0, .24, 5)
    q = X(1450, 6.7); bloc(q, 6.85, .24, .85, .5, .46, bois('#8a5430'), .02); bloc(q, 6.85, .5, .9, .56, .06, bois('#a5652f'), .02); tour(q - .2, 6.8, .53, [(0, 0), (.09, 0), (.1, .02), (.1, .2), (.09, .21), (0, .2)], mat('#e9e2d2', .35, coat=.6)); tore(q - .08, 6.8, .64, .05, .013, mat('#e9e2d2', .35, coat=.6), R); [bloc(q + .2, 6.85, .55 + i * .045, .32 - i * .02, .22, .042, mat(c2, .55), .006, .08 * (i - 1)) for i, c2 in enumerate(('#3b68a8', '#c4483c', '#5a9a4c'))]
    fanal(1120, 150, MUR - .3)
    ciel('#5a6ea8', .3); point((X(560, 5.6), 5.2, 3.2), 95, '#ffc27c', .25); aire((-1, .8, 3.5), (0, 6.5, .9), 3, 105, '#ffdcae'); aire((3.6, 1.6, 3), (2, 6.5, .6), 2, 45, '#ffd9a8')
def pont(e):
    coque(); d = MUR; R = (math.pi / 2, 0, 0); fer = mat('#8b919c', .32, .85)
    rect(626, 96, 348, 626, d - .06, .08, bois('#5a3820', 'z'), .02); [rect(650 + i * 60, 120, 59, 598, d - .1, .08, bois(teinte('#b0743f', (1, .92, 1.06, .95, 1.03)[i]), 'z'), .012) for i in range(5)]   # porte
    for y in (200, 420, 640): rect(650, y, 300, 24, d - .125, .03, fer, .008); [bille(X(670 + i * 52, d - .13), d - .13, Z(y + 12, d - .13), .02, mat('#d5d8de', .3, .9), (1, .6, 1)) for i in range(6)]
    cyl(X(800, d - .11), d - .11, Z(330, d - .11), 53 * d / F, .03, mat('#2f568a', .08, emi=.35, coat=1), rot=R, v=64); hublot(800, 330, 50, d - .14, 16); tore(X(915, d - .15), d - .15, Z(502, d - .15), .085, .016, LAITON(), R); rect(900, 474, 30, 20, d - .13, .03, LAITON(), .008); rect(906, 540, 18, 34, d - .115, .02, LAITON(), .008); rect(912, 550, 5, 14, d - .12, .01, mat('#241a08', .6), 0)
    f = 5.95; h = Z(599, f); w = 420 * f / F; xm = X(300, f); bloc(xm, f + .3, h - .03, w, .68, .06, bois('#a5652f'), .015); [cyl(xm + s * (w / 2 - .08), f + .02 + t * .55, h / 2 - .03, .035, h, bois('#7a4a28', 'z'), .045) for s in (-1, 1) for t in (0, 1)]; rect(120, 622, 360, 26, f + .02, .04, bois('#7a4a28'), .01)
    y = f + .1; rect(120, 380, 360, 217, y, .38, bois('#b9763f'), .07, 7); rect(132, 392, 336, 193, y - .012, .03, bois('#8a5430'), .04, 5)   # radio
    k = y / F; cyl(X(210, y), y - .02, Z(490, y), 72 * k, .03, mat('#d9b98a', .95, bump=.6, ech=4), rot=R, bev=.006, v=64); tore(X(210, y), y - .03, Z(490, y), 72 * k, 5 * k, LAITON(), R); [rect(210 - a, 490 + o - 2, 2 * a, 4, y - .045, .012, bois('#7a4a28'), .003) for o in range(-54, 55, 18) for a in [math.sqrt(70 ** 2 - o ** 2)]]
    rect(296, 406, 168, 78, y - .03, .03, LAITON(), .014); rect(303, 413, 154, 64, y - .036, .02, mat('#ffcf78', .3, emi=.9), .006); [rect(311 + i * 9.6, 460 if i % 5 else 452, 2, 10 if i % 5 else 18, y - .04, .006, mat('#5a3010', .7), 0) for i in range(15)]
    for p in (340, 420): cyl(X(p, y), y - .05, Z(545, y), 23 * k, .07, mat('#33302e', .35, coat=.5), 20 * k, rot=R); bloc(X(p, y) + .0, y - .09, Z(536, y), .012, .01, .05, mat('#f4e8d0', .5), .002)
    corde([(X(440, y), y + .2, Z(382, y)), (X(500, y), y + .3, Z(300, y)), (X(470, d), d - .03, Z(120, d))], .008)
    t = PROF(858); g = t / F; [tonneau(X(p, t), t + .02 * i, 0, 86 * g, 205 * g, c) for i, (p, c) in enumerate(((190, '#a0683a'), (385, '#8f5a32')))]
    y = d - .16; P = lambda px, py: (X(px, y), y, Z(py, y)); maille = mat('#cbb07a', .9)   # filet de pêche et flotteurs
    fil([P(985, 122), P(1130, 134), P(1280, 140), P(1430, 134), P(1575, 122)], .022, mat('#b08a52', .9, bump=.4)); [cyl(X(p, y), d - .08, Z(122, y), .02, .2, fer, rot=R) for p in (985, 1575)]
    n = 15
    for i in range(n + 1):
        for s in (-1, 1):
            pts = []
            for j in range(13):
                v = j / 12; u = i / n + s * v * .8
                u = -u if u < 0 else 2 - u if u > 1 else u   # la maille repart dans l'autre sens au bord
                pts.append((X(995 + u * 570, y) , y - .05 * math.sin(v * 3 + u * 9), Z(132 + 14 * math.sin(u * math.pi) + v * (350 + 34 * math.sin(u * math.pi * 3 + 1)), y)))
            if len(pts) > 2: fil(pts, .0065, maille)
    y -= .07; haut = lambda px: 322 + 26 * math.sin((px - 1010) / 545 * math.pi); fil([P(p, haut(p)) for p in range(1010, 1560, 68)], .014, mat('#b08a52', .9, bump=.4))
    for i in range(9):
        p = 1010 + i * 68
        if i == 5 and e == 'flotteur': continue
        sp = i == 5; bille(X(p, y), y, Z(haut(p), y), 1, mat('#c4704a' if sp else '#e0b878', .75, bump=.25), (.125 if sp else .115, .085, .088 if sp else .08)); bille(X(p, y), y, Z(haut(p), y), 1, mat('#8f3a24' if sp else '#c99a5a', .7), (.03, .09, .09 if sp else .083))
    for (x, yy, a, b), dd, c in (((1060, 640, 200, 180), 5.71, '#c08a50'), ((1270, 660, 180, 160), 5.74, '#b07a42'), ((1150, 520, 170, 121), 5.8, '#cb9860')):   # caisses
        q = dd / F; rect(x + 4, yy + 4, a - 8, b - 8, dd + .02, a * q * .8, bois(c), .01); n = 4; [rect(x + 4, yy + 4 + i * (b - 8) / n + 1, a - 8, (b - 8) / n - 2, dd + .005, .03, bois(teinte(c, (1, .93, 1.05, .97)[i])), .006) for i in range(n)]
        [rect(x, yy + o, a, 20, dd - .025, .04, bois(teinte(c, .86)), .008) for o in (0, b - 20)]; [rect(x + o, yy + 18, 20, b - 36, dd - .02, .035, bois(teinte(c, .86), 'z'), .008) for o in (0, a - 20)]; [bille(X(x + u, dd), dd - .028, Z(yy + v, dd), .009, fer) for u in (10, a - 10) for v in (10, b - 10)]
    rouleau(X(1510, 6.0), 6.0, 0, .2, 5); y = d - .1; k = y / F   # bouée de sauvetage sous la lanterne
    fanal(560, 190, MUR - .3); point((X(380, 5.5), 5.4, Z(445, 5.5)), 3, '#ffc27c', .06)
    ciel('#5a6ea8', .3); point((X(900, 5.6), 5.0, 3.25), 100, '#ffc27c', .25); aire((-1, .8, 3.5), (0, 6.5, .9), 3, 110, '#ffdcae'); aire((3.8, 1.6, 3), (2, 6.5, .6), 2, 50, '#ffd9a8')

# ------------------------------------------------------------ Le temple
PIER = '#8a8068'
def pierre(c=PIER, b=.55): return mat(c, .88, bump=b, ech=.35)
OR = lambda: mat('#e8b040', .25, 1)
def paroi(c=PIER, trous=()):                              # gros blocs taillés, joints creusés, dalles au sol
    r = random.Random(11); bloc(0, MUR + .25, 2, 15, .1, 5.2, mat('#1d1a13', .95), 0); h = .56
    for l in range(9):
        z = .28 + l * h; x = -6.6 - (l % 2) * .5
        while x < 6.6:
            w = .85 + r.random() * .55; p0, p1 = (x * F / MUR + 800, (x + w) * F / MUR + 800); py = HOR - (z - OEIL) * F / MUR
            if not any(a < (p0 + p1) / 2 < b and u < py < v for a, u, b, v in trous): bloc(x + w / 2, MUR + .12 + r.random() * .03, z, w - .02, .22, h - .02, pierre(teinte(c, r.choice([.78, .88, 1, 1.08]))), .035, seg=2)
            x += w
    y = 2.2; j = 0
    while y < MUR:
        x = -6 - (j % 2) * .5
        while x < 6: w = .9 + r.random() * .4; bloc(x + w / 2, y + .4, -.05 - r.random() * .012, w - .02, .78, .1, pierre(teinte(c, r.choice([.7, .8, .88]))), .025, seg=2); x += w
        y += .8; j += 1
def mousse(n, zone, d, g=1):                             # touffes d'herbe et de mousse
    r = random.Random(g)
    for i in range(n): px = zone[0] + r.random() * zone[2]; feuille(X(px, d), d - r.random() * .1, Z(zone[1] + r.random() * zone[3], d), .1 + r.random() * .14, .02 + r.random() * .02, r.random() * 6.3, .5 + r.random() * .5, mat(r.choice(['#4f7a35', '#6b9440', '#3f6630']), .6, sub=.05), .9)
def liane(px, haut, long, d, g):
    r = random.Random(g); pts = [(X(px + math.sin(k * 1.3 + g) * 9, d), d + .02 * math.cos(k + g), Z(haut + long * k / 6, d)) for k in range(7)]; fil(pts, .014, mat('#4a5a2a', .8, bump=.3))
    for k in range(int(long / 13)):
        q = k * 13 / long; i = min(5, int(q * 6)); f = q * 6 - i; a, b = pts[i], pts[i + 1]; feuille(*[a[n] + (b[n] - a[n]) * f for n in range(3)], .13 + r.random() * .07, .045, r.random() * 6.3, .9, mat(r.choice(['#4c8238', '#5f9a42', '#3b6b2e']), .45, sub=.08, coat=.1), .35)
def support(px, py, d, k=1, feu=True):                   # torche murale (la flamme est dessinée par le jeu)
    f = mat('#3c3a38', .5, .8, bump=.2); s = k * d / F; bloc(X(px, d), d + .06, Z(py + 62, d), .1 * k, .1, .26 * k, f, .02); cyl(X(px, d), d - .06, Z(py + 58, d), .012, .16, f, rot=(math.pi / 2, 0, 0)); tore(X(px, d), d - .12, Z(py + 44, d), 13 * s, .012, f)
    if feu: cyl(X(px, d), d - .12, Z(py + 74, d), 7 * s, 92 * s, bois('#6b4526', 'z', .8), 11 * s); tour(X(px, d), d - .12, Z(py + 34, d), [(0, 0), (12 * s, 0), (15 * s, 12 * s), (19 * s, 30 * s), (16 * s, 31 * s), (0, 26 * s)], mat('#4a3a2c', .9, bump=.5))
    point((X(px, d), d - .28, Z(py - 8, d)), 26, '#ff9a48', .1)   # même lumière sans la torche : la découpe reste invisible
def grave(pts, r=.012, c='#241f14', cyc=False): return fil(pts, r, mat(c, .95), cyc)
def signe(k, px, py, s, d, c='#2a2418', r=.012):          # les glyphes gravés
    P = lambda u, v: (X(px + u * s, d), d, Z(py + v * s, d)); q = s * d / F; R = (math.pi / 2, 0, 0); m = mat(c, .9)
    k %= 5
    if k == 0: tore(*P(0, 0), q, r, m, R); tore(*P(0, 0), q * .4, r, m, R)
    elif k == 1: [barre(P(*a), P(*b), r, m) for a, b in (((-1, 1), (0, -1)), ((0, -1), (1, 1)), ((1, 1), (-1, 1)))]
    elif k == 2: z = [(-1 + i * .5, -.7 if i % 2 else .7) for i in range(5)]; [barre(P(*a), P(*b), r, m) for a, b in zip(z, z[1:])]
    elif k == 3: o = tore(*P(0, 0), q, r, m, R); o.scale = (1, .55, 1); bille(*P(0, 0), q * .28, m, (1, .4, 1))
    else: z = [(-1, -1), (1, -1), (1, 1), (-.3, 1), (-.3, 0), (.3, 0)]; [barre(P(*a), P(*b), r, m) for a, b in zip(z, z[1:])]
def barre(a, b, r, m):
    a, b = Vector(a), Vector(b); v = b - a; o = objet(lambda q: bmesh.ops.create_cone(q, cap_ends=True, segments=12, radius1=r, radius2=r, depth=v.length + r), (a + b) / 2, v.to_track_quat('Z', 'Y').to_euler()); return pose(o, m)
def cadre_pierre(x, y, w, h, d, c, ep=.08):
    rect(x, y, w, h, d, ep, pierre(teinte(c, .8)), .03); [rect(x + a, y + b, u, v, d - .035, .06, pierre(c), .018) for a, b, u, v in ((0, 0, w, 16), (0, h - 16, w, 16), (0, 16, 16, h - 32), (w - 16, 16, 16, h - 32))]
def prisme(pts, d, ep, m, bev=.02):                      # polygone à l'écran, extrudé vers le fond
    def f(b):
        v = [b.verts.new((X(x, d), d, Z(y, d))) for x, y in pts]; q = b.faces.new(v); g = bmesh.ops.extrude_face_region(b, geom=[q]); bmesh.ops.translate(b, vec=(0, ep, 0), verts=[e for e in g['geom'] if isinstance(e, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(b, faces=b.faces)
    o = objet(f, (0, 0, 0))
    if bev: k = o.modifiers.new('b', 'BEVEL'); k.width = bev; k.segments = 3; k.limit_method = 'ANGLE'; k.angle_limit = .6; k.harden_normals = True
    return pose(o, m, bool(bev))
def temple_salle(e):
    paroi(); d = 7.0; pc = '#a59a7c'       # la porte et son arche de pierres
    for i in range(11):
        a0, a1 = math.pi * i / 11 + .012, math.pi * (i + 1) / 11 - .012; prisme([(800 - R0 * math.cos(a), 345 - R0 * math.sin(a)) for R0, a in ((172, a0), (172, (a0 + a1) / 2), (172, a1), (222, a1), (222, (a0 + a1) / 2), (222, a0))], d - .12, .5, pierre(teinte(pc, (.9, 1, .95, 1.06)[i % 4])))
    b = HOR + F * OEIL / (d - .12)
    for i in range(4): h = (b - 345) / 4; [rect(x, 345 + i * h + 1, 50, h - 2, d - .12, .5, pierre(teinte(pc, (.95, 1.05, .9, 1)[(i + s) % 4])), .03) for s, x in enumerate((578, 972))]
    dp = 7.12; bp = HOR + F * OEIL / dp; v = '#7d7560'
    for s in (-1, 1): prisme([(800 + s * 3, bp)] + [(800 + s * 174 * math.sin(a * math.pi / 20), 345 - 172 * math.cos(a * math.pi / 20)) for a in range(0, 11)] + [(800 + s * 174, bp)], dp, .2, pierre(v))
    q = dp - .012; R = (math.pi / 2, 0, 0); g = '#c79a4a'; k = q / F; m = mat(g, .45, .7, bump=.3)
    [tore(X(800, q), q, Z(380, q), r * k, .016, m, R) for r in (68, 32)]; [barre((X(800 + 78 * math.cos(a), q), q, Z(380 + 78 * math.sin(a), q)), (X(800 + 102 * math.cos(a), q), q, Z(380 + 102 * math.sin(a), q)), .014, m) for a in [i * math.tau / 12 for i in range(12)]]
    [signe(i + 2, 665 + i * 54, 682, 15, q, g, .009) for i in range(6)]
    cyl(X(800, q), q - .03, Z(560, q), 44 * k, .1, pierre('#b0a486'), rot=R, bev=.02); cyl(X(800, q), q - .085, Z(560, q), 30 * k, .03, mat('#2a2418', .8), rot=R); [bille(X(800 + 18 * math.cos(a), q), q - .1, Z(560 + 18 * math.sin(a), q), .02, m) for a in (0, 1.57, 3.14, 4.71)]
    y = MUR - .1; cadre_pierre(140, 240, 270, 230, y, '#9a8f72'); [signe(a * 4 + b + (a * 7 + b * 3) % 5, 190 + b * 57, 292 + a * 64, 17, y - .008, '#2a2418', .011) for a in range(3) for b in range(4)]
    cadre_pierre(1180, 40, 230, 230, y, '#a89c7c'); [(rect(1208 + u * 59, 68 + v * 59, 56, 56, y - .02, .04, pierre('#8d8468'), .01)) for u in range(3) for v in range(3)]   # tablette des nombres
    y = MUR - .15; croco(e, y)
    t = PROF(815); tk = t / F; stele(t)                 # stèle à gauche, autel et balance à droite
    da = PROF(815); rect(1152, 690, 290, 125, da, .55, pierre('#857b62'), .03); rect(1120, 652, 354, 42, da - .08, .72, pierre('#a89c7c'), .03); [signe(i + 1, 1200 + i * 64, 752, 17, da - .008, '#2a2418', .01) for i in range(4)]
    ym = da + .25; o = OR(); base = Z(652, da - .08); H = Z(545, ym); cyl(X(1297, ym), ym, base + .02, .15, .04, o); cyl(X(1297, ym), ym, (base + H) / 2, .018, H - base, o); bille(X(1297, ym), ym, H + .02, .035, o)
    an = 0 if 'equilibre' in e else .16; c, s = math.cos(an), math.sin(an); L = .42; xc = X(1297, ym); barre((xc - L * c, ym, H - L * s), (xc + L * c, ym, H + L * s), .014, o)
    for si in (-1, 1):
        ex, ez = xc + si * L * c, H + si * L * s; pz = max(ez - .24, base + .025); [barre((ex, ym, ez), (ex + u, ym + w, pz), .004, o) for u, w in ((-.13, 0), (.13, 0), (0, -.1))]; tour(ex, ym, pz - .02, [(0, 0), (.08, .005), (.15, .035), (.145, .04), (.07, .014), (0, .012)], o)
        if si < 0: st = pierre('#c9b98f', .3); bloc(ex, ym, pz + .09, .1, .09, .17, st, .03); bloc(ex, ym - .05, pz + .13, .11, .03, .03, st, .012); bloc(ex, ym - .055, pz + .095, .03, .04, .06, st, .012); [bille(ex + u, ym - .046, pz + .112, .012, mat('#2a2418', .9)) for u in (-.03, .03)]; bloc(ex, ym - .046, pz + .045, .05, .01, .01, mat('#2a2418', .9), 0)
        elif 'equilibre' in e: [bille(ex + u, ym - .02, pz + .035, .042, pierre(cc, .3)) for u, cc in ((-.05, '#8f8a80'), (.045, '#b5a07a'))]
    support(520, 304, MUR - .12, feu=e != 'torche'); support(1080, 304, MUR - .12)
    for i, (p, l) in enumerate(((40, 330), (112, 170), (470, 130), (610, 100), (1010, 110), (1130, 190), (1465, 300), (1530, 210), (1580, 390))): liane(p, -10, l, 6.6, i + 1)
    mousse(26, (0, 690, 560, 24), 7.1, 1); mousse(26, (1040, 690, 560, 24), 7.1, 2); mousse(16, (140, 800, 320, 14), t - .1, 3); mousse(16, (1110, 800, 380, 14), da - .06, 4)
    ciel('#7f94a0', .3); aire((-3.4, 2.4, 4.6), (-1.2, 6.5, .5), .9, 190, '#fff0c4'); aire((2.6, 1.2, 3.6), (1.5, 6.8, 1), 3, 90, '#ffdba8')
def stele(t):
    k = t / F
    def f():
        prisme([(195, 812)] + [(295 - 100 * math.cos(a * math.pi / 14), 662 - 70 * math.sin(a * math.pi / 14)) for a in range(15)] + [(395, 812)], t, .24, pierre('#a3977a'), .03)
        [signe(a + b * 2, 240 + b * 54, 660 + a * 54, 15, t - .006, '#2a2418', .009) for a in range(3) for b in range(3)]
    tourne(groupe(f), X(295, t), t, 0, 'Y', -.06); bloc(X(295, t), t + .1, .03, .95, .5, .1, pierre('#7d735b'), .03)
def croco(e, y):                                         # tête de crocodile vue de face : museau, mâchoire, crocs
    cadre_pierre(1190, 300, 240, 250, y + .06, '#8d8468'); m = pierre('#7c8a5c', .7); m2 = pierre('#5d6b42', .7); P = lambda px, py, a=0: (X(px, y - a), y - a, Z(py, y - a)); k = y / F
    bille(*P(1310, 385, .05), 1, m, (104 * k, .2, 52 * k)); [bille(*P(x, 362, .2), 1, m, (36 * k, .1, 28 * k)) for x in (1262, 1358)]
    ouv = 'croc' in e; dy = 34 if ouv else 0
    [bille(*P(1310, py, a), 1, m, (w * k, .13, h * k)) for py, a, w, h in ((432, .2, 80, 32), (456 - dy * .4, .32, 74, 27), (476 - dy * .7, .42, 70, 22))]
    if ouv: bille(*P(1310, 494, .2), 1, mat('#571f1c', .7), (64 * k, .12, 42 * k))
    bille(*P(1310, 512 + dy * .45, .3), 1, m2, (72 * k, .17, 15 * k))
    [bille(*P(x, 468 - dy * .75, .54), .022, mat('#20260f', .9), (1, .6, .8)) for x in (1292, 1328)]
    c = mat('#efe6cc', .45, coat=.2)
    for i in range(9): x = 1254 + i * 14; yb = 492 - dy * .75; cyl(*P(x, yb + 7, .4 - abs(i - 4) * .02), 5.5 * k, 19 * k, c, .001, rot=(math.pi, 0, 0), bev=0)
    if ouv: [cyl(*P(1259 + i * 14.6, 516, .4 - abs(i - 3.5) * .02), 5 * k, 17 * k, c, .001, bev=0) for i in range(8)]
    [bille(*P(x, 378, .285), 1, mat('#10140c', .6), (25 * k, .03, 17 * k)) for x in (1262, 1358)]; [bille(*P(x, 378, .3), 1, mat('#2c5a3e', .15, coat=1), (19 * k, .03, 12.5 * k)) for x in (1262, 1358)]; [bille(*P(x, 378, .328), 1, mat('#04140a', .2), (3.5 * k, .01, 10 * k)) for x in (1262, 1358)]
    [cyl(*P(1310 + (u - 1.5) * 26 + (v % 2) * 13 - 6, 336 + v * 13 + abs(u - 1.5) * 4, .2 + v * .01), .028, .06, m2, .006, rot=(.9, 0, 0), bev=0) for v in range(3) for u in range(4)]
def bete(k, px, d):                                      # les quatre statues ; les yeux allumés sont ajoutés par le jeu
    q = d / F; s = pierre('#9d937a', .3); n = pierre('#7c735c', .35); o = mat('#1c1a12', .5); P = lambda x, y, a=0: (X(px + x, d - a), d - a, Z(y, d - a)); B = lambda x, y, a, rx, ry, rz, m=s, r=(0, 0, 0): bille(*P(x, y, a), 1, m, (rx * q, ry * q, rz * q), r)
    b0 = HOR + F * OEIL / d; bloc(X(px, d), d + .1, (Z(562, d)) / 2, 180 * q, .75, Z(562, d), pierre('#857b62'), .035); bloc(X(px, d), d + .1, Z(556, d), 204 * q, .84, 17 * q, pierre('#a89c7c'), .025); bloc(X(px, d), d + .1, .06, 204 * q, .84, .14, pierre('#766c55'), .025); signe(k + 1, px, 606, 22, d - .285, '#2a2418', .012)
    if k == 0:
        B(0, 450, 0, 52, 46, 92); B(0, 334, .04, 36, 38, 38); cyl(*P(0, 350, .24), 11 * q, 34 * q, mat('#c79a4a', .5, .5), .002, rot=(2.1, 0, 0), bev=0); [B(x, 324, .165, 8, 6, 8, o) for x in (-13, 13)]
        for si in (-1, 1): [B(si * (46 + j * 13), 372 + j * 16 + i * 6, -.04, 13, 16, 74 - j * 9, n if j % 2 else s, (0, si * (.28 + j * .05), 0)) for j in range(4) for i in (0,)]; [B(si * 24 + x, 540, .2, 6, 16, 8, mat('#c79a4a', .5, .5)) for x in (-10, 0, 10)]
        [B((j - 1) * 24 + (r % 2) * 12 - 6, 410 + r * 26, .17 - abs(j - 1) * .03, 14, 7, 16, n) for r in range(4) for j in range(3)]; [cyl(*P(x, 298, .02), 8 * q, 24 * q, s, .001, bev=0) for x in (-20, 20)]
    elif k == 1:
        [tore(X(px, d), d, Z(530 - i * 32, d), (62 - i * 12) * q, 19 * q, s if i % 2 else n) for i in range(4)]; fil([P(-8, 430), P(24, 398), P(26, 360, .04), P(2, 328, .06), P(4, 300, .12)], 17 * q, s); B(4, 300, .15, 28, 36, 20); [B(x, 293, .29, 5.5, 5, 6.5, o) for x in (-6, 14)]
        fil([P(4, 306, .3), P(8, 312, .4), P(14, 311, .45)], .006, mat('#b34a35', .5)); [B(si * 26 + 4, 326, .04, 22, 9, 40, n) for si in (-1, 1)]
    elif k == 2:
        B(0, 474, 0, 56, 50, 76); B(0, 486, .1, 38, 34, 54, pierre('#b5aa8c', .3)); B(0, 360, .05, 46, 44, 45); [B(x, 352, .02, 17, 9, 18, n) for x in (-48, 48)]; B(0, 375, .17, 29, 24, 21, pierre('#b5aa8c', .3)); [B(x, 350, .235, 6, 5, 7, o) for x in (-14, 14)]
        fil([P(-15, 382, .3), P(0, 389, .315), P(15, 382, .3)], .006, o); [B(x, 370, .312, 2.5, 3, 2.5, o) for x in (-5, 5)]; fil([P(40, 530, -.1), P(100, 530), P(116, 470), P(84, 420), P(66, 440)], 7 * q, n)
        for si in (-1, 1): fil([P(si * 44, 426, .05), P(si * 74, 470, .14), P(si * 44, 506, .28)], 13 * q, s); B(si * 40, 508, .29, 16, 14, 14, n); B(si * 44, 528, .16, 30, 44, 24, s); B(si * 48, 542, .34, 17, 22, 9, n)
    else:
        B(14, 492, -.05, 72, 80, 56); B(-6, 470, .06, 52, 50, 68); B(-20, 398, .16, 49, 46, 45); B(-20, 416, .33, 25, 20, 18, pierre('#b5aa8c', .3)); B(-20, 405, .44, 8, 5, 5.5, o); [cyl(*P(x, 356, .16), 17 * q, 30 * q, s, 5 * q, bev=.01) for x in (-54, 14)]; [B(x, 394, .345, 6, 5, 7, o) for x in (-37, -3)]
        [fil([P(-20 + si * 44, 392 + j * 14, .28), P(-20 + si * 30, 394 + j * 13, .36)], .009, mat('#3c3524', .9)) for si in (-1, 1) for j in range(3)]; [fil([P(-20 + x, 362, .2), P(-20 + x * .8, 376, .335)], .009, mat('#3c3524', .9)) for x in (-14, 0, 14)]
        [fil([P(44 + i * 14, 444 + i * 8, .12), P(48 + i * 13, 474 + i * 4, .235), P(46 + i * 12, 500, .24)], .011, mat('#3c3524', .9)) for i in range(3)]; [(cyl(*P(x, 518, .2), 17 * q, 60 * q, s), B(x, 540, .29, 21, 26, 12, n)) for x in (-34, 16)]; fil([P(80, 530, -.1), P(112, 500), P(108, 440), P(88, 424)], 8 * q, n)
def temple_galerie(e):
    paroi(); d = MUR - .5
    for x in (75, 1535):
        c = pierre('#9a8f72'); [cyl(X(x, d), d, .35 + i * .7, .24, .69, c, bev=.03) for i in range(7)]; bloc(X(x, d), d, .1, .62, .62, .22, pierre('#857b62'), .03)
    y = MUR - .1; cadre_pierre(710, 100, 180, 160, y, '#a89c7c')
    if e in ('niche', 'vide'):
        rect(728, 118, 144, 124, y - .012, .02, mat('#0b0906', 1), 0)
        if e == 'niche': k = y / F; cyl(X(800, y), y - .08, Z(180, y), 42 * k, .035, OR(), rot=(math.pi / 2, 0, 0), bev=.012); tore(X(800, y), y - .1, Z(180, y), 30 * k, .008, OR(), (math.pi / 2, 0, 0)); [barre((X(800 + 12 * math.cos(a), y), y - .1, Z(180 + 12 * math.sin(a), y)), (X(800 + 25 * math.cos(a), y), y - .1, Z(180 + 25 * math.sin(a), y)), .006, OR()) for a in [i * math.tau / 8 for i in range(8)]]; point((X(800, y), y - .5, Z(170, y)), 1.5, '#ffd98a')
    else:
        m = mat('#c79a4a', .45, .7, bump=.3); q = y - .008; tore(X(800, q), q, Z(180, q), 34 * q / F, .01, m, (math.pi / 2, 0, 0)); [barre((X(800 + 40 * math.cos(a), q), q, Z(180 + 40 * math.sin(a), q)), (X(800 + 54 * math.cos(a), q), q, Z(180 + 54 * math.sin(a), q)), .009, m) for a in [i * math.tau / 8 for i in range(8)]]
    [bete(i, x, 6.5) for i, x in enumerate((250, 550, 1050, 1350))]
    yb = 5.0; hb = .3; p = PROF(756, hb); R0 = 285 * p / F; o = tour(X(800, p), p, 0, [(R0 * .9, 0), (R0 * .97, .05), (R0 * .93, .12), (R0 * .96, .24), (R0 * 1.03, .27), (R0 * 1.03, hb), (R0 * .9, hb), (R0 * .88, .26), (R0 * .87, .12), (0, .1)], pierre('#a3977a'), 64)
    if e == 'eau': cyl(X(800, p), p, hb - .05, R0 * .885, .02, mat('#1f7f94', .06, coat=1), bev=0, v=64); [tore(X(800, p), p, hb - .042, R0 * f, .006, mat('#8fdcea', .15)) for f in (.3, .55, .78)]
    else: [barre((X(800, p) + a, p + b, .125), (X(800, p) + c, p + f, .125), .007, mat('#241f14', .95)) for a, b, c, f in ((-.5, 0, -.25, -.1), (-.25, -.1, -.05, .06), (.2, .2, .4, .05), (.4, .05, .52, .16))]; mousse(14, (700, 770, 200, 10), p, 8)
    da = PROF(858); k = da / F; t = mat('#8b7a4c', .92, bump=.5, ech=1.5); x = X(156, da)    # le vieux sac
    bille(x, da + .15, .17, 1, t, (98 * k, .2, .2)); bille(x, da + .12, .3, 1, t, (76 * k, .17, .12)); bloc(x, da - .03, .22, .3, .06, .15, mat('#7a6a40', .92, bump=.5, ech=1.5), .04); [bloc(x + s * .13, da - .06, .25, .03, .04, .3, mat('#5a3a20', .7), .012) for s in (-1, 1)]; [bloc(x + s * .13, da - .085, .22, .045, .015, .045, LAITON(), .006) for s in (-1, 1)]; fil([(x - .1, da + .1, .4), (x, da + .08, .53), (x + .1, da + .1, .4)], .014, mat('#5a3a20', .7)); bloc(x + .3, da - .12, .012, .2, .15, .01, mat('#e8d9aa', .9), .002, rot=.4, seg=1)
    support(400, 234, MUR - .12); support(1200, 234, MUR - .12)
    for i, (p2, l) in enumerate(((140, 210), (330, 120), (630, 170), (690, 90), (910, 100), (980, 200), (1290, 130), (1460, 250))): liane(p2, -10, l, 6.6, i + 21)
    mousse(40, (0, 690, 1600, 24), 7.1, 5); ciel('#7f94a0', .3); aire((0, 3.6, 4.7), (0, p, 0), .7, 150, '#fff0c4'); aire((-2.6, 1.2, 3.4), (-1, 6.8, 1), 3, 80, '#ffdba8'); aire((3.2, 1.4, 3.2), (2, 6.6, 1), 2.4, 60, '#ffdba8')
def temple_crypte(e):
    paroi('#80775f'); y = MUR - .1
    for i in range(5):
        x = i * 400; q = MUR - .3
        [prisme([(x + 200 - r * math.cos(a), 126 - r * .62 * math.sin(a)) for r, a in ((184, a0), (184, a1), (226, a1), (226, a0))], q, .35, pierre('#8d8468')) for a0, a1 in [(math.pi * j / 9 + .012, math.pi * (j + 1) / 9 - .012) for j in range(9)]] if i < 4 else None
    [rect(x - 36, 84, 72, 60, MUR - .37, .42, pierre('#a89c7c'), .025) for x in (0, 400, 800, 1200, 1600)]
    cadre_pierre(80, 150, 400, 420, y, '#a3977a'); cadre_pierre(1140, 150, 400, 300, y, '#a89c7c')
    rect(560, 366, 480, 26, y - .3, .4, pierre('#a89c7c'), .02); [rect(x, 392, 26, 34, y - .22, .3, pierre('#857b62'), .02) for x in (590, 984)]
    dh = y - .16; kh = dh / F                              # piliers et disques de pierre
    for i, x in enumerate((640, 800, 960)):
        cyl(X(x, dh), dh, Z(280, dh), 9 * kh, 172 * kh, pierre('#c0b392', .3), bev=.01); bille(X(x, dh), dh, Z(192, dh), 11 * kh, pierre('#c0b392', .3)); cyl(X(x, dh), dh, Z(362, dh), 58 * kh, 10 * kh, pierre('#857b62'), bev=.01)
        if i == (2 if e == 'hanoi' else 0): [cyl(X(x, dh), dh, Z(346 - j * 22, dh), (54 - j * 9) * kh, 20 * kh, pierre(cc, .3), bev=.02, v=48) for j, cc in enumerate(('#7f8f6a', '#a5704a', '#6f8594', '#c2a24e'))]
    f = PROF(780); g = f / F; c = pierre('#9d937a'); rect(530, 606, 540, 174, f, .95, c, .03); rect(516, 752, 568, 28, f - .05, 1.05, pierre('#857b62'), .025); [signe(i + 3, 580 + i * 63, 684, 20, f - .008, '#c79a4a', .011) for i in range(8)]   # le sarcophage
    [rect(x, 622, 16, 130, f - .03, .05, pierre('#b0a486'), .012) for x in (530, 792, 1054)]
    zt = Z(606, f); ouv = e == 'ouvert'
    if ouv: rect(556, 603, 488, 5, f + .07, .8, mat('#050403', 1), 0); point((X(690, f), f + .3, zt + .12), 5, '#ffc94a', .05)
    def couv():
        bloc(X(800, f), f + .47, zt + .055, 566 * g, 1.06, .11, pierre('#b0a486'), .03); bloc(X(800, f), f + .5, zt + .15, 500 * g, .84, .1, pierre('#a59a7c'), .035); d2 = f + .07; rm = (math.pi / 2, 0, 0)
        cyl(X(800, d2), d2 - .015, zt + .15, 27 * g, .05, mat('#2a2418', .9), rot=rm)
        if ouv: cyl(X(800, d2), d2 - .04, zt + .15, 23 * g, .03, mat('#f0b83c', .4, .35, .25), rot=rm, bev=.008)
        m = pierre('#7f9160', .4); zz = zt + .24; bille(X(760, f), f + .5, zz, 1, m, (.34, .17, .1)); bille(X(860, f), f + .5, zz, 1, m, (.2, .13, .085)); bille(X(925, f), f + .5, zz - .01, 1, m, (.2, .085, .05)); [bille(X(842, f), f + .5 + s * .08, zz + .085, .035, m) for s in (-1, 1)]; fil([(X(700, f), f + .5, zz), (X(630, f), f + .55, zz - .03), (X(575, f), f + .4, zz - .06)], .06, m)
        [cyl(X(690 + i * 22, f), f + .5, zz + .1 - abs(i - 3) * .006, .025, .06, m, .003, bev=0) for i in range(8)]; [bille(X(p, f), f + .3, zz - .05, 1, m, (.09, .07, .04)) for p in (715, 815)]
    l = groupe(couv)
    if ouv: tourne(l, X(800, f), f + .5, zt, 'Y', -.0); tourne(l, X(800, f), f + .5, zt, 'Z', .06); [setattr(o, 'location', o.location) for o in l]; bpy.context.view_layer.update(); [setattr(o.matrix_world, 'translation', o.matrix_world.translation + Vector((180 * g, 0, .012))) for o in l]
    for px, py, s, cc in ((1270, 772, 1, '#a65f34'), (1370, 752, 1.3, '#b8703f'), (1470, 785, .9, '#96532c')):   # jarres
        d = PROF(py); q = s * d / F; tour(X(px, d), d, 0, [(0, 0), (30 * q, 0), (36 * q, 4 * q), (50 * q, 50 * q), (50 * q, 74 * q), (34 * q, 104 * q), (17 * q, 114 * q), (17 * q, 122 * q), (24 * q, 128 * q), (22 * q, 131 * q), (13 * q, 124 * q), (0, 100 * q)], mat(cc, .7, bump=.25, coat=.1)); [tore(X(px, d), d, h * q, r * q, .006, mat('#efd9a8', .8)) for h, r in ((62, 51), (70, 51))]
    m = mat('#d8d8d8', .9, alpha=.35); w = 6.4; [fil([(X(0, w), w, Z(0, w)), (X(210 * math.cos(a), w), w, Z(210 * math.sin(a), w))], .003, m) for a in (.1, .45, .8, 1.15, 1.5)]; [fil([(X(r * math.cos(a), w), w, Z(r * math.sin(a), w)) for a in (.1, .45, .8, 1.15, 1.5)], .0025, m) for r in (50, 90, 130, 170, 205)]
    mousse(20, (0, 694, 520, 20), 7.1, 6); mousse(20, (1080, 694, 520, 20), 7.1, 7)
    ciel('#8a86a8', .3); point((-.9, 3.6, 2.5), 190, '#ff9f50', .2); aire((-3.4, 1.8, 3.4), (-2.6, 7, 1.4), 2, 120, '#ffbe80'); aire((3.4, 1.8, 3.4), (2.6, 7, 1.4), 2, 120, '#ffbe80')

# ------------------------------------------------------------ La station spatiale
BLANC = '#d5dbe4'; NOIR = lambda: mat('#12161d', .35, coat=.4)
def cloison(c=BLANC, trous=()):                          # panneaux capitonnés, rails, sol technique
    r = random.Random(5); mur('#39424f', trous); L = 200 * MUR / F
    for i in range(-5, 5):
        x = (i + .5) * L; px = 800 + (i + .5) * 200
        for y0, y1 in ((0, 100), (106, 300), (306, 500), (506, 716)):
            if any(math.floor((a - 1) / 200) * 200 < px < math.ceil((a + w + 1) / 200) * 200 and y0 < y + h and y1 > y for a, y, w, h in trous): continue
            rect(px - 97, y0, 194, y1 - y0, MUR - .05, .08, mat(teinte(c, r.choice([.92, 1, 1.05])), .5, coat=.15), .035); [bille(X(px + u, MUR), MUR - .055, Z(v, MUR), .014, ACIER()) for u in (-84, 84) for v in (y0 + 13, y1 - 13) if y0]
    for a, b, w, h in trous:                             # panneaux découpés autour des hublots
        ga, dr = math.floor((a - 1) / 200) * 200, math.ceil((a + w + 1) / 200) * 200; ha, ba = [v for v in (0, 103, 303, 503) if v < b][-1], [v for v in (103, 303, 503, 719) if v > b + h][0]
        for x0, y0, x1, y1 in ((ga, ha, a, ba), (a + w, ha, dr, ba), (a, ha, a + w, b), (a, b + h, a + w, ba)):
            if x1 - x0 > 8 and y1 - y0 > 8: rect(x0 + 2, y0 + 3, x1 - x0 - 4, y1 - y0 - 6, MUR - .05, .08, mat(teinte(c, .95), .5, coat=.15), .02)
    bloc(0, 4.6, -.12, 14, 6.2, .08, mat('#10141a', .9), 0)
    for i in range(-7, 7):
        for j in range(6): bloc((i + .5) * .85, 2.4 + j * .87, -.03, .83, .85, .06, mat(teinte('#4a5464', r.choice([.9, 1, 1.08])), .45, .3), .02, seg=2)
    bloc(0, MUR - .1, .07, 14, .12, .14, mat('#e08a3a', .5), .02)
def neon(x, y, w, d, c='#bfeaff', k=9, h=8): rect(x, y, w, h, d, .03, mat(c, .4, emi=k), .008)
def ecran(x, y, w, h, d, c='#04170f', k=.0): rect(x - 7, y - 7, w + 14, h + 14, d + .012, .06, NOIR(), .025); rect(x, y, w, h, d, .02, mat(c, .15, coat=.6), .008)
def vis(x, y, d, r=6): cyl(X(x, d), d - .008, Z(y, d), r * d / F, .02, ACIER(), rot=(math.pi / 2, 0, 0), bev=.004, v=16)
def cadre_rond(x, y, w, h, ry, d, ep, m, ra=.05):       # contour arrondi épais, le long d'un rectangle aux coins ronds
    pts = []
    for cx, cy, a0 in ((x + w - ry, y + ry, -90), (x + w - ry, y + h - ry, 0), (x + ry, y + h - ry, 90), (x + ry, y + ry, 180)):
        for k in range(7): a = math.radians(a0 + k * 15); pts.append((X(cx + ry * math.cos(a), d), d, Z(cy + ry * math.sin(a), d)))
    o = fil(pts, ra, m, True); [setattr(p, 'handle_left_type', 'VECTOR') or setattr(p, 'handle_right_type', 'VECTOR') for p in o.data.splines[0].bezier_points]; return o
def coins(x, y, w, h, ry, d, m, ep=.05, bev=.02):       # plaque aux coins ronds
    pts = []
    for cx, cy, a0 in ((x + w - ry, y + ry, -90), (x + w - ry, y + h - ry, 0), (x + ry, y + h - ry, 90), (x + ry, y + ry, 180)):
        for k in range(9): a = math.radians(a0 + k * 11.25); pts.append((cx + ry * math.cos(a), cy + ry * math.sin(a)))
    return prisme(pts, d, ep, m, bev)
def poste(e):                                            # la baie vitrée reste transparente : l'espace est animé par le jeu
    cloison(trous=[(312, 122, 536, 316)]); d = MUR; g = mat('#8d98a8', .35, .7); cadre_rond(300, 110, 560, 340, 44, d - .05, 0, g, .075); cadre_rond(316, 126, 528, 308, 32, d - .02, 0, NOIR(), .025)
    [vis(x, y, d - .13, 5) for x in range(350, 860, 92) for y in (110, 450)]; [vis(x, y, d - .13, 5) for x in (300, 860) for y in (190, 280, 370)]
    neon(0, 44, 1600, d - .12, '#7fdcff', 6)
    ya = d - .16; coins(912, 166, 96, 98, 14, ya, mat('#3d4858', .4, .5), .12); R = (math.pi / 2, 0, 0); tore(X(960, ya), ya - .01, Z(213, ya), 34 * ya / F, .018, NOIR(), R); bille(X(960, ya), ya, Z(213, ya), 1, mat('#d8902c', .25, coat=.6), (31 * ya / F, .07, 31 * ya / F)); [vis(x, y, ya, 4) for x in (922, 998) for y in (176, 254)]
    ds = MUR - .28; coins(1090, 150, 340, 640 - 88, 30, ds, mat('#7f8b9c', .4, .55), .25, .03)   # le sas
    for i in range(12): prisme([(1112 + i * 24.6, 194), (1112 + i * 24.6 + 12, 194), (1112 + i * 24.6 + 24.6, 168), (1112 + i * 24.6 + 12.6, 168)], ds - .012, .02, mat('#e8b92a' if i % 1 == 0 else '#15161a', .5), .002)
    rect(1112, 168, 296, 26, ds - .004, .01, mat('#15161a', .6), .002); k = ds / F; x, z = X(1260, ds), Z(470, ds)
    cyl(x, ds - .02, z, 152 * k, .1, mat('#aeb8c6', .32, .75), rot=R, bev=.03, v=64); tore(x, ds - .075, z, 132 * k, .022, mat('#5d6878', .4, .7), R); [cyl(x + 143 * k * math.cos(a), ds - .075, z + 143 * k * math.sin(a), .02, .03, NOIR(), rot=R, bev=.005, v=20) for a in [i * math.tau / 12 for i in range(12)]]
    cyl(x, ds - .1, z, 20 * k, .1, NOIR(), rot=R); bille(X(1260, ds), ds, Z(250, ds), 14 * k, mat('#a81d1d', .25, coat=.6)); tore(X(1260, ds), ds, Z(250, ds), 18 * k, .01, NOIR(), R); ecran(1200, 652, 120, 44, ds - .03)
    dc = PROF(900); f = 3.4; hb = Z(620, f); fo = PROF(520, hb)   # pupitre incliné
    def plan(px, py):                                    # point du plan incliné du pupitre vu en (px, py)
        t = (py - 520) / 200; dd = 4.6 - 1.0 * t; return dd
    prisme([(230, 720), (930, 720), (930, 905), (230, 905)], 3.6, .8, mat('#59657a', .45, .4), .02); m = mat('#77849a', .42, .4)
    vs = [(X(270, 4.6), 4.6, Z(520, 4.6)), (X(890, 4.6), 4.6, Z(520, 4.6)), (X(930, 3.6), 3.6, Z(720, 3.6)), (X(230, 3.6), 3.6, Z(720, 3.6))]
    def dalle(b): v = [b.verts.new(p) for p in vs]; q = b.faces.new(v); w = bmesh.ops.extrude_face_region(b, geom=[q]); bmesh.ops.translate(b, vec=(0, .1, -.12), verts=[y for y in w['geom'] if isinstance(y, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(b, faces=b.faces)
    pose(objet(dalle, (0, 0, 0)), m, False); neon(236, 716, 688, 3.58, '#7fdcff', 5, 5)
    def pd(y): return 1 / (1 / 4.6 + (1 / 3.6 - 1 / 4.6) * (y - 520) / 200)
    def pose_plan(x, y, w, h, mm, e2=.03, bev=.01):     # boîte couchée sur le pupitre
        q = []
        for (a, b2) in ((x, y), (x + w, y), (x + w, y + h), (x, y + h)): dd = pd(b2) - .004; q.append((X(a, dd), dd, Z(b2, dd)))
        n = (Vector(q[1]) - Vector(q[0])).cross(Vector(q[3]) - Vector(q[0])).normalized(); n = -n if n.y > 0 else n
        def f2(b): v = [b.verts.new(Vector(p) + n * e2) for p in q]; c = b.faces.new(v); w2 = bmesh.ops.extrude_face_region(b, geom=[c]); bmesh.ops.translate(b, vec=-n * (e2 + .01), verts=[u for u in w2['geom'] if isinstance(u, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(b, faces=b.faces)
        o = objet(f2, (0, 0, 0)); kk = o.modifiers.new('b', 'BEVEL'); kk.width = bev; kk.segments = 3; kk.harden_normals = True; return pose(o, mm)
    pose_plan(288, 542, 234, 162, NOIR(), .035, .02); pose_plan(296, 550, 218, 146, mat('#04170f', .2, coat=.5), .04, .004)
    pose_plan(708, 566, 154, 150, NOIR(), .035, .02); pose_plan(720, 576, 130, 24, mat('#04170f', .2, coat=.5), .04, .004); [pose_plan(722 + a * 44, 608 + b * 26, 38, 21, mat('#c3ccd8', .45, coat=.2), .055, .008) for a in range(3) for b in range(4)]
    [pose_plan(548 + a * 28, 622 + b * 28, 20, 16, mat('#2a3342', .3, coat=.5), .05, .008) for a in range(5) for b in range(3)]
    dd = pd(566); z = Z(562, dd); tour(X(615, dd), dd + .02, z - .06, [(0, 0), (.2, 0), (.2, .05), (.17, .075), (.13, .075), (.12, .05), (0, .05)], NOIR()); tore(X(615, dd), dd + .02, z + .02, .145, .012, mat('#9cf0ff', .4, emi=6))
    dm = MUR - .22; coins(40, 570, 210, 140, 10, dm, mat('#66738a', .45, .4), .16); rect(52, 580, 186, 14, dm - .008, .01, mat('#e8b92a', .5), .002)   # panneau de maintenance
    [rect(62 + a * 36, 606 + b * 24, 28, 18, dm - .015, .02, mat('#ffb347', .4, emi=2.2) if e == 'soude' or (b * 5 + a) % 3 == 0 else mat('#1a1f28', .4), .004) for a in range(5) for b in range(4)]
    ciel('#8fb0d8', .45); aire((-1, 2.2, 3.5), (-.6, 7, 1.2), 3.2, 150, '#cfe6ff'); aire((3.4, 1.8, 3.4), (2.4, 7, .8), 2, 80, '#e2eeff'); point((X(1260, ds), 5.8, Z(250, 5.8)), 6, '#ff5a4a')
def machines(e):
    cloison('#8b96a6'); d = MUR
    for k in range(3): y = d - .3 - k * .03; cyl(0, y, Z(62 + k * 27, y), .05, 14, mat(('#c9763f', '#aab4c2', '#4f9aa8')[k], .35, .7), rot=(0, math.pi / 2, 0)); [cyl(X(x + k * 40, y), y, Z(62 + k * 27, y), .066, .09, ACIER(), rot=(0, math.pi / 2, 0)) for x in range(-20, 1640, 240)]
    y = d - .3; cyl(X(1490, y), y, (Z(120, y)) / 2, .085, Z(120, y), mat('#c9763f', .35, .7)); [cyl(X(1490, y), y, q, .11, .08, ACIER()) for q in (.5, 1.5, 2.4)]
    q = d - .2; coins(140, 200, 260, 360, 10, q, mat('#7f8a99', .4, .5), .16, .02); [vis(x, z, q, 5) for x in (154, 386) for z in (214, 546)]   # disjoncteurs
    for r in range(4):
        for k in range(4):
            on = LUM or [1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1, 0][r * 4 + k]; x, yy = 175 + k * 55, 240 + r * 75; rect(x, yy, 34, 50, q - .015, .03, NOIR(), .008); rect(x + 6, yy + (5 if on else 25), 22, 20, q - .06, .06, mat('#e8ebf0', .35, coat=.3), .01); bille(X(x + 17, q), q - .01, Z(yy + 60, q), .02, mat('#4dff88' if on else '#ff4d4d', .3, emi=3 if LUM or r % 2 else 1.5))
    coins(480, 200, 360, 300, 10, q, mat('#4a5566', .4, .5), .16, .02); rect(496, 212, 328, 18, q - .01, .02, mat('#e8b92a', .5), .003); rect(498, 240, 324, 246, q - .008, .012, mat('#1a1f27', .6), .004)   # boîte de jonction
    for i, c in enumerate(('#ff5a5a', '#5ad1ff', '#ffd24a', '#6dff9a')):
        P = lambda u, v, a=0: (X(u, q), q - .05 - a, Z(v, q)); fil([P(510, 262 + i * 55), P(590, 250 + i * 57, .03), P(700, 300 + i * 38, .06), P(810, 272 + i * 52)], .021, mat(c, .4, coat=.3, emi=1.2 if e == 'courant' else 0) if e == 'courant' else mat(teinte(c, .62), .45, coat=.3)); [rect(u - 12, v - 11, 24, 22, q - .055, .05, ACIER(), .006) for u, v in ((510, 262 + i * 55), (810, 272 + i * 52))]
    coins(890, 140, 520, 320, 8, q + .05, mat('#8e98a6', .35, .7), .1, .015); rect(900, 150, 500, 300, q + .04, .02, mat('#f4f6f8', .25, coat=.5), .003); rect(1080, 452, 160, 10, q - .02, .1, ACIER(), .004); [cyl(X(1110 + i * 34, q), q - .03, Z(446, q), .012, .12, mat(c, .4), rot=(0, math.pi / 2, 0)) for i, c in enumerate(('#c0392b', '#2b4fa8', '#2f8f4f'))]
    f = PROF(805); g = f / F; b = mat('#e6ebf1', .35, coat=.3); rect(1150, 480, 250, 325, f + .3, .4, b, .03); [rect(x, 499, w, 252, f, .34, b, .004) for x, w in ((1150, 20), (1380, 20))]; rect(1150, 480, 250, 20, f, .34, b, .004); rect(1150, 750, 250, 55, f, .34, b, .004); rect(1170, 500, 210, 250, f + .27, .02, mat('#9fd4ea', .5, emi=.35), 0)   # armoire
    for s in range(3):
        rect(1170, 570 + s * 70, 210, 5, f + .02, .26, ACIER(), .003)
        for k in range(6): c = ('#ff7a7a', '#7affb0', '#7ac8ff', '#ffe07a')[(k + s) % 4]; w = f + .14; xx = X(1194 + k * 33, w); zz = Z(570 + s * 70, f + .02) + .005; cyl(xx, w, zz + .055, .024, .11, mat(c, .15, emi=.5, coat=.6)); cyl(xx, w, zz + .125, .018, .035, NOIR())
    if e != 'ouvert': rect(1172, 502, 206, 246, f + .005, .008, mat('#d8f2ff', .08, alpha=.16, coat=1), 0)
    else: o = groupe(lambda: (rect(1380, 502, 206, 246, f - .01, .008, mat('#d8f2ff', .08, alpha=.2, coat=1), 0), [rect(1380 + u, 502, w, h, f - .02, .02, b, .004) for u, w, h in ((0, 206, 8), (198, 8, 246))])); tourne(o, X(1380, f), f, 1, 'Z', -1.1)
    rect(1330, 758, 50, 34, f - .012, .02, NOIR(), .006); bille(X(1355, f), f - .015, Z(775, f), .018, mat('#4dff88' if e == 'ouvert' else '#ff4d4d', .3, emi=5)); [rect(1352, 0, 0, 0, f, 0, b)] if False else None
    ft = PROF(812); r = mat('#c03a2e', .35, coat=.4); rect(470, 744, 200, 68, ft, .28, r, .025); rect(466, 724, 208, 24, ft - .01, .3, mat('#a52d24', .35, coat=.4), .02); [rect(x, 738, 16, 20, ft - .03, .03, ACIER(), .005) for x in (505, 620)]; u = ft + .13; fil([(X(530, u), u, Z(728, u)), (X(532, u), u, Z(704, u)), (X(570, u), u, Z(698, u)), (X(608, u), u, Z(704, u)), (X(610, u), u, Z(728, u))], .014, NOIR()); [cyl(X(570, ft), ft + .1, 0, .001, .001, r)] if False else None
    fp = MUR - .5; rect(60, 610, 360, 112, fp, .45, mat('#8b96a8', .4, .5), .02)   # pièces de rechange
    [(rect(74 + k * 112, 624, 104, 84, fp - .02, .04, mat('#a7b1c0', .38, .5), .012), rect(104 + k * 112, 660, 44, 9, fp - .06, .03, NOIR(), .006), rect(100 + k * 112, 636, 52, 14, fp - .028, .01, mat('#f2ead0', .7), .001)) for k in range(3)]
    lum = e == 'lum' or e.endswith('lum')
    [rect(x - 140, 116, 280, 12, d - .42, .1, mat('#e8f6ff', .4, emi=14 if LUM else .25), .01) for x in (300, 800, 1300)]
    if LUM: ciel('#b8d0ea', .5); aire((-2, 2, 3.6), (-2, 7, 1), 3, 140, '#e4f2ff'); aire((2.4, 2, 3.6), (2.4, 7, 1), 3, 140, '#e4f2ff')
    else: ciel('#7a88b8', .3); aire((-1.5, 1.8, 3.4), (-1, 7, 1.2), 3, 60, '#a9bfe8'); point((2.6, 4.5, 2.9), 30, '#ff5a4a', .2); point((-2.8, 4.8, 2.9), 26, '#ff5a4a', .2)
LUM = False
def machines_lum(e):
    global LUM
    LUM = True; machines(e); LUM = False
def quartiers(e):                                       # hublot transparent : les étoiles défilent
    cloison('#cfd8e4', trous=[(574, 484, 192, 132)]); d = MUR; R = (math.pi / 2, 0, 0)
    q = d - .55; b = mat('#eef2f7', .3, coat=.5); coins(100, 200, 330, 440, 140, q, b, .5, .05); cadre_rond(136, 236, 258, 368, 112, q - .01, 0, mat('#8d98a8', .3, .8), .035); coins(142, 242, 246, 356, 108, q - .012, mat('#3f9fcf', .2, emi=.7, coat=1), .03, .01)   # capsule
    r = random.Random(3); gi = mat('#e9f8ff', .6, emi=.4); [bille(X(150 + r.random() * 230, q), q - .02, Z(262 + r.random() ** .6 * 320, q), 1, gi, (.012 + r.random() * .03, .012, .012 + r.random() * .03)) for i in range(46)]; k = q / F
    bille(X(265, q), q - .01, Z(560, q), 1, mat('#8fd0ee', .7, emi=.5), (.36, .03, .11)); bille(X(265, q), q - .012, Z(350, q), 1, mat('#bfe8fa', .7, emi=.6), (.17, .03, .1))
    rect(120, 632, 290, 104, q - .02, .5, mat('#8b96a8', .4, .4), .03); ox = 0 if e == 'tiroir' else .16
    if ox: rect(150, 656, 230, 62, q - .03, .02, mat('#0a0d12', .9), 0)
    dt = q - .04 - ox; rect(150, 656 + (10 if ox else 0), 230, 62, dt, .06, mat('#c3ccd8', .35, .3), .015); rect(240, 682 + (10 if ox else 0), 50, 9, dt - .04, .03, NOIR(), .006)
    if ox: cyl(X(230, q), q - .1, Z(655, q), .035, .32, mat('#e8b92a', .4, coat=.3), rot=(0, math.pi / 2, 0)); cyl(X(275, q), q - .1, Z(655, q), .05, .09, NOIR(), rot=(0, math.pi / 2, 0))
    y = d - .1; rect(510, 150, 380, 260, y, .06, mat('#3f4a5a', .6), .02); pc = (('#f2c9a0', '#3a2a1c', '#5a7fa0'), ('#8a5a3a', '#17120d', '#c98a4a'), ('#f0d0b0', '#b5562e', '#5aa07a'), ('#d9a77a', '#1f1a16', '#b0607f'), ('#e8c8a0', '#5a3a22', '#7a5aa0'), ('#f2d0b0', '#d9b060', '#a8a050'))
    for i, (s, h, f) in enumerate(pc):
        x, yy = 530 + (i % 3) * 120, 168 + (i // 3) * 118; w = y - .012; kk = w / F
        def ph():
            rect(x, yy, 100, 104, w, .008, mat('#f7f3e8', .6), .002); rect(x + 8, yy + 8, 84, 74, w - .003, .004, mat(f, .6), 0); c = lambda u, v, rx, rz, m, a=.01: bille(X(x + u, w), w - a, Z(yy + v, w), 1, m, (rx * kk, .012, rz * kk))
            c(50, 34, 20, 21, mat(h, .7), .008); c(50, 38, 15.5, 17, mat(s, .6), .014); c(50, 24, 16, 8, mat(h, .7), .02); prisme([(x + 22, yy + 82), (x + 28, yy + 64), (x + 42, yy + 57), (x + 58, yy + 57), (x + 72, yy + 64), (x + 78, yy + 82)], w - .016, .01, mat('#e9edf2', .6), .003); [c(50 + u, 38, 2, 2.6, mat('#241a14', .4), .026) for u in (-6, 6)]; fil([(X(x + 44, w), w - .028, Z(yy + 46, w)), (X(x + 50, w), w - .029, Z(yy + 48.5, w)), (X(x + 56, w), w - .028, Z(yy + 46, w))], .0028, mat('#9c4a3a', .6)); cyl(X(x + 50, w), w - .02, Z(yy + 1, w), .02, .03, mat('#d33a2c', .3, coat=.5), rot=R)
        tourne(groupe(ph), X(x + 50, w), w, Z(yy + 50, w), 'Y', (-.05, .04, .02, .05, -.03, -.05)[i])
    cadre_rond(560, 470, 220, 160, 60, d - .05, 0, mat('#8d98a8', .3, .8), .07); [vis(x, z, d - .13, 5) for x in (620, 670, 720) for z in (470, 630)]
    f = PROF(745); g = mat('#8f9bad', .4, .45); ou = 'ouvert' in e     # casier SATO
    if ou:
        rect(960, 186, 240, 558, f + .4, .05, mat('#3a4452', .6), .01); [rect(x, 186, 12, 558, f, .42, g, .008) for x in (960, 1188)]; [rect(960, z, 240, 12, f, .42, g, .008) for z in (186, 732)]; rect(972, 330, 216, 8, f + .02, .38, g, .004); rect(972, 600, 216, 8, f + .02, .38, g, .004)
        for i, c in enumerate(('#e9edf2', '#e08a3a')): xx = X(1040 + i * 75, f + .2); cyl(xx, f + .2, Z(470, f + .2), .13, 1.0, mat(c, .85, bump=.2), .1); bille(xx, f + .2, Z(400, f + .2), 1, mat(c, .85, bump=.2), (.15, .1, .1)); [fil([(xx + v * .11, f + .16, Z(400, f + .2)), (xx + v * .16, f + .12, Z(480, f + .2)), (xx + v * .13, f + .1, Z(545, f + .2))], .045, mat(teinte(c, .9), .85, bump=.2)) for v in (-1, 1)]; cyl(xx, f + .2, Z(356, f + .2), .008, .16, ACIER())
        [livre(X(1000 + i * 17, f + .1), f + .15, Z(330, f + .02) + .0, .055, .18, .26 + (i % 2) * .04, c) for i, c in enumerate(('#c0504a', '#4a7ab8', '#d9a441', '#4f9a6a'))]; bille(X(1140, f + .1), f + .15, Z(330, f + .02) + .12, .12, mat('#e9edf2', .3, coat=.5)); bille(X(1140, f + .1), f + .08, Z(330, f + .02) + .12, 1, mat('#2a4a7a', .1, coat=1), (.085, .07, .07)); rect(1010, 566, 130, 34, f + .06, .24, mat('#f2ead0', .7), .01)
        o = groupe(lambda: (rect(960, 186, 240, 558, f - .04, .04, g, .012), [rect(1010, 220 + i * 14, 140, 6, f - .045, .01, NOIR(), .002) for i in range(6)])); tourne(o, X(960, f), f, 1, 'Z', -1.95)
    else:
        rect(960, 186, 240, 558, f, .45, g, .02); rect(972, 198, 216, 534, f - .02, .03, mat('#a3aebe', .38, .45), .012); [rect(1010, 220 + i * 14, 140, 7, f - .026, .01, NOIR(), .003) for i in range(6)]; ecran(1020, 402, 120, 56, f - .03); rect(1160, 480, 12, 60, f - .06, .03, ACIER(), .008)
    rect(1030, 150, 100, 26, MUR - .1, .03, mat('#1d2632', .4), .006)
    w = MUR - .75; rect(1200, 470, 400, 90, w, .74, mat('#8b96a8', .4, .4), .03); rect(1206, 440, 394, 40, w - .02, .72, mat('#eef0f4', .8, bump=.1), .06); rect(1290, 418, 310, 48, w - .05, .76, mat('#4f78b8', .85, bump=.2), .08); bille(X(1250, w), w + .25, Z(432, w), 1, mat('#ffffff', .85, bump=.12), (.2, .24, .09)); [rect(x, 410, 16, 60, w - .075, .8, mat('#e08a3a', .7), .008) for x in (1330, 1470)]   # couchette
    t = PROF(765); rect(1240, 720, 240, 14, t, .5, mat('#d5dbe4', .4, coat=.2), .012); [rect(x, 734, 12, 31, t + .1, .06, ACIER(), .004) for x in (1262, 1446)]; ti = t + .14; coins(1262, 604, 196, 116, 12, ti, NOIR(), .05, .01); rect(1272, 612, 176, 100, ti - .004, .006, mat('#0a0d12', .15, coat=.8), .002); [rect(1280 + (i % 2) * 85, 616 + (i // 2) * 48, 75, 42, ti - .012, .01, mat(teinte(c, .5), .3, coat=.4), .005) for i, c in enumerate(('#ff5a5a', '#5ad1ff', '#ffd24a', '#6dff9a'))]; rect(1330, 706, 60, 14, ti + .04, .16, ACIER(), .005)
    neon(0, 40, 1600, d - .1, '#bfeaff', 6); ciel('#9fbce0', .5); aire((-1.6, 2, 3.6), (-1, 7, 1), 3, 135, '#dcecff'); aire((2.8, 1.8, 3.4), (2.2, 7, .8), 2.4, 90, '#ffe9d0'); point((X(265, 5.5), 5.2, Z(420, 5.5)), 10, '#7fdcff', .3)
def nounours():                                         # découpe animée : l'ours qui flotte
    d = 5.0; k = d / F; p = mat('#b5793f', .9, bump=.5, ech=1.3); c = mat('#e0b07a', .9, bump=.4); P = lambda x, y, a=0: (X(1390 + x, d), d - a, Z(300 + y, d)); B = lambda x, y, a, rx, ry, rz, m=p: bille(*P(x, y, a), 1, m, (rx * k, ry * k, rz * k))
    B(0, 0, 0, 24, 22, 22); [B(s * 19, -18, 0, 10, 6, 10) for s in (-1, 1)]; [B(s * 19, -18, .015, 6, 4, 6, c) for s in (-1, 1)]; B(0, 7, .055, 11, 9, 8, c); B(0, 3, .085, 4, 3, 3, mat('#2a1a0a', .3)); [B(s * 9, -4, .06, 3, 3, 3.4, mat('#1a100a', .15, coat=1)) for s in (-1, 1)]; B(0, 40, 0, 20, 17, 23); B(0, 42, .04, 12, 7, 15, c); [B(s * 22, 32, .02, 8, 8, 14) for s in (-1, 1)]; [B(s * 13, 62, .03, 9, 11, 11) for s in (-1, 1)]
    bloc(X(1390, d), d - .06, Z(320, d), .09, .02, .035, mat('#d8453a', .6), .012); ciel('#b8cce8', .8); aire((X(1390, d) - 1, 3, 3.4), (X(1390, d), d, Z(320, d)), 1.5, 45, '#ffffff'); return (1330, 250, 120, 130)

# travail -> (construction, état, zone découpée ou None pour l'image entière)
T = {}
for n, (f, z) in {'classA': (classeA, {'': None, 'eclair': None, 'tiroir': (180, 700, 440, 200)}),
                  'classB': (classeB, {'': None, 'livres': (232, 428, 256, 122), 'secret': (232, 428, 256, 122)}),
                  'classC': (classeC, {'': None, 'lum': None, 'casier': (50, 170, 340, 640), 'casier-lum': (50, 170, 340, 640), 'poche': (1024, 340, 100, 150), 'poche-lum': (1024, 340, 100, 150)}),
                  "shipA": (navire, {"": None}), "shipB": (cabine, {"": None, "boite": (1420, 270, 170, 150), "tiroir": (700, 660, 380, 170)}), "shipC": (pont, {"": None, "flotteur": (1290, 285, 130, 110)}),
                  'templeA': (temple_salle, {'': None, 'torche': (455, 265, 130, 230), 'croc': (1130, 290, 340, 364), 'equilibre': (1130, 290, 340, 364), 'croc-equilibre': (1130, 290, 340, 364)}),
                  'templeB': (temple_galerie, {'': None, 'niche': (700, 90, 200, 180), 'vide': (700, 90, 200, 180), 'eau': (480, 660, 640, 190)}),
                  'templeC': (temple_crypte, {'': None, 'ouvert': (500, 480, 780, 330), 'hanoi': (570, 180, 460, 200)}),
                  'stationA': (poste, {'': None, 'soude': (30, 560, 230, 160)}),
                  'stationB': (machines, {'': None, 'courant': (470, 190, 380, 320)}),
                  'stationL': (machines_lum, {'': None, 'courant': (470, 190, 380, 320), 'ouvert': (1140, 470, 380, 345)}),
                  'stationC': (quartiers, {'': None, 'tiroir': (110, 620, 310, 125), 'ouvert': None})}.items():
    for e, r in z.items(): T[n + ('-' + e if e else '')] = (f, e, r)
def camera():
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); COL.objects.link(o); o.location = (0, 0, OEIL); o.rotation_euler = (math.pi / 2, 0, 0); c.sensor_width = 36; c.lens = 36 * F / LAR; c.shift_y = -(HAU / 2 - HOR) / LAR; c.clip_end = 100; S.camera = o
OUT = os.path.abspath(OUT); os.makedirs(OUT, exist_ok=True)
for job in JOBS:
    t0 = time.time(); raz(); decoupe = job.endswith('-lampe'); zone = None
    if decoupe: zone = {'classA': lampe, 'shipA': lanterne, 'stationC': nounours}[job[:-6]]()
    else: f, e, zone = T[job]; f(e)
    camera(); r = S.render; r.engine = 'CYCLES'; c = S.cycles; c.device = 'CPU'; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 5; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.transparent_max_bounces = 6; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4
    k = ECH * (.5 if job.endswith('eclair') else 1); r.resolution_x, r.resolution_y, r.resolution_percentage = LAR, HAU, int(100 * k); alpha = decoupe or job in ('classA', 'shipA', 'stationA') or job.startswith('stationC'); r.film_transparent = alpha   # les vitres restent vides : le jeu y dessine la pluie
    S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Punchy'; S.view_settings.exposure = 1.7 if job.startswith('templeC') else .6 if 'lum' in job else 1.0
    r.image_settings.file_format = 'WEBP'; r.image_settings.color_mode = 'RGBA' if alpha else 'RGB'; r.image_settings.quality = 88
    if zone: x, y, w, h = zone; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x = x / LAR, (x + w) / LAR; r.border_min_y, r.border_max_y = 1 - (y + h) / HAU, 1 - y / HAU
    r.threads_mode = 'FIXED'; r.threads = 4; r.filepath = os.path.join(OUT, job + '.webp'); bpy.ops.render.render(write_still=True); print('FAIT', job, round(time.time() - t0), 's', flush=True)
