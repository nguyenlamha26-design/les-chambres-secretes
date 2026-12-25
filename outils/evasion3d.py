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

# ------------------------------------------------------------ L'emblème volé : bureau, rue sous la neige, boutique
DEB = (math.pi / 2, 0, 0)
def pion(x, y, z, k, m): return tour(x, y, z, [(0, 0), (.3 * k, 0), (.32 * k, .1 * k), (.24 * k, .18 * k), (.13 * k, .32 * k), (.1 * k, .6 * k), (.2 * k, .66 * k), (.1 * k, .7 * k), (.17 * k, .78 * k), (.2 * k, .9 * k), (.15 * k, 1.03 * k), (0, 1.08 * k)], m)
def de(x, y, z, k, c='#d2382f', rot=0):                   # dé à jouer, points sur la face avant et le dessus
    def f():
        bloc(0, 0, 0, k, k, k, mat(c, .3, coat=.6), k * .16, seg=5); w = mat('#fffaf0', .4)
        [cyl(a * k * .25, -k * .5, b * k * .25, k * .085, .006, w, rot=DEB, bev=0) for a, b in ((-1, -1), (1, 1), (0, 0), (-1, 1), (1, -1))]; [cyl(a * k * .22, b * k * .22, k * .5, k * .085, .006, w, bev=0) for a, b in ((-1, -1), (1, 1))]
    g = groupe(f); tourne(g, 0, 0, 0, 'Z', rot); bouge(g, x, y, z); return g
def bouge(g, x, y, z):
    from mathutils import Matrix
    bpy.context.view_layer.update()
    for o in g: o.matrix_world = Matrix.Translation((x, y, z)) @ o.matrix_world
def grossit(g, k):
    from mathutils import Matrix
    bpy.context.view_layer.update()
    for o in g: o.matrix_world = Matrix.Scale(k, 4) @ o.matrix_world
def croissant(x, y, z, k, c='#d58a3a'):
    for i in range(-4, 5):
        a = i * .33; r = k * (.3 - .042 * abs(i)); bille(x + math.sin(a) * k * .62, y - .02 * (4 - abs(i)) * k, z + math.cos(a) * k * .5 - k * .3, r, mat(teinte(c, 1 - .05 * (i % 2)), .45, bump=.08, coat=.35), (.62, .9, 1), (0, a, 0))
def fleur(x, y, z, k, c):
    [bille(x + math.cos(a) * k * .55, y, z + math.sin(a) * k * .55, k * .45, mat(c, .6, sub=.15), (1, .45, 1)) for a in [i * math.tau / 6 for i in range(6)]]; bille(x, y - k * .16, z, k * .34, mat('#f5c33b', .6))
def neige(): return mat('#eef4ff', .75, bump=.25, sub=.12, ech=.5)

def bureau(e):                                            # la fenêtre reste transparente : la ville et le phare sont animés par le jeu
    d = MUR; h = .78; f = 1600 * (OEIL - h) / 232; N = bois('#6d4226'); N2 = bois('#8a5834')
    mur('#41695f', [(100, 120, 360, 330)]); plancher('#8a5c38'); lambris('#5d3a24', 520)
    b = bois('#7a4a2a', 'z'); bh = bois('#7a4a2a'); [rect(x, 104, 18, 362, d - .07, .2, b) for x in (86, 456)]; rect(86, 102, 388, 20, d - .07, .2, bh); rect(70, 448, 420, 20, d - .24, .34, bh, .025); rect(274, 120, 12, 330, d - .02, .06, b, .01)
    rect(94, 104, 372, 22, d - .16, .09, mat('#d9c7a0', .6), .01); [rect(98, 128 + i * 7, 364, 4, d - .13, .05, mat('#d9c7a0', .55), .002) for i in range(5)]   # store relevé
    rect(556, 104, 330, 176, d - .06, .06, bois('#9a6a3a'), .015); rect(570, 118, 302, 148, d - .065, .02, mat('#6fa8c4', .7), .002); y = d - .075   # carte du fleuve
    prisme([(570, 118), (872, 118), (872, 150), (810, 172), (748, 176), (700, 200), (640, 214), (570, 236)], y, .01, mat('#d8cf9a', .8), .002); prisme([(570, 266), (872, 266), (872, 214), (820, 226), (760, 230), (700, 246), (640, 252), (570, 260)], y, .01, mat('#cdbf86', .8), .002)
    [bille(X(p, y), y - .01, Z(q, y), .02, mat(c, .3, coat=.6)) for p, q, c in ((720, 246, '#d2382f'), (800, 230, '#f0c23a'), (642, 212, '#3b78c8'))]
    cx, cz = X(1055, d), Z(190, d); cyl(cx, d - .05, cz, .27, .09, bois('#4a2c18'), rot=DEB, bev=.03, v=64); cyl(cx, d - .1, cz, .22, .012, mat('#fbf3dc', .6), rot=DEB, bev=0, v=64); tore(cx, d - .1, cz, .235, .014, LAITON(), DEB)
    for i in range(12): a = i * math.tau / 12; o = bloc(cx + math.sin(a) * .185, d - .108, cz + math.cos(a) * .185, .01, .004, .04, mat('#2a2130', .5), 0); o.rotation_euler = (0, a, 0)
    rect(1196, 136, 338, 308, d - .07, .08, bois('#8a5834'), .02); rect(1212, 152, 306, 276, d - .08, .03, mat('#c79a62', .95, bump=.5, ech=2), .004); y = d - .1   # tableau d'enquête
    for p, q, w, a, c, peau, veste in ((1240, 170, 80, 100, '#f6f1e2', '#e0ad82', '#3b5f8a'), (1360, 180, 70, 90, '#dfe9f4', '#c98f62', '#7a3d3d'), (1440, 260, 70, 90, '#f6f1e2', '#edc39c', '#4c7a56')):
        rect(p, q, w, a, y, .008, mat(c, .7), .002); rect(p + 6, q + 8, w - 12, a - 24, y - .004, .006, mat('#8fa3b5', .8), .001); u = X(p + w / 2, y); bille(u, y - .008, Z(q + 34, y), .062, mat(peau, .6), (1, .25, 1.15)); bille(u, y - .004, Z(q + 25, y), .066, mat('#3a2418', .8), (1.02, .25, .8)); bille(u, y - .008, Z(q + a - 24, y), .1, mat(veste, .8), (1.1, .15, .55)); rect(p + 5, q + a - 17, w - 10, 14, y - .012, .01, mat(c, .7), .001); bille(X(p + w / 2, y), y - .03, Z(q + 5, y), .022, mat('#d2382f', .25, coat=.7))
    rect(1250, 300, 160, 120, y, .008, mat('#fdfbf2', .75), .002); [bille(X(p, y), y - .02, Z(304, y), .02, mat('#3b78c8', .25, coat=.7)) for p in (1262, 1398)]
    q = y - .035; P = lambda a, b: (X(a, q), q, Z(b, q)); [barre(P(*u), P(*v), .005, mat('#c4303a', .8)) for u, v in (((1280, 175), (1395, 185)), ((1395, 185), (1475, 265)), ((1475, 265), (1392, 304)), ((1280, 175), (1268, 304)))]
    q = 7.0; v = mat('#7d8f86', .4, .5); rect(938, 330, 226, 412, q, .45, mat('#6b7d74', .45, .5), .02)      # classeur
    for i in range(3): rect(948, 340 + i * 104, 206, 97, q - .03, .04, v, .012); rect(1012, 392 + i * 104, 78, 12, q - .07, .05, LAITON(), .008); rect(1026, 360 + i * 104, 50, 20, q - .036, .01, mat('#f6f1e2', .7), .002)
    zt = Z(330, q); xx = X(956, q)
    for i, (c, u) in enumerate((('#b8473a', .42), ('#3b5f8a', .42), ('#d1a545', .38), ('#4c7a56', .42), ('#8a5a8c', .4))): bloc(xx + i * .092, q + .2, zt + u / 2, .082, .3, u, mat(c, .5, coat=.15), .008); bloc(xx + i * .092, q + .045, zt + u * .62, .05, .006, .1, mat('#f6f1e2', .7), .001)
    plante(X(1128, q), q + .2, zt, .62, n=18, pot='#d9d2c0')
    bloc(0, (f + 6.95) / 2, h - .04, 1420 * f / F, 6.95 - f, .08, N2, .02); bloc(0, f + .04, h - .115, 1390 * f / F, .06, .07, N, .008); g = f + .05   # plateau du bureau
    P = lambda a, w, b, u, m, o=0, ep=.03, bev=.012: rect(a, b, w, u, g - o, ep, m, bev)
    bas = HOR + F * OEIL / g; Nz = bois('#6d4226', 'z')
    P(158, 22, 650, bas - 650, Nz, 0, 1.5); P(368, 12, 650, bas - 650, Nz, 0, 1.5); P(682, 22, 650, bas - 650, Nz, 0, 1.5); P(1440, 100, 650, bas - 650, Nz, 0, 1.5); P(180, 502, bas - 26, 26, N, .0, 1.4)
    P(380, 302, 652, 24, N2, .01, 1.2); P(380, 302, 680, 110, N2, .02, 1.2); P(380, 302, 794, 60, N2, .02, 1.2); [P(500, 64, y0, 10, LAITON(), .06, .05, .008) for y0 in (728, 818)]; P(392, 278, 690, 90, bois('#7a4a2a'), .024, .01, .003)
    bloc(X(275, g + .5), g + 1.35, .4, 1.0, .03, .8, mat('#2a1a10', .9), 0)
    m = mat('#59636f', .38, .7); s = g + .02
    if e != 'coffre':
        rect(182, 642, 186, 186, s, .7, m, .03); rect(194, 654, 162, 162, s - .025, .05, mat('#6d7986', .34, .75), .02); k = s / F; u, w = X(275, s), Z(735, s); cyl(u, s - .05, w, 44 * k, .06, mat('#2a3038', .4, .6), rot=DEB, v=64); cyl(u, s - .085, w, 40 * k, .02, mat('#e3e7ec', .28, .8), rot=DEB, bev=.004, v=64); cyl(u, s - .12, w, 15 * k, .08, mat('#2a3038', .35, .6), rot=DEB)
        for i in range(20): a = i * math.tau / 20; o = bloc(u + math.sin(a) * 33 * k, s - .097, w + math.cos(a) * 33 * k, .004, .004, .022, mat('#1b2028', .5), 0); o.rotation_euler = (0, a, 0)
        rect(338, 698, 14, 74, s - .09, .05, LAITON(), .012); [rect(188, y0, 12, 30, s - .05, .05, ACIER(), .01) for y0 in (672, 768)]; bloc(u, s - .098, w + 38 * k, .012, .006, .03, mat('#d2382f', .4), 0)
    else:
        T0 = mat('#1c2128', .8); rect(182, 642, 186, 14, s, .7, m, .01); rect(182, 814, 186, 14, s, .7, m, .01); [rect(p, 642, 14, 186, s, .7, m, .01) for p in (182, 354)]; rect(190, 650, 170, 170, s + .6, .05, T0, 0); rect(196, 742, 158, 6, s + .1, .5, ACIER(), .003)
        k = s / F; u = X(276, s); [bloc(u + .02 * (i % 2), s + .3, Z(812, s) + .03 + i * .03, .3, .3, .026, mat(c, .7), .004, .06 * i) for i, c in enumerate(('#d9b46a', '#f6f1e2', '#b8473a'))]; [cyl(u - .1 + i * .1, s + .3, Z(738, s) + .035, .035, .06, LAITON()) for i in range(3)]
        bloc(X(176, s), s - .24, Z(735, s), .06, .5, 162 * k, mat('#6d7986', .34, .75), .015); point((u, s + .12, Z(664, s)), 1.2, '#ffd9a0', .05)
    bloc(.75, 5.9, .008, 3.0, 1.7, .016, mat('#8c3a38', .95, bump=.4), .006); bloc(.75, 5.9, .012, 2.7, 1.42, .016, mat('#c9a469', .95, bump=.4), .006); bloc(.75, 5.9, .015, 2.6, 1.32, .016, mat('#7a3032', .95, bump=.4), .006)
    y = 6.7; rect(560, 300, 330, 230, y, .07, NOIR(), .025, 5); rect(573, 313, 304, 204, y - .006, .02, mat('#05080d', .15, coat=.7), .004); bloc(X(725, y), y + .08, (h + Z(520, y)) / 2, .13, .05, Z(520, y) - h + .1, NOIR(), .015); bloc(X(725, y), y + .02, h + .012, .55, .3, .024, NOIR(), .01); bille(X(725, y), y - .012, Z(524, y), .008, mat('#6dff9a', .3, emi=5))
    y = 6.05; bloc(X(730, y), y, h + .008, 1.0, .66, .016, mat('#2f4a3c', .6, bump=.1, coat=.1), .006); bloc(X(735, y), y, h + .02, .5, .4, .008, mat('#f8f3e6', .8), .002, .05)      # sous-main
    y = 5.3; bloc(X(732, y), y, h + .02, .96, .34, .035, mat('#2b313a', .5), .012); [bloc(X(732, y) - .42 + i * .0646, y + .115 - j * .076, h + .046, .056, .064, .022, mat('#d8dde4' if not (i * 5 + j * 3) % 11 == 0 else '#e39a4a', .5, coat=.1), .006, seg=2) for i in range(14) for j in range(4)]; bille(X(918, y), y, h + .03, 1, mat('#d8dde4', .35, coat=.4), (.05, .08, .035))
    def dossier():
        bloc(0, 0, 0, .74, .035, .46, mat('#dfb462', .75, bump=.05), .006); bloc(-.22, .02, .245, .26, .02, .06, mat('#d3a34e', .75), .006); bloc(.02, .0, .012, .7, .02, .47, mat('#f8f3e6', .8), .003); bloc(0, -.02, -.012, .74, .012, .44, mat('#e8bf70', .75, bump=.05), .006); texte('POLICE', 0, -.03, .04, .13, mat('#a5281f', .7), ep=.002).data.bevel_depth = .001; texte('2047', 0, -.03, -.1, .12, mat('#a5281f', .7), ep=.002).data.bevel_depth = .001
        [bloc(0, -.028, v, .62, .003, .008, mat('#a5281f', .7), 0) for v in (.14, -.17)]; tore(.27, -.02, .2, .03, .005, ACIER(), DEB)
    o = groupe(dossier); tourne(o, 0, 0, 0, 'X', -.62); y = 5.65; bouge(o, X(1070, y), y, h + .2); bloc(X(1070, y), y + .16, h + .06, .6, .24, .12, mat('#7a5a8c', .5, coat=.1), .01); bloc(X(1070, y) + .02, y + .16, h + .14, .56, .24, .04, mat('#3b5f8a', .5, coat=.1), .01)
    y = 5.35; k = y / F; u = X(1322, y); tour(u, y, h, [(0, .004), (20 * k, 0), (23 * k, .012), (23 * k, 48 * k), (21 * k, 48 * k), (21 * k, 40 * k), (0, 40 * k)], mat('#f3ead6', .3, coat=.6)); tore(u + 27 * k, y, h + 25 * k, 13 * k, 3.4 * k, mat('#f3ead6', .3, coat=.6), DEB); cyl(u, y, h + 41 * k, 21 * k, .004, mat('#3a1f10', .15, coat=.6), bev=0); cyl(u, y, h + .006, 36 * k, .012, mat('#8a5a34', .8))
    y = 6.5; k = y / F; u = X(305, y); cyl(u, y, h + .018, .15, .036, LAITON()); cyl(u, y, (h + Z(476, y)) / 2, .014, Z(476, y) - h, LAITON()); bille(u, y, Z(456, y), .022, LAITON())   # lampe de banquier
    def abat(b2): bmesh.ops.create_uvsphere(b2, u_segments=48, v_segments=24, radius=1); bmesh.ops.bisect_plane(b2, geom=b2.verts[:] + b2.edges[:] + b2.faces[:], plane_co=(0, 0, 0), plane_no=(0, 0, -1), clear_outer=True)
    o = objet(abat, (u, y, Z(486, y))); o.scale = (74 * k, 42 * k, 26 * k); pose(o, mat('#1f8a4c', .12, coat=1, emi=.25)); o = tore(u, y, Z(486, y), 1, .03, LAITON()); o.scale = (74 * k, 42 * k, .4); bille(u, y, Z(486, y), 1, mat('#ffe9b8', .3, emi=12), (30 * k, 14 * k, 8 * k))
    q = 5.85; k = q / F; r0 = 60 * k; tour(X(1325, q), q, 0, [(0, .01), (49 * k, 0), (50 * k, .01), (r0, Z(696, q)), (r0 - .012, Z(696, q)), (47 * k, .03), (0, .03)], mat('#77818f', .4, .7)); [tore(X(1325, q), q, Z(v, q), a * k, .009, ACIER()) for v, a in ((697, 60), (790, 51))]
    for i, (a, b2, c) in enumerate(((1298, 692, '#fdf8ea'), (1336, 690, '#f3e6c0'), (1318, 676, '#fdf8ea'), (1356, 694, '#e9eef6'))): o = objet(lambda b3: bmesh.ops.create_icosphere(b3, subdivisions=2, radius=17 * k), (X(a, q), q - .02 * i, Z(b2, q)), (i, i * 2, 0)); random.seed(i); [setattr(v2, 'co', v2.co * (.8 + random.random() * .4)) for v2 in o.data.vertices]; pose(o, mat(c, .85), False)
    ciel('#7288b8', .35); point((u, y - .06, Z(505, y)), 24, '#ffcf8a', .07); aire((-.5, 1.2, 3.7), (.3, 6.6, .9), 3, 120, '#ffdcae'); aire((X(280, 9.5), 9.6, 2.6), (-.8, 5.4, .5), 1.4, 110, '#8fb2ff'); aire((3.6, 2.2, 3.2), (2.2, 7.4, 1.6), 1.6, 55, '#ffd9a8'); point((X(725, 6), 6.1, Z(420, 6)), 5, '#8fc0ff', .2); point((X(1180, 5.2), 5.15, .62), 9, '#ffcf98', .15)

FAC = 9.6
def crepi(c, c2, l=.24, ha=.09):                          # mur de briques, posé en coordonnées du monde (raccords invisibles)
    m = bpy.data.materials.new('b'); m.use_nodes = True; n = m.node_tree.nodes; q = m.node_tree.links; b = n['Principled BSDF']; b.inputs['Roughness'].default_value = .9
    g = n.new('ShaderNodeNewGeometry'); s = n.new('ShaderNodeSeparateXYZ'); u = n.new('ShaderNodeCombineXYZ'); q.new(g.outputs['Position'], s.inputs[0]); q.new(s.outputs[0], u.inputs[0]); q.new(s.outputs[2], u.inputs[1])
    t = n.new('ShaderNodeTexBrick'); q.new(u.outputs[0], t.inputs['Vector']); t.inputs['Color1'].default_value = rgb(c); t.inputs['Color2'].default_value = rgb(c2); t.inputs['Mortar'].default_value = rgb(teinte(c, .55)); t.inputs['Scale'].default_value = 1; t.inputs['Brick Width'].default_value = l; t.inputs['Row Height'].default_value = ha; t.inputs['Mortar Size'].default_value = .008; q.new(t.outputs['Color'], b.inputs['Base Color'])
    p = n.new('ShaderNodeBump'); p.invert = True; p.inputs['Strength'].default_value = .7; p.inputs['Distance'].default_value = .02; q.new(t.outputs['Fac'], p.inputs['Height']); q.new(p.outputs[0], b.inputs['Normal']); return m
def vitrine(x, c='#5a3424'):                              # cadre de la vitrine, le même partout
    b, bz = bois(c), bois(c, 'z'); D = FAC - .1; [rect(x + a, 274, 14, 262, D, .2, bz, .012) for a in (20, 268)]; rect(x + 20, 272, 262, 14, D, .2, b, .012); rect(x + 14, 526, 274, 16, D - .06, .3, b, .015); bloc(X(x + 151, D - .02), D - .02, Z(524, D), 268 * D / F, .24, .05, neige(), .024, seg=4)
def rayons(x):                                            # intérieur éclairé d'une vitrine
    D = FAC + .75; rect(x - 5, 262, 330, 290, D, .05, mat('#e8b878', .8), 0); [bloc(X(x + 151, FAC) + s * 1.0, FAC + .4, 1.4, .05, .9, 2.2, mat('#a5703f', .7), 0) for s in (-1, 1)]; [bloc(X(x + 151, FAC), FAC + .35, z, 2.0, .7, .05, bois('#a5703f'), .008) for z in (Z(530, FAC), Z(410, FAC))]; point((X(x + 151, FAC), FAC + .2, Z(296, FAC)), 16, '#ffd08a', .12); aire((X(x + 151, FAC), FAC - .0, Z(300, FAC)), (X(x + 151, FAC), FAC + .7, Z(480, FAC)), .5, 9, '#ffe2b0'); point((X(x + 151, FAC), FAC + .1, Z(432, FAC)), 7, '#ffd08a', .1)
def etal(k):                                              # enseigne et vitrine d'un commerce, au centre de la rue (découpe posée sur la bonne façade)
    x = 580; vitrine(x); rayons(x); D = FAC - .24; cx = X(x + 220, D); z0, z1 = Z(526, FAC), Z(407, FAC); xx = lambda a: X(x + a, FAC); y = FAC + .3
    rect(x + 30, 156, 380, 98, D, .1, mat({'ludo': '#6a2f86', 'bake': '#8a4a22', 'book': '#1f4f7a', 'flow': '#2f7a4c', 'hard': '#8a2f26', 'phar': '#1f7a74'}[k], .4, coat=.4), .04, 5); rect(x + 38, 164, 364, 82, D - .01, .02, LAITON(), .03, 4); rect(x + 44, 170, 352, 70, D - .02, .03, mat({'ludo': '#7d3aa0', 'bake': '#a5602e', 'book': '#2a659a', 'flow': '#3b9460', 'hard': '#a83c30', 'phar': '#2a948c'}[k], .4, coat=.4), .03, 4)
    E = D - .12; zc = Z(205, E); r = random.Random(3)
    if k == 'ludo':
        de(cx, E, zc, .34, rot=.35); [pion(cx + s * .55, E, zc - .2, .38, mat(c, .3, coat=.6)) for s, c in ((-1, '#f2bb3d'), (1, '#3fa35a'))]; [de(cx + s * .85, E, zc - .07, .17, '#fbf6ea' if 0 else '#3b78c8', -s * .4) for s in (-1, 1)]
        for i, (a, w, u, c) in enumerate(((52, .34, .26, '#d2382f'), (108, .3, .34, '#3b78c8'), (200, .34, .22, '#f2bb3d'), (250, .24, .36, '#3fa35a'))): bloc(xx(a), y + .1, z1 + u / 2, w, .3, u, mat(c, .4, coat=.4), .012); bloc(xx(a), y - .055, z1 + u / 2, w * .7, .01, u * .45, mat('#fff4d8', .6), .004); bloc(xx(a), y + .1, z1 + u * .84, w + .006, .306, .02, mat('#fff4d8', .6), 0)
        pion(xx(66), y - .1, z0, .42, mat('#d2382f', .3, coat=.6)); pion(xx(100), y - .1, z0, .42, mat('#3b78c8', .3, coat=.6)); de(xx(152), y - .1, z0 + .13, .26, '#f2bb3d', .4); bille(xx(214), y, z0 + .19, .19, mat('#d2382f', .3, coat=.6)); tore(xx(214), y, z0 + .19, .185, .022, mat('#fff4d8', .4), (1.2, .4, 0)); pion(xx(256), y - .1, z0, .42, mat('#3fa35a', .3, coat=.6))
    elif k == 'bake':
        croissant(cx, E, zc + .02, .62); [bille(cx + s * .66, E, zc - .03, 1, mat('#c97a30', .5, bump=.15, coat=.3), (.25, .12, .12)) for s in (-1, 1)]; [bloc(cx + s * (.66 + t * .1), E - .11, zc - .01, .018, .02, .14, mat('#f3d29a', .7), .006, 0) for s in (-1, 1) for t in (-1, 0, 1)]
        [croissant(xx(a), y - .05, z1 + .12, .3) for a in (60, 112)]; [(cyl(xx(a), y, z1 + .08, .15, .16, mat(c, .6, coat=.1)), cyl(xx(a), y, z1 + .18, .155, .05, mat('#fff4ec', .4, coat=.3), bev=.02), [bille(xx(a) + math.cos(t) * .1, y + math.sin(t) * .1, z1 + .23, .03, mat('#d2282f', .2, coat=.6)) for t in range(6)]) for a, c in ((186, '#f2a7b5'), (246, '#8a4a2a'))]
        [bille(xx(a), y - .05, z0 + .11 + (i % 2) * .0, 1, mat(('#c97a30', '#b5672a', '#d58a3a')[i % 3], .6, bump=.2), (.17, .16, .13)) for i, a in enumerate((56, 108, 160))]; [cyl(xx(214 + i * 14), y + .1, z0 + .27, .045, .52, mat('#cf8a42', .6, bump=.2), bev=.04, rot=(0, .08 * (i - 1), 0)) for i in range(4)]
    elif k == 'book':
        for i, c in enumerate(('#d2382f', '#f2bb3d', '#3fa35a')): bloc(cx + (i - 1) * .03, E, zc - .19 + i * .11, .66 - i * .06, .22, .1, mat(c, .4, coat=.3), .012); bloc(cx + (i - 1) * .03 + .01, E - .012, zc - .19 + i * .11, .64 - i * .06, .22, .07, mat('#fdf6e2', .8), .003)
        for s in (-1, 1): o = bloc(cx + s * .13, E - .03, zc + .2, .27, .05, .2, mat('#fdf6e2', .7), .012); o.rotation_euler = (0, -s * .16, s * .25); [bille(cx + s * .75, E, zc, .05, LAITON()) for _ in (0,)]
        a = 34
        for z in (z1, z0):
            a = 34; i = 0
            while a < 262: w = 9 + r.random() * 7; u = .3 + r.random() * .16; livre(xx(a + w / 2), y, z, (w - 1) * FAC / F, .3, u, r.choice(['#b8473a', '#3b5f8a', '#d1a545', '#4c7a56', '#8a5a8c', '#c97a30', '#2f7a7a'])); a += w; i += 1
    elif k == 'flow':
        for i in range(9): a = -1.2 + i * .3; fleur(cx + math.sin(a) * .34 * (1 if i % 2 else .55), E - .03 * (i % 3), zc + math.cos(a) * .17 * (1 if i % 2 else .3) + .02, .085, ('#f06a9a', '#f5f0ff', '#e8453c', '#b77ae0')[i % 4])
        cyl(cx, E + .02, zc - .16, .05, .2, mat('#f3dcc0', .7), .16); [fleur(cx + s * .85, E, zc, .09, '#f5c0d6') for s in (-1, 1)]
        for z in (z1, z0):
            for i, a in enumerate((56, 106, 156, 206, 250)):
                c = r.choice(['#e8453c', '#f06a9a', '#f5b53a', '#b77ae0', '#f5f0ff']); tour(xx(a), y, z, [(0, 0), (.09, 0), (.12, .2), (.11, .2), (0, .17)], mat(r.choice(['#c86a40', '#e9e2d2', '#5f86b8']), .5, coat=.2)); [feuille(xx(a), y, z + .16, .22, .04, t * 1.05, .5, mat('#4f9a4c', .5, sub=.05), .9) for t in range(6)]; [fleur(xx(a) + math.cos(t * 1.26) * .085, y - .1, z + .34 + math.sin(t * 1.26) * .07, .05, c) for t in range(5)]
    elif k == 'hard':
        def clef(): bloc(0, 0, 0, .62, .05, .085, mat('#d8dde4', .22, 1), .02); tore(-.36, 0, 0, .085, .035, mat('#d8dde4', .22, 1), DEB); [bloc(.36, 0, s * .075, .16, .06, .06, mat('#d8dde4', .22, 1), .015) for s in (-1, 1)]
        def marteau(): bloc(-.05, 0, 0, .66, .055, .07, bois('#e0a45a'), .025); bloc(.32, 0, .0, .13, .11, .32, mat('#4a525e', .3, .9), .025)
        a = groupe(clef); tourne(a, 0, 0, 0, 'Y', -.42); bouge(a, cx, E, zc); a = groupe(marteau); tourne(a, 0, 0, 0, 'Y', .42 + math.pi); bouge(a, cx, E - .08, zc); [cyl(cx + s * .8, E, zc, .1, .06, mat('#d8dde4', .25, 1), rot=DEB, v=6) for s in (-1, 1)]
        for i, (a, c) in enumerate(((56, '#d2382f'), (106, '#3b78c8'), (156, '#f2bb3d'), (206, '#3fa35a'), (252, '#d8dde4'))): cyl(xx(a), y, z0 + .16, .12, .32, mat('#c9d0d8', .3, .8), bev=.008); cyl(xx(a), y, z0 + .15, .123, .18, mat(c, .4, coat=.4), bev=0); tore(xx(a), y, z0 + .325, .11, .01, ACIER())
        rect(x + 40, 296, 222, 104, FAC + .6, .03, mat('#c79a62', .9), .004); q = FAC + .55
        for a in (62, 150, 236): bloc(X(x + a, q), q, Z(352, q), .05, .04, .4, bois('#e0a45a', 'z'), .015); bloc(X(x + a, q), q - .01, Z(318, q), .24, .06, .09, mat('#4a525e', .3, .9), .015)
        for a in (106, 194): bloc(X(x + a, q), q, Z(350, q), .05, .03, .36, mat('#d8dde4', .22, 1), .012); [tore(X(x + a, q), q, Z(v, q), .055, .02, mat('#d8dde4', .22, 1), DEB) for v in (318, 384)]
    else:
        v = mat('#58ffa0', .3, emi=2.2); bloc(cx, E, zc, .15, .1, .44, v, .02); bloc(cx, E, zc, .44, .1, .15, v, .02); [(cyl(cx + s * .7 - .07, E, zc, .06, .14, mat('#e8453c', .3, coat=.6), rot=(0, math.pi / 2, 0), bev=.0), cyl(cx + s * .7 + .07, E, zc, .06, .14, mat('#fffaf0', .3, coat=.6), rot=(0, math.pi / 2, 0), bev=.0), bille(cx + s * .7 - .14, E, zc, .06, mat('#e8453c', .3, coat=.6)), bille(cx + s * .7 + .14, E, zc, .06, mat('#fffaf0', .3, coat=.6))) for s in (-1, 1)]
        for z in (z1, z0):
            for i, a in enumerate((48, 82, 116, 150, 184, 218, 252)):
                c = r.choice(['#d58a3a', '#3fa35a', '#5f9ad0', '#e8453c', '#b77ae0'])
                if (i + (z == z0)) % 2: tour(xx(a), y, z, [(0, 0), (.075, 0), (.08, .02), (.08, .22), (.035, .28), (.035, .32), (0, .32)], mat(c, .12, alpha=.88, coat=1)); cyl(xx(a), y, z + .34, .045, .06, mat('#fffaf0', .4)); bloc(xx(a), y - .08, z + .12, .1, .01, .1, mat('#fffaf0', .7), .003)
                else: bloc(xx(a), y, z + .13, .17, .12, .26, mat('#fffaf0', .5, coat=.2), .008); bloc(xx(a), y - .062, z + .13, .15, .004, .06, mat(c, .5), 0); [bloc(xx(a), y - .062, z + .21, p, .004, q, mat('#3fa35a', .5), 0) for p, q in ((.06, .018), (.018, .06))]
    ciel('#5a72ae', .5); eclaire(x + 220)
def eclaire(px): aire((X(px, FAC), FAC - 1.5, 3.1), (X(px, FAC), FAC - .1, Z(230, FAC)), .7, 11, '#ffc880')     # même lumière sur la façade et sur la découpe
def facade(l, x, libre):
    D = FAC; W = 440; trous = [(20, 272, 262, 264), (290, 326, 114, 330)]
    c, c2, st = (('#9c4a38', '#84392c', 'b'), ('#4f7fa0', '', 'p'), ('#c79352', '#b27f42', 'b'), ('#8a6aa0', '', 'p'), ('#5c8a6a', '', 'p'), ('#cbb083', '#b89c6e', 'g'))[l]
    if st == 'p':                                         # planches à clin
        for i in range(24):
            y0 = 126 + i * 22; seg = [(0, W)]
            for a, b, w, h in trous:
                if y0 + 22 > b and y0 < b + h: seg = [s for u, v in seg for s in ((u, min(v, a)), (max(u, a + w), v)) if s[1] - s[0] > 1]
            for u, v in seg: o = rect(x + u, y0, v - u, 23, D - .015, .05, mat(teinte(c, 1 + .05 * ((i * 7) % 3 - 1)), .7, bump=.05), .004, 1); o.rotation_euler = (-.14, 0, 0)
        rect(x + 6, 126, 428, 145, D + .05, .3, mat(c, .8), 0)
    else:
        m = crepi(c, c2, *((.24, .085) if st == 'b' else (.46, .2)))
        for a, b, w, h in ((0, 126, W, 146), (0, 272, 20, 392), (20, 536, 262, 128), (282, 272, 8, 392), (290, 272, 114, 54), (404, 272, 36, 392)): rect(x + a, b, w, h, D, .3, m, 0)
    [rect(x + a, 126, 14, 536, D - .05, .1, mat('#efe6d6', .7), .01) for a in (-4, 430)]
    vitrine(x); q = D + .03; rect(x + 34, 286, 234, 242, q, .02, mat('#ff9a3c', .8, emi=.6), 0); [rect(x + 34, 288 + i * 13, 234, 10, q - .03, .02, mat('#f0b566', .7, emi=.22), .004, 2) for i in range(14)]; cyl(X(x + 151, q), q - .05, Z(474, q), .012, .13, mat('#efe6d6', .6)); [pion(X(x + a, q), q - .03, Z(526, q), .34, mat('#6a4a34', .8)) for a in ()]
    v = ('#2f6a4c', '#a8352c', '#2b4f7a', '#3a7a78', '#b5652a', '#7a2f4a')[l]; g = D - .02; bz = bois('#efe6d6' if 0 else '#5a3424', 'z')      # porte
    [rect(x + a, 322, 12, 340, g - .06, .2, bz, .012) for a in (284, 398)]; rect(x + 284, 316, 126, 14, g - .06, .2, bois('#5a3424'), .012); rect(x + 296, 330, 102, 330, g, .08, mat(v, .4, coat=.3), .01); rect(x + 308, 344, 78, 150, g - .008, .03, mat('#ffcf86', .4, emi=.8), .004); rect(x + 345, 344, 5, 150, g - .02, .03, mat(v, .4, coat=.3), .003); rect(x + 308, 416, 78, 5, g - .02, .03, mat(v, .4, coat=.3), .003); rect(x + 308, 520, 78, 100, g - .02, .03, mat(teinte(v, 1.15), .4, coat=.3), .02); bille(X(x + 392, g), g - .06, Z(530, g), .035, LAITON())
    tore(X(x + 347, g), g - .06, Z(400, g), .15, .045, mat('#2f7a3c', .8, bump=1), DEB); [bille(X(x + 347, g) + math.cos(a) * .15, g - .11, Z(400, g) + math.sin(a) * .15, .022, mat('#e0322c', .25, coat=.6)) for a in [i * math.tau / 7 for i in range(7)]]; [bille(X(x + 347, g) + s * .05, g - .12, Z(424, g), .045, mat('#d2282f', .5), (1.2, .5, .8), (0, s * .5, 0)) for s in (-1, 1)]
    rect(x + 294, 282, 76, 28, D - .03, .03, mat('#1d2c4c', .4, coat=.4), .012); texte(str(101 + 2 * l if l < 3 else 102 + 2 * (l - 3)), X(x + 332, D - .05), D - .05, Z(296, D - .05), .175, mat('#fff6e0', .5, emi=.4), ep=.004).data.bevel_depth = .0005
    rect(x + 28, 154, 384, 102, D - .14, .12, bois('#4a2c1c'), .03); [barre((X(x + a, D), D, Z(142, D)), (X(x + a, D), D - .5, Z(136, D)), .012, NOIR()) for a in (120, 320)]; [cyl(X(x + a, D), D - .5, Z(142, D), .05, .07, LAITON(), .025) for a in (120, 320)]
    bloc(X(x + 220, D), D - .16, Z(127, D), 460 * D / F, .5, .09, mat('#efe6d6', .7), .02); [bille(X(x + 26 + i * 35.3, D - .4), D - .42, Z(136, D - .42), .024, mat(('#ff5a4a', '#ffd24a', '#5affa0', '#5ab4ff')[i % 4], .3, emi=5), (1, 1, 1.3)) for i in range(12)]
    o = objet(lambda b: (bmesh.ops.create_cube(b, size=1), bmesh.ops.scale(b, vec=(464 * D / F, .56, .14), verts=b.verts), bmesh.ops.subdivide_edges(b, edges=b.edges[:], cuts=5, use_grid_fill=True)), (X(x + 220, D), D - .16, Z(114, D)))
    random.seed(l); [setattr(v3, 'co', v3.co + Vector((0, 0, random.random() * .05 if v3.co.z > 0 else -random.random() * .05))) for v3 in o.data.vertices]; s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 2; pose(o, neige())
    if l in (1, 3): prisme([(x + 20, 122), (x + 220, 34), (x + 420, 122)], D + .1, 1.2, mat(teinte(c, .9), .8), .01); [barre((X(x + 220, D), D, Z(30, D)), (X(x + 220 + s2 * 222, D), D, Z(122, D)), .09, neige()) for s2 in (-1, 1)]; cyl(X(x + 220, D), D + .08, Z(88, D), .15, .05, mat('#ffcf86', .4, emi=1.2), rot=DEB); tore(X(x + 220, D), D + .05, Z(88, D), .16, .025, mat('#efe6d6', .6), DEB)
    elif l != 4: rect(x + 300, 52, 50, 80, D + 1, .5, crepi('#7a4334', '#643428'), .01); bloc(X(x + 325, D + 1), D + 1.2, Z(50, D + 1), .42, .6, .1, neige(), .045)
    eclaire(x + 220)
    if not libre:                                         # échafaudage et bâche
        Y = 8.85; m = mat('#b9bfc8', .35, .85); sol = HOR + F * OEIL / Y; P = lambda a, b: (X(x + a, Y), Y, Z(b, Y)); [barre(P(a, 122), P(a, sol), .026, m) for a in (4, 150, 290, 436)]; [barre(P(-6, b), P(446, b), .022, m) for b in (138, 270, 470)]; barre(P(4, 470), P(150, 640), .016, m); barre(P(436, 470), P(290, 640), .016, m); [bille(*P(a, b), .042, mat('#e08a3a', .4)) for a in (4, 150, 290, 436) for b in (138, 270, 470)]
        for i in range(2): bloc(X(x + 220, Y), Y + .12 + i * .24, Z(268, Y), 456 * Y / F, .22, .04, bois(('#c9935a', '#b98348')[i]), .008); bloc(X(x + 220, Y), Y + .12 + i * .24, Z(263, Y), 452 * Y / F, .2, .05, neige(), .02)
        n = 60; vs = [(X(x + 8 + i * 424 / n, Y), Y - .07 - .035 * math.sin(i * .55 + l) - .02 * math.sin(i * 1.3 + j * .5) - .05 * (j / 12) ** 2, Z(134 + j * 10.6 + 3 * math.sin(i * .5) * (j == 12), Y)) for j in range(13) for i in range(n + 1)]
        me = bpy.data.meshes.new('b'); me.from_pydata(vs, [], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(12) for i in range(n)]); o = bpy.data.objects.new('b', me); COL.objects.link(o); pose(o, mat('#2f78c4', .4, coat=.2)); [tore(X(x + a, Y), Y - .1, Z(144, Y), .035, .009, LAITON(), DEB) for a in range(20, 430, 58)]
def lampadaire(px):
    d = F * OEIL / 280; k = d / F; x = X(px, d); f = mat('#26322f', .4, .7); tour(x, d, 0, [(0, 0), (.16, 0), (.15, .1), (.08, .18), (.055, .4), (.05, .42), (.045, 2.2), (0, 2.2)], f); cyl(x, d, (2.1 + Z(206, d)) / 2, .04, Z(206, d) - 2.1, f); u = X(px + 40, d); z = Z(240, d)
    fil([(x, d, Z(230, d)), (x + .05, d, Z(204, d)), ((x + u) / 2, d, Z(198, d)), (u, d, Z(212, d))], .024, f); cyl(u, d, Z(218, d), 20 * k, 9 * k, f, 5 * k); cyl(u, d, z, 11 * k, 30 * k, mat('#ffe9b0', .3, emi=9), 16 * k, bev=.01); [cyl(u + math.cos(a) * 15 * k, d + math.sin(a) * 15 * k, z, .006, 32 * k, f, bev=0) for a in (-.4, -1.2, -2, -2.8)]; bille(u, d, Z(212, d), 1, neige(), (24 * k, 24 * k, 7 * k))
    tore(x, d - .06, Z(330, d), .15, .05, mat('#2f7a3c', .8, bump=1), DEB); [bille(x + s * .06, d - .13, Z(354, d), .05, mat('#d2282f', .5), (1.2, .5, .8), (0, s * .5, 0)) for s in (-1, 1)]; point((u, d - .25, Z(268, d)), 170, '#ffb866', .12)
def rue(cote, libre):
    from mathutils import noise
    for k in range(3): facade(k + 3 * cote, 80 + 500 * k, libre)
    rect(-200, 150, 2000, 560, FAC + .7, .2, crepi('#4a4a60', '#3e3e54'), 0)      # ruelles
    r = random.Random(6 + cote); px = -40
    while px < 1640:                                      # toits au loin, fenêtres allumées
        w = 90 + r.random() * 90; h = 20 + r.random() * 60; D = 15; m = mat(r.choice(['#3a4468', '#434a70', '#4a4668']), .9); rect(px, h, w, 400, D, .5, m, 0); prisme([(px - 6, h), (px + w / 2, h - 34), (px + w + 6, h)], D - .05, .6, neige(), .01); [rect(px + 14 + a * 26, h + 14 + b * 30, 12, 16, D - .02, .03, mat('#ffcf7a', .5, emi=2), 0) for a in range(int((w - 20) // 26)) for b in range(3) if r.random() > .45]; px += w + r.random() * 30
    def sol(b):
        bmesh.ops.create_grid(b, x_segments=170, y_segments=120, size=1)
        for v in b.verts:
            x, y = v.co.x * 9, 5.9 + v.co.y * 4.6; z = .05 * noise.noise((x * .9, y * .9, 2 + cote)) + .02 * noise.noise((x * 4, y * 4, 5))
            z += .16 * max(0, (y - 9.0) / 1.2) if y > 9 else 0
            for t in (4.0, 4.9): z -= .07 * math.exp(-((y - t - .1 * math.sin(x * .4)) / .13) ** 2)      # traces de pneus
            z += .11 * math.exp(-((y - 6.5) / .22) ** 2) * (.7 + .5 * noise.noise((x * 1.7, 3, 1)))         # bourrelet laissé par la déneigeuse
            v.co = (x, y, z - .03)
    pose(objet(sol, (0, 0, 0)), neige()); [bille((i - 9) * .42 + .1 * (i % 2), 7.75 + .13 * (i % 2) + .12 * math.sin(i), .012, 1, mat('#a9b8d4', .9), (.1, .055, .02), (0, 0, .1)) for i in range(20) if i != 9]
    [lampadaire(p) for p in (540, 1050)]
    if not cote:
        d = F * OEIL / 360; w = mat('#fbf6ea', .6); [rect(p, 488, 12, 274, d + .04, .08, mat('#59616e', .4, .7), .01) for p in (712, 876)]; rect(676, 484, 248, 170, d, .06, mat('#e8eaee', .5), .015); rect(684, 494, 232, 152, d - .006, .02, w, .004); [rect(676 + i * 41.34, 466, 41.4, 20, d - .01, .07, mat('#f07a1f' if i % 2 == 0 else '#fbf6ea', .45, coat=.3), .003, 1) for i in range(6)]; bloc(X(800, d), d + .02, Z(463, d), 256 * d / F, .16, .05, neige(), .024, seg=4)
        for k in range(3): [rect(704 + k * 70, y0, 56, 46, d - .014, .012, mat(('#9cc4e4', '#f2cf8a', '#a9d6a4')[(k + j) % 3], .7), .004) for j, y0 in enumerate((502, 588))]
        rect(694, 556, 214, 24, d - .012, .01, mat('#8a94a4', .7), .003); [rect(702 + i * 36, 566, 20, 4, d - .018, .01, w, 0) for i in range(6)]; [texte('?', X(p, d), d - .03, Z(q, d), .26, mat('#c4303a', .5), ep=.004) for p, q in ((732, 526), (872, 612))]
        for p in (636, 962): cone(X(p, d - .15), d - .15)
        point((X(800, d), d - .9, Z(440, d)), 9, '#ffe2b0', .1)
    else:
        d = F * OEIL / 440; k = d / F; r = random.Random(2)
        for i in range(26): a = r.random(); q = r.random(); bille(X(1410 + (a * 2 - 1) * 78, d), d + q * .3, .04 + (1 - (a * 2 - 1) ** 2) * .2, 1, neige(), (.16 + r.random() * .1, .16, .1 + (1 - (a * 2 - 1) ** 2) * .1))
        m = mat('#d9683c', .85, bump=.3); u, v = X(1436, d - .2), Z(752, d - .2); bille(u, d - .2, v, 1, m, (.09, .06, .075)); [bille(u - .07 + i * .036, d - .22, v + .075 + .02 * (i in (1, 2)), 1, m, (.019, .024, .055), (0, -.18 + i * .1, 0)) for i in range(4)]; bille(u + .09, d - .22, v + .03, 1, m, (.024, .024, .055), (0, .7, 0)); bloc(u, d - .21, v - .07, .15, .1, .05, mat('#e9d2a8', .95, bump=.6), .02)
        d = 6.7; x = X(936, d); n = neige(); [bille(x, d, z, q, n) for z, q in ((.2, .25), (.52, .18), (.78, .13))]; [bille(x + s * .045, d - .12, .82, .017, NOIR()) for s in (-1, 1)]; cyl(x, d - .19, .78, .022, .15, mat('#f07a1f', .6), .003, rot=(math.pi / 2, 0, 0)); [bille(x, d - .175 + .0 * i, .46 + i * .08, .018, NOIR()) for i in range(3)]; tore(x, d, .66, .12, .035, mat('#c4303a', .9, bump=.8)); bloc(x + .07, d - .15, .55, .06, .04, .2, mat('#c4303a', .9, bump=.8), .02); cyl(x, d, .89, .17, .02, NOIR()); cyl(x, d, .97, .11, .17, NOIR()); cyl(x, d, .92, .113, .035, mat('#c4303a', .6), bev=0)
        for s in (-1, 1): fil([(x + s * .15, d, .56), (x + s * .3, d - .02, .66), (x + s * .42, d, .78)], .012, bois('#5a3820')); fil([(x + s * .33, d, .69), (x + s * .42, d, .68)], .008, bois('#5a3820'))
    ciel('#5a72ae', .5); aire((-7, 1, 7), (0, 9, 1), 5, 210, '#6f92f0'); aire((5, -1, 5), (0, 8, .5), 4, 60, '#a8bcf5')
def cone(x, y): bloc(x, y, .06, .3, .3, .035, mat('#f07a1f', .5), .02); cyl(x, y, .3, .11, .46, mat('#f07a1f', .45, coat=.3), .025, bev=.004); cyl(x, y, .33, .083, .1, mat('#fbf6ea', .5), .064, bev=0); bille(x, y, .53, 1, neige(), (.05, .05, .03))
def rue_impair(e): rue(0, e == 'libre')
def rue_pair(e): rue(1, e == 'libre')

def boutique(e):
    d = MUR; mur('#8c4a3c', [(560, 120, 360, 300)]); lambris('#6a4226', 560); N, Nz = bois('#7a4a28'), bois('#7a4a28', 'z')
    bloc(0, 5, -.12, 14, 6, .1, mat('#1c120a', .9), 0); [bloc((i + .5) * .62, 2.3 + j * .62, -.03, .612, .612, .06, mat(('#e6cfa4', '#94513a')[(i + j) % 2], .28, coat=.35), .006, seg=1) for i in range(-9, 9) for j in range(9)]
    D = 13; rect(480, 60, 520, 420, D + .2, .2, mat('#26345e', .9), 0); rect(598, 190, 290, 260, D, .3, crepi('#a8583e', '#8e4632', .3, .11), 0); bloc(X(743, D), D - .1, Z(186, D), 310 * D / F, .7, .16, neige(), .07); rect(636, 210, 210, 54, D - .1, .08, mat('#8a4a22', .4, coat=.3), .03); croissant(X(668, D - .2), D - .2, Z(236, D - .2), .3); texte('HÉBERT', X(760, D - .2), D - .2, Z(237, D - .2), .27, mat('#ffe2a0', .4, emi=1.2), ep=.01).data.bevel_depth = .001      # la boulangerie d'en face
    rect(622, 282, 150, 112, D - .05, .1, mat('#ffcf86', .5, emi=1.5), .01); [rect(p, 278, 7, 120, D - .1, .08, mat('#5a3424', .6), 0) for p in (618, 694, 768)]; [rect(618, q, 157, 7, D - .1, .08, mat('#5a3424', .6), 0) for q in (278, 334, 392)]; [bille(X(640 + i * 30, D), D - .12, Z(384, D), 1, mat('#b5672a', .6), (.1, .06, .07)) for i in range(5)]; rect(796, 290, 66, 150, D - .05, .08, mat('#2f6a4c', .5), .01); rect(808, 302, 42, 60, D - .06, .05, mat('#ffcf86', .5, emi=1.3), .004); [prisme([(612 + i * 24, 266), (636 + i * 24, 266), (638 + i * 25, 288), (612 + i * 25, 288)], D - .5, .4, mat('#d2382f' if i % 2 else '#fff4e0', .7), 0) for i in range(7)]
    aire((X(743, 11), 10.6, 3.6), (X(743, D), D, Z(250, D)), .8, 60, '#ffd9a0')
    [rect(x, 104, 18, 334, d - .08, .22, Nz) for x in (544, 918)]; rect(544, 102, 392, 20, d - .08, .22, N); rect(528, 418, 424, 20, d - .26, .36, N, .025)
    f = d - .5; q = bois('#5d371e'); rect(84, 124, 412, 434, d - .06, .05, mat('#4a2a18', .8), 0); [rect(p, 116, 14, 444, f, .48, bois('#8a5834', 'z'), .012) for p in (78, 488)]; rect(74, 108, 432, 16, f - .02, .52, bois('#8a5834'), .012)      # étagères
    r = random.Random(12); pal = ['#d2382f', '#3b78c8', '#f2bb3d', '#3fa35a', '#8a5ab8', '#e07a35', '#2f9a94', '#e86a92']
    for s in range(4):
        zb = Z(236 + s * 104, f); rect(90, 236 + s * 104, 400, 10, f, .46, bois('#8a5834'), .008); x = 97; k = 0
        while x < 470:
            w = min(34 + r.random() * 44, 484 - x); h = (52 + r.random() * 32) * f / F; c = r.choice(pal)
            if w < 18: break
            if (s, k) in ((0, 3), (1, 1), (2, 4), (3, 2)): w = 60; u = X(x + 30, f); [None if s else pion(u, f + .15, zb, .33, mat('#f2bb3d', .3, coat=.6)), de(u, f + .16, zb + .12, .23, '#d2382f', .4) if s == 1 else None, (bille(u, f + .16, zb + .14, .14, mat('#3b78c8', .3, coat=.6)), tore(u, f + .16, zb + .14, .137, .018, mat('#fff4d8', .4), (1.1, .5, 0))) if s == 2 else None, ourson(u, f + .16, zb, .34) if s == 3 else None]
            else:
                u = X(x + w / 2, f); W2 = (w - 3) * f / F; j = f + .03 + r.random() * .05; bloc(u, j + .16, zb + h / 2, W2, .32, h, mat(c, .4, coat=.35), .01); c2 = '#fff4d8' if r.random() > .3 else '#2a2130'; bloc(u, j - .002, zb + h * .55, W2 * .72, .008, h * .36, mat(c2, .5), .004); bloc(u, j - .002, zb + h * .14, W2 * .72, .008, h * .09, mat(c2, .5), .002); t = r.randrange(3); m = mat(r.choice([p for p in pal if p != c]), .4)
                if t == 0: cyl(u, j - .008, zb + h * .55, min(W2, h) * .13, .008, m, rot=DEB, bev=0)
                elif t == 1: o = bloc(u, j - .008, zb + h * .55, min(W2, h) * .2, .008, min(W2, h) * .2, m, .002); o.rotation_euler = (0, .785, 0)
                else: [bloc(u + (v - .5) * W2 * .28, j - .008, zb + h * (.5 + .1 * v), W2 * .2, .008, h * .13, m, .002) for v in (0, 1)]
            x += w + 2; k += 1
    rect(78, 562, 424, HOR + F * OEIL / f - 562, f - .02, .5, bois('#6d4226'), .015); [rect(90 + i * 201, 580, 194, 134, f - .04, .03, bois('#8a5834', 'z'), .02) for i in range(2)]; [bille(X(p, f), f - .06, Z(640, f), .022, LAITON()) for p in (268, 306)]
    f = 5.2; h = Z(638, f); bas = HOR + F * OEIL / f; xm = X(520, f); w = 440 * f / F      # comptoir
    bloc(xm, f + .42, h / 2, w, .8, h, N, .02); bloc(xm, f + .4, h + .02, w + .08, .92, .05, bois('#b9763f'), .02); [rect(314 + i * 139, 664, 130, bas - 700, f - .03, .04, bois('#8f5a32', 'z'), .025) for i in range(3)]; rect(302, bas - 24, 436, 24, f - .03, .05, bois('#5d371e'), .01); [de(X(p, f - .06), f - .06, Z(740, f - .06), .13, c, .0) for p, c in ()]; [bille(X(379 + i * 139, f), f - .035, Z(752, f), 1, mat(c, .35, coat=.6), (.11, .03, .11)) for i, c in enumerate(('#d2382f', '#f2bb3d', '#3b78c8'))]
    t = h + .045; y = 5.55; u = X(634, y); m = mat('#b8473a', .35, coat=.5)      # caisse
    bloc(u, y, t + .07, .5, .4, .14, m, .03); prisme([(570, 0)] * 0 or [(566, 622), (704, 622), (692, 566), (578, 566)], y - .02, .3, mat('#c95548', .35, coat=.5), .02); rect(590, 540, 90, 28, y - .04, .1, m, .02); rect(596, 544, 78, 19, y - .046, .02, mat('#0c2a1a', .2, coat=.6), .004); [rect(588 + a * 24, 576 + b * 14, 18, 10, y - .045, .04, mat('#fff4d8' if (a + b) % 4 else '#f2bb3d', .4, coat=.3), .006) for a in range(4) for b in range(3)]; rect(560, 632, 150, 6, y - .21, .02, LAITON(), .004)
    y = 5.5; r = random.Random(4)
    def factures():
        for i in range(9): bloc(r.random() * .03, r.random() * .03, i * .012, .46, .34, .01, mat(('#fdf8ea', '#f3ecd6', '#e9f0fa')[i % 3], .8), .001, (r.random() - .5) * .3)
        [bloc(-.03, .1 - i * .05, .104, .3 - (i * 7 % 3) * .06, .008, .002, mat('#5f7fb5', .8), 0, .04) for i in range(5)]; bloc(.15, -.11, .104, .05, .05, .003, mat('#2a2130', .8), 0, .04)
    g = groupe(factures); tourne(g, 0, 0, 0, 'X', .5); bouge(g, X(410, y), y + .02, t + .07); bloc(X(410, y), y + .12, t + .055, .4, .2, .11, N, .01); cyl(X(500, y), y - .05, t + .06, .045, .12, mat('#2f9a94', .4, coat=.4)); [cyl(X(500, y) + (i - 1) * .02, y - .05, t + .16, .009, .2, mat(c, .4), rot=(0, (i - 1) * .16, 0)) for i, c in enumerate(('#f2bb3d', '#d2382f', '#3b78c8'))]
    def plateau(px, f, prof, w, py, n, cases):          # table basse et plateau à cases
        h = Z(py, f); u = X(px, f); bloc(u, f + prof / 2, h - .025, w, prof, .05, bois('#a5652f'), .015); [cyl(u + a * (w / 2 - .06), f + .07 + b * (prof - .14), h / 2 - .02, .022, h - .04, N, .034) for a in (-1, 1) for b in (0, 1)]; c = cases / n; bloc(u, f + prof / 2, h + .008, cases + .08, cases + .08, .03, bois('#5d371e'), .01)
        [bloc(u + (i - n / 2 + .5) * c, f + prof / 2 + (j - n / 2 + .5) * c, h + .026, c - .002, c - .002, .012, mat('#f3e3bd' if (i + j) % 2 else '#4a2a1a', .35, coat=.4), .001, seg=1) for i in range(n) for j in range(n)]; return u, h + .033, c
    f = 5.0; u, z, c = plateau(172, f, .78, .74, 722, 8, .62); y0 = f + .39; P = lambda i, j: (u + (i - 3.5) * c, y0 + (j - 3.5) * c)      # échiquier
    noir, blanc = mat('#2a1c18', .3, coat=.6), mat('#fbf0d6', .35, coat=.5)
    x, y = P(2, 4); cyl(x, y, z + .02, .038, .04, noir); L = [(-20, 0), (20, 0), (18, 10), (13, 22), (20, 44), (14, 62), (4, 72), (0, 80), (-4, 70), (-14, 62), (-28, 46), (-24, 38), (-12, 42), (-6, 40), (-16, 22), (-17, 10)]; k = y / F
    px, py = 800 + x / k, HOR + (OEIL - z - .03) / k; g = .0026 / k; prisme([(px + a * g, py - b * g) for a, b in L], y - .025, .05, noir, .008); [pion(*P(i, j), z, .13, m) for i, j, m in ((5, 2, blanc), (6, 5, blanc), (1, 6, noir), (4, 6, noir), (7, 1, blanc))]; x, y = P(5, 6); pion(x, y, z, .19, blanc); [bloc(x + a, y, z + .23, b, .02, q, blanc, .004) for a, b, q in ((0, .018, .08), (0, .06, .018))]
    f = 5.0; u, z, c = plateau(985, f, .95, 1.16, 712, 6, .82); y0 = f + .475; x = u; y = f + .72; zc = Z(596, y); R = 46 * y / F      # globe du quiz
    cyl(x, y, z + .015, .11, .03, bois('#8a5834')); cyl(x, y, z + .06, .018, .08, LAITON()); o = tore(x, y, zc, R + .025, .008, LAITON(), (math.pi / 2, .35, 0)); bille(x, y, zc, R, mat('#3f8fd0', .25, coat=.6)); rr = random.Random(9)
    for i in range(34):
        cl = rr.choice(((.2, .55), (-.5, .2), (.55, -.25), (-.25, -.5), (0, .85))); a = math.radians(0); v = Vector((cl[0] + rr.gauss(0, .13), -1 * math.sqrt(max(.05, 1 - cl[0] ** 2 - cl[1] ** 2)), cl[1] + rr.gauss(0, .1))).normalized() * R * .985; bille(x + v.x, y + v.y, zc + v.z, 1, mat('#6fbf5a', .5), (R * .2, R * .2, R * .15)) if v.length else None
    [pion(u + (i - 2.5) * c, y0 + (j - 2.5) * c, z, .2, mat(cc, .3, coat=.6)) for i, j, cc in ((0, 1, '#d2382f'), (1, 3, '#f2bb3d'), (4, 1, '#3b78c8'), (5, 3, '#3fa35a'))]; de(u - .06, y0 - .3, z + .05, .09, '#fbf6ea' if 0 else '#8a5ab8', .5); [bloc(u + .2 + i * .012, y0 - .27, z + .006 + i * .006, .16, .22, .005, mat('#fdf8ea', .5, coat=.3), .002, .2 + i * .08) for i in range(4)]; o = texte('?', u + .235, y0 - .27, z + .032, .15, mat('#d2382f', .4), ep=.001); o.rotation_euler = (0, 0, .4)
    g = d - .1; bz = bois('#5d371e', 'z'); [rect(p, 118, 22, 602, g - .02, .16, bz, .02) for p in (1138, 1470)]; rect(1130, 104, 370, 26, g - .04, .2, bois('#5d371e'), .02); rect(1160, 130, 310, 592, g, .1, bois('#9a5f34', 'z'), .008)      # porte de la réserve
    for y0, hh in ((168, 116), (386, 60), (520, 170)): rect(1186, y0, 200, hh, g - .012, .03, bois('#6d4226'), .012); rect(1194, y0 + 8, 184, hh - 16, g - .022, .03, bois('#a86a3a', 'z'), .025)
    rect(1232, 297, 166, 76, g - .05, .04, bois('#5d371e'), .012); rect(1238, 303, 154, 64, g - .054, .02, mat('#fbf3dc', .6), .004); [barre((X(p, g), g - .05, Z(299, g)), (X(1315, g), g - .05, Z(276, g)), .005, mat('#d0ad74', .8)) for p in (1246, 1384)]; bille(X(1315, g), g - .05, Z(275, g), .018, LAITON())
    rect(1396, 452, 82, 16, g - .035, .03, ACIER(), .006); cadenas(1430, 484, g - .16, 36); [vis(p, 460, g - .045, 4) for p in (1402, 1470)]; cyl(X(1440, g), g - .05, Z(560, g), .05, .03, LAITON(), rot=DEB); bille(X(1440, g), g - .1, Z(560, g), .05, LAITON()); [rect(1158, q, 14, 44, g - .02, .03, LAITON(), .006) for q in (190, 590)]
    for i in range(23):                                   # fanions
        y = d - .6; px = i * 72; zf = lambda p: Z(58 + 26 * abs(math.sin((p) / 400 * math.pi)), y); prisme([(px + 8, 0)] * 0 or [(px + 8, HOR - (zf(px + 8) - OEIL) * F / y), (px + 62, HOR - (zf(px + 62) - OEIL) * F / y), (px + 35, HOR - (zf(px + 35) - OEIL) * F / y + 44)], y, .012, mat(pal[i % 8], .7), .002)
    fil([(X(p, d - .6), d - .6, Z(58 + 26 * abs(math.sin(p / 400 * math.pi)), d - .6)) for p in range(0, 1601, 50)], .008, mat('#fff4d8', .8))
    f = d - .34; rect(1518, 300, 100, 10, f, .32, bois('#8a5834'), .008); rect(1518, 430, 100, 10, f, .32, bois('#8a5834'), .008); ourson(X(1560, f), f + .14, Z(300, f), .42); [bloc(X(1562, f), f + .14, Z(430, f) + .05 + i * .1, .32 - i * .04, .24, .095, mat(pal[i + 2], .4, coat=.35), .01, (i - 1) * .1) for i in range(3)]; plante(X(1552, 6.3), 6.3, 0, .95)
    for i, (p, c) in enumerate(((968, '#f2bb3d'), (1044, '#2f9a94'))): rect(p, 150 + i * 84, 74, 104, d - .03, .025, bois('#5d371e'), .008); rect(p + 7, 157 + i * 84, 60, 90, d - .034, .02, mat('#fff4d8', .6), .002); q = d - .05; de(X(p + 37, q), q, Z(202 + i * 84, q), .14, c) if i else pion(X(p + 37, q), q - .08, Z(236, q), .26, mat('#d2382f', .3, coat=.6))
    for p in (300, 800, 1300):
        y = 5.6; k = y / F; cyl(X(p, y), y, Z(-10, y), .008, .3, NOIR()); tour(X(p, y), y, Z(40, y), [(0, 30 * k), (10 * k, 29 * k), (16 * k, 20 * k), (44 * k, 0), (42 * k, 0), (14 * k, 18 * k), (0, 24 * k)], mat('#2f6a5a', .35, coat=.5)); bille(X(p, y), y, Z(38, y), 13 * k, mat('#ffe9b8', .3, emi=10)); point((X(p, y), y, Z(62, y)), 62, '#ffc88a', .1)
    ciel('#7a86b0', .4); aire((-.6, .8, 3.8), (0, 6.6, .8), 3.2, 125, '#ffdfb4'); aire((X(740, 9), 9.2, 2.6), (-.2, 5, .3), 1.2, 45, '#8fb2ff')
def ourson(x, y, z, k, c='#b5773f'):
    m = mat(c, .95, bump=.6, ech=2); bille(x, y, z + k * .3, k * .28, m, (1, .9, 1.1)); bille(x, y, z + k * .72, k * .22, m); [bille(x + s * k * .17, y, z + k * .9, k * .085, m) for s in (-1, 1)]; [bille(x + s * k * .27, y - k * .06, z + k * .38, k * .1, m, (1, 1, 1.5), (0, s * .7, 0)) for s in (-1, 1)]; [bille(x + s * k * .17, y - k * .22, z + k * .1, k * .12, m) for s in (-1, 1)]
    bille(x, y - k * .19, z + k * .67, k * .1, mat('#ecd0a0', .95, bump=.4), (1, .8, .8)); [bille(x + s * k * .08, y - k * .205, z + k * .77, k * .025, NOIR()) for s in (-1, 1)]; bille(x, y - k * .275, z + k * .7, k * .032, NOIR())

# ------------------------------------------------------------ La maison des lanternes : atelier, cour, salon des ancêtres
def lisse(P, n=6):                                       # profil adouci (Catmull-Rom)
    Q = [P[0]] + P + [P[-1]]; return [tuple(.5 * (2 * b[u] + (c[u] - a[u]) * t + (2 * a[u] - 5 * b[u] + 4 * c[u] - d[u]) * t * t + (3 * b[u] - a[u] - 3 * c[u] + d[u]) * t ** 3) for u in range(len(b))) for a, b, c, d in zip(Q, Q[1:], Q[2:], Q[3:]) for t in [i / n for i in range(n)]] + [P[-1]]
def soie(c, k=.3): return mat(c, .55, emi=k, coat=.15)
def pompon(x, y, z, k, c='#d2382f'):                      # gland : nœud doré et fils
    cyl(x, y, z - .02 * k, .03 * k, .05 * k, LAITON(), .045 * k); [cyl(x + math.cos(a) * .022 * k, y + math.sin(a) * .022 * k, z - .16 * k, .009 * k, .24 * k, mat(c, .6, emi=.15), .011 * k, bev=0, v=8) for a in [i * math.tau / 8 for i in range(8)]]
def lampion(k):                                           # lanterne seule sur fond vide : le jeu l'accroche et la balance
    y = 4.0; g = y / F; z = OEIL; r = 76 * g; bois1 = bois('#5a3018'); cyl(0, y, z + 116 * g, .004, 46 * g, mat('#5a3a20', .8), bev=0)
    def cotes(prof, n=10, m=LAITON()): [fil([(math.cos(a) * u * 1.012, y + math.sin(a) * u * 1.012, z + v) for u, v in prof], .0045, m) for a in [i * math.tau / n for i in range(n)]]
    def bouts(h): cyl(0, y, z + h, 30 * g, 13 * g, bois1); cyl(0, y, z - h, 30 * g, 13 * g, bois1); tore(0, y, z + h + 10 * g, 9 * g, 2.4 * g, LAITON(), DEB); pompon(0, y, z - h - 5 * g, 1.0)
    if k in ('ronde', 'eteinte'):
        c = soie('#e0372c') if k == 'ronde' else mat('#6e5a50', .85); bille(0, y, z, r, c, (1, 1, .86)); cotes([(r * math.cos(b), .86 * r * math.sin(b)) for b in [math.radians(v) for v in range(-80, 81, 16)]], m=LAITON() if k == 'ronde' else mat('#4a3626', .8)); bouts(66 * g)
    elif k == 'goutte':
        prof = [(20 * g, 68 * g), (44 * g, 58 * g), (72 * g, 34 * g), (74 * g, 10 * g), (54 * g, -24 * g), (32 * g, -52 * g), (18 * g, -68 * g)]; prof = lisse(prof); tour(0, y, z, prof[::-1], soie('#f2a922')); cotes(prof); bouts(70 * g)
    elif k == 'losange':
        prof = [(20 * g, 70 * g), (46 * g, 54 * g), (78 * g, 0), (46 * g, -54 * g), (20 * g, -70 * g)]; prof = lisse(prof); tour(0, y, z, prof[::-1], soie('#1f9a70')); cotes(prof, 8); bouts(72 * g)
    elif k == 'lotus':
        for n, (nb, inc, L, c) in enumerate(((10, 1.15, .23, '#f06a9a'), (8, .72, .23, '#f78fb4'), (6, .32, .2, '#ffc0d4'))):
            for i in range(nb): a = (i + n * .5) * math.tau / nb; bille(math.cos(a) * math.sin(inc) * L * .52, y + math.sin(a) * math.sin(inc) * L * .52, z - .06 + math.cos(inc) * L * .6, 1, soie(c, .25), (.05, .018, .125), (0, 0, 0)).rotation_euler = Vector((math.cos(a) * math.sin(inc), math.sin(a) * math.sin(inc), math.cos(inc))).to_track_quat('Z', 'Y').to_euler()
        bille(0, y, z + .0, .05, soie('#ffd86a', 2)); [barre((math.cos(a) * .12, y + math.sin(a) * .12, z - .03), (0, y, z + 94 * g), .004, LAITON()) for a in (.3, 2.4, 4.5)]; [bille(math.cos(a) * .16, y + math.sin(a) * .16, z - .085, 1, soie('#4f9a4c', .3), (.09, .05, .016), (0, .1, a)) for a in [i * math.tau / 7 for i in range(7)]]; pompon(0, y, z - .09, 1.0, '#f06a9a')
    elif k == 'etoile':
        P = lambda r2, i: (math.sin(i * math.pi / 5) * r2 * g, math.cos(i * math.pi / 5) * r2 * g); pts = [P(84 if i % 2 == 0 else 36, i) for i in range(10)]
        def f(b):
            av, ar = b.verts.new((0, -.05, 0)), b.verts.new((0, .05, 0)); v = [b.verts.new((p, 0, q)) for p, q in pts]
            for i in range(10): b.faces.new((av, v[i], v[(i + 1) % 10])); b.faces.new((ar, v[(i + 1) % 10], v[i]))
            bmesh.ops.recalc_face_normals(b, faces=b.faces)
        pose(objet(f, (0, y, z)), soie('#e8221a', .3), False); [barre((a[0], y, z + a[1]), (b[0], y, z + b[1]), .008, mat('#f6cf4a', .4, emi=.3)) for a, b in zip(pts, pts[1:] + pts[:1])]; [barre((0, y - .052, z), (a[0], y, z + a[1]), .005, mat('#f6cf4a', .4, emi=.3)) for a in pts]
        tore(0, y, z, 92 * g, .008, mat('#f6cf4a', .4, emi=.3), DEB); [pompon(s * 78 * g, y, z - 46 * g, .8, c) for s, c in ((-1, '#3fa35a'), (1, '#f06a9a'))]; pompon(0, y, z - 90 * g, .8, '#f2a922')
    elif k == 'carpe':
        c, c2 = soie('#f0601a', .3), soie('#ffb43a', .3); bille(-.02, y, z, 1, c, (.2, .085, .105)); [fil([(-.02 + u, y - math.cos(a) * .09 * q, z + math.sin(a) * .11 * q) for a in [math.radians(v) for v in range(-85, 86, 17)]], .004, LAITON()) for u in (-.1, -.05, 0, .05, .1) for q in [math.sqrt(1 - (u / .2) ** 2)]]
        [bille(.2, y, z + s * .055, 1, c2, (.085, .012, .035), (0, -s * .65, 0)) for s in (-1, 1)]; [bille(p, y - .02, z + q, 1, c2, (a, .012, b), (0, w, 0)) for p, q, a, b, w in ((.0, .115, .08, .035, .2), (-.02, -.105, .05, .025, -.4), (.09, -.085, .035, .02, -.5))]
        [bille(-.13, y - s * .066, z + .03, .026, mat('#fff8e8', .3, coat=.6)) for s in (1,)]; bille(-.137, y - .089, z + .031, .013, NOIR()); tore(-.212, y, z - .012, .02, .009, c2, (0, math.pi / 2, 0)); [fil([(-.2, y - .03, z - .02), (-.24, y - .04, z - .05), (-.235, y - .04, z - .085)], .003, LAITON())]
        [barre((u, y, z + .1), (0, y, z + 94 * g), .003, LAITON()) for u in (-.1, .09)]; pompon(-.02, y, z - .1, .9)
    ciel('#a08a78', .55); aire((-1.4, 1, 3.4), (0, y, OEIL), 1.6, 55, '#ffe2bd'); aire((1.6, 2.4, 1), (0, y, OEIL), 1.2, 14, '#ffb070')
def toit(x0, x1, y, z, prof, monte, c='#a8553a', pas=.2):  # tuiles rondes en rangs, face à nous
    n = int((x1 - x0) / pas); p = (x1 - x0) / n; L = math.hypot(prof, monte); inc = math.atan2(monte, prof)
    o = bloc((x0 + x1) / 2, y + prof / 2, z + monte / 2 - .03, x1 - x0, L, .05, mat(teinte(c, .55), .9), 0); o.rotation_euler = (inc, 0, 0); r = random.Random(3)
    for i in range(n + 1):
        for j in range(max(2, int(L / .45))): u = (j + .5) / max(2, int(L / .45)); cyl(x0 + i * p, y + prof * u, z + monte * u + .02 - .006 * (j % 2), p * .33, L / max(2, int(L / .45)) * 1.04, mat(teinte(c, r.choice([.8, .92, 1, 1.1])), .8, bump=.2), p * .29, bev=.0, rot=(inc - math.pi / 2, 0, 0), v=14)
        cyl(x0 + i * p, y - .015, z + .015, p * .34, .04, mat(teinte(c, 1.15), .8), rot=DEB, bev=.01, v=16)
def bambou(x, y, z, h, r=.03, c='#8fae4e', pen=0):
    g = groupe(lambda: [(cyl(0, 0, (i + .5) * .32, r, .312, mat(c, .4, coat=.2), bev=.004, v=16), tore(0, 0, (i + 1) * .32, r, r * .16, mat(teinte(c, .8), .5))) for i in range(int(h / .32))]); tourne(g, 0, 0, 0, 'Y', pen) if pen else None; bouge(g, x, y, z)
def carrelage(c1, c2, pas=.5, y1=MUR, y0=2.2, motif=None):
    r = random.Random(2); bloc(0, 5, -.12, 16, 7, .1, mat('#1c120a', .9), 0)
    for i in range(-14, 14):
        for j in range(int((y1 - y0) / pas) + 1): bloc((i + .5) * pas, y0 + (j + .5) * pas, -.03, pas - .012, pas - .012, .06, mat(teinte(c1 if (i + j) % 2 else c2, r.choice([.92, 1, 1.06])), .4, coat=.2), .006, seg=1); motif and abs(i) < 9 and motif((i + .5) * pas, y0 + (j + .5) * pas, (i + j) % 2)

def atelier(e):                                           # fenêtre transparente : la pleine lune est animée par le jeu
    d = MUR; mur('#cf9a4e', [(100, 100, 320, 300)]); carrelage('#b5603c', '#a65434', .55); B, Bz = bois('#5a2f1a'), bois('#5a2f1a', 'z'); lambris('#5a2f1a', 575)
    [rect(x, -20, 46, 760, d - .12, .2, Bz, .02) for x in (18, 478, 990, 1542)]; rect(-40, 30, 1700, 44, d - .16, .24, B, .02)      # poteaux et poutre
    b, bz = bois('#7a3a20'), bois('#7a3a20', 'z'); [rect(x, 88, 16, 324, d - .076, .2, bz, .012) for x in (86, 418)]; [rect(86, y, 348, 16, d - .07, .2, b, .012) for y in (86, 398)]; rect(76, 412, 368, 16, d - .2, .3, b, .02)
    [rect(100 + i * 64 - 3, 100, 6, 300, d - .02, .05, bz, .006) for i in range(1, 5)]; [rect(100, y, 320, 6, d - .025, .05, b, .006) for y in (160, 250, 340)]
    y = 6.5; z0, z1 = Z(520, y), Z(160, y); [rect(x, 150, 20, 590, y + .06, .06, Bz, .012) for x in (600, 880)]; barre((X(750, y), y + .1, z1 + .1), (X(750, 7.2), 7.2, 0), .03, B)      # métier et soie tendue
    fr = bois('#7a3a20'); [rect(560, q, 380, 20, y - .03, .07, fr, .015) for q in (160, 500)]; [rect(q, 162, 20, 356, y - .036, .07, bois('#7a3a20', 'z'), .015) for q in (560, 920)]; rect(576, 176, 348, 328, y, .012, mat('#fbf0d8', .6, coat=.15, emi=.08), .002)
    [barre((X(a, y), y - .04, Z(b2, y)), (X(a + u, y), y - .04, Z(b2 + v, y)), .004, mat('#d0ad74', .8)) for a, b2, u, v in [(580, 186 + i * 34, 12, 8) for i in range(10)] + [(908, 186 + i * 34, 12, 8) for i in range(10)]]
    q = y - .012
    def motif(s):                                         # moitié de motif : lotus, nuages, carpe
        P = lambda pts, c, dd=0: prisme([(750 + s * a, b3) for a, b3 in (pts if s > 0 else pts[::-1])], q - dd, .008, mat(c, .6), .001)
        def petale(cx, cy, L, l, a, c, dd=0): P([(cx + math.sin(a) * L * t + math.cos(a) * l * w, cy - math.cos(a) * L * t + math.sin(a) * l * w) for t, w in ((0, .12), (.25, .8), (.5, 1), (.75, .7), (1, 0), (.75, -.7), (.5, -1), (.25, -.8), (0, -.12))], c, dd)
        for i, (a, c) in enumerate(((1.45, '#d2456a'), (1.05, '#e0607f'), (.65, '#ee86a0'))): petale(4, 392, 104 - i * 6, 20, a, c, .003 * i)
        P([(1, 296), (15, 330), (18, 356), (8, 392), (1, 394)], '#f7b0c0', .011); petale(2, 400, 82, 15, 1.9, '#4f9a68', -.008); petale(2, 402, 96, 15, 2.35, '#3b8258', -.005)
        for i, (u, v) in enumerate(((30, 214), (56, 204), (82, 216), (56, 222))): cyl(X(750 + s * u, q), q - .003 * i, Z(v, q), (15 + 4 * (i == 1)) * q / F, .008, mat('#e8b23a', .5), rot=DEB, bev=0)
        for r2 in (): fil([(X(750 + s * math.sin(a) * r2, q), q - .004, Z(262 - math.cos(a) * r2 * .5, q)) for a in [i * .2 for i in range(1, 15)]], .004, mat('#c4403a', .6))
        P([(108, 300), (126, 288), (146, 292), (156, 306), (146, 322), (124, 324)], '#e8742e', 0); P([(110, 304), (90, 288), (94, 306), (90, 322)], '#e8742e', 0); cyl(X(750 + s * 146, q), q - .004, Z(302, q), .012, .006, NOIR(), rot=DEB, bev=0)
        fil([(X(750 + s * a, q), q - .004, Z(478 + 5 * math.sin(a * .12), q)) for a in range(4, 160, 12)], .006, mat('#3b78a8', .6)); fil([(X(750 + s * a, q), q - .004, Z(462 + 5 * math.sin(a * .12 + 1), q)) for a in range(20, 160, 12)], .005, mat('#6fa8c4', .6))
    motif(-1)
    if e == 'soie': motif(1)
    else: [bloc(X(750, q), q - .002, Z(184 + i * 16, q), .006, .003, .03, mat('#a88a68', .8), 0) for i in range(20)]
    h = .72; f = 1600 * (OEIL - h) / 305; x0, x1 = X(30, f), X(1030, f); T1 = bois('#8a4a26'); n = 5; pr = (6.15 - f) / n; [bloc((x0 + x1) / 2, f + (i + .5) * pr, h - .035, x1 - x0, pr - .006, .07, bois(teinte('#9a5630', (1, .93, 1.05, .96, 1.02)[i])), .012) for i in range(n)]      # établi
    [bloc(u, v, h / 2 - .04, .1, .1, h - .07, Bz, .015) for u in (x0 + .1, x1 - .1) for v in (f + .1, 6.0)]; bloc((x0 + x1) / 2, f + .08, h - .12, x1 - x0 - .2, .05, .1, B, .01); bloc((x0 + x1) / 2, 5.1, .2, x1 - x0 - .1, 1.7, .04, T1, .01)
    for i, c in enumerate(('#d2382f', '#f2bb3d', '#3b78c8', '#f06a9a', '#fbf0d8', '#3fa35a', '#8a5ab8')): cyl(x0 + .35 + i * .27, 4.95, .31 + .0 * i, .1, 1.3, mat(c, .5, coat=.3), rot=DEB, bev=.01); cyl(x0 + .35 + i * .27, 4.29, .31, .03, .02, bois('#caa36a'), rot=DEB, bev=0)
    y = 5.15; k = y / F; C = [('#d2382f', '#c9b58e'), ('#f2c62e', '#8a9ab0'), ('#2e6fd1', '#c9b58e'), ('#f8f4ea', '#a8603c'), ('#26222a', '#8a9ab0')]      # pots de teinture
    for i, (c, p) in enumerate(C): x = X(140 + i * 66, y); tour(x, y, h, [(0, 0), (20 * k, 0), (28 * k, 14 * k), (31 * k, 34 * k), (27 * k, 56 * k), (23 * k, 62 * k), (27 * k, 68 * k), (24 * k, 69 * k), (20 * k, 62 * k), (0, 60 * k)], mat(p, .35, coat=.6)); cyl(x, y, h + 63 * k, 21 * k, .006, mat(c, .12, coat=1), bev=0); bille(x, y - 29 * k, h + 32 * k, 1, mat(c, .25, coat=.8), (9 * k, 4 * k, 20 * k)); bille(x + 4 * k, y - 30 * k, h + 14 * k, 1, mat(c, .25, coat=.8), (4 * k, 3 * k, 9 * k))
    for i, (px, a) in enumerate(((476, -.2), (492, .05), (508, .25))): x = X(490, 5.3); cyl(x + a * .1, 5.3, h + .24, .008, .3, bois('#caa36a', 'z'), rot=(0, a, 0)); bille(x + a * .32, 5.3, h + .42, 1, mat(('#d2382f', '#26222a', '#3b78c8')[i], .8), (.018, .018, .05), (0, a, 0))
    tour(X(490, 5.3), 5.3, h, [(0, 0), (.06, 0), (.065, .16), (.055, .16), (0, .02)], mat('#3b6a8a', .3, coat=.6))
    def lettre(): bloc(0, 0, 0, .56, .36, .006, mat('#f3e2b4', .85, bump=.1), .002); [bloc(-.03 - (i * 7 % 3) * .02, .12 - i * .055, .005, .4 - (i * 5 % 4) * .04, .012, .002, mat('#4a3424', .8), 0) for i in range(5)]; cyl(.2, -.12, .008, .035, .012, mat('#c4303a', .3, coat=.6)); [cyl(0, s * .185, .0, .013, .6, bois('#7a3a20'), rot=(0, math.pi / 2, 0)) for s in (-1, 1)]
    g = groupe(lettre); tourne(g, 0, 0, 0, 'X', .55); y = 4.75; bouge(g, X(710, y), y, h + .11); bloc(X(710, y), y + .12, h + .06, .4, .16, .12, mat('#a8442e', .5, coat=.2), .01)
    y = 5.0; [bambou(X(800 + i * 10, y), y + .1 * i, h + .03 + .0 * i, .9, .012, '#c9b05a', math.pi / 2 - .04) for i in range(3)]; tore(X(560, 4.7), 4.7, h + .02, .07, .012, mat('#c4303a', .7)); tore(X(560, 4.7), 4.7, h + .04, .065, .012, mat('#c4303a', .7))
    f = 5.2; h = Z(652, f); w = 420 * f / F; xm = X(1260, f); bas = HOR + F * OEIL / f; bloc(xm, f + .42, h - .02, w, .86, .05, T1, .015); rect(1062, 664, 396, bas - 664, f + .02, .75, bois('#6d3a20'), .015); rect(1080, 690, 360, 120, f - .02, .04, T1, .02); rect(1090, 700, 340, 100, f - .028, .02, bois('#7a4022'), .012); tore(X(1260, f), f - .05, Z(752, f), .06, .012, LAITON(), DEB); cyl(X(1260, f), f - .04, Z(736, f), .035, .02, LAITON(), rot=DEB); [rect(1080 + i * 184, 820, 176, 30, f - .01, .03, T1, .01) for i in range(2)]      # comptoir
    y = 5.36; k = y / F; [rect(1090, q, 340, 11, y, .07, fr, .01) for q in (540, 636)]; [rect(q, 540, 11, 106, y, .07, bois('#7a3a20', 'z'), .01) for q in (1090, 1419)]; rect(1100, 572, 320, 8, y + .005, .06, fr, .006)      # boulier
    for i in range(8):
        p = 1122 + i * 39.4; cyl(X(p, y), y + .035, Z(593, y), .006, 92 * k, mat('#caa36a', .5), bev=0)
        for q in (562, 595, 606, 617, 628) if i % 3 else (556, 588, 606, 617, 628): bille(X(p, y), y + .035, Z(q, y), 1, mat('#a8281e' if q > 580 else '#d99a2e', .25, coat=.7), (14 * k, 14 * k, 5.4 * k))
    cyl(X(1275, 7.1), 7.05, Z(118, 7.1), .035, 540 * 7.1 / F, mat('#c9b05a', .45, coat=.2), rot=(0, math.pi / 2, 0)); [tore(X(p, 7.1), 7.05, Z(118, 7.1), .036, .008, mat('#a88c3e', .5), (0, math.pi / 2, 0)) for p in range(1050, 1530, 80)]      # tringle des lanternes
    u = d - .34; rect(1056, 372, 470, 14, u, .32, T1, .01); [bloc(X(p, u), d - .14, Z(400, u), .05, .26, .12, B, .012) for p in (1090, 1490)]
    for i, (p, c) in enumerate(((1084, '#d2382f'), (1112, '#f2bb3d'), (1098, '#3b78c8'))): cyl(X(p, u), u + .15, Z(372, u) + (.065 if i < 2 else .175), .063, .3, mat(c, .5, coat=.3), rot=DEB)
    tour(X(1190, u), u + .15, Z(372, u), [(0, 0), (.07, 0), (.11, .1), (.09, .2), (.05, .24), (.06, .27), (0, .27)], mat('#3b6a8a', .25, coat=.8)); [bloc(X(1300 + i * 0, u), u + .15, Z(372, u) + .035 + i * .07, .34 - i * .03, .24, .065, mat(c, .6), .008, (i - 1) * .08) for i, c in enumerate(('#8a4a26', '#b0483a', '#3f7a5a'))]; tour(X(1430, u), u + .15, Z(372, u), [(0, 0), (.1, 0), (.13, .12), (.12, .12), (0, .02)], mat('#caa36a', .8, bump=.6, ech=3)); [bambou(X(1430, u) + (i - 2) * .02, u + .15, Z(372, u) + .02, .34, .008, '#c9b05a', (i - 2) * .14) for i in range(5)]
    y = d - .02; [(rect(1070 + i * 74, 440, 54, 70, y, .012, mat(c, .5, coat=.2), .003), bille(X(1097 + i * 74, y), y - .02, Z(444, y), .016, LAITON())) for i, c in enumerate(('#d2382f', '#f2a922', '#3fa35a', '#3b78c8', '#8a5ab8', '#f06a9a'))]      # échantillons de soie
    plante(X(1535, 5.4), 5.6, 0, .8, pot='#3b6a8a')
    ciel('#7a86b8', .35); aire((-.8, .8, 3.7), (0, 6.3, .8), 3, 120, '#ffd9a4'); point((X(1290, 6.4), 6.2, Z(210, 6.4)), 30, '#ff9f50', .2); point((X(1130, 6.4), 6.2, Z(240, 6.4)), 14, '#ffb060', .15); aire((X(260, 9.4), 9.4, 2.9), (-.9, 5.2, .5), 1.4, 130, '#a9bfff'); point((X(480, 5.6), 5.4, 2.6), 40, '#ffc27c', .15)

def cour(e):                                              # ciel transparent : lune, étoiles et carpes sont animées par le jeu
    D = 14.0; W0 = X(-60, D); W1 = X(1660, D); pl = mat('#dba84a', .85, bump=.15, ech=.3); sol = HOR + F * OEIL / D
    for a, b in ((-60, 590), (1010, 1660)): rect(a, 312, b - a, sol - 312, D, .4, pl, .02); rect(a, sol - 34, b - a, 34, D - .05, .5, mat('#8a7a68', .9, bump=.3), .03); toit(X(a, D), X(b, D), D - .45, Z(312, D), .7, .32)
    r = random.Random(5)
    for a, w, h in ((-60, 330, 130), (300, 250, 180), (1060, 260, 170), (1340, 330, 120)): rect(a + 20, h + 60, w - 40, 200, D + 3, 1, mat('#9a6a3a', .9), 0); toit(X(a, D + 2.6), X(a + w, D + 2.6), D + 2.6, Z(h + 74, D + 2.6), 1.8, .9, '#7a4a40', .3); [rect(a + 50 + i * 74, h + 90, 34, 60, D + 2.95, .1, mat('#ffb45a', .5, emi=1.6), 0) for i in range(int((w - 70) // 74))]
    Bz, B = bois('#5a2414', 'z'), bois('#5a2414'); [rect(p, 128, 30, sol - 128, D - .35, .5, Bz, .03) for p in (590, 980)]; [bloc(X(p, D), D - .1, .12, .5, .7, .24, mat('#9a9080', .9, bump=.3), .04) for p in (605, 995)]; rect(590, 118, 420, 28, D - .36, .5, B, .03)      # portail
    g = D - .1; [rect(p, 146, 178, sol - 154, g, .16, mat('#b0291c', .6, coat=.05), .02) for p in (621, 801)]; [[bille(X(p + a * 44, g), g - .02, Z(196 + b * 74, g), .05, LAITON(), (1, .7, 1)) for a in range(4) for b in range(5)] for p in (644, 826)]; [tore(X(p, g), g - .06, Z(420, g), .11, .018, LAITON(), DEB) for p in (764, 838)]; [cyl(X(p, g), g - .03, Z(408, g), .08, .05, LAITON(), rot=DEB) for p in (764, 838)]
    toit(X(560, D), X(1040, D), D - 1.0, Z(124, D), 1.5, .75, '#b0583a', .24); [bille(X(p, D), D - .9, Z(112, D), 1, mat('#b0583a', .7), (.5, .12, .08), (0, s * .5, 0)) for p, s in ((556, 1), (1044, -1))]; cyl(X(800, D), D + .5, Z(32, D), .1, 480 * D / F, mat('#8a4430', .7), rot=(0, math.pi / 2, 0)); cadenas(800, 356, D - .6, 62, trou=False)
    [rect(p, 214, 30, 150, D - .42, .04, mat('#a8281e', .5), .006) for p in (546, 1024)]
    for j in range(26):                                   # dalles de la cour
        y = 3.4 + j * .42
        for i in range(-16, 17):
            x = (i + .5 * (j % 2)) * .62
            if abs(x * F / y) < 900: bloc(x, y, -.03 - r.random() * .008, .6, .4, .06, mat(teinte('#8d8478', r.choice([.86, .94, 1, 1.07])), .8, bump=.25), .015, seg=2)
    bloc(0, 9, -.1, 26, 13, .06, mat('#4a4436', .95), 0)
    def anneau(a, b2, n=44): return [(800 + a * math.cos(i * math.tau / n), 728 + b2 * math.sin(i * math.tau / n)) for i in range(n)]
    S0 = lambda px, py, z=0: (X(px, PROF(py, z)), PROF(py, z), z); ext, bo = anneau(286, 112), anneau(262, 98)      # bassin
    def eau(b): b.faces.new([b.verts.new(S0(*p, .03)) for p in bo]); bmesh.ops.recalc_face_normals(b, faces=b.faces)
    pose(objet(eau, (0, 0, 0)), mat('#107884', .2), False)
    for i, p in enumerate(ext): x, y, _ = S0(*p); q = ext[(i + 1) % len(ext)]; x2, y2, _ = S0(*q); L = math.hypot(x2 - x, y2 - y); bloc((x + x2) / 2, (y + y2) / 2, .07, L * .98, .3 + r.random() * .06, .2 + r.random() * .05, mat(teinte('#9a9488', r.choice([.85, 1, 1.1])), .85, bump=.4), .05, math.atan2(y2 - y, x2 - x))
    for px, py, k in ((640, 690, .32), (700, 672, .2), (940, 762, .24), (985, 742, .17), (760, 796, .17)):
        x, y, _ = S0(px, py); cyl(x, y, .045, k, .012, mat('#3f8a45', .4, coat=.3), bev=.004); [bloc(x + math.cos(a) * k * .5, y + math.sin(a) * k * .5, .053, k * .9, .006, .004, mat('#6fb060', .5), 0, a) for a in [i * math.tau / 9 for i in range(9)]]
        if k in (.32, .24): nenuphar(x + .05, y, .06, .17 if k > .3 else .13)
    d = 6.75; c = X(240, d); y = d + .5; h = .64      # puits
    for l in range(4):
        for i in range(16): a = (i + .5 * (l % 2)) * math.tau / 16; bloc(c + math.cos(a) * .46, y + math.sin(a) * .46, .08 + l * .16, .19, .16, .15, mat(teinte('#958d7e', r.choice([.82, .95, 1.06])), .85, bump=.4), .03, a + math.pi / 2)
    tore(c, y, h + .02, .46, .075, mat('#a8a090', .8, bump=.3)); cyl(c, y, h - .1, .4, .02, mat('#0c2a38', .08, coat=1), bev=0); [bloc(c + s * .5, y, .75, .07, .09, 1.5, bois('#6b3a20', 'z'), .012) for s in (-1, 1)]; cyl(c, y, 1.3, .045, 1.1, bois('#7a4a28'), rot=(0, math.pi / 2, 0)); tore(c, y, 1.3, .055, .02, mat('#d0ad74', .9)); cyl(c, y, 1.12, .009, .32, mat('#d0ad74', .9), bev=0); tour(c, y, .76, [(0, 0), (.09, 0), (.115, .2), (.1, .2), (0, .03)], bois('#8a5a34', 'z')); tore(c, y, .86, .104, .008, mat('#5c626c', .4, .8)); o = bloc(c + .02, y - .02, 1.0, .13, .02, .12, mat('#fbf0d8', .8), .003); o.rotation_euler = (.1, .3, 0)
    toit(c - .68, c + .68, y - .42, 1.48, .44, .26, '#b0583a', .15); bloc(c, y + .02, 1.76, 1.4, .1, .06, mat('#8a4430', .7), .02)
    d = 6.5; k = d / F; x, z = X(1350, d), Z(560, d); rg0 = mat('#b5231a', .3, coat=.6); cyl(x, d + .3, z, 116 * k, .55, rg0, 122 * k, rot=DEB, bev=.03, v=72); cyl(x, d + .02, z, 104 * k, .03, mat('#f0dcb0', .7, bump=.08, coat=.1), rot=DEB, bev=.008, v=72); [bille(x + math.cos(a) * 110 * k, d + .012, z + math.sin(a) * 110 * k, .02, LAITON()) for a in [i * math.tau / 26 for i in range(26)]]; tore(x, d + .0, z, 82 * k, .008, mat('#c4403a', .6), DEB)      # tambour
    [bloc(x + s * .47, d + .25, .42, .08, .1, .84, Bz, .015) for s in (-1, 1)]; [bloc(x + s * .47, d + .25, .04, .12, .62, .08, B, .02) for s in (-1, 1)]; bloc(x, d + .25, .22, .94, .08, .09, B, .015); [bille(x + s * .47, d + .25, .87, .06, LAITON()) for s in (-1, 1)]
    for s in (0, 1): y1 = d - .2; a = (X(1262 + s * 20, y1), y1, .28 + .04 * s); b2 = (X(1430 + s * 20, y1), y1 + .1, .33); barre(a, b2, .014, bois('#caa36a')); bille(*a, .035, mat('#c4303a', .5))
    for px, d2, n, sd in ((40, 9.5, 7, 1), (1560, 9.0, 8, 2), (470, 12.6, 5, 3)):      # bambous
        q = random.Random(sd)
        for i in range(n):
            x = X(px, d2) + (q.random() - .5) * .9; y = d2 + (q.random() - .5) * .6; H1 = 2.6 + q.random() * 1.6; pen = (q.random() - .5) * .16; bambou(x, y, 0, H1, .035, q.choice(['#7fa045', '#6b9040', '#94b050']), pen)
            for t in range(16): v = H1 * (.4 + .6 * q.random()); feuille(x + math.sin(pen) * v, y, v, .34 + q.random() * .2, .035, q.random() * 6.3, .9, mat(q.choice(['#4f8a3c', '#6aa84c', '#3f7634']), .5, sub=.06), .4)
    tour(X(455, 8.4), 8.4, 0, [(0, 0), (.24, 0), (.3, .2), (.28, .36), (.33, .4), (.26, .4), (0, .34)], mat('#3b6a8a', .25, coat=.8)); [feuille(X(455, 8.4), 8.4, .36, .7, .06, i * 2.4, .7, mat(('#3f8f45', '#57a852')[i % 2], .45), .9) for i in range(16)]
    d2 = 9.2; x = X(1130, d2); p0 = mat('#a49c8c', .9, bump=.4); bloc(x, d2, .1, .5, .5, .2, p0, .04); cyl(x, d2, .5, .1, .65, p0); bloc(x, d2, .86, .46, .46, .1, p0, .03); bloc(x, d2, 1.06, .3, .3, .3, mat('#ffb45a', .5, emi=3), .02); [bloc(x + a * .15, d2 + b * .15, 1.06, .06, .06, .32, p0, .01) for a in (-1, 1) for b in (-1, 1)]; cyl(x, d2, 1.32, .42, .24, p0, .08, v=4, rot=(0, 0, math.pi / 4), bev=.02); bille(x, d2, 1.48, .07, p0)      # lanterne de pierre
    ciel('#4a5c9a', .55); aire((6, 3, 9), (0, 9, 0), 5, 420, '#8fa8f0'); [point((X(p, 8), 8, Z(150, 8)), 60, '#ff9a50', .25) for p in (80, 400, 720, 1040, 1360)]; point((X(800, 12), 12.2, 1.9), 60, '#ffb060', .3); point((x, d2 - .35, 1.05), 12, '#ffb45a', .08); point((X(1250, 5), 4.9, 2.2), 28, '#ffb878', .2); point((X(300, 5), 5, 2.3), 28, '#ffb878', .2)
def nenuphar(x, y, z, k, c=('#f06a9a', '#f78fb4', '#ffd0de')):
    for n, (nb, inc) in enumerate(((10, 1.2), (8, .8), (5, .35))):
        for i in range(nb): a = (i + n * .5) * math.tau / nb; v = Vector((math.cos(a) * math.sin(inc), math.sin(a) * math.sin(inc), math.cos(inc))); o = bille(x + v.x * k * .6, y + v.y * k * .6, z + v.z * k * .6 + .02, 1, mat(c[n], .5, sub=.15, emi=.12), (k * .22, k * .08, k * .55)); o.rotation_euler = v.to_track_quat('Z', 'Y').to_euler()
    bille(x, y, z + k * .3, k * .2, mat('#f5c33b', .5))

BETES = [('#9aa0ac', 'rond', 'fin'), ('#7a6a60', 'corne', 'large'), ('#f09a3a', 'petit', 'raye'), ('#f3ead6', 'pointe', 'chat'), ('#3fa35a', 'bois', 'dragon'), ('#8fbf4a', '', 'serpent'), ('#9a5a34', 'pointe', 'long'), ('#efe6d6', 'corne', 'barbe'), ('#a8683c', 'cote', 'singe'), ('#f3ead6', 'crete', 'bec'), ('#d9a05a', 'tombe', 'chien'), ('#f2a0a8', 'pointe', 'groin')]
def tete(i, x, y, z, k):                                  # les douze animaux du calendrier (le chat, pas le lapin)
    c, o, m = BETES[i]; M = mat(c, .55, coat=.2); F2 = mat(teinte(c, .7), .6); C = mat('#fff4e0', .6); n = NOIR(); g = lambda a, b, r, mm, e=(1, 1, 1), w=0, dy=0: bille(x + a * k, y - dy * k, z + b * k, r * k, mm, e, (0, w, 0))
    g(0, 0, .42, M, (1, .6, .95 if m != 'long' else 1.15))
    for s in (-1, 1):
        g(s * .16, .1, .055, n, (1, .6, 1.2), 0, .27); g(s * .145, .125, .018, C, dy=.31)
        if o == 'rond': g(s * .34, .34, .2, M, (1, .4, 1)); g(s * .34, .34, .12, mat('#f0b0b8', .6), (1, .4, 1), 0, .06)
        if o == 'petit': g(s * .32, .32, .13, M, (1, .5, 1))
        if o == 'pointe': g(s * .27, .4, .15, M, (.7, .4, 1.3), s * .3); g(s * .27, .39, .08, mat('#f0a8a8', .6), (.7, .4, 1.3), s * .3, .05)
        if o == 'corne': fil([(x + s * .2 * k, y, z + .34 * k), (x + s * .46 * k, y, z + .46 * k), (x + s * .44 * k, y, z + .68 * k)], .05 * k, mat('#e6d3a4', .5)); g(s * .45, .14, .12, M, (1.3, .4, .6), s * .3)
        if o == 'bois': fil([(x + s * .16 * k, y, z + .34 * k), (x + s * .26 * k, y, z + .58 * k), (x + s * .42 * k, y, z + .66 * k)], .035 * k, mat('#f2c23a', .4)); g(s * .44, .0, .16, mat('#f2a922', .5), (1.2, .4, .5), -s * .5)
        if o == 'cote': g(s * .42, .02, .14, M, (1, .4, 1)); g(s * .42, .02, .08, mat('#f0c8a0', .6), (1, .4, 1), 0, .05)
        if o == 'tombe': g(s * .38, .06, .15, F2, (.7, .5, 1.6), -s * .25, .05)
    if o == 'crete': [g(a, .44 + (.04 if a == 0 else 0), .1, mat('#d2282f', .5), (.8, .5, 1.2)) for a in (-.12, 0, .12)]
    if m in ('fin', 'chat'): g(0, -.12, .15, C, (1.2, .6, .8), 0, .2); g(0, -.05, .045, mat('#f0808a', .5), (1.2, .8, .8), 0, .31); [barre((x + s * .14 * k, y - .3 * k, z + (-.1 + q) * k), (x + s * .44 * k, y - .22 * k, z + (-.1 + q * 2.2) * k), .009 * k, n) for s in (-1, 1) for q in (-.04, .02)]
    if m == 'large': g(0, -.2, .24, mat('#c9a890', .6), (1.2, .6, .75), 0, .16); [g(s * .1, -.17, .035, n, dy=.31) for s in (-1, 1)]
    if m == 'raye': g(0, -.14, .17, C, (1.3, .6, .8), 0, .18); g(0, -.05, .05, n, (1.2, .8, .8), 0, .3); [g(a, b, .05, n, (e, .3, f), w, .24) for a, b, e, f, w in ((0, .32, .5, 1.6, 0), (-.11, .3, .5, 1.3, .2), (.11, .3, .5, 1.3, -.2), (-.35, .0, 1.6, .5, .2), (.35, .0, 1.6, .5, -.2))]
    if m == 'dragon': g(0, -.16, .2, mat('#6fc46a', .5), (1.25, .7, .8), 0, .18); [g(s * .09, -.1, .04, n, dy=.32) for s in (-1, 1)]; [fil([(x + s * .16 * k, y - .3 * k, z - .16 * k), (x + s * .4 * k, y - .3 * k, z - .1 * k), (x + s * .5 * k, y - .28 * k, z - .28 * k)], .016 * k, mat('#f2c23a', .4)) for s in (-1, 1)]
    if m == 'serpent': g(0, -.16, .16, mat('#c8e08a', .5), (1.2, .6, .7), 0, .18); [barre((x, y - .3 * k, z - .2 * k), (x + s * .05 * k, y - .34 * k, z - .42 * k), .014 * k, mat('#d2282f', .5)) for s in (-1, 1)]; [g(s * .22, .3, .05, F2, dy=.18) for s in (-1, 0, 1)]
    if m == 'long': g(0, -.26, .2, mat('#c9a07a', .6), (.95, .7, 1), 0, .16); [g(s * .08, -.28, .03, n, dy=.32) for s in (-1, 1)]; [g(.0, .44 - q * .13, .1, mat('#3a2218', .7), (.8, .6, 1.2), .2, .2 - q * .02) for q in range(3)]
    if m == 'barbe': g(0, -.18, .15, C, (1, .7, .9), 0, .2); g(0, -.1, .035, n, (1.4, .8, .8), 0, .34); g(0, -.44, .1, C, (.6, .5, 1.6), 0, .1)
    if m == 'singe': g(0, -.02, .28, mat('#f0c8a0', .6), (1.05, .5, .95), 0, .14); [g(s * .13, .08, .05, n, dy=.3) for s in (-1, 1)]; g(0, -.06, .03, n, dy=.3); g(0, -.17, .08, mat('#b0483a', .6), (1.4, .4, .35), 0, .26)
    if m == 'bec': g(0, -.08, .11, mat('#f2a922', .4), (1, 1.4, .8), 0, .28); g(0, -.27, .08, mat('#d2282f', .5), (.8, .5, 1.3), 0, .2)
    if m == 'chien': g(0, -.14, .17, C, (1.1, .7, .85), 0, .2); g(0, -.05, .06, n, (1.2, .8, .8), 0, .32); g(0, -.27, .06, mat('#f0707a', .5), (.9, .4, 1.2), 0, .28)
    if m == 'groin': g(0, -.1, .15, mat('#ea7f8c', .5), (1.2, .7, .85), 0, .22); [g(s * .06, -.1, .03, mat('#8a3a48', .6), (1, .6, 1.3), 0, .33) for s in (-1, 1)]
def ancetres(e):
    d = MUR; L, Lz = bois('#7a2418'), bois('#7a2418', 'z'); mur('#3a6f60'); lambris('#5a1f14', 560); g0 = LAITON()
    def fl(x, y, p): p and [bille(x + math.cos(a) * .12, y + math.sin(a) * .12, .001, 1, mat('#3b6a8a', .5), (.075, .04, .003), (0, 0, a)) for a in (.785, 2.356, 3.927, 5.498)]
    carrelage('#e9d9b4', '#b5603c', .52, motif=fl)
    [cyl(X(p, d - .25), d - .25, 2, .13, 4.4, mat('#8a1f16', .25, coat=.8)) for p in (56, 440, 1160, 1546)]; [tore(X(p, d - .25), d - .25, Z(q, d - .25), .135, .018, g0) for p in (56, 440, 1160, 1546) for q in (66, 690)]; rect(-40, 14, 1700, 46, d - .3, .3, L, .02); rect(-40, 24, 1700, 6, d - .31, .02, g0, .002)
    [rect(p, 60, 12, 200, d - .04, .05, Lz, .004) for p in range(480, 700, 44)]; [rect(p, 60, 12, 200, d - .04, .05, Lz, .004) for p in range(910, 1130, 44)]; [rect(a, q, 212, 10, d - .045, .05, L, .004) for a in (476, 906) for q in (96, 176, 250)]      # claustras
    y = d - .06; rect(692, 72, 216, 186, y, .06, g0, .025); rect(708, 88, 184, 154, y - .012, .03, mat('#6fa38a', .8), .003); q = y - .03; k = q / F; u = X(790, q); v = lambda p: Z(p, q)      # grand-mère Lan
    setattr(cyl(u, q, v(226), 58 * k, 38 * k, mat('#3b5fa8', .7), 26 * k, bev=.03), 'scale', (1, .22, 1)); rect(730, 243, 124, 18, q - .05, .02, g0, .004); cyl(u, q - .02, v(196), 13 * k, 24 * k, mat('#e8b98a', .6), rot=(0, 0, 0)); bille(u, q, v(150), 1, mat('#d8d8dc', .8, bump=.2), (37 * k, .035, 36 * k)); bille(u, q + .0, v(112), 15 * k, mat('#d8d8dc', .8, bump=.2), (1, .5, .9)); bille(u, q - .03, v(160), 1, mat('#ecc098', .55, sub=.1), (30 * k, .04, 33 * k)); [bille(u + s * 11 * k, q - .068, v(157), 1, NOIR(), (4 * k, .006, 2 * k)) for s in (-1, 1)]; fil([(u - 10 * k, q - .068, v(172)), (u, q - .07, v(178)), (u + 10 * k, q - .068, v(172))], 1.5 * k, mat('#b0403a', .5)); [bille(u + s * 18 * k, q - .06, v(168), 1, mat('#f0a088', .6), (5 * k, .006, 4 * k)) for s in (-1, 1)]; [tore(u + s * 11 * k, q - .072, v(157), 7.5 * k, .8 * k, g0, DEB) for s in (-1, 1)]; [bille(u + s * 9 * k, q - .05, v(206), 1, mat('#5a80c8', .6), (12 * k, .012, 6 * k), (0, s * .5, 0)) for s in (-1, 1)]
    bille(X(860, q), q - .03, v(208), 15 * k, mat('#e0372c', .5, emi=1.4), (1, .4, .9)); cyl(X(860, q), q - .03, v(188), 6 * k, 5 * k, g0); cyl(X(860, q), q - .03, v(178), 1 * k, 18 * k, bois('#5a3018'), bev=0)
    f = 6.5; h = Z(406, f); w = 600 * f / F; bas = HOR + F * OEIL / f; bloc(0, f + .36, h - .03, w, .76, .06, L, .015); rect(500, 420, 600, 6, f - .01, .03, g0, .003); rect(520, 430, 560, 96, f + .03, .6, L, .015)      # autel laqué
    [rect(536 + i * 136, 440, 122, 74, f + .01, .03, mat('#a8281e', .3, coat=.6), .012) for i in range(4)]; [tore(X(597 + i * 136, f), f - .0, Z(477, f), .09, .011, g0, DEB) for i in range(4)]; [bille(X(597 + i * 136 + a, f), f - .0, Z(477 + b, f), 1, g0, (.03, .012, .018)) for i in range(4) for a, b in ((0, 0), (-32, 0), (32, 0))]; [rect(p, 526, 30, bas - 526, f + .03, .12, Lz, .015) for p in (520, 1050)]; [bloc(X(p, f), f + .03, .05, .24, .2, .1, L, .03) for p in (530, 1070)]; rect(550, 700, 500, 14, f + .2, .04, L, .008)
    y = f + .3; t = h
    def z2(p): return h
    x = X(800, y); tour(x, y, t, [(0, 0), (.08, 0), (.1, .03), (.15, .1), (.155, .2), (.13, .24), (.15, .26), (.12, .26), (0, .22)], g0); [tore(x + s * .16, y, t + .17, .045, .012, g0, DEB) for s in (-1, 1)]; [cyl(x + (i - 1) * .045, y, t + .4, .005, .36, mat('#a8442e', .8), bev=0, rot=(0, (i - 1) * .06, 0)) for i in range(3)]; [bille(x + (i - 1) * .057, y, t + .58, .009, mat('#ff6a2a', .5, emi=9)) for i in range(3)]
    for p in (560, 1040): x = X(p, y); tour(x, y, t, [(0, 0), (.09, 0), (.085, .02), (.03, .05), (.025, .12), (.06, .15), (.055, .16), (0, .16)], g0); cyl(x, y, t + .25, .03, .19, mat('#d2382f', .4, coat=.3)); bille(x, y, t + .345, .014, mat('#ffd27a', .3, emi=6))
    def fruits(x, L2):
        cyl(x, y - .05, t + .05, .05, .1, mat('#e9eef6', .25, coat=.8), .08); cyl(x, y - .05, t + .11, .2, .03, mat('#e9eef6', .25, coat=.8)); tore(x, y - .05, t + .115, .2, .009, mat('#3b68a8', .3, coat=.6))
        for a, b, dy, r2, c in L2: bille(x + a, y - .05 + dy, t + .125 + b, r2, mat(c, .4, bump=.06, coat=.35), (1, 1, .93))
    fruits(X(660, y), ((-.11, .07, -.04, .08, '#f08a2a'), (.04, .08, -.07, .085, '#f2b83a'), (.13, .07, .04, .07, '#d2382f'), (-.03, .07, .08, .08, '#f08a2a'), (0, .2, -.01, .08, '#f08a2a'))); fruits(X(935, y), ((-.1, .08, -.03, .085, '#7ab04a'), (.06, .07, -.07, .075, '#d2382f'), (.13, .07, .04, .07, '#f2b83a'), (0, .2, 0, .08, '#c4303a')))
    [fil([(X(935, y) + .02 + i * .028, y - .16, t + .14), (X(935, y) + .1 + i * .02, y - .19, t + .19), (X(935, y) + .16 + i * .01, y - .16, t + .27)], .02, mat('#f2ca3a', .5)) for i in range(3)]
    for p, s in ((735, -1), (865, 1)): x = X(p, y); cyl(x, y - .1, t + .02, .06, .035, mat('#e9eef6', .25, coat=.8), .075); tour(x, y - .1, t + .03, [(0, 0), (.045, 0), (.05, .05), (.042, .05), (0, .02)], mat('#e9eef6', .25, coat=.8))
    f = 5.75; h = Z(576, f); bas = HOR + F * OEIL / f; w = 420 * f / F; bloc(0, f + .35, h - .02, w, .74, .04, L, .01); [bloc(s * (w / 2 - .06), f + .06 + b * .58, h / 2, .07, .07, h, Lz, .012) for s in (-1, 1) for b in (0, 1)]      # table et nappe brodée
    n = 60; H = Z(576, f) - Z(692, f); vs = [(X(598 + i * 404 / n, f), f - .03 - .018 * math.sin(i * .62) * (j / 6), h + .008 - H * j / 6 - .012 * (j == 6) * math.cos(i * .31), ) for j in range(7) for i in range(n + 1)]; me = bpy.data.meshes.new('n'); me.from_pydata(vs, [], [(j * (n + 1) + i, (j + 1) * (n + 1) + i, (j + 1) * (n + 1) + i + 1, j * (n + 1) + i + 1) for j in range(6) for i in range(n)]); o = bpy.data.objects.new('n', me); COL.objects.link(o); pose(o, mat('#c4281e', .55, bump=.06, coat=.1)); bloc(0, f + .2, h + .004, 404 * f / F, .5, .01, mat('#c4281e', .55, bump=.06), .003)
    j = f - .06; [barre((X(a, j), j, Z(b, j)), (X(a2, j), j, Z(b2, j)), .006, g0) for a, b, a2, b2 in ((622, 596, 978, 596), (978, 596, 978, 674), (978, 674, 622, 674), (622, 674, 622, 596))]; [fil([(X(800 + s * (70 + c3 * 34) + math.cos(a) * (15 - a) * 1.0, j), j, Z(636 + math.sin(a) * (15 - a), j)) for a in [i * .7 for i in range(14)]], .005, g0) for s in (-1, 1) for c3 in (0, 1, 2)]; [cyl(X(600 + i * 11.1, j), j + .03, Z(698, j), .008, .06, g0, .012, bev=0, v=8) for i in range(37)]
    y = f + .2; cyl(0, y, h + .03, .3, .025, mat('#e9eef6', .25, coat=.8)); tore(0, y, h + .04, .3, .01, mat('#3b68a8', .3, coat=.6))      # gâteaux de lune
    for a, b, z3 in ((-.17, 0, 0), (0, -.08, 0), (.17, 0, 0), (-.08, .02, .085), (.09, .02, .085)): cyl(a, y + b, h + .085 + z3, .08, .075, mat('#c97a34', .45, bump=.1, coat=.4), bev=.015, v=12); cyl(a, y + b, h + .125 + z3, .05, .01, mat('#dd9850', .45, coat=.4), v=12)
    tour(X(690, y), y, h, [(0, 0), (.06, 0), (.095, .05), (.09, .12), (.05, .15), (0, .16)], mat('#3b6a8a', .25, coat=.8)); fil([(X(690, y) + .085, y, h + .07), (X(690, y) + .13, y, h + .1), (X(690, y) + .15, y, h + .14)], .014, mat('#3b6a8a', .25, coat=.8)); fil([(X(690, y) - .06, y, h + .13), (X(690, y), y, h + .25), (X(690, y) + .06, y, h + .13)], .008, bois('#caa36a')); [tour(X(p, y), y - .04, h, [(0, 0), (.03, 0), (.045, .06), (.038, .06), (0, .015)], mat('#3b6a8a', .25, coat=.8)) for p in (895, 928)]
    y = d - .06; rect(96, 146, 288, 388, y, .05, g0, .02); rect(108, 158, 264, 364, y - .012, .03, mat('#f8ecd0', .8), .003); [cyl(X(p, y), y - .02, Z(140, y), .03, .05, g0, rot=DEB) for p in (240,)]; q = y - .03      # calendrier aux douze animaux
    rect(118, 168, 244, 56, q + .008, .02, mat('#c4281e', .5, coat=.2), .006)
    for i in range(12): px, py = 150 + (i % 4) * 60, 262 + (i // 4) * 72; cyl(X(px, q), q, Z(py, q), 28 * q / F, .02, mat(('#f3d79a', '#e9c0a0', '#cfe0c0')[i // 4], .6), rot=DEB, bev=.004); tore(X(px, q), q - .008, Z(py, q), 28 * q / F, .006, g0, DEB); tete(i, X(px, q), q - .02, Z(py + 2, q), .235)
    for i in range(4): rect(124 + i * 60, 468, 52, 44, q + .008, .02, mat('#fffaf0', .7), .003); [rect(130 + i * 60, 478 + j * 11, 40 - 8 * (j == 2), 3, q - .004, .006, mat('#8a6a50', .8), 0) for j in range(3)]
    [cyl(X(1360, y), y - .02, Z(q2, y), .045, 320 * y / F, Lz if 0 else mat('#5a1f14', .3, coat=.6), rot=(0, math.pi / 2, 0)) for q2 in (134, 566)]; [bille(X(p, y), y - .02, Z(q2, y), .055, g0) for p in (1198, 1522) for q2 in (134, 566)]; rect(1222, 136, 276, 430, y - .0, .02, mat('#b0483a', .7), .002); rect(1238, 152, 244, 398, y - .006, .02, mat('#f8ecd0', .85, bump=.06), .002)      # rouleau
    for p in (446, 1154): x = X(p, 6.5); tour(x, 6.5, 0, [(0, 0), (.16, 0), (.27, .35), (.26, .55), (.13, .72), (.16, .82), (.12, .82), (0, .7)], mat('#e9eef6', .2, coat=.9)); [tore(x, 6.5, zz, rr2, .012, mat('#3b68a8', .3, coat=.6)) for zz, rr2 in ((.1, .195), (.62, .215))]; [bille(x + math.sin(a) * .262, 6.5 - math.cos(a) * .262, .42, 1, mat('#3b68a8', .3, coat=.6), (.07, .02, .07), (0, 0, a)) for a in (-.7, 0, .7)]; rr3 = random.Random(p); [(fil([(x, 6.5, .75), (x + a * .5, 6.5 + b * .2, 1.1), (x + a, 6.5 + b * .4, zz)], .012, mat('#5f8a44', .6)), nenuphar(x + a, 6.5 + b * .4, zz - .03, .15)) for a, b, zz in ((-.12, 0, 1.16), (.13, -.2, 1.26), (0, -.4, 1.44))]; [feuille(x, 6.5, .75, .5, .1, a, .5, mat('#4f8a44', .5), 1) for a in (.4, 2.6, 4.0, 5.4)]
    chat(X(330, 4.9), 4.9)
    ciel('#8a6a60', .4); aire((-.6, .8, 3.8), (0, 6.6, .9), 3, 130, '#ffd3a0'); [point((X(p, 6.3), 6.1, Z(318, 6.3)), 16, '#ffb050', .08) for p in (560, 1040)]; [point((X(p, 6.2), 6.0, Z(130, 6.2)), 45, '#ffa860', .2) for p in (540, 1060)]; aire((-2.6, 2, 2.8), (X(330, 4.9), 5, .2), 1, 20, '#ffd9a8')
def chat(x, y):                                           # le chat endormi sur son coussin
    m, b = mat('#e8923e', .9, bump=.5, ech=2), mat('#fff4e4', .9, bump=.4); cyl(x, y, .06, .42, .1, mat('#3b6a8a', .8, bump=.2), bev=.05); tore(x, y, .06, .41, .018, LAITON()); bille(x + .04, y, .22, 1, m, (.3, .23, .16)); bille(x - .22, y - .1, .2, .13, m, (1, .95, .85)); [bille(x - .22 + s * .075, y - .09, .31, 1, m, (.035, .02, .055), (0, s * .3, 0)) for s in (-1, 1)]; bille(x - .24, y - .2, .175, 1, b, (.055, .04, .038)); bille(x - .24, y - .243, .19, .011, mat('#f0808a', .5)); [fil([(x - .22 + s * .055 - .022, y - .222, .215), (x - .22 + s * .055, y - .23, .206), (x - .22 + s * .055 + .022, y - .222, .215)], .005, NOIR()) for s in (-1, 1)]
    fil([(x + .3, y - .02, .16), (x + .26, y - .24, .14), (x + .04, y - .3, .14), (x - .1, y - .27, .14)], .042, m); bille(x - .12, y - .27, .14, .045, b); [fil([(x + u, y - .215 * q, .22), (x + u + .01, y - .12, .22 + .14 * q), (x + u, y + .05, .22 + .163 * q)], .013, mat('#b5622a', .9)) for u, q in ((.0, 1), (.1, .97), (.2, .8))]

# --- Le train de nuit
ACAJOU = '#6e3520'
def velours(c): return mat(c, .92, bump=.12, sub=.04, coat=.05)
def fenetre(x, y, w, h, c=ACAJOU):                        # fenêtre de voiture aux coins ronds : la tempête est dessinée derrière par le jeu
    d = MUR; cadre_rond(x, y, w, h, 34, d - .03, 0, bois(c), .085); cadre_rond(x + 11, y + 11, w - 22, h - 22, 28, d - .085, 0, LAITON(), .014)
def valise(x, y, z, w, p, h, c, incl=0):                  # debout, poignée en haut ; coins de cuir et fermoirs
    def f():
        cu, b = mat('#4a2816', .55, bump=.1, coat=.2), LAITON(); bloc(x, y, z + h / 2, w, p, h, mat(c, .55, bump=.1, coat=.2), .035)
        [bloc(x + s * w * .3, y, z + h / 2, .035, p + .014, h + .014, cu, .008) for s in (-1, 1)]; [bloc(x + s * (w / 2 - .035), y, z + (h - .035 if t else .035), .085, p + .012, .085, cu, .02) for s in (-1, 1) for t in (0, 1)]
        [bloc(x + s * w * .3, y - p / 2 - .012, z + h * .72, .05, .012, .04, b, .005) for s in (-1, 1)]; fil([(x - .09, y, z + h), (x - .06, y, z + h + .05), (x + .06, y, z + h + .05), (x + .09, y, z + h)], .013, cu)
    g = groupe(f)
    if incl: tourne(g, x, y, z, 'Y', incl)
    return g
def compartiment(e):
    d = MUR; mur('#8a4a2c', [(500, 110, 600, 340)]); B, Bz, C = bois(ACAJOU), bois(ACAJOU, 'z'), bois('#8a4a2c', 'z')
    for x in range(-60, 1640, 85):                         # panneaux vernis et couvre-joints
        if x + 85 < 470 or x > 1110: rect(x + 3, 62, 79, 470, d - .03, .05, C, .008)
    rect(-60, 488, 1720, 56, d - .05, .08, mat('#2f5a45', .6, bump=.08), .01); [rect(-60, q, 1720, 9, d - .075, .08, LAITON(), .006) for q in (482, 542)]; lambris('#5a2a18', 560)
    rect(-60, 34, 1720, 34, d - .14, .24, B, .03); rect(-60, 68, 1720, 6, d - .16, .1, LAITON(), .004); bloc(0, d - .5, Z(0, 7) - .02, 14, 1.4, .06, mat('#e8d8b8', .7), .02)
    fenetre(500, 110, 600, 340); rect(484, 462, 632, 16, d - .2, .3, B, .02)
    v = velours('#2f6a4a')                                 # rideaux retenus par des embrasses
    barre((X(440, d - .22), d - .22, Z(92, d - .22)), (X(1160, d - .22), d - .22, Z(92, d - .22)), .018, LAITON()); [bille(X(p, d - .22), d - .22, Z(92, d - .22), .04, LAITON()) for p in (440, 1160)]
    for s in (-1, 1):
        for i in range(7): a = 800 + s * (348 - i * 15); m = 800 + s * (346 - i * 6); q = d - .2 - .03 * (i % 2); fil([(X(a, q), q, Z(94, q)), (X(a, q), q, Z(200, q)), (X(m, q), q, Z(335, q)), (X(a + s * 6, q), q, Z(452, q))], .038, v)
        bloc(X(800 + s * 330, d - .26), d - .24, Z(335, d - .26), .24, .12, .05, mat('#d9a441', .5, .3), .02)
    y = d - .06; rect(114, 144, 282, 332, y, .06, bois('#4a2414'), .02); rect(128, 158, 254, 304, y - .012, .04, mat('#f6efdc', .8), .003); q = y - .03; N = mat('#2a3f36', .7)      # horaire
    rect(138, 168, 234, 40, q + .006, .02, mat('#2f5a45', .6), .004); texte('HORAIRE', X(255, q), q - .01, Z(188, q), .15, mat('#f6e6bc', .5), ep=.003).data.bevel_depth = .001; r = random.Random(3)
    for i in range(9): rect(144, 232 + i * 23, 222, 1.4, q + .002, .008, mat('#a9b6a2', .8), 0); rect(148, 219 + i * 23, 60 + r.random() * 46, 7, q, .008, N, .001); [rect(p, 219 + i * 23, 34, 7, q, .008, N if i % 4 else mat('#b3402e', .7), .001) for p in (270, 326)]
    rect(222, 428, 110, 2, q, .008, mat('#6a6f78', .7), 0)
    f = d - .1; rect(1226, 278, 288, 450, f, .14, Bz, .02); rect(1244, 294, 252, 430, f - .03, .05, bois('#8f4d2c', 'z'), .012); [rect(x, 306, 14, 400, f - .045, .03, Bz, .006) for x in (1252, 1474)]; cyl(X(1466, f), f - .09, Z(560, f), .035, .06, LAITON(), rot=DEB); bloc(X(1452, f), f - .12, Z(560, f), .15, .025, .03, LAITON(), .01)
    def avis():                                            # avis punaisé sur la porte
        q = f - .055; rect(1290, 340, 150, 196, q, .008, mat('#f8f1df', .8), .002, 1); rect(1290, 340, 150, 34, q - .006, .008, mat('#b8332a', .6), .001); texte('AVIS', X(1365, q), q - .012, Z(357, q), .13, mat('#fff6e4', .5), ep=.002).data.bevel_depth = .001
        [rect(1304, 390 + i * 17, 122 - (i * 37) % 40, 4, q - .005, .006, mat('#5a5560', .8), 0) for i in range(7)]; bille(X(1365, q), q - .02, Z(345, q), .02, mat('#e8b83a', .3, coat=.5))
    tourne(groupe(avis), X(1365, f), f, Z(440, f), 'Y', .04)
    h = 6.72; zf = Z(254, 7); xg, xd = X(1150, 7), X(1550, 7)      # porte-bagages : tubes de laiton et filet
    [barre((xg, yy, zf), (xd, yy, zf), .015, LAITON()) for yy in (6.6, 6.78, 6.96, 7.14, 7.32)]; barre((xg, 6.56, zf + .1), (xd, 6.56, zf + .1), .02, LAITON())
    for i in range(5): x = xg + (xd - xg) * i / 4; barre((x, 6.56, zf), (x, 7.4, zf), .014, LAITON()); barre((x, 6.56, zf), (x, 6.56, zf + .1), .014, LAITON()); i % 2 == 0 and fil([(x, 7.42, zf - .28), (x, 7.2, zf - .22), (x, 6.7, zf - .02)], .017, LAITON())
    if e:
        valise(X(1206, 6.95), 6.98, zf + .015, .46, .5, .27, '#b8452f'); valise(X(1318, 6.95), 6.98, zf + .015, .44, .5, .24, '#3f6f9a'); valise(X(1420, 6.95), 6.98, zf + .015, .4, .5, .29, '#d9963a'); valise(X(1506, 6.95), 6.98, zf + .015, .3, .5, .22, '#4f8a58')
    else:                                                  # tombées pendant le freinage
        valise(X(1212, 6.95), 6.98, zf + .015, .46, .5, .27, '#b8452f'); valise(X(1296, 5.5), 5.75, .0, .72, .28, .5, '#d9963a'); g = groupe(lambda: valise(0, 0, 0, .62, .24, .42, '#3f6f9a')); tourne(g, 0, 0, 0, 'X', 1.45); bouge(g, X(1500, 5.5), 5.72, .15); valise(X(1462, 6.2), 6.25, 0, .5, .24, .36, '#4f8a58', .42)
    # banquette-couchette
    f = 5.2; zs = Z(640, f); w = 1000 * f / F; V, V2 = velours('#2f7550'), velours('#276344'); xc = X(700, f)
    bloc(xc, (f + 7.25) / 2, zs - .13, w - .1, 7.25 - f, .24, V, .07, seg=5); [bloc(xc + (i - 1) * (w - .1) / 3, 6.2, zs + .005, (w - .12) / 3, 1.95, .1, V, .05, seg=5) for i in range(3)]; bloc(xc, f + .06, zs - .32, w - .06, .1, .14, B, .02); [bloc(xc + s * (w / 2 - .12), f + .1, .19, .12, .12, .38, Bz, .02) for s in (-1, 1)]; bloc(xc, 7.1, .2, w - .3, .1, .4, mat('#22120b', .9), 0)
    [bloc(xc + (i - 3.5) * (w - .2) / 8, 7.12, zs + .27, (w - .2) / 8 - .012, .2, .46, V2, .06, seg=5) for i in range(8)]; [bille(xc + (i - 3.5) * (w - .2) / 8, 7.015, zs + .3, .022, LAITON()) for i in range(8)]
    for s in (-1, 1): bloc(xc + s * (w / 2 - .02), 6.2, zs + .06, .1, 2.05, .4, Bz, .03); bloc(xc + s * (w / 2 - .02), 6.2, zs + .28, .15, 2.1, .07, B, .03); bille(xc + s * (w / 2 - .02), f - .04, zs + .28, .05, LAITON())
    x = X(330, 5.7); m = mat('#5a4632', .95, bump=.35, ech=2); cyl(x, 6.0, zs + .2, .15, .56, m, rot=(0, math.pi / 2, .12), bev=.06); [tore(x + s * .28, 6.0 + s * .034, zs + .2, r2, .012, mat('#43321f', .95), (0, math.pi / 2, .12)) for s in (-1, 1) for r2 in (.05, .1)]; [bille(x + a, 5.86, zs + .22, .022, mat('#2a1c10', .4, coat=.5)) for a in (-.12, .02, .16)]      # manteau roulé
    def plaid(x):
        for k in range(4):
            bloc(x, 6.0, zs + .08 + k * .052, .56 - k * .01, .62, .05, mat(('#b8332a', '#a32c24')[k % 2], .95, bump=.3, ech=2), .02); [bloc(x + a, 5.688, zs + .08 + k * .052, .03, .012, .044, mat('#f0dfb8', .95), .003) for a in (-.17, .0, .17)]
        [bloc(x + a, 6.0, zs + .262, .035, .6, .006, mat('#f0dfb8', .95), .002) for a in (-.17, 0, .17)]; [bloc(x, 6.0 + a, zs + .264, .53, .035, .006, mat('#2f5a45', .95), .002) for a in (-.17, 0, .17)]
    plaid(X(1020, 5.8)); x = X(720, 5.7); bloc(x, 5.8, zs + .075, .3, .22, .04, mat('#2f4f7a', .5, coat=.2), .008, .3); bloc(x + .004, 5.795, zs + .078, .28, .2, .028, mat('#f8f0dc', .8), .002, .3); [tore(x + .16 + a, 5.62, zs + .065, .035, .005, LAITON()) for a in (0, .085)]
    bloc(X(480, 4.9), 5.02, .006, .2, .11, .008, mat('#f4e2a8', .7, emi=.15), .002, .35); bloc(X(480, 4.9) - .05, 5.0, .012, .03, .08, .004, mat('#b8332a', .7), .001, .35)      # talon de billet
    plancher('#5f3420', .22)
    k = 6.2; x = X(800, k); cyl(x, k, Z(6, k), .02, .3, LAITON()); tour(x, k, Z(46, k), [(.02, .16), (.1, .14), (.2, .06), (.24, 0), (.235, -.004), (.18, .05), (.02, .12)], mat('#f6e7c4', .4, emi=1.1)); bille(x, k, Z(44, k), .07, mat('#ffe9b8', .3, emi=9)); tore(x, k, Z(46, k), .24, .01, LAITON())
    for p in (432,): x = X(p, 7.2); cyl(x, 7.38, Z(262, 7.2), .05, .03, LAITON(), rot=DEB); barre((x, 7.36, Z(262, 7.2)), (x, 7.16, Z(250, 7.2)), .012, LAITON()); tour(x, 7.16, Z(252, 7.2), [(.085, 0), (.06, .1), (.04, .14)], mat('#ffd9a0', .6, emi=1.8)); point((x, 6.95, Z(262, 7.2)), 13, '#ffb868', .06)
    ciel('#6a7ab0', .28); point((X(800, 5.9), 5.7, Z(96, 5.9)), 130, '#ffcf92', .2); aire((-1.4, .8, 3.4), (0, 6.4, .8), 3, 90, '#ffdcb4'); aire((X(800, 9), 9.4, 2.9), (X(800, 5), 5, 0), 1.6, 150, '#9fb8ff'); aire((2.9, 2.4, 2.4), (X(1380, 6), 6, .6), 1, 38, '#ffd2a0')

def lampe_table(x, y, z, k=1):
    tour(x, y, z, [(0, 0), (.07 * k, 0), (.065 * k, .02 * k), (.02 * k, .05 * k), (.015 * k, .2 * k), (0, .2 * k)], LAITON()); tour(x, y, z + .17 * k, [(.12 * k, 0), (.1 * k, .07 * k), (.06 * k, .15 * k)], mat('#ffab6e', .7, emi=.9)); tore(x, y, z + .17 * k, .12 * k, .006, LAITON()); point((x, y - .1, z + .12 * k), 7, '#ffb868', .05)
def restaurant(e):
    d = MUR; mur('#7a4028', [(100 + k * 360, 110, 320, 260) for k in range(4)]); B, Bz = bois(ACAJOU), bois(ACAJOU, 'z'); G = LAITON()
    rect(-60, 26, 1720, 40, d - .14, .24, B, .03); rect(-60, 66, 1720, 6, d - .16, .1, G, .004); lambris('#5a2a18', 520); rect(-60, 420, 1720, 8, d - .06, .08, G, .005); bloc(0, d - .5, Z(0, 7) - .04, 14, 1.4, .06, mat('#e8d8b8', .7), .02)
    v = velours('#8a2a34')
    for k in range(4):
        x = 100 + k * 360; fenetre(x, 110, 320, 260); rect(x - 14, 382, 348, 13, d - .16, .26, B, .02); barre((X(x - 20, d - .2), d - .2, Z(94, d - .2)), (X(x + 340, d - .2), d - .2, Z(94, d - .2)), .014, G)
        for s in (-1, 1):
            for i in range(4): a = x + 160 + s * (166 - i * 13); q = d - .19 - .03 * (i % 2); fil([(X(a, q), q, Z(96, q)), (X(a, q), q, Z(170, q)), (X(x + 160 + s * (168 - i * 5), q), q, Z(262, q)), (X(a + s * 3, q), q, Z(374, q))], .034, v)
            bloc(X(x + 160 + s * 160, d - .25), d - .22, Z(262, d - .25), .15, .1, .04, mat('#d9a441', .5, .3), .015)
    for x in (80, 440, 800, 1160, 1520): rect(x - 20, 74, 40, 350, d - .06, .1, Bz, .015) if x in (80, 1520) else rect(x - 16, 74, 32, 350, d - .05, .1, Bz, .012); x in (440, 800, 1160) and (cyl(X(x, 7.2), 7.34, Z(230, 7.2), .045, .05, G, rot=DEB), tour(X(x, 7.2), 7.22, Z(228, 7.2), [(.05, 0), (.085, .05), (.075, .13), (.045, .16)], mat('#ffd9a0', .5, emi=1.8)), point((X(x, 7), 6.95, Z(225, 7)), 8, '#ffb868', .06))
    V = velours('#96303a'); hs = .5                        # banquettes capitonnées, dossiers contre le mur
    for x0, x1 in ((60, 520), (540, 1100)):
        a, b = X(x0, 6.9), X(x1, 6.9); n = round((b - a) / .26); w = (b - a) / n; bloc((a + b) / 2, 7.3, .55, b - a, .2, 1.1, B, .02); bloc((a + b) / 2, 7.3, Z(444, 7.2), b - a + .04, .24, .05, B, .02); [bloc(a + (i + .5) * w, 7.1, .8, w - .01, .2, .72, V, .07, seg=5) for i in range(n)]; [bille(a + (i + .5) * w, 6.99, .92, .02, G) for i in range(n)]; bloc((a + b) / 2, 6.75, hs - .08, b - a - .02, .75, .16, V, .06, seg=5); bloc((a + b) / 2, 6.45, .2, b - a - .04, .1, .4, B, .01)
    ht = .9; T1 = mat('#fbf5e6', .85, bump=.05)
    def nappe(x0, x1, yf, yb):                             # table dressée ; la nappe ondule en bas
        a, b = X(x0, yf), X(x1, yf); xc, w = (a + b) / 2, b - a; bloc(xc, (yf + yb) / 2, ht - .012, w, yb - yf, .024, T1, .008); n = 70; H = .3
        for A1, B1 in (((a, yf), (b, yf)), ((a, yb), (a, yf)), ((b, yf), (b, yb))):
            ux, uy = B1[0] - A1[0], B1[1] - A1[1]; L = math.hypot(ux, uy); nx, ny = uy / L, -ux / L; vs = [(A1[0] + ux * i / n + nx * (.004 + .03 * j / 6 * math.sin(i / n * L * 22)), A1[1] + uy * i / n + ny * (.004 + .03 * j / 6 * math.sin(i / n * L * 22)), ht - .006 - H * j / 6) for j in range(7) for i in range(n + 1)]
            me = bpy.data.meshes.new('n'); me.from_pydata(vs, [], [(j * (n + 1) + i, (j + 1) * (n + 1) + i, (j + 1) * (n + 1) + i + 1, j * (n + 1) + i + 1) for j in range(6) for i in range(n)]); o = bpy.data.objects.new('n', me); COL.objects.link(o); o.modifiers.new('s', 'SOLIDIFY').thickness = .006; pose(o, T1)
        tour(xc, (yf + yb) / 2, 0, [(0, 0), (.3, 0), (.28, .04), (.06, .1), (.05, .5), (.08, ht - .03)], G)
    nappe(140, 480, 4.75, 6.0); nappe(540, 1060, 4.75, 6.0); P = mat('#fbf8f0', .2, coat=.8); bl = mat('#2f5a8a', .3, coat=.6); ac = ACIER()
    def assiette(x, y, r=.16): tour(x, y, ht, [(0, .004), (r * .6, .004), (r, .022), (r, .028), (r * .6, .012), (0, .012)], P); tore(x, y, ht + .026, r * .97, .004, G)
    x = X(310, 5.15); y = 5.15; assiette(x, y, .13)        # verre de thé dans son porte-verre
    cyl(x, y, ht + .14, .06, .2, mat('#e8f4ff', .05, alpha=.22, coat=1), .068, bev=.004); cyl(x, y, ht + .115, .055, .14, mat('#d9741e', .15, alpha=.88, coat=.5, emi=.25), .061, bev=.004); tour(x, y, ht + .012, [(.0, 0), (.075, 0), (.068, .015), (.066, .1), (.07, .105)], mat('#d5d8de', .25, 1)); [tore(x, y, ht + q, .068, .004, G) for q in (.035, .1)]; tore(x + .1, y, ht + .07, .035, .008, mat('#d5d8de', .25, 1), DEB); barre((x + .02, y, ht + .06), (x + .06, y + .01, ht + .32), .005, ac); bloc(x - .17, y - .04, ht + .03, .035, .035, .03, mat('#ffffff', .8), .004, .4); bloc(x - .13, y - .08, ht + .03, .035, .035, .03, mat('#ffffff', .8), .004, .1)
    lampe_table(X(200, 5.7), 5.7, ht, 1.25); tour(X(420, 5.6), 5.6, ht, [(0, 0), (.05, 0), (.065, .05), (.035, .13), (.045, .17), (0, .1)], bl); [(barre((X(420, 5.6), 5.6, ht + .12), (X(420, 5.6) + a, 5.6 + b, ht + c2), .005, mat('#4f8a44', .6)), fleur(X(420, 5.6) + a, 5.6 + b - .02, ht + c2, .055, q)) for a, b, c2, q in ((-.07, 0, .3, '#fff6e6'), (.06, .02, .33, '#f2a0a8'), (0, -.03, .27, '#fff6e6'))]
    def journal():                                         # journal plié, relevé contre une pile de menus
        q = 0; bloc(0, 0, .29, .98, .016, .56, mat('#f1ead8', .85), .004); bloc(0, .012, .286, .985, .016, .562, mat('#ddd4bd', .85), .004); y2 = -.012; N = mat('#2a2420', .8)
        texte('LE SOIR', -.22, y2, .5, .11, N, ep=.002).data.bevel_depth = .0008; bloc(0, y2, .435, .92, .003, .006, N, 0); [bloc(-.35 + (j % 2) * .235, y2, .395 - i * .033, .2 - .05 * (i * 7 % 3 == 1), .003, .011, mat('#6f675c', .85), 0) for j in range(2) for i in range(10)]; bloc(.26, y2, .235, .4, .004, .37, mat('#fffaf0', .85), .001); r = random.Random(8)
        for i in range(7):
            for j in range(7): texte(r.choice('TRAINEGLSOUVMP'), .092 + i * .056, y2 - .004, .39 - j * .052, .042, mat('#3a302a', .8), ep=.001).data.bevel_depth = .0004
        [barre((a, y2 - .008, b), (a2, y2 - .008, b2), .004, mat('#c4402f', .6)) for a, b, a2, b2 in ((.075, .41, .28, .41), (.075, .37, .28, .37), (.075, .41, .075, .37), (.28, .41, .28, .37))]; texte('◆', .47, y2 - .004, .06, .05, mat('#c4402f', .7), ep=.001)
    g = groupe(journal); tourne(g, 0, 0, 0, 'X', -.98); grossit(g, .84); bouge(g, X(748, 4.95), 4.93, ht + .012); bloc(X(748, 5.2), 5.33, ht + .08, .42, .14, .16, mat('#7a2c26', .6, coat=.2), .02); cyl(X(905, 4.9), 4.95, ht + .015, .009, .24, mat('#f2b632', .4, coat=.3), rot=(0, math.pi / 2, .5), v=6, bev=0)
    x, y = X(950, 5.7), 5.7; r = random.Random(4); m, m2 = mat('#b98546', .8, bump=.2), mat('#9a6a34', .8, bump=.2)      # corbeille à pain
    [tore(x, y, ht + .02 + i * .026, .17 + i * .012, .015, (m, m2)[i % 2]) for i in range(5)]; cyl(x, y, ht + .03, .17, .03, m2); [setattr(bille(x + a, y + b, ht + .155 + c2, .08, mat(q, .5, bump=.08, coat=.3)), 'scale', (1.15, .95, .8)) for a, b, c2, q in ((-.1, -.03, 0, '#d9984a'), (.09, -.05, .0, '#c98238'), (0, .08, .01, '#d9984a'), (0, -.01, .075, '#e0a456'))]; bloc(x + .15, y - .14, ht + .09, .1, .012, .13, mat('#fff8e8', .8), .002, .3)
    lampe_table(X(585, 5.75), 5.75, ht, 1.25); x = X(1020, 5.1); tour(x, 5.1, ht, [(0, 0), (.05, 0), (.065, .05), (.055, .07), (.05, .06), (0, .015)], P); assiette(X(590, 5.0), 5.0, .12)
    f = 5.35; hb = Z(494, f); xc = X(1340, f); w = 380 * f / F; bas = HOR + F * OEIL / f      # bar
    bloc(xc, f + .36, hb / 2, w, .62, hb, B, .02); bloc(xc, f + .34, hb, w + .08, .74, .055, mat('#3f2016', .15, coat=1), .02); bloc(xc, f - .03, hb - .04, w + .06, .03, .02, G, .006); [rect(1168 + i * 118, 526, 104, bas - 526 - 50, f + .03, .04, bois('#8a4a2c', 'z'), .014) for i in range(3)]; [rect(1180 + i * 118, 540, 80, bas - 604, f + .015, .03, Bz, .02) for i in range(3)]; barre((X(1150, f), f - .1, .2), (X(1530, f), f - .1, .2), .025, G); [barre((X(p, f), f - .1, .2), (X(p, f), f + .06, .2), .014, G) for p in (1170, 1340, 1510)]
    y = f + .52
    for p, c, k in ((1172, '#2f6a44', 1), (1212, '#8a2a24', 1.1), (1250, '#c98a2f', .9), (1432, '#2f5a8a', 1)): x = X(p, y); tour(x, y, hb + .028, [(0, 0), (.05 * k, 0), (.052 * k, .02), (.052 * k, .2 * k), (.02, .27 * k), (.018, .34 * k), (.024, .345 * k), (0, .35 * k)], mat(c, .12, alpha=.9, coat=1)); bloc(x, y - .052 * k, hb + .13 * k, .066 * k, .006, .08, mat('#f6ecd0', .7), .003); cyl(x, y, hb + .37 * k, .017, .03, mat('#c98a5a', .7))
    x = X(1488, y - .1); y2 = y - .12; tour(x, y2, hb + .028, [(0, 0), (.09, 0), (.085, .03), (.04, .05), (.045, .08), (.11, .14), (.125, .25), (.1, .33), (.05, .36), (.055, .38), (.02, .41), (.012, .45), (0, .46)], G); [tore(x + s * .135, y2, hb + .24, .035, .009, bois('#3a1c10'), DEB) for s in (-1, 1)]; barre((x, y2 - .1, hb + .14), (x, y2 - .19, hb + .13), .011, G); cyl(x, y2 - .16, hb + .165, .008, .05, G)      # samovar
    def telegramme():
        bloc(0, 0, .13, .44, .008, .26, mat('#f0dfa0', .85), .002); bloc(0, -.007, .235, .44, .004, .045, mat('#3f6f9a', .7), .001); texte('TÉLÉGRAMME', 0, -.012, .235, .042, mat('#fff8e4', .6), ep=.001).data.bevel_depth = .0005; [bloc(-.06 + a, -.007, .18 - i * .032, b, .003, .012, mat('#5a5148', .85), 0) for i, L in enumerate((((-.06, .16), (.13, .14)), ((-.09, .1), (.1, .2)), ((-.02, .24),), ((-.08, .12), (.09, .12)))) for a, b in L]; [bille(a, -.006, b, 1, mat('#cdbb82', .5), (r2, .002, r2 * .8)) for a, b, r2 in ((.17, .06, .03), (-.17, .03, .024))]
    g = groupe(telegramme); tourne(g, 0, 0, 0, 'X', -.3); tourne(g, 0, 0, 0, 'Y', .05); bouge(g, X(1335, f + .12), f + .1, hb + .03); bloc(X(1335, f + .2), f + .24, hb + .08, .16, .06, .12, G, .02); tour(X(1240, f + .1), f + .12, hb + .028, [(0, 0), (.055, 0), (.055, .015), (.05, .03), (.03, .06), (0, .07)], G); bille(X(1240, f + .1), f + .12, hb + .105, .01, G)
    [(cyl(X(p, 4.9), 4.95, .4, .03, .8, G), cyl(X(p, 4.9), 4.95, .02, .16, .04, G), cyl(X(p, 4.9), 4.95, .79, .17, .09, V, bev=.035), tore(X(p, 4.9), 4.95, .76, .17, .012, G)) for p in (1255, 1430)]
    bloc(0, 4.5, -.03, 14, 7, .04, mat('#6a2530', .95, bump=.4, ech=2), 0); [bloc((i + .5 * (j % 2)) * .7, 2.6 + j * .5, -.008, .16, .16, .008, mat('#c99a52', .95, bump=.3), .002, math.pi / 4) for i in range(-8, 9) for j in range(10)]
    for p in (400, 800, 1200): x = X(p, 6.4); cyl(x, 6.4, Z(14, 6.4), .018, .24, G); tour(x, 6.4, Z(58, 6.4), [(.0, -.02), (.09, 0), (.13, .06), (.1, .13), (.03, .16)], mat('#fff0cc', .4, emi=2.6)); tore(x, 6.4, Z(58, 6.4) + .06, .131, .008, G); point((x, 6.1, Z(100, 6.4)), 34, '#ffcf92', .16)
    ciel('#6a7ab0', .28); aire((-1, .8, 3.6), (0, 6.2, .8), 3, 105, '#ffdcb4'); aire((3.4, 2, 2.8), (X(1340, 5.4), 5.4, .9), 1.2, 32, '#ffd2a0')

def fourgon(e):
    d = MUR; r = random.Random(5); bloc(0, d + .2, 2, 15, .1, 5.2, mat('#2a1a10', .9), 0)
    for i in range(-22, 23): bloc(i * .3, d + .02, 1.8, .292, .06, 4.4, bois(teinte('#7a5236', r.choice([.82, .92, 1, 1.1])), 'z', .7), .01, seg=2)
    fer = mat('#4a5560', .5, .6, bump=.08); [rect(p, -20, 26, 780, d - .1, .1, fer, .01) for p in (40, 500, 1034, 1530)]; [vis(p + 13, q, d - .1, 5) for p in (40, 500, 1034, 1530) for q in range(40, 720, 85)]; rect(-60, 44, 1720, 22, d - .12, .12, fer, .01); rect(-60, 672, 1720, 48, d - .1, .1, fer, .01); plancher('#5f4432', .34)
    # chaudière
    y = 6.25; x = X(270, 5.65); R1 = .56; F2, N, G = mat('#4f6a6e', .4, .5, bump=.06, coat=.3), mat('#23272c', .5, .6), LAITON(); zb = .28; zt = Z(272, 5.9)
    tour(x, y, zb, [(0, 0), (R1, 0), (R1, .02), (R1, zt - zb - .22), (R1 - .06, zt - zb - .1), (R1 - .22, zt - zb - .02), (.1, zt - zb), (0, zt - zb)], F2, 64); [tore(x, y, q, R1 + .005, .022, G) for q in (zb + .05, zt - .26)]; [(tore(x, y, q, R1 + .002, .012, N), [bille(x + math.sin(a) * (R1 + .012), y - math.cos(a) * (R1 + .012), q, .014, G) for a in [k2 * .22 - 1.4 for k2 in range(14)]]) for q in (Z(520, 5.7),)]
    [bloc(x + a, y - .3 + b, zb / 2, .1, .1, zb, N, .02) for a in (-.36, .36) for b in (0, .6)]; bloc(x, y, .02, 1.6, 1.4, .04, mat('#3a4048', .6, .5, bump=.1), .01)
    q = 5.62; rect(118, 316, 304, 88, q, .16, mat('#8a5a34', .35, bois='x', coat=.4), .02)
    for k in range(3):
        px = 170 + k * 100; cyl(X(px, q), q - .02, Z(360, q), 38 * q / F, .05, G, rot=DEB, bev=.012, v=48); cyl(X(px, q), q - .05, Z(360, q), 32 * q / F, .012, mat('#fbf6e8', .5), rot=DEB, bev=0, v=48)
        for a in range(-4, 5): t = a * .5; u = 27 * q / F; bloc(X(px, q) + math.sin(t) * u, q - .059, Z(360, q) + math.cos(t) * u, .006, .004, .02 if a % 2 else .03, mat('#c4402f' if a > 2 else '#2a2e36', .6), 0).rotation_euler = (0, t, 0)
    q = 5.55; barre((X(130, q), q + .05, Z(470, q)), (X(430, q), q + .05, Z(470, q)), .03, mat('#c9713a', .3, 1)); [barre((X(p, q), q + .05, Z(470, q)), (X(p, q), q + .3, Z(470, q)), .026, mat('#c9713a', .3, 1)) for p in (130, 430)]
    for k in range(4):
        px = 160 + k * 80; xx, zz = X(px, q), Z(470, q); cyl(xx, q - .0, zz, .035, .1, G, rot=DEB); tore(xx, q - .07, zz, .075, .014, mat(('#c4402f', '#3f7fb0', '#d9a23a', '#4f9a58')[k], .35, coat=.6), DEB); [barre((xx - math.cos(a) * .07, q - .07, zz - math.sin(a) * .07), (xx + math.cos(a) * .07, q - .07, zz + math.sin(a) * .07), .008, mat('#e6e2d6', .4)) for a in (.4, 1.45, 2.5)]; bille(xx, q - .075, zz, .02, G)
    q = 5.66; rect(186, 556, 168, 122, q, .1, N, .03); rect(200, 568, 140, 98, q - .03, .06, mat('#343a42', .5, .6, bump=.1), .025); [rect(216, 588 + i * 22, 108, 9, q - .038, .012, mat('#ff7a2a', .5, emi=5), .003) for i in range(3)]; [cyl(X(192, q), q - .04, Z(p, q), .02, .08, G) for p in (580, 652)]; barre((X(330, q), q - .1, Z(600, q)), (X(330, q), q - .1, Z(640, q)), .012, G)
    x2 = X(280, 6.1); cyl(x2, 6.2, zt + .7, .12, 1.7, mat('#5f6a72', .45, .6, coat=.2)); [tore(x2, 6.2, z3, .125, .02, G) for z3 in (zt + .02, zt + .62)]; co = mat('#c9713a', .3, 1); fil([(X(420, 5.9), 6.1, .9), (X(462, 5.9), 6.3, .92), (X(478, 5.9), 6.9, 1.0), (X(478, 5.9), 7.2, 1.8), (X(478, 5.9), 7.25, 3.4)], .035, co)
    x3 = X(72, 5.3); cyl(x3, 5.5, .2, .19, .4, mat('#5a636c', .5, .7), .23, bev=.01); r2 = random.Random(2); [bille(x3 + (r2.random() - .5) * .3, 5.5 + (r2.random() - .5) * .3, .41 + r2.random() * .05, .06, mat('#1c1c20', .35, bump=.4)) for i in range(22)]      # seau à charbon
    # tableau de manœuvre
    y = d - .16; rect(554, 144, 452, 302, y, .07, bois('#7a4a28'), .025); rect(574, 164, 412, 262, y - .014, .05, mat('#2f5a45', .75, bump=.05), .004); q = y - .05; al = mat('#c9ced6', .3, .9)
    def voie(a, b, a2, b2):
        L = math.hypot(a2 - a, b2 - b); ux, uy = (a2 - a) / L, (b2 - b) / L; n = int(L / 17)
        [barre((X(a + ux * (i + .5) * L / n - uy * 11, q), q + .008, Z(b + uy * (i + .5) * L / n + ux * 11, q)), (X(a + ux * (i + .5) * L / n + uy * 11, q), q + .008, Z(b + uy * (i + .5) * L / n - ux * 11, q)), .009, mat('#5a3420', .8)) for i in range(n)]; [barre((X(a - uy * s, q), q - .004, Z(b + ux * s, q)), (X(a2 - uy * s, q), q - .004, Z(b2 + ux * s, q)), .006, al) for s in (-6, 6)]
    voie(600, 246, 960, 246); voie(600, 372, 960, 372); voie(720, 246, 850, 372)
    for k, c in enumerate(('#c4402f', '#3f7fb0', '#4f9a58', '#e0a23a')): px = 612 + k * 50; rect(px, 212, 42, 26, q - .02, .06, mat(c, .4, coat=.5), .012); rect(px - 1, 207, 44, 7, q - .024, .07, mat(teinte(c, .7), .5), .006); rect(px + 13, 218, 16, 20, q - .026, .02, mat(teinte(c, .75), .5), .003); [cyl(X(px + o2, q), q - .05, Z(241, q), 5 * q / F, .02, N, rot=DEB, bev=.002, v=20) for o2 in (10, 32)]
    [(barre((X(p, q), q, Z(b, q)), (X(p, q), q, Z(b - 36, q)), .008, al), cyl(X(p, q), q - .01, Z(b - 40, q), .035, .02, mat(c, .4, emi=.6), rot=DEB)) for p, b, c in ((912, 232, '#d2382f'), (912, 358, '#4fae5a'))]; texte('MONT-JOLI', X(780, q), q - .012, Z(407, q), .1, mat('#f3dfa8', .5), ep=.003).data.bevel_depth = .001; [vis(a, b, y - .02, 5) for a in (564, 996) for b in (154, 436)]
    # coffret de commande
    y = d - .4; bl = mat('#56697c', .45, .35, bump=.03, coat=.3); rect(1150, 140, 320, 420, y, .38, bl, .035); rect(1164, 190, 292, 358, y - .025, .04, mat('#6a8094', .4, .35, coat=.4), .025); rect(1164, 152, 292, 28, y - .016, .03, mat('#e8b52c', .5, coat=.3), .008); [vis(a, b, y - .03, 6) for a in (1176, 1444) for b in (202, 536)]; [cyl(X(1150, y), y, Z(b, y), .025, .2, N) for b in (240, 460)]
    for k in range(6): px, py = 1200 + (k % 3) * 110, 240 + k // 3 * 120; cyl(X(px, y), y - .03, Z(py, y), 37 * y / F, .06, N, rot=DEB, bev=.012, v=48); cyl(X(px, y), y - .07, Z(py, y), 28 * y / F, .06, mat('#dfe3ea', .3, .7), rot=DEB, bev=.012, v=48)
    rect(1286, 462, 48, 76, y - .035, .03, mat('#c9ced6', .3, .9), .015); cyl(X(1310, y), y - .08, Z(486, y), .04, .08, G, rot=DEB); bloc(X(1310, y), y - .12, Z(500, y), .045, .035, .2, mat('#c4402f', .4, coat=.6), .015); fil([(X(1240, 7.2), 7.3, Z(140, 7.2)), (X(1240, 7.2), 7.3, Z(60, 7.2)), (X(1240, 7.2), 7.3, Z(-40, 7.2))], .028, N); fil([(X(1390, 7.2), 7.3, Z(140, 7.2)), (X(1390, 7.2), 7.3, Z(60, 7.2)), (X(1390, 7.2), 7.3, Z(-40, 7.2))], .02, co)
    # sacs postaux
    def sac(px, y, k, a):
        m = mat('#b09a70', .95, bump=.45, ech=1.6); x = X(px, y); g = groupe(lambda: (tour(x, y, 0, [(0, .01), (.24 * k, 0), (.31 * k, .1 * k), (.32 * k, .3 * k), (.24 * k, .52 * k), (.09 * k, .62 * k), (.08 * k, .64 * k), (.15 * k, .74 * k), (.11 * k, .75 * k), (0, .66 * k)], m), tore(x, y, .635 * k, .088 * k, .018 * k, mat('#7a4a28', .8)), bloc(x, y - .315 * k, .27 * k, .3 * k, .012, .12 * k, mat('#e9dcb8', .85), .004), setattr(texte('POSTES', x, y - .325 * k, .27 * k, .066 * k, mat('#2f4f7a', .8), ep=.002).data, 'bevel_depth', .0006))); tourne(g, x, y, 0, 'Z', a)
    sac(1258, 6.1, 1.06, .1); sac(1158, 5.5, .9, .18); sac(1356, 5.4, .86, -.2); [bloc(X(p, 4.9), 4.9 + o2, .012 + o2 * .02, .24, .15, .008, mat(c, .8), .002, t) for p, o2, c, t in ((1230, 0, '#fbf3df', .3), (1290, .12, '#f0dfb8', -.4))]; bloc(X(1230, 4.9) + .07, 4.94, .02, .04, .045, .003, mat('#c4402f', .6), .001, .3)
    # malles, luge, skis
    def malle(px, y, z, w, h, p, c):
        x = X(px, y); bloc(x, y + p / 2, z + h / 2, w, p, h, mat(c, .6, bump=.12, coat=.2), .03); [bloc(x + a * w, y + p / 2, z + h / 2, .05, p + .02, h + .02, bois('#a06a3a', 'z'), .01) for a in (-.4, 0, .4)]; bloc(x, y - .012, z + h * .72, w + .01, .02, .03, G, .005); bloc(x, y - .025, z + h * .68, .12, .03, .13, G, .015); [bloc(x + s * (w / 2 - .03), y + .02, z + b, .1, .08, .1, G, .025) for s in (-1, 1) for b in (.04, h - .04)]
    malle(700, 6.1, 0, 1.0, .5, .6, '#8a3a2c'); malle(690, 6.15, .5, .78, .36, .5, '#3a5a72'); x = X(880, 5.95); bloc(x, 6.25, .32, .66, .6, .64, bois('#b98a52'), .01); [bloc(x + a, 5.94, .32, .08, .03, .64, bois('#a37542', 'z'), .008) for a in (-.29, .29)]; [bloc(x, 5.94, b, .5, .03, .08, bois('#a37542'), .008) for b in (.05, .59)]; texte('FRAGILE', x, 5.944, .32, .12, mat('#a8332a', .8), ep=.002).data.bevel_depth = .001
    vs = [(X(700, 6.2) - .02 + a, 6.35, .88) for a in (0,)]; tour(vs[0][0], 6.38, .86, [(0, 0), (.15, 0), (.16, .02), (.16, .16), (.17, .165), (.17, .2), (0, .21)], mat('#e3c9a0', .7, bump=.1)); tore(vs[0][0], 6.38, .9, .161, .012, mat('#b8332a', .7))
    [(barre((X(p, 6.9), 6.95, .02), (X(p + 14, 7.2), 7.28, 2.05), .001, N), [bloc(X(p + 14 * t, 7) , 6.95 + .33 * t, .02 + 2.03 * t, .075, .02, .24, bois('#c98a4a', 'z'), .006) for t in [i / 9 for i in range(10)]], fil([(X(p + 14, 7.2), 7.28, 2.1), (X(p + 14, 7.2), 7.24, 2.24), (X(p + 14, 7.2), 7.14, 2.32)], .036, bois('#c98a4a', 'z'))) for p in (1058, 1088)]
    k = 6.0; x = X(1070, k); cyl(x, k, Z(40, k), .008, .9, N, bev=0); fan = 1.2      # fanal suspendu
    z4 = Z(140, k); cyl(x, k, z4 - .13 * fan, .085 * fan, .05, fer); cyl(x, k, z4, .055 * fan, .2 * fan, mat('#ffc66a', .2, emi=1.6)); tour(x, k, z4 + .1 * fan, [(.09 * fan, 0), (.06 * fan, .05), (.04, .1), (0, .11)], fer); [cyl(x + math.cos(a) * .075 * fan, k + math.sin(a) * .075 * fan, z4, .005, .22 * fan, fer, bev=0) for a in (.4, 1.4, 2.4, 3.5, 4.5, 5.5)]; point((x, k - .35, z4), 95, '#ffbe78', .12)
    ciel('#5a6a9a', .3); aire((-1.2, .8, 3.6), (0, 6.6, .9), 3, 130, '#ffd9ae'); aire((3.6, 1.4, 3), (X(1310, 7), 7, 1.4), 1.6, 45, '#bcd0ff'); point((X(270, 5.2), 4.95, .55), 26, '#ff7a30', .1)


# ------------------------------------------------------------ Le manoir hanté : hall, grenier, jardin aux tombes, personnages
_b = open(os.path.join(ICI, 'betes3d.py'), encoding='utf8').read(); exec(_b[_b.index('def oeil('):_b.index('def cone(')])   # mêmes yeux et sourires que les animaux
def meche(pts, r0, m, n=16):
    c = bpy.data.curves.new('m', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = 5; s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1)
    for i, (p, q) in enumerate(zip(s.bezier_points, pts)): p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'; p.radius = r0 * (1 - .9 * i / (len(pts) - 1))
    o = bpy.data.objects.new('m', c); COL.objects.link(o); o.data.materials.append(m); CUR.append(o); return o
def citrouille(x, y, z, R, visage=1, c='#f07a1e', ang=0):   # côtes creusées ; visage découpé et éclairé de l'intérieur
    def f():
        vs, fs, U, V = [], [], 72, 22
        for j in range(V + 1):
            a = math.pi * j / V
            for i in range(U): t = i * math.tau / U; q = 1 - .13 * abs(math.cos(t * 5.5)) ** 6 * math.sin(a); r = R * math.sin(a) ** .85 * q; vs.append((r * math.sin(t), -r * math.cos(t), R * .8 * (math.cos(a) - .22 * math.exp(-(a * 2.6) ** 2))))
        for j in range(V):
            for i in range(U): fs.append((j * U + i, (j + 1) * U + i, (j + 1) * U + (i + 1) % U, j * U + (i + 1) % U))
        me = bpy.data.meshes.new('c'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('c', me); COL.objects.link(o); pose(o, mat(c, .4, sub=.12, coat=.35, bump=.04)); meche([(0, 0, R * .55), (R * .04, 0, R * .85), (R * .22, -R * .05, R * 1.05)], R * .13, mat('#5a7a2c', .7, bump=.2))
        if visage:
            L = mat('#ffc23a', .5, emi=6)
            def trou(pts):
                def g(b):
                    v = [b.verts.new((u * R, -math.sqrt(max(.02, 1 - u * u * .98 - (w / .8) ** 2)) * R * 1.005, w * R)) for u, w in pts]; q = b.faces.new(v); e = bmesh.ops.extrude_face_region(b, geom=[q]); bmesh.ops.translate(b, vec=(0, R * .2, 0), verts=[k for k in e['geom'] if isinstance(k, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(b, faces=b.faces)
                pose(objet(g, (0, 0, 0)), L, False)
            [trou([(s * .5, .08), (s * .17, .12), (s * .3, .42)]) for s in (-1, 1)]; trou([(-.07, -.02), (.07, -.02), (0, .1)])
            for k in range(6): u0, u1 = -.54 + k * .18, -.54 + (k + 1) * .18; h = lambda u: -.32 + .55 * u * u; trou([(u0, h(u0) + .11 - (.0 if k % 2 else .0)), (u1, h(u1) + .11), (u1, h(u1) - (.1 if k % 2 else .02)), (u0, h(u0) - (.02 if k % 2 else .1))])
    g = groupe(f); ang and tourne(g, 0, 0, 0, 'Z', ang); bouge(g, x, y, z + R * .78); CUR.extend(g)
def bougie(x, y, z, h, r=.035, feu=True, w=9):
    m = mat('#f3ead2', .5, sub=.25); cyl(x, y, z + h / 2, r, h, m, bev=.008); [cyl(x + math.cos(a) * r * .9, y + math.sin(a) * r * .9, z + h - l / 2, r * .2, l, m, bev=.004, v=10) for a, l in ((-1.8, h * .4), (-.6, h * .6), (2.9, h * .3))]; fil([(x, y, z + h), (x + .004, y, z + h + .025)], .003, NOIR())
    if feu: point((x, y - .04, z + h + .07), w, '#ffae5a', .03)
def toile(x, y, d, L, s=1, m=None):                       # toile d'araignée dans un angle (x, y en pixels)
    m = m or mat('#d8dcec', .5, alpha=.65); P = lambda a, r: (X(x + s * math.cos(a) * r, d), d, Z(y + math.sin(a) * r, d)); A2 = [i * math.pi / 2 / 5 for i in range(6)]; [barre(P(a, 0), P(a, L), .003, m) for a in A2]
    for k in range(1, 6): r = L * k / 5.4; [fil([P(a, r), P((a + b) / 2, r * .9), P(b, r)], .0028, m) for a, b in zip(A2, A2[1:])]
def nappe(x, y, z, R, h, m, n=11):                        # nappe ronde à plis tombants
    vs, fs, U = [(0, 0, h)], [], 132; P = [(.5, h), (.96, h), (1.0, h - .02), (1.03, h - .07), (1.05, h * .6), (1.1, h * .25), (1.15, .02)]
    for j, (r, q) in enumerate(P):
        for i in range(U): t = i * math.tau / U; k = max(0, (h - q) / h); w = R * r * (1 + .09 * k * math.sin(t * n) + .03 * k * math.sin(t * 5 + 1)); vs.append((w * math.cos(t), w * math.sin(t), q))
    fs += [(0, 1 + i, 1 + (i + 1) % U) for i in range(U)] + [(1 + j * U + i, 1 + (j + 1) * U + i, 1 + (j + 1) * U + (i + 1) % U, 1 + j * U + (i + 1) % U) for j in range(len(P) - 1) for i in range(U)]
    me = bpy.data.meshes.new('n'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('n', me); o.location = (x, y, z); COL.objects.link(o); s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 1; pose(o, m)
    pts = [(x + R * 1.15 * (1 + .09 * math.sin(t * n) + .03 * math.sin(t * 5 + 1)) * math.cos(t), y + R * 1.15 * (1 + .09 * math.sin(t * n) + .03 * math.sin(t * 5 + 1)) * math.sin(t), z + .035) for t in [i * math.tau / 88 for i in range(88)]]; fil(pts, .012, mat('#e0b04a', .4, .7), True)
def ancetre(i):                                           # cinq portraits, buste centré sur l'origine
    pe, ch, ha = [('#f0c4a0', '#e8e4dc', '#5a2a5a'), ('#d9a074', '#2a1a14', '#2f4a7a'), ('#f3cdb0', '#a8482a', '#7a2430'), ('#a8714a', '#1c1614', '#3a5a3a'), ('#efc6a6', '#d8b050', '#3a3048')][i]
    P, C, H2 = mat(pe, .5, sub=.2), mat(ch, .7, bump=.3), mat(ha, .8, bump=.15); bille(0, 0, 0, 1, P, (.9, .8, 1)); [bille(s * .9, .05, -.05, .16, P) for s in (-1, 1)]; yeux(.82, .32, .05, .19, 'clos' if i == 4 else ''); bille(0, -.84, -.18, .12, P); sourire(.26, -.4, -.72, 'joie' if i in (0, 3) else ''); joues(.52, -.25, -.68)
    bille(0, .15, -1.55, 1, H2, (1.35, .7, .85)); cyl(0, 0, -1.0, .3, .4, P)
    if i == 0: bille(0, .2, .35, 1, C, (1.0, .85, .85)); bille(0, .2, 1.25, .5, C); [bille(s * .28 * k, -.72, -.95 - abs(k) * -.06, .1, mat('#fbf4e6', .2, coat=1)) for s in (-1, 1) for k in (.35, 1, 1.7)]
    elif i == 1: bille(0, .22, .3, 1, C, (.98, .8, .85)); cyl(0, .1, .72, 1.05, .1, NOIR(), bev=.04); cyl(0, .1, 1.3, .68, 1.1, NOIR(), .74, bev=.06); cyl(0, .1, .88, .71, .2, mat('#b8332a', .6)); [meche([(s * .02, -.86, -.32), (s * .3, -.88, -.36), (s * .55, -.75, -.18)], .09, C) for s in (-1, 1)]
    elif i == 2: bille(0, .25, .3, 1, C, (1.05, .85, .9)); [bille(s * .95, .1, -.35 - k * .3, .3 - k * .03, C) for s in (-1, 1) for k in range(3)]; [bille(a, -.35, .93 - abs(a) * .35, .16, mat(q, .6)) for a, q in ((-.35, '#f2d8e0'), (0, '#e8506a'), (.35, '#f2d8e0'))]
    elif i == 3: bille(0, .22, .3, 1, C, (.97, .8, .85)); [tore(s * .32, -.92, .05, .25, .035, LAITON(), DEB) for s in (-1, 1)]; barre((-.08, -.95, .06), (.08, -.95, .06), .03, LAITON()); [bille(s * .16, -.8, -1.0, 1, mat('#b8332a', .6), (.2, .1, .13)) for s in (-1, 1)]
    else: bille(0, .25, .2, 1, C, (.98, .8, .85)); tour(0, .2, .55, [(1.0, 0), (.95, .25), (.6, .8), (.25, 1.35), (0, 1.5)], mat('#5a4a8a', .8)); bille(.0, .2, 2.05, .2, mat('#f3ead2', .9)); tore(0, .15, .58, .98, .13, mat('#f3ead2', .9, bump=.3))
CADRES = [(580, 130, 140, 180), (740, 110, 140, 210), (900, 130, 140, 180), (640, 330, 120, 110), (800, 330, 120, 110)]
def manoir_hall(e):
    d = MUR; mur('#46305c'); r = random.Random(2)
    for i in range(-14, 15): rect(800 + i * 60 - 14, 40, 28, 530, d - .008, .01, mat('#523a6b', .8, bump=.06), 0, 1); [bille(X(800 + i * 60 + 30, d), d - .002, Z(80 + j * 76 + (i % 2) * 38, d), .035, mat('#9a7a48', .5, .5), (.7, .15, 1.2)) for j in range(7)]
    lambris('#4a2a20', 566, trous=[(1236, 1546)]); rect(-60, 18, 1720, 26, d - .16, .2, bois('#4a2a20'), .03); plancher('#5a3626', .3); bloc(0, 5.2, .012, 6.4, 2.9, .02, mat('#6a1f3a', .95, bump=.3, ech=2), .01); [bloc(0, 5.2 + s * 1.33, .025, 6.2, .05, .01, mat('#d9a441', .7), .003) for s in (-1, 1)]
    for k, (x, y, w, h) in enumerate(CADRES):
        q = d - .05; rect(x + 8, y + 8, w - 16, h - 16, q, .04, mat(('#2c4a4a', '#5a2c34', '#2c3a5c', '#54401f', '#3a2c54')[k], .8, bump=.1), 0); [rect(*b, q - .07, .11, mat('#d9a441', .32, .85, bump=.12), .028) for b in ((x, y, w, 15), (x, y + h - 15, w, 15), (x, y, 15, h), (x + w - 15, y, 15, h))]; [bille(X(a, q), q - .09, Z(b, q), .045, LAITON()) for a in (x + 6, x + w - 6) for b in (y + 6, y + h - 6)]
        rect(x + w / 2 - 20, y + h - 9, 40, 10, q - .1, .03, LAITON(), .005)
        if e: g = groupe(ancetre, k); s = min(w / 140, h / 160) * .158; grossit(g, s); [setattr(o, 'matrix_world', o.matrix_world) for o in g]; bouge(g, X(x + w / 2, 7.25), 7.33, Z(y + h * (.54 if k == 1 else .47 if k != 4 else .55), 7.25))
    # table de la voyante, marionnette, boule de cristal
    y = 6.05; x = X(300, y); zt = Z(652, 5.55); V = mat('#6a2470', .75, bump=.12, sub=.05); nappe(x, y, .01, .66, zt, V); [bille(x + math.cos(a) * .5, y + math.sin(a) * .5, zt + .003, .03, mat('#f0c250', .5, .5), (1, 1, .15)) for a in [i * math.tau / 14 for i in range(14)]]
    def voyante():
        p, t = mat('#c98a5e', .5, sub=.2), mat('#2f8a8a', .7, bump=.1); bille(0, 0, 0, 1, p, (.95, .85, .95)); yeux(.86, .32, .02, .22, '', iris='#5a2a8a'); bille(0, -.88, -.16, .1, p); sourire(.26, -.36, -.74, ''); joues(.55, -.22, -.68); bille(0, .1, .55, 1, t, (1.12, .98, .72)); tore(0, .05, .38, .98, .16, mat('#3aa6a0', .7), (.12, 0, 0)); bille(0, -.95, .62, .17, mat('#ff5a7a', .1, coat=1, emi=.4), (1, .5, 1.2)); meche([(0, -.7, .8), (.05, -.6, 1.4), (.35, -.4, 1.75)], .16, mat('#f0c250', .6)); [tore(s * .98, 0, -.38, .2, .035, LAITON(), DEB) for s in (-1, 1)]
        [fil([(s * .8, .1, .2), (s * 1.02, .1, -.5), (s * .85, .1, -1.1)], .17, mat('#2a1a24', .6)) for s in (-1, 1)]; bille(0, .15, -1.75, 1, mat('#b8324a', .75, bump=.1), (1.15, .75, 1.0)); [fil([(s * .9, .1, -1.35), (s * 1.35, -.6, -1.9), (s * .75, -1.5, -1.75)], .24, mat('#d8506a', .75)) for s in (-1, 1)]; [bille(s * .72, -1.6, -1.72, .24, p) for s in (-1, 1)]; [bille(.7 * math.sin(a), -.72 * math.cos(a) + .1, -1.02 - .12 * math.cos(a), .085, LAITON()) for a in [k * .35 - 1.05 for k in range(7)]]
    g = groupe(voyante); grossit(g, .172); bouge(g, x, 6.42, zt + .53)
    tour(x, 5.72, zt, [(0, 0), (.13, 0), (.12, .025), (.07, .05), (.09, .075), (0, .06)], LAITON()); bille(x, 5.72, zt + .175, .125, mat('#9ec8ff', .06, emi=.9, coat=1)); [bille(x + a, 5.66, zt + .16 + b, .03, mat('#e8f4ff', .2, emi=2.5), (2, 1, .6)) for a, b in ((-.03, .03), (.04, -.02))]
    for px in (212, 392): xx = X(px, 5.6); tour(xx, 5.66, zt, [(.085, 0), (.083, .02), (.06, .14), (.05, .16), (0, .165)], mat('#c8382e', .3, coat=.6)); tore(xx, 5.66, zt + .02, .085, .009, LAITON()); tore(xx, 5.66, zt + .135, .062, .006, LAITON())
    for px in (150, 462): xx = X(px, 5.85); tour(xx, 5.9, zt, [(0, 0), (.07, 0), (.075, .015), (.03, .03), (.04, .05), (0, .05)], LAITON()); bougie(xx, 5.9, zt + .045, .13, .028)
    [bloc(X(p, 5.45), 5.5, zt + .008, .07, .11, .004, mat(c, .6), .002, a) for p, c, a in ((262, '#f6efdc', .3), (290, '#f6efdc', -.1), (318, '#3a5a9a', .25))]
    # pouf et enveloppe
    y = 5.7; x = X(700, y); zp = Z(716, y); tour(x, y, .06, [(0, 0), (.34, 0), (.37, .05), (.36, zp - .14), (.33, zp - .07), (0, zp - .05)], velours('#7a2444')); tore(x, y, zp - .1, .345, .02, LAITON()); [bille(x + math.sin(a) * .36, y - math.cos(a) * .36, .1, .02, LAITON()) for a in [i * .3 - 1.5 for i in range(11)]]; [bille(x + a, y - .2, .04, .05, LAITON()) for a in (-.22, .22)]
    def pli(): bloc(0, 0, 0, .44, .014, .27, mat('#f4e6c0', .8, bump=.05), .006); [barre((s * .21, -.009, .125), (0, -.011, -.02), .003, mat('#b8965a', .7)) for s in (-1, 1)]; cyl(0, -.012, -.01, .042, .014, mat('#d8481e', .35, coat=.5), rot=DEB, bev=.005); [bille(s * .014, -.021, -.004, .006, mat('#3a1408', .5)) for s in (-1, 1)]
    g = groupe(pli); tourne(g, 0, 0, 0, 'X', -.35); tourne(g, 0, 0, 0, 'Y', .1); bouge(g, x - .02, y - .1, zp + .1); citrouille(x + .02, y + .14, zp - .05, .15, 0)
    # horloge
    H, y = bois('#5a3018', 'z'), d - .3; rect(1066, 236, 128, 400, y, .28, H, .02); rect(1056, 622, 148, 112, y - .05, .33, H, .025); rect(1052, 164, 156, 150, y - .06, .34, H, .03); prisme([(1048, 170), (1212, 170), (1196, 150), (1160, 140), (1130, 116), (1100, 140), (1064, 150)], y - .08, .34, H); bille(X(1130, y), y - .06, Z(108, y), .05, LAITON()); cyl(X(1130, y), y - .07, Z(240, y), 56 * y / F, .04, LAITON(), rot=DEB, v=64); cyl(X(1130, y), y - .095, Z(240, y), 49 * y / F, .02, mat('#f6eeda', .5), rot=DEB, v=64, bev=.003)
    q = y - .11; P = lambda a, l: (X(1130, q) + math.sin(a) * l, q, Z(240, q) + math.cos(a) * l); [barre(P(k * math.tau / 12, .165), P(k * math.tau / 12, .195), .006 if k % 3 else .01, NOIR()) for k in range(12)]; barre(P(-.03, 0), P(-.03, .1), .011, NOIR()); barre(P(-math.tau / 60, 0), P(-math.tau / 60, .165), .007, NOIR()); bille(*P(0, 0), .015, LAITON())
    rect(1082, 326, 96, 282, y - .02, .03, mat('#1c0f0a', .6), .004); [rect(*b, y - .05, .05, H, .012) for b in ((1074, 318, 112, 12), (1074, 604, 112, 12), (1074, 318, 12, 298), (1174, 318, 12, 298))]; [(cyl(X(p, y), y - .035, Z(520 + a, y), .025, .16, LAITON()), barre((X(p, y), y - .035, Z(330, y)), (X(p, y), y - .035, Z(510 + a, y)), .003, LAITON())) for p, a in ((1102, 0), (1158, 24))]
    # porte d'entrée en plein cintre
    f = d - .06; arc = lambda R, n=26: [(1390 - math.cos(math.pi * i / n) * R, 300 - math.sin(math.pi * i / n) * R) for i in range(n + 1)]; prisme([(1240, 724)] + arc(150) + [(1540, 724)], f, .1, mat('#24120c', .8))
    for k in range(7): a, b = 1242 + k * 42.4, 1242 + (k + 1) * 42.4 - 3; h = lambda u: 300 - math.sqrt(max(0, 147 ** 2 - (u - 1390) ** 2)); prisme([(a, 722)] + [(a + (b - a) * i / 6, h(a + (b - a) * i / 6)) for i in range(7)] + [(b, 722)], f - .05, .06, bois(('#7a3a1e', '#6d331a', '#843f22')[k % 3], 'z'), .01)
    pi = mat('#7d7488', .85, bump=.5, ech=.4)
    for i in range(13): a0, a1 = math.pi * i / 13 + .012, math.pi * (i + 1) / 13 - .012; q2 = lambda a, R: (1390 - math.cos(a) * R, 300 - math.sin(a) * R); prisme([q2(a0, 152), q2((a0 + a1) / 2, 152), q2(a1, 152), q2(a1, 190), q2((a0 + a1) / 2, 190 if i != 6 else 202), q2(a0, 190)], f - .14, .24, pi if i % 2 else mat('#8b8296', .85, bump=.5, ech=.4), .015)
    [rect(p, 300 + k * 71, 38, 67, f - .14, .24, pi if (k + p) % 2 else mat('#8b8296', .85, bump=.5, ech=.4), .015) for p in (1200, 1541) for k in range(6)]
    fe = mat('#2c2c34', .45, .8, bump=.1)
    for q3 in (330, 640): rect(1244, q3 - 9, 210, 18, f - .075, .03, fe, .008); [cyl(X(p, f), f - .09, Z(q3, f), .022, .03, fe, rot=DEB) for p in (1262, 1330, 1398, 1444)]; tore(X(1462, f), f - .08, Z(q3, f), .035, .012, fe, DEB)
    cadenas(1390, 512, f - .24, 62, trou=False); fil([(X(1330, f), f - .1, Z(486, f)), (X(1368, f), f - .16, Z(498, f)), (X(1412, f), f - .16, Z(498, f)), (X(1520, f), f - .1, Z(484, f))], .02, fe); tore(X(1392, f), f - .12, Z(402, f), .075, .014, LAITON(), DEB); bille(X(1392, f), f - .1, Z(384, f), .035, LAITON())
    # lustre, toiles, citrouilles
    k = 6.2; x = X(800, k); barre((x, k, 3.2), (x, k, Z(40, k)), .012, fe); tore(x, k, Z(66, k), .46, .022, fe); bille(x, k, Z(52, k), .06, fe)
    for i in range(7): a = i * math.tau / 7 + .3; xx, yy = x + math.cos(a) * .46, k + math.sin(a) * .46; barre((x, k, Z(46, k)), (xx, yy, Z(66, k)), .01, fe); cyl(xx, yy, Z(66, k) + .02, .05, .02, fe, .055); bougie(xx, yy, Z(66, k) + .03, .1, .022, False)
    point((x, k - .1, Z(66, k) + .22), 130, '#ffbe7a', .35); toile(-4, 46, d - .2, 150); toile(1604, 46, d - .2, 130, -1); toile(1046, 46, d - .2, 66)
    citrouille(X(980, 5.6), 5.7, 0, .3, ang=-.1); citrouille(X(1086, 5.0), 5.2, 0, .2, ang=-.25); citrouille(X(60, 4.9), 5.1, 0, .25, ang=.35); [point((X(p, y2), y2 - .45, .25), 11, '#ff9a3a', .1) for p, y2 in ((980, 5.6), (60, 4.9))]
    ciel('#5a4a9a', .34); aire((-1.2, .8, 3.4), (0, 6.5, 1.0), 3, 105, '#ffd6b0'); aire((3.6, 2.2, 3.2), (X(1380, 7), 7, 1.2), 1.6, 70, '#b9a8ff'); point((X(300, 5.4), 5.3, zt + .42), 12, '#9ec4ff', .15)
def manoir_grenier(e):
    d = MUR; r = random.Random(7); obs = [bloc(0, d + .2, 2, 15, .1, 5.2, mat('#20140f', .9), 0)]
    for i in range(-22, 23): obs.append(bloc(i * .3, d + .05, 1.8, .294, .1, 4.8, bois(teinte('#7d5a48', r.choice([.8, .9, 1, 1.1])), 'z', .75), 0 if abs(i) < 5 else .012, seg=2))
    k = cyl(X(800, d), d + .1, Z(300, d), 190 * d / F, 1.2, None, bev=0, rot=DEB, v=96); k.hide_render = True
    for o in obs: c = o.modifiers.new('t', 'BOOLEAN'); c.object = k; c.operation = 'DIFFERENCE'; c.solver = 'EXACT'
    B = mat('#6a4632', .75, bois='x'); plancher('#6e4a38', .34); tore(X(800, d), d - .04, Z(300, d), 200 * d / F, .075, bois('#8a5a3a'), DEB); W2 = mat('#cfd4ea', .4, emi=.25); c0 = (X(800, d), d - .02, Z(300, d)); P = lambda a, q: (c0[0] + math.cos(a) * q, d - .02, c0[2] + math.sin(a) * q)
    [barre(P(a, .02), P(a, .9), .0045, W2) for a in [i * math.tau / 12 for i in range(12)]]; [fil([P(a, q), P(a + math.tau / 24, q * .92), P(a + math.tau / 12, q)], .004, W2) for q in (.13, .26, .4, .54, .68, .81) for a in [i * math.tau / 12 for i in range(12)]]; [bille(*P(i * math.tau / 12 * 3 + .1, q), .013, mat('#eaf4ff', .05, coat=1, emi=.6)) for i, q in enumerate((.4, .54, .68, .54, .26, .81))]
    for s in (-1, 1): [barre((s * .25, y2, 4.35), (s * 5.6, y2, 1.9 - .0), .11, bois('#5a3826')) for y2 in (7.3, 5.4)]
    bloc(0, 6.3, 3.62, .3, 3.4, .3, bois('#5a3826', 'y'), .03); rect(-60, 662, 1720, 58, d - .06, .1, bois('#5a3826'), .02)
    # garde-robe entrouverte
    y = d - .75; H = bois('#7a4226', 'z'); rect(112, 160, 336, 540, y + .62, .05, mat('#2a160e', .8), 0); [rect(p, 156, 16, 548, y, .66, H, .012) for p in (104, 440)]; rect(96, 682, 368, 30, y - .02, .7, H, .02); prisme([(92, 164), (468, 164), (468, 146), (400, 138), (330, 118), (280, 108), (230, 118), (160, 138), (92, 146)], y - .05, .72, H); bille(X(280, y), y - .06, Z(136, y), .06, LAITON(), (1.6, .5, 1))
    barre((X(116, y + .3), y + .3, Z(200, y + .3)), (X(446, y + .3), y + .3, Z(200, y + .3)), .015, LAITON())
    def habit(px, L, w, c, c2):
        yy = y + .3; x = X(px, yy); zt = Z(222, yy); tore(x, yy, zt + .06, .025, .005, LAITON(), DEB); vs, fs = [], []; U = 40
        for j in range(9):
            q = j / 8; rr2 = w * (.5 + .5 * min(1, q * 5)) * (1 + .25 * q)
            for i in range(U): t = i * math.tau / U; k = 1 + .12 * q * math.sin(t * 7 + px); vs.append((x + rr2 * k * math.cos(t), yy + .55 * rr2 * k * math.sin(t), zt - L * q))
        fs = [(j * U + i, j * U + (i + 1) % U, (j + 1) * U + (i + 1) % U, (j + 1) * U + i) for j in range(8) for i in range(U)]; me = bpy.data.meshes.new('h'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('h', me); COL.objects.link(o); pose(o, velours(c)); tore(x, yy, zt - .02, w * .6, .035, velours(c2), (0, 0, 0)).scale = (1, .55, 1); [bille(x, yy - .55 * w * 1.12, zt - .16 - k * .13, .018, LAITON()) for k in range(4)]
    habit(330, 1.45, .15, '#a8243a', '#f0c250'); habit(384, 1.2, .13, '#3a5aa8', '#e8e4dc'); habit(424, 1.35, .1, '#4a8a4a', '#f0a03a'); tour(X(376, y + .3), y + .25, Z(684, y + .3), [(.24, 0), (.23, .02), (.12, .03), (.1, .26), (0, .42)], mat('#3a2a6a', .8)); tore(X(376, y + .3), y + .25, Z(684, y + .3) + .06, .115, .022, mat('#f0a03a', .6))
    def porte(w): bloc(w / 2, 0, 0, w, .05, 2.36, H, .012); [bloc(w / 2, -.028, q, w - .2, .02, h, bois('#8f5232', 'z'), .015) for q, h in ((.55, 1.02), (-.58, 1.02))]; bille(w - .07, -.05, 0, .03, LAITON()); bloc(w / 2 + .02, -.045, .55, .26, .006, .34, mat('#f6ecd0', .8), .002, 0); [bloc(w / 2 + .02, -.05, .66 - k * .05, .2 - (k % 2) * .05, .003, .008, mat('#6a5648', .8), 0) for k in range(5)]
    zc = (Z(172, y) + Z(682, y)) / 2; g = groupe(porte, .74); bouge(g, X(118, y), y - .02, zc); g = groupe(porte, .7); tourne(g, 0, 0, 0, 'Z', 0); tourne(g, 0, 0, 0, 'Z', math.pi + 1.95); bouge(g, X(446, y), y - .02, zc)
    # étagère de livres
    q = d - .32; rect(1096, 420, 350, 15, q, .32, bois('#7a4a30'), .012); [prisme([(p, 435), (p + 14, 435), (p + 14, 470), (p, 452)], q + .1, .2, bois('#6a3e28')) for p in (1130, 1396)]; x = X(1112, q); zb = Z(420, q); R2 = random.Random(5); C = ('#8a2f34', '#2f5a86', '#4a7a42', '#b8863a', '#5a3a7a', '#2f7a74')
    for k in range(10): ep = .075 + R2.random() * .05; livre(x + ep / 2, q + .14, zb, ep - .006, .24, .42 + R2.random() * .24, C[k % 6], .0 if k != 8 else .1); x += ep + (.05 if k == 8 else 0)
    bille(X(1415, q), q + .12, zb + .13, .1, mat('#efe6cc', .6, sub=.1), (.9, 1, 1)); [bille(X(1415, q) + s * .036, q + .035, zb + .14, .026, NOIR(), (1, .5, 1.1)) for s in (-1, 1)]; bloc(X(1415, q), q + .06, zb + .04, .1, .1, .06, mat('#efe6cc', .6), .02); [bloc(X(1415, q) + a, q + .007, zb + .04, .006, .01, .04, NOIR(), 0) for a in (-.025, 0, .025)]; toile(1096, 200, d - .05, 110); toile(1604, 60, d - .1, 160, -1)
    # coffre bardé de fer
    y = 5.75; x = X(1262, y); w, p, h = 1.16, .72, .46; O2 = bois('#8a5230'); fe = mat('#4a4e5a', .4, .8, bump=.08); y0 = y + p / 2
    if e: [bloc(x, y0 + s * (p / 2 - .025), h / 2, w, .05, h, O2, .012) for s in (-1, 1)]; [bloc(x + s * (w / 2 - .025), y0, h / 2, .05, p, h, O2, .012) for s in (-1, 1)]; bloc(x, y0, .1, w - .08, p - .08, .04, mat('#3a1c26', .9), 0); point((x, y0 - .1, h + .05), 7, '#ffd68a', .1)
    else: bloc(x, y0, h / 2, w, p, h, O2, .02)
    [bloc(x + a * w, y0, h / 2, .09, p + .03, h + .012, fe, .01) for a in (-.4, 0, .4)] if not e else [bloc(x + a * w, y - .008, h / 2, .09, .03, h + .012, fe, .01) for a in (-.4, 0, .4)]; [bille(x + a * w, y - .025, b, .015, fe) for a in (-.4, 0, .4) for b in (.07, h - .06)]
    def couv():
        def f(b):
            n = 14; pr = [(-p / 2 + p * i / n, .27 * math.sin(math.pi * i / n) ** .7) for i in range(n + 1)]; v = [b.verts.new((-w / 2 - .01, a, c)) for a, c in pr]; fa = b.faces.new(v); q = bmesh.ops.extrude_face_region(b, geom=[fa]); bmesh.ops.translate(b, vec=(w + .02, 0, 0), verts=[z for z in q['geom'] if isinstance(z, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(b, faces=b.faces)
        o = objet(f, (0, 0, 0)); z = o.modifiers.new('b', 'BEVEL'); z.width = .012; z.segments = 2; pose(o, O2); [fil([(a * w, -p / 2 * 1.02, .0), (a * w, -p * .36, .2), (a * w, 0, .285), (a * w, p * .36, .2), (a * w, p / 2, 0)], .03, fe) for a in (-.4, 0, .4)]
    g = groupe(couv)
    if e: tourne(g, 0, p / 2, 0, 'X', -1.35)
    bouge(g, x, y0, h + .005); bloc(x, y - .035, h - .1, .19, .035, .21, LAITON(), .03); cyl(x, y - .055, h - .08, .025, .02, NOIR(), rot=DEB); bloc(x, y - .055, h - .13, .018, .02, .08, NOIR(), .004); [tore(x + s * (w / 2 + .02), y0, h * .6, .07, .013, fe, (0, math.pi / 2, 0)) for s in (-1, 1)]
    # bric-à-brac
    valise(X(560, 6.6), 6.85, 0, .62, .26, .44, '#8a5a3a'); valise(X(566, 6.6), 6.9, .455, .5, .24, .34, '#4a6a7a'); y = 6.5; x = X(1010, y); cyl(x, y, .03, .16, .05, H); barre((x, y, .05), (x, y, .55), .022, H); tour(x, y, .5, [(.05, 0), (.17, .1), (.2, .25), (.15, .42), (.2, .62), (.16, .74), (.06, .8), (.05, .86), (0, .88)], mat('#d8b88a', .9, bump=.2)); bille(x, y, 1.4, .045, H); fil([(x - .19, y - .1, .98), (x, y - .22, .9), (x + .19, y - .1, 1.0)], .012, mat('#f0c250', .5)); [bille(x + a, y - .2, 1.05 + b, .03, mat('#e8506a', .5)) for a, b in ((.07, .05), (.11, .0), (.05, -.02))]
    x, y = X(1502, 5.2), 5.4; citrouille(x, y, 0, .24, ang=-.4); point((x - .1, y - .4, .25), 10, '#ff9a3a', .1); y = 5.3; x = X(478, y); bloc(x, y, .12, .4, .32, .24, bois('#8a5a3a'), .015); bougie(x - .08, y, .24, .16, .04); bougie(x + .1, y + .04, .24, .09, .045, w=6)
    k = 6; x = X(1040, k); barre((x, k, 3.4), (x, k, Z(76, k)), .006, fe); cyl(x, k, Z(82, k), .07, .04, fe, .03); cyl(x, k, Z(112, k), .05, .16, mat('#ffcc7a', .2, emi=2)); cyl(x, k, Z(140, k), .075, .035, fe); [barre((x + math.cos(a) * .065, k + math.sin(a) * .065, Z(140, k)), (x + math.cos(a) * .065, k + math.sin(a) * .065, Z(82, k)), .005, fe) for a in (.5, 1.6, 2.6, 3.7, 4.7, 5.7)]; point((x, k - .3, Z(112, k)), 105, '#ffc07a', .12)
    ciel('#6a5aa8', .34); aire((-1.4, .8, 3.2), (-.4, 6.6, .9), 3, 105, '#ffd6b0'); aire((X(800, 9), 9.6, 3.6), (X(800, 5), 4.8, 0), 1.6, 260, '#a8b4ff'); point((X(470, 5.4), 5.0, 1.6), 14, '#ffb878', .1)
def chaise_grenier():                                     # découpe : la chaise à bascule bouge dans le jeu
    H, y = bois('#a3683c', 'z'), 5.6; x = X(740, y)
    for s in (-1, 1):
        fil([(x + s * .26, y - .5, .1), (x + s * .26, y - .2, .025), (x + s * .26, y + .25, .03), (x + s * .26, y + .62, .16)], .028, H); barre((x + s * .24, y - .22, .04), (x + s * .24, y - .22, .66), .026, H); barre((x + s * .24, y + .24, .05), (x + s * .25, y + .42, 1.22), .028, H); barre((x + s * .25, y - .26, .66), (x + s * .25, y + .3, .7), .032, H); bille(x + s * .25, y + .43, 1.26, .045, H)
    bloc(x, y, .42, .54, .52, .05, H, .02); [barre((x + a, y + .27, .44), (x + a, y + .4, 1.12), .014, H) for a in (-.15, -.05, .05, .15)]; [barre((x - .25, y + q, z), (x + .25, y + q, z), .026, H) for q, z in ((.4, 1.14), (-.22, .24))]; bloc(x, y - .02, .475, .46, .44, .07, velours('#8a2f4a'), .03); bloc(x + .02, y + .24, .72, .36, .12, .34, velours('#3a6a7a'), .05, .1)
def pierre_tombe(x, y, k, t, g):
    r = random.Random(g); m = mat(r.choice(['#8f93a6', '#7f8498', '#9c9cac']), .9, bump=.6, ech=.5); w, h = .5 * k, .68 * k; a = (r.random() - .5) * .16
    def f():
        bloc(0, 0, .03, w * 1.35, .3 * k, .1, m, .025)
        if t == 0: bloc(0, 0, h * .32, w, .15 * k, h * .64, m, .02); cyl(0, 0, h * .62, w / 2, .15 * k, m, rot=DEB, bev=.02)
        elif t == 1: bloc(0, 0, h * .55, .15 * k, .14 * k, h * 1.1, m, .02); bloc(0, 0, h * .78, w * .95, .14 * k, .15 * k, m, .02)
        else: bloc(0, 0, h * .42, w * 1.05, .15 * k, h * .84, m, .06 * k); bloc(0, 0, h * .86, w * .8, .13 * k, .1 * k, m, .04 * k)
        z = h * .55; n = mat('#4a4c5a', .95)
        if t != 1: [barre((a0 * k, -.078 * k, b0 * k + z), (a1 * k, -.078 * k, b1 * k + z), .009 * k, n) for a0, b0, a1, b1 in (((0, -.1, 0, .13), (-.07, .05, .07, .05)) if g % 2 else ((-.12, .08, .12, .08), (-.12, .01, .12, .01), (-.08, -.06, .08, -.06)))]
    q = groupe(f); tourne(q, 0, 0, 0, 'Y', a); tourne(q, 0, 0, 0, 'Z', (r.random() - .5) * .3); bouge(q, x, y, -.06); v = ['#5a8a4a', '#6fa052', '#477a48']
    for i in range(9): feuille(x + (r.random() - .5) * w * 1.5, y - .16 * k - r.random() * .05, 0, .12 + r.random() * .1, .016, r.random() * 6.3, .5, mat(v[i % 3], .6, sub=.05), .95)
    if g % 3 == 0: bille(x + w * .3, y - .07 * k, h * .8, .06 * k, mat('#5a8a42', .95, bump=.7), (1.3, .5, .7))
def arbre_mort(x, y, z, L, g, ang=0):
    r = random.Random(g); m = mat('#5c4a58', .9, bump=.5, ech=.7)
    def b(p, v, l, q, n):
        e = p + v * l; o = objet(lambda k: bmesh.ops.create_cone(k, cap_ends=True, segments=10, radius1=q, radius2=q * .68, depth=l * 1.04), (p + e) / 2, v.to_track_quat('Z', 'Y').to_euler()); pose(o, m); bille(*e, q * .69, m)
        if n: [b(e, (v + Vector(((r.random() - .5) * 1.5, (r.random() - .5) * .8, r.random() * .5 - .05))).normalized(), l * (.62 + r.random() * .22), q * .66, n - 1) for _ in range(3 if n > 3 else 2)]
    b(Vector((x, y, z)), Vector((ang, 0, 1)).normalized(), L, L * .15, 5); [meche([(x, y, L * .16), (x + math.cos(a) * L * .25, y + math.sin(a) * L * .25, .05), (x + math.cos(a) * L * .5, y + math.sin(a) * L * .5, -.02)], L * .09, m) for a in (.3, 1.6, 3.2, 4.2, 5.4)]
def manoir_jardin(e):
    r = random.Random(3); n = 70; h = lambda x, y: .035 * math.sin(x * 2.1 + y) + .03 * math.sin(y * 1.7 - x) + (max(0, y - 13) * .02); vs = [(-16 + 32 * i / n, 1.5 + 30 * (j / n) ** 1.6, h(-16 + 32 * i / n, 1.5 + 30 * (j / n) ** 1.6) - .06) for j in range(n + 1) for i in range(n + 1)]; me = bpy.data.meshes.new('s'); me.from_pydata(vs, [], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]); o = bpy.data.objects.new('s', me); COL.objects.link(o); pose(o, mat('#3f5c44', .95, bump=.9, ech=.35))
    for i in range(520): y = 3.2 + r.random() ** 1.5 * 9; x = (r.random() - .5) * y * 1.15; feuille(x, y, -.05, .1 + r.random() * .13, .013, r.random() * 6.3, .4 + r.random() * .5, mat(r.choice(['#4a7a4c', '#5c8f52', '#3b6646', '#6f9a58']), .6, sub=.05), .95)
    for k in range(9): bille(-20 + k * 5, 34, -1.0 + (k % 3) * .5, 1, mat(('#2c2a4a', '#343056', '#262644')[k % 3], .95), (5, 2, 3.4 + (k * 7 % 4) * .5))
    # murs, piliers et grille
    y = 11.6; pi, p2 = mat('#6d6880', .9, bump=.6, ech=.4), mat('#7d7890', .9, bump=.6, ech=.4)
    for s in (-1, 1):
        for l in range(4):
            x = 1.95 + (l % 2) * .25
            while x < 9: w = .7 + r.random() * .3; bloc(s * (x + w / 2), y + .1, .17 + l * .34, w - .02, .4, .32, r.choice([pi, p2]), .03, seg=2); x += w
        bloc(s * 5.5, y + .1, 1.42, 7.3, .5, .1, p2, .03)
        x = s * 1.68; [bloc(x, y, .2 + l * .4, .54, .54, .385, r.choice([pi, p2]), .03) for l in range(7)]; bloc(x, y, 2.86, .7, .7, .13, p2, .03); [barre((s * (2.3 + k * .42), y + .1, 1.4), (s * (2.3 + k * .42), y + .1, 2.1), .022, NOIR()) for k in range(14)]; bloc(s * 5, y + .1, 1.95, 6, .04, .05, NOIR(), .01)
    citrouille(-1.68, y, 2.92, .3, ang=.1); citrouille(1.68, y, 2.92, .3, ang=-.1); fe = mat('#34343f', .4, .85)
    for i in range(15):
        x = -1.33 + i * .19; t = 2.3 + .75 * math.cos(x / 1.4 * math.pi / 2); barre((x, y, .1), (x, y, t), .02, fe); tour(x, y, t, [(.045, 0), (.03, .06), (0, .17)], LAITON())
    [bloc(0, y, z, 2.78, .06, .06, fe, .01) for z in (.22, 1.15, 2.05)]; [tore(x, y - .02, 1.6, .17, .016, fe, DEB) for x in (-1.05, -.67, -.29, .29, .67, 1.05)]; barre((0, y - .03, .1), (0, y - .03, 3.0), .032, fe); cadenas(800, 412, y - .2, 26)
    def cs():
        m = LAITON(); bille(0, 0, 0, .1, m, (1, .5, 1.2)); [fil([(s * .08, 0, .03), (s * .3, 0, .16), (s * .52, 0, .0)], .022, m) for s in (-1, 1)]; [fil([(s * .5, 0, .0), (s * .36, 0, -.04), (s * .3, 0, -.13), (s * .2, 0, -.03), (s * .08, 0, -.08)], .018, m) for s in (-1, 1)]
    g = groupe(cs); bouge(g, 0, y - .04, 2.58)
    arbre_mort(-4.2, 9.4, -.05, 1.55, 4, .12); arbre_mort(4.4, 10.2, -.05, 1.5, 9, -.15)
    # tombes : les plus proches sont les plus basses à l'écran
    for l, (py, xs) in enumerate(((655, (330, 480, 640, 800, 960, 1120, 1270)), (735, (300, 470, 640, 810, 980, 1160)), (835, (310, 520, 740, 960, 1180)))):
        for k, px in enumerate(xs): d = PROF(py); pierre_tombe(X(px + (k * 37 % 23) - 11, d), d, (.92, .82, .74)[l], (k * 2 + l) % 3 if (k + l) % 4 else 1, l * 7 + k)
    for px, py in ((400, 700), (890, 790), (1075, 700)): d = PROF(py); bougie(X(px, d), d, 0, .16, .045, w=7); bougie(X(px, d) + .12, d + .05, 0, .09, .05, False)
    for px, py, c in ((560, 760, '#e8506a'), (1240, 770, '#f0f0ff')): d = PROF(py); [(barre((X(px, d) + a, d, 0), (X(px, d) + a * 1.8, d, .2 + abs(a)), .006, mat('#4a7a3a', .6)), bille(X(px, d) + a * 1.8, d - .01, .22 + abs(a), .035, mat(c, .6, sub=.1))) for a in (-.07, 0, .07)]
    d = PROF(772); citrouille(X(1455, d), d, -.05, .27, ang=-.18); citrouille(X(1548, d), d + .25, -.05, .17, 0); point((X(1440, d), d - .5, .3), 14, '#ff9a3a', .1)
    # corbeau perché
    m = mat('#2c2c3c', .5, bump=.1); d = PROF(655); x = X(812, d); bille(x, d, .82, .1, m, (.8, 1.2, 1)); bille(x - .03, d - .09, .96, .072, m); meche([(x - .03, d - .15, .955), (x - .07, d - .22, .94)], .025, mat('#f0a03a', .4)); bille(x - .06, d - .15, .98, .012, mat('#ffe08a', .2, emi=1)); meche([(x + .02, d + .08, .8), (x + .06, d + .2, .7)], .05, m)
    ciel('#5a68b8', .5); aire((7, 9, 9), (0, 6, 0), 3, 1500, '#b9c8ff'); aire((-3, 0, 5), (0, 7, .4), 4, 210, '#c8b8ff'); point((0, y + 2, 1.6), 120, '#8a9aff', .6); [point((s * 1.68, y - .6, 3.2), 26, '#ff9a3a', .1) for s in (-1, 1)]
def manoir_perso(e):                                      # découpes sur fond vide, animées par le jeu
    if e == 'chaise': g = groupe(chaise_grenier); tourne(g, X(740, 5.6), 5.6, 0, 'Z', .95); ciel('#6a5aa8', .4); aire((-1.6, 2.4, 3.2), (-.2, 5.6, .7), 2, 80, '#ffd6b0'); point((1.5, 5.2, 2.6), 45, '#ffc07a', .15); return

    def f():
        if e.startswith('fantome'):
            m = mat('#eef3ff', .55, sub=.35, emi=.12, coat=.2); h = 'joie' if 'rire' in e else 'peur' if 'peur' in e else ''; vs, U, V = [], 96, 26
            for j in range(V + 1):
                q = j / V
                for i in range(U):
                    t = i * math.tau / U
                    if q < .4: a = q / .4 * math.pi / 2; rr2, z = math.sin(a), math.cos(a) * 1.0
                    else: u = (q - .4) / .6; rr2, z = 1 + .16 * u + .13 * u * u * math.sin(t * 6), -1.75 * u + .2 * u * u * math.sin(t * 6 + 1.4)
                    vs.append((rr2 * math.sin(t) + .1 * max(0, q - .5), -rr2 * .8 * math.cos(t), z + .35))
            me = bpy.data.meshes.new('g'); me.from_pydata(vs, [], [(j * U + i, (j + 1) * U + i, (j + 1) * U + (i + 1) % U, j * U + (i + 1) % U) for j in range(V) for i in range(U)]); o = bpy.data.objects.new('g', me); COL.objects.link(o); pose(o, m)
            for s in (-1, 1): oeil(s * .34, .52, .21, h, -.76, iris='#4a6ad8', s=s)
            sourire(.24, .12, -.8, 'peur' if h == 'peur' else 'joie'); joues(.58, .2, -.7, '#ff9ab8'); u = 1 if h else 0; [meche([(s * .85, -.2, -.1), (s * 1.2, -.45, .1 + u * .4), (s * 1.35, -.5, .35 + u * .55)], .24, m) for s in (-1, 1)]
            if e == 'fantome-edgar': tour(0, .0, 1.16, [(.62, 0), (.6, .05), (.38, .06), (.42, .62), (0, .64)], mat('#3a2a54', .6, coat=.2)); tore(0, 0, 1.27, .39, .06, mat('#f0a03a', .5)); [bille(s * .17, -.86, -.16, 1, mat('#c8324a', .5), (.17, .1, .12)) for s in (-1, 1)]; bille(0, -.92, -.16, .07, mat('#8a1f34', .5))
        elif e == 'araignee':
            m, m2 = mat('#5a3f86', .8, bump=.35), mat('#7a5ab0', .7, bump=.2); bille(0, .3, .45, .8, m, (1, 1, .92)); [bille(a, -.32, .75 + b, .13, mat('#f0a03a', .6), (1, .5, 1)) for a, b in ((-.25, .12), (.25, .12), (0, .3))]; g = groupe(lambda: (bille(0, 0, 0, .62, m2), yeux(.6, .25, .06, .2, '', iris='#2a1a3a'), sourire(.18, -.24, -.55, 'joie'), joues(.42, -.12, -.44, r=.1))); bouge(g, 0, -.35, -.28); CUR.extend(g)
            for s in (-1, 1): [(fil([(s * .5, .1, 0), (s * (1.05 + .1 * k), .0, .85 - k * .42), (s * (1.35 - .1 * abs(k - 1)), -.1, -.1 - k * .5)], .065, m), bille(s * (1.35 - .1 * abs(k - 1)), -.1, -.1 - k * .5, .1, mat('#f0a03a', .6))) for k in range(4)]
        else:                                              # chauve-souris : ailes hautes ou basses
            m = mat('#4a3a70', .7, bump=.2); u = .55 if e.endswith('1') else -.35; bille(0, 0, 0, .62, m, (1, .9, 1)); yeux(.58, .23, .08, .19, '', iris='#e8a02a'); sourire(.15, -.2, -.54, 'joie'); [meche([(s * .3, 0, .45), (s * .42, 0, .75), (s * .46, 0, 1.0)], .2, m) for s in (-1, 1)]
            for s in (-1, 1):
                def ai(b):
                    P2 = [(.4, .2), (.95, .5 + u), (1.75, .35 + u * 1.3), (1.6, -.15 + u), (1.25, .0 + u * .7), (1.05, -.35 + u * .6), (.75, -.12 + u * .3), (.45, -.35)]; v = [b.verts.new((s * a, 0, c)) for a, c in P2]; q = b.faces.new(v); g = bmesh.ops.extrude_face_region(b, geom=[q]); bmesh.ops.translate(b, vec=(0, .07, 0), verts=[k for k in g['geom'] if isinstance(k, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(b, faces=b.faces)
                pose(objet(ai, (0, .1, 0)), mat('#6a54a0', .7), False); [fil([(s * .4, .08, .2), (s * a, .07, c)], .03, m) for a, c in ((1.75, .35 + u * 1.3), (1.25, u * .7), (.75, -.12 + u * .3))]
    g = groupe(f); grossit(g, .37 if e.startswith('fantome') else .4 if e == 'araignee' else .33); bouge(g, 0, 6, Z(420, 6)); ciel('#9a9ae0', .5); aire((-1.6, 3.4, 3.4), (0, 6, 1.4), 1.6, 75, '#fff0dc'); aire((2, 7.4, 2.6), (0, 6, 1.4), 1, 60, '#a8b4ff')

# ------------------------------------------------------------ L'atelier des lutins : atelier, cuisine, cour enneigée, personnages
def cadeau(x, y, z, w, p, h, c, c2, ang=0):
    def f():
        bloc(0, 0, h / 2, w, p, h, mat(c, .45, coat=.3), .012); R2 = mat(c2, .35, coat=.4); bloc(0, 0, h / 2, w * .17, p + .012, h + .012, R2, .004); bloc(0, 0, h / 2, w + .012, p * .17, h + .012, R2, .004)
        [tourne(groupe(lambda: tore(s * w * .15, 0, h + w * .09, w * .11, w * .035, R2, (math.pi / 2, 0, 0))), 0, 0, h, 'Y', s * .35) for s in (-1, 1)]; bille(0, 0, h + w * .04, w * .06, R2)
    g = groupe(f); ang and tourne(g, 0, 0, 0, 'Z', ang); bouge(g, x, y, z); CUR.extend(g)
def sucre(x, y, z, h, r=.03, s=1):                        # canne à sucre d'orge
    P = [(x, y, z), (x, y, z + h * .72), (x + s * h * .06, y, z + h * .9), (x + s * h * .19, y, z + h * .95), (x + s * h * .3, y, z + h * .86), (x + s * h * .32, y, z + h * .74)]; Q = lisse(P, 14); fil(P, r, mat('#fbf7f0', .25, coat=.8))
    for i in range(3, len(Q) - 2, 6): a, b = Vector(Q[i - 1]), Vector(Q[min(i + 2, len(Q) - 1)]); barre(tuple(a), tuple(b), r * 1.07, mat('#d8232f', .25, coat=.8))
def guirlande(pts, r=.05, m=None, boules=True, g=1):      # branches de sapin, baies et boules
    q = random.Random(g); Q = lisse(pts, 16); v = [mat(c, .7, sub=.05) for c in ('#2f7a3f', '#3b8f4a', '#246634')]
    for i, p in enumerate(Q):
        for k in range(7): a = q.random() * 6.3; feuille(p[0] + (q.random() - .5) * r, p[1], p[2] + (q.random() - .5) * r, r * (2.1 + q.random()), r * .28, a, q.random(), v[k % 3], q.random() * 1.2 - .5)
        if boules and i % 5 == 2: bille(p[0], p[1] - r * 1.4, p[2] - r * .6, r * .75, mat(('#d8232f', '#e8b040', '#3f7fd0', '#d8232f')[i // 5 % 4], .15, .4, coat=1))
def couronne(x, y, z, R, noeud=True):
    q = random.Random(3); v = [mat(c, .7, sub=.05) for c in ('#2f7a3f', '#3b8f4a', '#246634')]
    for i in range(170): a = q.random() * 6.3; rr2 = R + (q.random() - .5) * R * .25; feuille(x + math.cos(a) * rr2, y - q.random() * .04, z + math.sin(a) * rr2, R * (.32 + q.random() * .2), R * .06, a + (q.random() - .5) * 1.6 if math.cos(a) > 0 else a, q.random(), v[i % 3], math.sin(a) * 1.1)
    [bille(x + math.cos(a) * R, y - .07, z + math.sin(a) * R, R * .13, mat('#d8232f' if i % 2 else '#e8b040', .15, .3, coat=1)) for i, a in enumerate([k * math.tau / 9 for k in range(9)])]
    if noeud: R2 = velours('#d8232f'); [bille(x + s * R * .28, y - .1, z - R, 1, R2, (R * .3, R * .12, R * .18), (0, s * -.4, 0)) for s in (-1, 1)]; bille(x, y - .13, z - R, R * .11, R2); [meche([(x, y - .1, z - R), (x + s * R * .2, y - .1, z - R * 1.35), (x + s * R * .3, y - .1, z - R * 1.7)], R * .09, R2) for s in (-1, 1)]
def jouets(k, x, y, z):                                   # posés sur l'étagère, environ 0,4 de haut
    ro, ja, bl, ve, bo = [mat(c, .4, coat=.5) for c in ('#d83a34', '#f0b83a', '#3f7fd0', '#4aa25a', '#c98a52')]
    if k == 0: ourson(x, y, z, .42)
    elif k == 1: bloc(x + .02, y, z + .13, .34, .16, .1, ro, .02); cyl(x - .1, y, z + .2, .065, .2, ve, rot=(0, math.pi / 2, 0)); bloc(x + .11, y, z + .25, .13, .17, .18, bl, .015); bloc(x + .11, y, z + .355, .18, .2, .03, ja, .01); cyl(x - .16, y, z + .31, .025, .1, ja, .045); [cyl(x + a, y - .09, z + .06, .055, .03, ja, rot=DEB) for a in (-.13, 0, .14)]
    elif k == 2: tour(x, y, z, [(0, 0), (.02, .03), (.17, .17), (.18, .21), (.1, .27), (.03, .29), (.022, .4), (0, .41)], ro); tore(x, y, z + .19, .18, .014, ja); tore(x, y, z + .13, .13, .012, bl)
    elif k == 3: cyl(x, y, z + .13, .16, .24, ro); [tore(x, y, z + a, .162, .014, ja) for a in (.02, .24)]; cyl(x, y, z + .255, .15, .01, mat('#fbf4e4', .6)); [barre((x + s * .02, y - .05, z + .27), (x + s * .2, y - .1, z + .36), .012, bo) for s in (-1, 1)]; [barre((x + math.sin(a) * .163, y - math.cos(a) * .163, z + .03), (x + math.sin(a + .35) * .163, y - math.cos(a + .35) * .163, z + .23), .006, ja) for a in (-1.2, -.5, .2, .9)]
    elif k == 4: bloc(x, y, z + .16, .2, .14, .2, bl, .03); bloc(x, y, z + .34, .17, .14, .14, mat('#c9ced6', .3, .6), .03); [bille(x + s * .04, y - .075, z + .35, .022, mat('#ffe14a', .3, emi=2)) for s in (-1, 1)]; barre((x, y, z + .4), (x, y, z + .46), .008, ro); bille(x, y, z + .47, .022, ro); [barre((x + s * .11, y, z + .22), (x + s * .17, y - .04, z + .1), .022, ja) for s in (-1, 1)]; [bloc(x + s * .05, y, z + .03, .06, .1, .06, ro, .015) for s in (-1, 1)]; [bille(x + a, y - .075, z + .17, .016, ro) for a in (-.04, .01, .06)]
    elif k == 5: [bloc(x + a, y, z + b, .13, .13, .13, m, .012, t) for a, b, m, t in ((-.08, .065, ro, .1), (.075, .065, bl, -.08), (0, .196, ja, .2))]
    elif k == 6: tour(x, y, z, [(0, 0), (.1, 0), (.125, .1), (.1, .2), (.075, .24), (.095, .3), (.075, .38), (0, .41)], ro); bille(x, y - .035, z + .3, .066, mat('#f6d2b0', .5, sub=.2)); [bille(x + s * .022, y - .098, z + .31, .009, NOIR()) for s in (-1, 1)]; bille(x, y - .06, z + .12, 1, ja, (.07, .065, .075))
    elif k == 7: bloc(x, y, z + .11, .36, .17, .1, bl, .04); bloc(x + .01, y, z + .2, .19, .15, .1, mat('#bfe0f4', .1, coat=1), .035); [(cyl(x + a, y - .085, z + .06, .058, .03, NOIR(), rot=DEB), cyl(x + a, y - .105, z + .06, .03, .01, ja, rot=DEB)) for a in (-.1, .11)]
    elif k == 8: bille(x, y, z + .16, .16, ro); [tore(x, y, z + .16, .162, .012, mat('#fbf4e4', .4), r2) for r2 in ((0, 0, 0), (1.2, .5, 0), (-1.2, .5, 0))]
    elif k == 9:                                          # casse-noisette
        [bloc(x + s * .035, y, z + .07, .05, .06, .14, NOIR(), .01) for s in (-1, 1)]; bloc(x, y, z + .2, .14, .09, .14, ro, .02); [bille(x, y - .048, z + .16 + b, .01, ja) for b in (0, .04, .08)]; bille(x, y, z + .32, .06, mat('#f6d2b0', .5, sub=.2)); cyl(x, y, z + .41, .058, .1, NOIR()); bille(x, y - .05, z + .28, .035, mat('#fbf7f0', .8)); [bille(x + s * .02, y - .056, z + .335, .008, NOIR()) for s in (-1, 1)]; [barre((x + s * .085, y, z + .25), (x + s * .1, y - .02, z + .13), .02, ro) for s in (-1, 1)]
    elif k == 10: fil([(x - .16, y, z + .04), (x - .05, y, z + .0), (x + .08, y, z + .0), (x + .17, y, z + .05)], .014, bo); [barre((x + a, y, z + .02), (x + a * .9, y, z + .15), .012, bo) for a in (-.09, .08)]; bille(x, y, z + .22, 1, mat('#fbf4e4', .6), (.15, .07, .08)); fil([(x - .1, y, z + .25), (x - .14, y, z + .34)], .035, mat('#fbf4e4', .6)); bille(x - .17, y, z + .37, 1, mat('#fbf4e4', .6), (.075, .045, .05), (0, .4, 0)); [bille(x - .1 + a * .03, y, z + .4 - a * .045, .024, ro) for a in range(4)]; bloc(x + .02, y, z + .28, .09, .12, .03, ro, .01)
    else: [cyl(x, y, z + .03 + i * .05, .15 - i * .022, .05, (ro, ja, ve, bl, ro)[i], bev=.018) for i in range(5)]; bille(x, y, z + .31, .05, ja)
def rondins(c, tr=()):                                    # mur de rondins horizontaux ; tr : ouverture percée
    r = random.Random(6); o = []
    for k in range(17): o.append(cyl(0, MUR + .1, .15 + k * .29, .155, 15, mat(teinte(c, r.choice([.86, .95, 1.04, 1.12])), .65, bois='z', coat=.08), rot=(0, math.pi / 2, 0), bev=0, v=32))
    o.append(bloc(0, MUR + .2, 2.2, 15, .06, 5, mat(teinte(c, .5), .9), 0))
    for x, y, w, h in tr:
        k = bloc(X(x + w / 2, MUR), MUR + .1, Z(y + h / 2, MUR), w * MUR / F, 1.4, h * MUR / F, None, 0); k.hide_render = True
        for q in o: c2 = q.modifiers.new('t', 'BOOLEAN'); c2.object = k; c2.operation = 'DIFFERENCE'; c2.solver = 'EXACT'
def noel_atelier(e):
    d = MUR; rondins('#a5683c'); plancher('#8a5a34', .3); bloc(0, d - .1, .1, 15, .1, .2, bois('#6a3c20'), .02); rect(-60, 10, 1720, 34, d - .4, .4, bois('#6a3c20'), .03); bloc(-.2, 5.2, .012, 5.2, 2.5, .025, mat('#a8262f', .95, bump=.3, ech=2), .012); [bloc(-.2, 5.2 + s * 1.1, .028, 5.0, .06, .01, mat('#f3e6c8', .8), .003) for s in (-1, 1)]; [bloc(-2.4 + i * .49, 5.2 + s * .8, .03, .2, .2, .012, mat('#f3e6c8', .8), .003, .785) for i in range(10) for s in (-1, 1)]
    q = d - .5; guirlande([(X(-40, q), q, Z(48, q))] + [p for i in range(4) for p in ((X(160 + i * 400, q), q, Z(84, q)), (X(360 + i * 400, q), q, Z(48, q)))], .05, g=2); [bille(X(50 + k * 100, q - .1), q - .1, Z(72 + 16 * math.sin((50 + k * 100 - 160) / 400 * math.tau + math.pi / 2), q - .1), .032, mat(('#ff5a4a', '#ffd040', '#5ab0ff', '#6aff90')[k % 4], .2, emi=1.2, coat=1)) for k in range(16)]
    y = d - .25; rect(104, 118, 412, 20, y, .12, bois('#7a4522'), .02); [prisme([(p, 138), (p + 12, 138), (p + 12, 176)], y + .04, .2, bois('#6a3c20')) for p in (112, 494)]; [bille(X(p, y), y - .01, Z(128, y), .025, LAITON()) for p in (150, 230, 310, 390, 470)]
    def mot(): bloc(0, 0, 0, 1.5, .012, .49, mat('#f8eccb', .8, bump=.05), .004); [bloc(-.12 - a * .5, -.009, .13 - i * .075, 1.05 - a, .004, .016, mat('#7a6050', .8), 0) for i, a in enumerate((.1, .0, .22, .05, .5))]; bille(0, -.02, .22, .035, mat('#d8232f', .3, coat=.6)); cyl(.62, -.012, -.12, .07, .02, mat('#a8262f', .4, coat=.4), rot=DEB)
    g = groupe(mot); tourne(g, 0, 0, 0, 'Y', .04); y = d - .1; bouge(g, X(270, y), y, Z(530, y))
    # étagères de jouets
    y = d - .5; bloc(X(840, d), d - .08, Z(262, d), 480 * d / F, .06, 312 * d / F, bois('#8a5230', 'z'), .01)
    for k in range(3): rect(600, 194 + k * 97, 480, 11, y, .46, bois('#b07444'), .012)
    [rect(p, 104, 12, 296, y, .46, bois('#9a6238', 'z'), .012) for p in (594, 1074)]; rect(588, 96, 504, 13, y - .02, .5, bois('#b07444'), .012)
    for i in range(12): p = 662 + (i % 4) * 119; g = groupe(jouets, i, 0, 0, 0); grossit(g, .92); bouge(g, X(p, y + .2), y + .2, Z(194 + i // 4 * 97, y) + .004)
    # établi d'emballage
    y = 5.95; zt = Z(588, y); W2 = 480 * y / F; x = X(800, y); bloc(x, y + .42, zt - .04, W2, .9, .08, bois('#c08a54'), .02); [bloc(x + s * (W2 / 2 - .1), y + .1 + b, (zt - .08) / 2, .12, .12, zt - .08, bois('#8a5230', 'z'), .015) for s in (-1, 1) for b in (0, .62)]; bloc(x, y + .42, .2, W2 - .2, .6, .04, bois('#a5683c'), .01); bloc(x, y + .04, zt - .17, W2 - .3, .04, .17, bois('#a5683c'), .012); [bille(x + a, y - .0, zt - .17, .03, LAITON()) for a in (-.45, .45)]
    cadeau(X(655, y), y + .45, zt, .34, .3, .28, '#d8232f', '#f0c250', .15); cadeau(X(762, y), y + .55, zt, .27, .25, .19, '#2f8a4a', '#fbf4e4', -.2)
    m, b2 = mat('#eaf2ff', .6), mat('#3f7fd0', .5); [(bloc(X(905, y) + a * .135, y + .3 + c * .135, zt + .006, .128, .128, .008, m, .002), bloc(X(905, y) + a * .135, y + .3 + c * .135, zt + .011, .05, .05, .004, b2 if (a + c) % 2 else mat('#d8232f', .5), .001, .785)) for a, c in ((-1, 0), (0, 0), (1, 0), (0, 1), (0, -1), (2, 0))]
    for i, c in enumerate(('#d8232f', '#3f7fd0', '#f0c250')): cyl(X(990 + i * 9, y), y + .68 + i * .02, zt + .06 + (i == 1) * .1, .05, .55, mat(c, .4, coat=.3), rot=(math.pi / 2, 0, 1.2)); 
    tore(X(842, y), y + .12, zt + .03, .05, .022, mat('#d8232f', .3, coat=.5), (math.pi / 2, 0, .3)); [(tore(X(600 + s * 9, y), y + .16, zt + .012, .03, .008, mat('#d8232f', .4)), barre((X(600 + s * 6, y), y + .2, zt + .012), (X(600 - s * 7, y), y + .4, zt + .012), .007, ACIER())) for s in (-1, 1)]
    [cadeau(X(p, y - .1), y + b, .22, w, .3, h, c, c2, a) for p, b, w, h, c, c2, a in ((660, .3, .3, .2, '#3f7fd0', '#fbf4e4', .1), (770, .35, .26, .26, '#f0c250', '#d8232f', -.15), (900, .3, .36, .16, '#d8232f', '#fbf4e4', .05))]
    # porte du hangar
    f = d - .12; rect(1168, 126, 364, 600, f, .16, bois('#6a3c20', 'z'), .03); [rect(1184 + k * 27.8, 144, 26.6, 580, f - .05, .07, bois(('#b03328', '#a42d24', '#bb3a2c')[k % 3], 'z', .45), .01) for k in range(12)]; fe = mat('#e0b04a', .3, .9)
    [rect(1184, q3, 332, 17, f - .09, .05, bois('#f0e0c0'), .008) for q3 in (160, 432, 690)]; rect(1346, 144, 8, 580, f - .1, .04, bois('#5a1c16', 'z'), .004)
    for s in (0, 1): a = 1192 + s * 162; [prisme([(a, u), (a + 10, u), (a + 154, v), (a + 154, v - 12 if v < u else v + 0), (a + 144, v)] if 0 else [(a, u), (a + 16, u), (a + 154, v), (a + 138, v)], f - .085, .04, bois('#f0e0c0'), .006) for u, v in ((690, 449),)]
    couronne(X(1350, f - .14), f - .14, Z(292, f - .14), .4); cadenas(1350, 512, f - .3, 60, trou=False); [rect(1306 + k * 60, 474, 28, 12, f - .13, .05, fe, .008) for k in (0, 1)]; [(rect(p, q3, 58, 14, f - .11, .03, fe, .006)) for p in (1172, 1470) for q3 in (210, 650)]
    # tas de cadeaux, cannes, poêle
    y = 5.3; [cadeau(X(p, y), y + b, z, w, w * .9, h, c, c2, a) for p, b, z, w, h, c, c2, a in ((1130, .3, 0, .4, .34, '#2f8a4a', '#f0c250', .2), (1258, .1, 0, .34, .28, '#3f7fd0', '#fbf4e4', -.15), (1188, .2, .3, .28, .2, '#d8232f', '#fbf4e4', .5), (1480, .0, 0, .44, .36, '#d8232f', '#f0c250', -.25), (1490, .02, .37, .28, .2, '#fbf4e4', '#2f8a4a', .1))]
    y = 5.6; x = X(24, y); G = mat('#3c5a4a', .4, .3, coat=.5); tour(x, y, .12, [(0, 0), (.36, 0), (.38, .05), (.36, .12), (.36, .72), (.4, .78), (.38, .84), (.1, .86), (0, .86)], G); [cyl(x + a, y + b, .07, .035, .14, G) for a, b in ((-.25, -.2), (.25, -.2), (0, .25))]; tore(x, y, .9, .39, .015, LAITON()); cyl(x, y + .1, 2.6, .09, 3.3, G); [bloc(x + a, y - .365 + abs(a) * .12, .42, .028, .03, .26, G, .005) for a in (-.1, -.03, .04, .11)]; bloc(x + .005, y - .33, .42, .32, .05, .3, mat('#ff8a2a', .5, emi=5), .02); tour(x + .1, y - .06, .98, [(0, 0), (.12, 0), (.14, .06), (.1, .16), (.04, .19), (0, .2)], mat('#d83a34', .3, coat=.8)); fil([(x + .2, y - .06, 1.06), (x + .28, y - .06, 1.12), (x + .3, y - .06, 1.16)], .015, mat('#d83a34', .3, coat=.8)); point((x + .1, y - .75, .5), 34, '#ff8a3a', .15)
    k = 6; [(barre((X(p, k), k, 3.6), (X(p, k), k, Z(40, k)), .007, NOIR()), cyl(X(p, k), k, Z(58, k), .06, .12, mat('#ffe0a0', .2, emi=3)), tour(X(p, k), k, Z(48, k), [(.16, 0), (.13, .04), (.04, .12), (0, .13)], mat('#c8322a', .4, coat=.5)), point((X(p, k), k - .1, Z(82, k)), 88, '#ffca8a', .14)) for p in (546, 1130)]
    ciel('#8a90c0', .36); aire((-1, .8, 3.4), (0, 6.6, 1), 3, 135, '#ffe0bc'); aire((3, 2, 3), (X(1350, 7), 7, 1.2), 1.4, 45, '#ffe6c8')
def noel_cuisine(e):
    d = MUR; r = random.Random(4); mur('#f2dfba', [(1150, 120, 330, 280)]); [rect(p, 40, 30, 520, d - .006, .01, mat('#e9c9a0', .85), 0, 1) for p in range(-20, 1640, 74) if not 1118 < p < 1484]
    for j in range(5):
        for i in range(36): rect(-60 + i * 48, 470 + j * 48, 45, 45, d - .035, .05, mat('#d8453a' if (i + j) % 2 else '#fbf3e4', .25, coat=.7), .006, 2)
    rect(-60, 454, 1720, 14, d - .07, .1, bois('#b87a48'), .012); carrelage('#e8d8bc', '#b85a42', .5); q = d - .5; rect(-60, 8, 1720, 26, d - .4, .4, bois('#a5683c'), .02); guirlande([(X(-40, q), q, Z(36, q))] + [p for i in range(4) for p in ((X(160 + i * 400, q), q, Z(66, q)), (X(360 + i * 400, q), q, Z(36, q)))], .045, g=5)
    # cuisinière
    y = 6.75; R3, C2, N = mat('#c8322a', .3, coat=.8), mat('#fbf3e4', .3, coat=.7), NOIR(); rect(112, 484, 320, 246, y, .7, R3, .04); rect(104, 470, 336, 18, y - .03, .75, mat('#3a3a44', .35, .5, coat=.4), .015); rect(140, 556, 264, 146, y - .03, .06, C2, .03); rect(158, 574, 228, 110, y - .045, .05, mat('#3a1408', .5), .02); rect(164, 580, 216, 98, y - .04, .05, mat('#ff9a3a', .5, emi=1.1), .012); barre((X(160, y), y - .09, Z(562, y)), (X(384, y), y - .09, Z(562, y)), .016, LAITON())
    for j in range(2): rect(166, 624 + j * 40, 212, 3, y - .055, .02, ACIER(), .002); [bille(X(192 + i * 40, y), y - .06, Z(616 + j * 40, y), .055, mat('#d08a42', .7, bump=.2), (1, .5, .75)) for i in range(5)]
    [(cyl(X(160 + k * 56, y), y - .03, Z(522, y), .045, .05, C2, rot=DEB), barre((X(160 + k * 56, y), y - .06, Z(522, y)), (X(160 + k * 56, y), y - .06, Z(512, y)), .006, N)) for k in range(5)]
    zt = Z(470, y); x = X(190, y); tour(x, y + .3, zt, [(0, 0), (.17, 0), (.18, .02), (.18, .2), (.19, .21), (0, .22)], mat('#3f7fb0', .3, coat=.8)); [tore(x + s * .2, y + .3, zt + .14, .04, .012, N, DEB) for s in (-1, 1)]; bille(x, y + .3, zt + .25, .03, LAITON()); x = X(330, y); tour(x, y + .3, zt, [(0, 0), (.13, 0), (.16, .08), (.12, .2), (.05, .24), (0, .25)], mat('#f0c250', .3, coat=.8)); fil([(x + .12, y + .3, zt + .1), (x + .22, y + .3, zt + .16), (x + .25, y + .3, zt + .23)], .022, mat('#f0c250', .3, coat=.8)); fil([(x - .1, y + .3, zt + .2), (x, y + .3, zt + .36), (x + .1, y + .3, zt + .2)], .012, N)
    prisme([(130, 330), (424, 330), (380, 210), (174, 210)], y + .1, .65, R3, .03); rect(118, 326, 318, 22, y + .06, .7, LAITON(), .012); rect(206, -20, 142, 236, y + .2, .5, R3, .02); [bille(X(150 + k * 42, y), y + .04, Z(337, y), .014, C2) for k in range(7)]
    y2 = 6.5; bloc(X(486, y2), y2 + .2, .42, .4, .36, .84, bois('#b87a48', 'z'), .015); g = groupe(lambda: (bloc(0, 0, 0, .46, .012, .56, mat('#fbf3dc', .8), .004), bloc(0, -.008, .22, .46, .006, .11, mat('#c8322a', .6), .002), [bloc(-.02 - (i % 3) * .03, -.009, .1 - i * .06, .34 - (i % 3) * .06, .003, .014, mat('#8a7a68', .8), 0) for i in range(6)], cyl(0, -.014, .22, .035, .01, mat('#d08a42', .7), rot=DEB))); tourne(g, 0, 0, 0, 'X', -.15); tourne(g, 0, 0, 0, 'Y', .07); bouge(g, X(478, y2), y2 + .1, .84 + .28)
    # calendrier de l'Avent
    f = d - .08; rect(620, 112, 400, 330, f, .1, bois('#2f7a44'), .025); rect(634, 126, 372, 302, f - .012, .05, mat('#a82a26', .6, coat=.2), .008); prisme([(606, 118), (1034, 118), (1000, 84), (820, 60), (640, 84)], f - .02, .12, neige(), .05); q = f - .03; P2 = ['#e8b84a', '#3f8a58', '#f3e6cc', '#4a80c0']
    for k in range(24):
        a, b = 644 + (k % 6) * 60, 136 + k // 6 * 72; op = e or k < 4; rect(a, b, 52, 62, q, .03, mat('#4a1410' if op else P2[(k * 5 + k // 6) % 4], .6), .006)
        if op:
            g = groupe(lambda: bloc(.1, 0, 0, .2, .014, 60 * q / F, mat(P2[(k * 5 + k // 6) % 4], .6), .004)); tourne(g, 0, 0, 0, 'Z', -1.95 + math.pi); bouge(g, X(a + 1, q), q - .01, Z(b + 31, q)); m = mat('#6a3418', .3, coat=.6); xx, zz = X(a + 26, q), Z(b + 34, q); t = k % 4
            if t == 0: bille(xx, q - .03, zz, .055, m, (1, .5, 1))
            elif t == 1: tour(xx, q - .02, zz - .06, [(0, 0), (.075, .0), (.02, .13), (0, .14)], mat('#3f9a50', .4, coat=.5))
            elif t == 2: bloc(xx, q - .03, zz, .09, .04, .09, mat('#e8b84a', .3, coat=.6), .012)
            else: [bille(xx + math.cos(u) * .045, q - .03, zz + math.sin(u) * .045, .024, mat('#fbf4e4', .4), (1, .5, 1)) for u in [i * 1.257 for i in range(5)]]
        else: texte(str(k + 1), X(a + 26, q), q - .008, Z(b + 31, q), .13, mat('#fffaf0' if (k * 5 + k // 6) % 4 != 2 else '#a82a26', .5), ep=.003).data.bevel_depth = .001
    # fenêtre
    B = bois('#fbf3e4'); [rect(*b, d - .06, .12, B, .015) for b in ((1138, 108, 354, 14), (1138, 398, 354, 14), (1138, 108, 14, 304), (1478, 108, 14, 304), (1309, 120, 12, 280), (1150, 254, 330, 10))]; rect(1124, 408, 382, 16, d - .22, .3, B, .015); [bloc(X(1315 + s * 70, d), d - .1, Z(404, d) + .0, .6, .1, .05, neige(), .024) for s in (-1, 1)]; v = velours('#c8322a')
    barre((X(1096, 7.2), 7.2, Z(92, 7.2)), (X(1534, 7.2), 7.2, Z(92, 7.2)), .016, LAITON()); [[fil([(X(1315 + s * (212 - i * 12), 7.18), 7.18 - .03 * (i % 2), Z(94, 7.18)), (X(1315 + s * (212 - i * 12), 7.18), 7.18 - .03 * (i % 2), Z(230, 7.18)), (X(1315 + s * (212 - i * 4), 7.18), 7.18 - .03 * (i % 2), Z(330, 7.18)), (X(1315 + s * (216 - i * 9), 7.18), 7.18 - .03 * (i % 2), Z(430, 7.18))], .032, v) for i in range(5)] for s in (-1, 1)]
    # buffet, vaisselle
    y = 6.7; V2 = mat('#3a7a68', .45, coat=.3); rect(600, 520, 940, 206, y, .75, V2, .02); rect(590, 502, 960, 20, y - .04, .8, bois('#c08a54'), .015); [(rect(614 + k * 154, 540, 142, 168, y - .02, .04, mat('#46907a', .45, coat=.3), .015), rect(630 + k * 154, 556, 110, 136, y - .03, .03, V2, .01), bille(X(744 + k * 154 - (k % 2) * 118, y), y - .06, Z(624, y), .025, LAITON())) for k in range(6)]; zt = Z(502, y)
    x = X(660, y); tour(x, y + .4, zt, [(0, 0), (.13, 0), (.2, .14), (.21, .17), (.18, .15), (0, .06)], mat('#fbf3e4', .25, coat=.9)); [bille(x + a, y + .4 + b, zt + .19, .065, mat(c, .3, coat=.6)) for a, b, c in ((-.08, 0, '#d8232f'), (.06, -.05, '#f08a2a'), (0, .07, '#d8232f'), (.1, .06, '#8ac04a'))]
    for i, c in enumerate(('#fbf3e4', '#c8322a', '#3f7fb0')): cyl(X(780 + i * 62, y), y + .35, zt + .14, .085, .28, mat(c, .3, coat=.8)); cyl(X(780 + i * 62, y), y + .35, zt + .3, .09, .04, bois('#b87a48')); bloc(X(780 + i * 62, y), y + .262, zt + .14, .1, .01, .08, mat('#fffaf0', .7), .004)
    x = X(1050, y); [barre((x + a, y + .4, zt + .1), (x + a * 2.4, y + .4, zt + .42), .012, bois('#b87a48')) for a in (-.05, 0, .05)]; cyl(x, y + .4, zt + .1, .08, .2, mat('#f0c250', .3, coat=.8)); [bille(x + a * 2.4, y + .4, zt + .45, 1, bois('#b87a48'), (.035, .015, .05)) for a in (-.05, 0, .05)]; plante(X(1450, y), y + .4, zt, .5, ('#c8242f', '#d8323a', '#2f7a3d'), 16, '#fbf3e4')
    # plan de travail au premier plan, pot à biscuits
    y = 3.15; zt = Z(732, y); bloc(X(1110, y), y + .3, zt - .04, 1010 * y / F, .66, .08, bois('#c99058'), .02); bloc(X(1110, y), y + .34, (zt - .08) / 2, 960 * y / F, .55, zt - .08, mat('#c8322a', .4, coat=.5), .02); [rect(650 + k * 156, 778, 146, 200, y + .05, .03, mat('#d8443a', .4, coat=.5), .012) for k in range(6)]
    x = X(1265, y); py = y + .2; tour(x, py, zt, [(0, 0), (.13, 0), (.155, .03), (.16, .15), (.14, .23), (.115, .25), (.11, .25), (.13, .22), (.145, .14), (.14, .04), (0, .02)], mat('#d8ecff', .05, alpha=.13, coat=1)); q3 = random.Random(8); [bille(x + math.cos(a) * .08 * q3.random() ** .4, py + math.sin(a) * .08, zt + .035 + i * .0085, .042, mat('#cf8a40', .75, bump=.2), (1, 1, .35), (q3.random(), q3.random(), 0)) for i, a in enumerate([q3.random() * 6.3 for _ in range(20)])]; tour(x, py, zt + .25, [(.12, 0), (.125, .02), (.12, .05), (.04, .07), (0, .07)], mat('#d8232f', .3, coat=.7)); bille(x, py, zt + .34, .025, mat('#d8232f', .3, coat=.7)); tore(x, py, zt + .235, .125, .01, mat('#fbf4e4', .5))
    def bonh(x, a, h2):                                    # biscuit bonhomme
        m, w = mat('#c47a38', .75, bump=.15), mat('#fffaf0', .5); L = [cyl(0, .1, .012, .048, .024, m), bloc(0, 0, .012, .08, .1, .024, m, .012), *[cyl(s * .065, .03, .012, .026, .024, m) for s in (-1, 1)], *[cyl(s * .035, -.07, .012, .03, .024, m) for s in (-1, 1)]]; [bille(s * .016, .11, .026, .006, w) for s in (-1, 1)]; fil([(-.018, .09, .026), (0, .083, .026), (.018, .09, .026)], .003, w); [bille(0, b, .026, .007, mat('#d8232f', .3)) for b in (.02, -.01)]
    pl = X(930, y); bloc(pl, y + .3, zt + .008, .56, .34, .016, mat('#8a9098', .3, .8), .008); [(lambda g: (tourne(g, 0, 0, 0, 'Z', a), bouge(g, pl + b, y + .3 + c, zt + .016)))(groupe(bonh, 0, 0, 0)) for a, b, c in ((.1, -.18, .0), (-.15, -.02, .01), (.05, .15, -.01))]
    x = X(1100, y); tourne(groupe(lambda: (cyl(x, y + .22, zt + .035, .035, .3, bois('#d8a468', 'z'), rot=(0, math.pi / 2, 0)), [cyl(x + s * .19, y + .22, zt + .035, .014, .08, bois('#c8322a', 'z'), rot=(0, math.pi / 2, 0)) for s in (-1, 1)])), x, y + .22, zt, 'Z', .3); cyl(X(1100, y), y + .42, zt + .012, .13, .024, mat('#f6e0b0', .8, bump=.1)); [bille(X(1160, y) + q3.random() * .1, y + .1 + q3.random() * .1, zt, .02, mat('#fffaf0', .9), (1.6, 1.3, .15)) for i in range(6)]
    x = X(1420, y); tour(x, y + .32, zt, [(0, 0), (.07, 0), (.13, .08), (.15, .14), (.14, .14), (.115, .08), (0, .03)], mat('#3f7fb0', .25, coat=.9)); bille(x, y + .32, zt + .1, 1, mat('#fffaf0', .9, bump=.3), (.12, .12, .06)); barre((x + .02, y + .3, zt + .12), (x + .16, y + .28, zt + .3), .009, bois('#b87a48')); x = X(706, y); bloc(x, y + .32, zt + .11, .15, .1, .22, mat('#fbf3e4', .7, bump=.15), .015); texte('SUCRE', x, y + .265, zt + .13, .035, mat('#c8322a', .6), ep=.001).data.bevel_depth = .0005; cyl(X(770, y), y + .3, zt + .05, .03, .1, mat('#fbf7f0', .4, coat=.4)); bille(X(812, y), y + .22, zt + .032, 1, mat('#f3dcc0', .5, coat=.3), (.03, .03, .036))
    k = 5.8; [(barre((X(p, k), k, 3.6), (X(p, k), k, Z(36, k)), .007, NOIR()), tour(X(p, k), k, Z(62, k), [(.2, 0), (.17, .06), (.05, .15), (0, .16)], mat('#c8322a', .35, coat=.7)), bille(X(p, k), k, Z(64, k), .06, mat('#ffe9b8', .3, emi=6)), point((X(p, k), k - .1, Z(92, k)), 78, '#ffd6a0', .14)) for p in (520, 1080)]
    ciel('#a8b0d8', .4); aire((-1, .8, 3.2), (0, 6.4, 1), 3, 135, '#ffe8cc'); aire((X(1315, 9), 9.4, 2.8), (X(1200, 5), 5, .3), 1.4, 110, '#9fd8ff'); point((X(272, 6), 5.9, .55), 20, '#ff9a3a', .15)
def sapin(x, y, z, H, R, et=6, neiges=True, m='#2f7a48', dec=False):
    q = random.Random(int(abs(x) * 100)); cyl(x, y, z + H * .06, H * .035, H * .14, bois('#6a4226', 'z')); M, N2 = mat(m, .75, sub=.05, bump=.3, ech=1.5), neige()
    for k in range(et):
        u = k / et; r0 = R * (1 - u) ** .85 + R * .1; zb = z + H * (.1 + .82 * u); hh = H * .82 / et * 1.75; n = 13 - k if et > 4 else 8; ph = q.random() * 6
        def nappe2(mm, k0, k1, dz, s1):
            vs, fs, U = [], [], n * 8; P = [i / 7 for i in range(8)]
            for v in P:
                w = k0 + (k1 - k0) * v
                for i in range(U): t = i * math.tau / U; lob = 1 - .2 * w * w * (1 - abs(math.cos(t * n / 2 + ph))) * s1; rr2 = r0 * w * lob; vs.append((x + rr2 * math.cos(t), y + rr2 * math.sin(t), zb + hh * (1 - w) ** 1.15 - .1 * r0 * w * w * abs(math.cos(t * n / 2 + ph)) + dz))
            fs = [(j * U + i, (j + 1) * U + i, (j + 1) * U + (i + 1) % U, j * U + (i + 1) % U) for j in range(7) for i in range(U)]; me = bpy.data.meshes.new('s'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('s', me); COL.objects.link(o); s = o.modifiers.new('e', 'SOLIDIFY'); s.thickness = -.05 * R; pose(o, mm)
        nappe2(M, .02, 1, 0, 1); neiges and nappe2(N2, .02, .8 if dec else .84, .02 * R, 1.6)
        if dec:
            for i in range(n): a = (i + .5) * math.tau / n * 1 - ph * 0 + k; c, s2 = math.cos(a), math.sin(a); s2 < .35 and bille(x + r0 * .97 * c, y + r0 * .97 * s2, zb - .07 * r0 + .0, .062, mat(('#d8232f', '#e8b040', '#3f7fd0', '#b03ac0')[(i + k) % 4], .12, .35, coat=1))
            pts = [(x + r0 * .93 * math.cos(a), y + r0 * .93 * math.sin(a), zb + hh * .16 + .05 * math.sin(a * 5)) for a in [i * math.tau / 40 for i in range(40)]]; fil(pts, .012, mat('#f0c250', .3, .8), True); [bille(*p, .024, mat('#fff0b0', .3, emi=2.5)) for p in pts[::3]]
def noel_cour(e):
    n = 80; h = lambda x, y: .05 * math.sin(x * 1.1 + y * .7) + .04 * math.sin(y * 1.3 - x * .6) + max(0, y - 15) * .035; zone_g = lambda x, y: max(0, min(1, (math.hypot((x - 1.9) / 2.7, (y - 7.6) / 2.6) - 1) * 2.2)); L = lambda i, j: (-22 + 44 * i / n, 1.5 + 40 * (j / n) ** 1.7); vs = [(*L(i, j), (h(*L(i, j)) + .03) * zone_g(*L(i, j)) - .03) for j in range(n + 1) for i in range(n + 1)]
    me = bpy.data.meshes.new('s'); me.from_pydata(vs, [], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]); o = bpy.data.objects.new('s', me); COL.objects.link(o); s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 1; pose(o, neige())
    r = random.Random(3); [bille(-26 + k * 6.5, 44, -1.5, 1, neige(), (7, 3, 5 + (k * 5 % 4) * .9)) for k in range(9)]
    for i in range(22): y = 19 + r.random() * 14; x = (r.random() - .5) * y * 1.25; sapin(x, y, h(x, y) - .1, 2.6 + r.random() * 2.2, .9 + r.random() * .4, 4, True, r.choice(['#2f6a58', '#3a7a62', '#27594c']))
    # patinoire : ellipse à l'écran, projetée au sol
    ov = lambda k, n2=72: [(X(1110 + 400 * k * math.cos(a), PROF(712 + 122 * k * math.sin(a))), PROF(712 + 122 * k * math.sin(a))) for a in [i * math.tau / n2 for i in range(n2)]]; P = ov(1.0); me = bpy.data.meshes.new('g'); me.from_pydata([(a, b, .012) for a, b in P], [], [tuple(range(len(P)))]); o = bpy.data.objects.new('g', me); COL.objects.link(o); pose(o, mat('#a8d8f2', .09, .1, coat=1), False)
    [bille(a, b, .0, .13 + r.random() * .07, neige(), (1.25, 1.1, .75 + r.random() * .3)) for a, b in ov(1.03, 96)]; g2 = mat('#e8f8ff', .4, emi=.15); [fil([(X(1110 + 400 * a * math.cos(t + u), PROF(712 + 122 * a * math.sin(t + u))), PROF(712 + 122 * a * math.sin(t + u)), .014) for u in (0, .4, .8, 1.2)], .008, g2) for a, t in ((.7, .3), (.5, 2.2), (.8, 3.9), (.35, 5), (.62, 1.2), (.85, 5.2))]
    d = PROF(692); cadeau(X(1300, d), d, .012, .36, .32, .28, '#d8232f', '#f0c250', .3)
    # écurie
    y = 13; B, BZ = mat('#8a4f2c', .75, bois='x'), mat('#9a5a34', .75, bois='z'); sz = lambda p: Z(p, y)
    rect(820, 230, 560, 360, y + 2.6, .1, mat('#4a2a18', .9), 0); [rect(p, 230, w, 362, y, .14, BZ, .02) for p, w in ((820, 80), (1040, 120), (1300, 80))]; rect(900, 230, 400, 56, y - .03, .14, B, .02); [rect(822 + k * 19.9, 232, 1.2, 356, y - .008, .02, mat('#5a3018', .9), 0) for k in range(28) if not (900 < 822 + k * 19.9 < 1036 or 1164 < 822 + k * 19.9 < 1298)]
    for p in (900, 1160): rect(p, 452, 140, 138, y - .04, .1, BZ, .02); [rect(p, b, 140, 14, y - .07, .06, bois('#f0e0c0'), .01) for b in (456, 572)]; prisme([(p + 4, 572), (p + 18, 572), (p + 136, 470), (p + 122, 470)], y - .07, .05, bois('#f0e0c0'), .008); [rect(p + a, 282, 10, 310, y - .06, .14, bois('#f0e0c0', 'z'), .01) for a in (-8, 138)]; rect(p - 12, 276, 166, 13, y - .08, .16, bois('#f0e0c0'), .01); point((X(p + 70, y + 1), y + .9, 2.0), 60, '#ffb45a', .2); bloc(X(p + 70, y + 1.6), y + 1.4, .3, 1.2, .8, .6, mat('#e0b858', .95, bump=.6), .1)
    prisme([(822, 232), (1378, 232), (1100, 128)], y - .01, .14, BZ, .02); prisme([(784, 240), (800, 214), (1100, 100), (1400, 214), (1416, 240), (1100, 134)], y - .5, 3.6, neige(), .12); cyl(X(1100, y), y - .1, sz(186), .22, .08, bois('#f0e0c0'), rot=DEB); cyl(X(1100, y), y - .15, sz(186), .17, .06, mat('#ffd98a', .3, emi=2.2), rot=DEB); [bloc(X(1100, y), y - .2, sz(186), a, .03, b, bois('#f0e0c0'), .004) for a, b in ((.36, .03), (.03, .36))]; couronne(X(1100, y), y - .1, sz(372), .36)
    [(lambda px: (barre((X(px, y), y - .5, sz(236 - (1 - abs(px - 1100) / 316) * 98)), (X(px, y), y - .5, sz(252 - (1 - abs(px - 1100) / 316) * 98 + 12 * r.random())), .025, mat('#d8f0ff', .1, coat=1, emi=.2))))(806 + i * 25) for i in range(24)]
    # grand sapin
    y = 7.1; x = X(380, y); sapin(x, y, 0, 2.72, .98, 6, True, '#2f8048', True); zt = Z(108, y)
    def et():
        pts = [(math.sin(i * math.pi / 5) * (.21 if i % 2 == 0 else .09), math.cos(i * math.pi / 5) * (.21 if i % 2 == 0 else .09)) for i in range(10)]
        def f(b): v = [b.verts.new((a, 0, c)) for a, c in pts]; q = b.faces.new(v); g = bmesh.ops.extrude_face_region(b, geom=[q]); bmesh.ops.translate(b, vec=(0, .07, 0), verts=[k for k in g['geom'] if isinstance(k, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(b, faces=b.faces)
        o = objet(f, (0, 0, 0)); k = o.modifiers.new('b', 'BEVEL'); k.width = .015; k.segments = 2; pose(o, mat('#ffd24a', .25, .5, emi=.8, coat=.6))
    bouge(groupe(et), x, y - .03, zt); [cadeau(x + a, y - b, 0, w, w * .9, h2, c, c2, t) for a, b, w, h2, c, c2, t in ((-.75, .75, .34, .26, '#3f7fd0', '#fbf4e4', .3), (-.32, 1.0, .3, .2, '#f0c250', '#d8232f', -.2), (.75, .8, .3, .3, '#b03ac0', '#f0c250', .15), (.32, .95, .24, .17, '#2f8a4a', '#fbf4e4', .4))]
    # bonhomme de neige, lampadaire, cannes
    d = PROF(655); x = X(690, d); N3 = neige(); bille(x, d, .26, .3, N3); bille(x, d, .66, .21, N3); bille(x, d, .96, .16, N3); [bille(x + s * .055, d - .145, 1.0, .018, NOIR()) for s in (-1, 1)]; meche([(x, d - .15, .96), (x + .03, d - .32, .95)], .03, mat('#f08a2a', .5)); fil([(x - .07, d - .15, .91), (x, d - .165, .89), (x + .07, d - .15, .91)], .008, NOIR()); [bille(x, d - .2 - (k == 1) * .01, .58 + k * .08, .017, NOIR()) for k in range(3)]; tore(x, d, .83, .15, .045, velours('#d8232f')); bloc(x + .1, d - .17, .7, .08, .04, .26, velours('#d8232f'), .015, .2); cyl(x, d, 1.1, .19, .02, NOIR()); cyl(x, d, 1.2, .12, .2, NOIR()); tore(x, d, 1.13, .122, .018, mat('#d8232f', .5)); [fil([(x + s * .18, d, .7), (x + s * .38, d - .03, .86), (x + s * .48, d - .03, .98)], .014, bois('#6a4226')) for s in (-1, 1)]
    for px, py, s in ((610, 800, 1), (1560, 770, -1), (70, 800, 1)): d = PROF(py); sucre(X(px, d), d, -.03, .8, .035, s)
    d = PROF(640); x = X(1500, d); fe = mat('#2c4a44', .4, .6, coat=.4); barre((x, d, 0), (x, d, 2.2), .035, fe); [tore(x, d, z, .05, .015, fe) for z in (.1, .3, 2.0)]; cyl(x, d, 2.36, .1, .26, mat('#ffe0a0', .2, emi=4), .13); tour(x, d, 2.5, [(.19, 0), (.15, .05), (.04, .16), (0, .17)], fe); bille(x, d, 2.62, 1, N3, (.17, .17, .06)); bille(x, d, 0, .16, N3, (1, 1, .5)); point((x - .15, d - .3, 2.3), 95, '#ffc884', .12)
    ciel('#6a88d0', .55); aire((-8, 6, 11), (0, 8, 0), 4, 1500, '#b8d0ff'); aire((2, 1, 6), (0, 9, 0), 4, 260, '#d8c8ff')
def noel_perso(e):
    def lutin(vert, h):
        P, V, V2, R3 = mat('#f3c4a0', .5, sub=.2), mat('#2f9a50' if vert else '#d8323a', .7, bump=.1), mat('#247a40' if vert else '#a8242c', .7), mat('#d8323a' if vert else '#2f9a50', .6); CR = mat('#fbf4e4', .9, bump=.3)
        bille(0, 0, .55, .62, P, (1, .92, .95)); [meche([(s * .52, .05, .55), (s * .85, .08, .7), (s * 1.08, .12, .98)], .2, P) for s in (-1, 1)]; g = groupe(lambda: (yeux(.6, .24, .03, .16, h, iris='#3a7a4a' if vert else '#6a4a2a'), sourire(.19, -.24, -.54, 'joie' if h else ''), joues(.4, -.14, -.46, '#ff8a80', .11))); bouge(g, 0, .02, .55); CUR.extend(g); bille(0, -.6, .48, .085, mat('#f0a88a', .5, sub=.2))
        meche([(0, .05, .85), (.05, .12, 1.35), (.4, .15, 1.62), (.72, .1, 1.45)], .56, V); tore(0, .02, .88, .5, .12, CR, (-.14, 0, 0)); bille(.74, .1, 1.42, .13, CR); [bille(a, -.42 + abs(a) * .3, .83, .13, mat('#c87a3a', .7, bump=.3)) for a in (-.3, -.1, .12, .3)] if not vert else 0
        tour(0, 0, -.78, [(0, 0), (.56, 0), (.6, .08), (.46, .5), (.3, .82), (0, .86)], V); [meche([(math.sin(a) * .56, -math.cos(a) * .56, -.68), (math.sin(a) * .64, -math.cos(a) * .64, -.95)], .15, V2) for a in [i * math.tau / 9 for i in range(9)]]; tore(0, 0, -.33, .5, .05, NOIR()); bloc(0, -.52, -.33, .2, .06, .16, LAITON(), .02); tour(0, 0, -.12, [(.3, .1), (.52, 0), (.5, .04), (.28, .16)], R3)
        for s in (-1, 1):
            if h: fil([(s * .3, 0, -.12), (s * .72, -.1, .1), (s * .95, -.15, .5)], .12, V); bille(s * .98, -.16, .62, .15, R3)
            else: fil([(s * .3, 0, -.12), (s * .66, -.12, -.35), (s * .5, -.42, -.42)], .12, V); bille(s * .44, -.5, -.42, .15, R3)
            barre((s * .22, 0, -.8), (s * .24, 0, -1.2), .11, mat('#fbf4e4', .6)); [tore(s * .235, 0, z, .112, .03, R3) for z in (-.92, -1.06)]; bille(s * .27, -.12, -1.27, 1, V2, (.17, .32, .13)); meche([(s * .28, -.36, -1.27), (s * .3, -.52, -1.2), (s * .3, -.52, -1.03)], .1, V2); bille(s * .3, -.5, -.98, .055, LAITON())
    def renne(nez):
        b, c = mat('#a86a3c', .75, bump=.15), mat('#e8c49a', .8, bump=.1); bille(0, .55, -.95, 1, b, (.62, .8, .75)); meche([(0, .35, -.9), (0, .15, -.4), (0, .05, .1)], .52, b); bille(0, .0, .3, .52, b, (1, .95, 1)); bille(0, -.42, .08, 1, c, (.34, .36, .29)); bille(0, -.78, .16, .15 if nez else .12, mat('#ff2a2a', .2, coat=1, emi=2.2) if nez else mat('#3a2418', .3, coat=.8))
        g = groupe(lambda: (yeux(.52, .25, .1, .14, '', iris='#3a2010'), joues(.36, -.1, -.4, r=.08))); bouge(g, 0, .0, .34); CUR.extend(g); sourire(.13, -.08, -.72, ''); [(meche([(s * .4, .1, .5), (s * .7, .1, .62), (s * .92, .06, .52)], .16, b), fil([(s * .2, .1, .72), (s * .36, .1, 1.05), (s * .72, .1, 1.3), (s * .78, .1, 1.62)], .06, mat('#7a5232', .6)), fil([(s * .38, .1, 1.07), (s * .3, .1, 1.35), (s * .36, .1, 1.55)], .05, mat('#7a5232', .6)), fil([(s * .62, .1, 1.22), (s * .98, .1, 1.3), (s * 1.08, .1, 1.5)], .045, mat('#7a5232', .6))) for s in (-1, 1)]
        tore(0, .12, -.32, .4, .085, mat('#d8232f', .5, coat=.3), (.5, 0, 0)); bille(0, -.36, -.42, .13, LAITON())
    def f():
        if e == 'cloche': m = mat('#f0bc3a', .2, .95, coat=.4); tour(0, 0, -.75, [(.78, 0), (.8, .05), (.66, .2), (.54, .6), (.46, .95), (.3, 1.2), (0, 1.28), ], m); tore(0, 0, -.68, .77, .05, mat('#ffd870', .2, .95)); tore(0, 0, -.1, .56, .03, mat('#ffd870', .2, .95)); bille(0, -.05, -.78, .17, mat('#b8802a', .3, .9)); tore(0, 0, .62, .12, .04, m, DEB); R2 = velours('#d8232f'); [bille(s * .26, -.12, .56, 1, R2, (.27, .12, .16), (0, s * -.35, 0)) for s in (-1, 1)]; bille(0, -.2, .55, .1, R2); [meche([(0, -.2, .52), (s * .2, -.42, .3), (s * .3, -.52, .05)], .08, R2) for s in (-1, 1)]
        elif e.startswith('lutin'): lutin('ine' not in e, 'joie' if 'joie' in e else '')
        elif e.startswith('renne'): renne('nez' in e)
        else:                                              # traîneau de profil
            m, o = mat('#d8232f', .3, coat=.8), LAITON()
            def co(b): P2 = [(-1.05, .55), (-.95, -.1), (-.75, -.38), (.55, -.38), (.95, -.1), (1.15, .3), (.95, .32), (.7, .08), (.1, .0), (-.35, .1), (-.6, .62), (-.85, .72)]; v = [b.verts.new((a, -.4, c)) for a, c in P2]; q = b.faces.new(v); g = bmesh.ops.extrude_face_region(b, geom=[q]); bmesh.ops.translate(b, vec=(0, .8, 0), verts=[k for k in g['geom'] if isinstance(k, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(b, faces=b.faces)
            k = objet(co, (0, 0, 0)); q = k.modifiers.new('b', 'BEVEL'); q.width = .05; q.segments = 3; pose(k, m); [fil([(-1.15, s * .38, -.68), (-.5, s * .38, -.72), (.8, s * .38, -.72), (1.25, s * .38, -.5), (1.3, s * .38, -.15), (1.1, s * .38, -.05)], .045, o) for s in (-1, 1)]; [barre((a, s * .38, -.4), (a, s * .38, -.7), .035, o) for a in (-.6, .1, .7) for s in (-1, 1)]; fil([(-.98, -.42, .5), (-.88, -.42, -.05), (-.7, -.42, -.28), (.5, -.42, -.28), (.88, -.42, -.05), (1.05, -.42, .22)], .025, o); fil([(-.2, -.42, -.15), (0, -.42, -.02), (.2, -.42, -.15), (.4, -.42, -.05)], .018, o)
            [cadeau(a, b, .0, w, .34, h2, c, c2, t) for a, b, w, h2, c, c2, t in ((-.25, 0, .42, .4, '#3f7fd0', '#fbf4e4', .1), (.25, -.05, .38, .3, '#2f8a4a', '#f0c250', -.1), (-.05, .05, .3, .66, '#f0c250', '#d8232f', .3))]
    g = groupe(f); tourne(g, 0, 0, 0, 'Z', {'renne': .35, 'renne-nez': -.35, 'traineau': .3}.get(e, 0)); grossit(g, {'cloche': .62, 'traineau': .47}.get(e, .4)); bouge(g, 0, 6, Z(420, 6)); ciel('#a8b0d8', .55); aire((-1.6, 3.4, 3.4), (0, 6, 1.4), 1.6, 80, '#fff0dc'); aire((2, 7.4, 2.6), (0, 6, 1.4), 1, 60, '#a8c4ff')

# ------------------------------------------------------------ Le Grand Jeu : dortoir, cour peinte, rivière souterraine
def relief(o, k, ech, g=0):                               # roche : sommets poussés par un bruit
    from mathutils import noise
    for v in o.data.vertices: p = (v.co + o.location) * ech + Vector((g, g * 2, 0)); q = noise.noise_vector(p) + noise.noise_vector(p * 2.3) * .45; v.co += q * k
    return o
def grille(P, nu, nv, m, k=0, ech=1, g=0):                # nappe : P(u, v) -> point
    vs = [P(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]; me = bpy.data.meshes.new('g'); me.from_pydata(vs, [], [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)]); o = bpy.data.objects.new('g', me); COL.objects.link(o); k and relief(o, k, ech, g); return pose(o, m)
def dormeur(x, y, z, L, g):                               # couette en bosse et tête endormie
    r = random.Random(g); c = '#f0803a'; bille(x + L * .12, y, z + .1, 1, mat(c, .85, bump=.2), (L * .38, .3, .17)); bloc(x - L * .4, y, z + .07, .3, .42, .12, mat('#f4f6f8', .85, bump=.1), .05); p = mat(r.choice(['#f3c9a4', '#d79a6a', '#9a6440', '#f0d0b4']), .55, sub=.2); h = groupe(lambda: (bille(0, 0, 0, 1, p, (1, .95, .95)), bille(.05, .25, .3, 1, mat(r.choice(['#2a1a14', '#8a4a24', '#d8b050', '#1a1a20']), .7, bump=.3), (1.05, .9, .9)), yeux(.9, .34, -.05, .2, 'clos'), sourire(.2, -.45, -.85, ''))); grossit(h, .13); bouge(h, x - L * .38, y - .16, z + .22)
def chaise_bleue(x, y, a, k=1, n=None):
    def f():
        m, t = mat('#3f8fe0', .3, coat=.6), mat('#c9d2da', .3, .9); bloc(0, 0, .45, .4, .4, .045, m, .02); bloc(0, .2, .78, .4, .04, .34, m, .02); [barre((s * .17, .19, .45), (s * .17, .2, .92), .015, t) for s in (-1, 1)]; [barre((s * .17, q * .17, .44), (s * .2, q * .2, 0), .015, t) for s in (-1, 1) for q in (-1, 1)]
        if n: [cyl(0, .2 + s * .022, .8, .1, .006, mat('#fffaf0', .5), rot=DEB, bev=.002) for s in (-1, 1)]; texte(n, 0, .173, .8, .13, mat('#d8432f', .5), ep=.002).data.bevel_depth = .001; q = texte(n, 0, .227, .8, .13, mat('#d8432f', .5), ep=.002); q.data.bevel_depth = .001; q.rotation_euler = (math.pi / 2, 0, math.pi)
    g = groupe(f); grossit(g, k); tourne(g, 0, 0, 0, 'Z', a); bouge(g, x, y, 0)
def jeu_dortoir(e):
    d = MUR; mur('#4f7f86'); r = random.Random(4); rect(-60, 560, 1720, 160, d - .02, .04, mat('#e8a24a', .6, coat=.2), .006); rect(-60, 552, 1720, 9, d - .03, .05, mat('#fff4dc', .6), .003); carrelage('#a9b8ba', '#98a9ad', .9); n = mat('#8fa0a6', .4, .6, coat=.3)
    for i in range(5):                                     # lits superposés au fond
        x = X(110 + i * 215, 7.0) + .1
        for s in (-1, 1): [barre((x + s * .84, y2, 0), (x + s * .84, y2, 2.95), .03, n) for y2 in (6.78, 7.3)]
        for k in range(3):
            z = .42 + k * .85; bloc(x, 7.04, z, 1.66, .56, .05, n, .015); bloc(x, 7.04, z + .085, 1.62, .54, .13, mat('#f1f4f6', .85, bump=.06), .05); barre((x - .84, 6.78, z + .3), (x - .1, 6.78, z + .3), .015, n)
            if (i * 3 + k * 2) % 5 != 1: dormeur(x, 7.02, z + .15, 1.6, i * 4 + k)
            else: bloc(x - .6, 7.04, z + .2, .34, .42, .12, mat('#f4f6f8', .85), .05); bloc(x + .35, 7.04, z + .19, .5, .42, .1, mat('#f0803a', .85, bump=.2), .03)
        q = x + .7; [barre((q - .16 + s * .16, 6.72, .1), (q - .16 + s * .16, 6.72, 2.7), .014, n) for s in (-1, 1)]; [barre((q - .32, 6.72, .3 + j * .27), (q, 6.72, .3 + j * .27), .011, n) for j in range(9)]
    y = 6.35; rect(620, 130, 360, 220, y, .07, bois('#a5683c'), .025); rect(634, 144, 332, 192, y - .012, .04, mat('#d8a868', .95, bump=.5, ech=3), .004); [barre((X(p, y), y + .03, Z(130, y)), (X(p, y), y + .03, 3.6), .006, NOIR()) for p in (660, 940)]
    def feu(px, py, w, h, c, a, l): f = y - .03; g = groupe(lambda: (bloc(0, 0, 0, w * f / F, .006, h * f / F, mat(c, .8), .002), [bloc(-(i * 37 % 20) * .002, -.005, h * f / F * (.3 - i * .16), w * f / F * (.75 - (i * 29 % 30) * .01), .003, .013, mat('#5a5a62', .8), 0) for i in range(l)], bille(0, -.012, h * f / F * .43, .018, mat('#d8232f', .3, coat=.6)))); tourne(g, 0, 0, 0, 'Y', a); bouge(g, X(px, f), f, Z(py, f))
    feu(706, 236, 112, 150, '#fbf6e6', -.04, 3); feu(868, 200, 156, 86, '#fff2b0', .03, 4); feu(876, 292, 138, 66, '#e2efff', -.02, 3)
    y = 6.5                                                # casiers
    for k in range(4):
        x0 = 1072 + k * 80; c = ('#5aa7a0', '#e8a24a', '#f0803a', '#7a8fd0')[k]; rect(x0, 162, 77, 590, y, .5, mat(teinte(c, .8), .4, .3), .015); rect(x0 + 4, 168, 69, 570, y - .025, .04, mat(c, .4, .2, coat=.4), .012); [rect(x0 + 20, 190 + v * 11, 37, 4, y - .035, .02, mat(teinte(c, .45), .7), .002) for v in range(5)]; rect(x0 + 16, 258, 45, 30, y - .035, .02, mat('#fffaf0', .5), .004); texte(str(305 + k), X(x0 + 38, y), y - .05, Z(273, y), .09, mat('#2a3236', .5), ep=.002).data.bevel_depth = .001; rect(x0 + 58, 400, 7, 40, y - .06, .04, ACIER(), .004)
    # haut-parleur
    y = 6.9; x, z = X(1440, y), Z(205, y); m = mat('#e8b03a', .35, .2, coat=.6); g = groupe(lambda: (cyl(0, 0, 0, .12, .34, m, .34, rot=(math.pi / 2, 0, 0)), tore(0, -.17, 0, .34, .03, mat('#fff4dc', .4), DEB), cyl(0, -.172, 0, .315, .012, mat('#6a4420', .8), rot=DEB, bev=0), [tore(0, -.18, 0, q, .012, mat('#8a5c2c', .7), DEB) for q in (.14, .22)], bille(0, -.17, 0, .09, m), cyl(0, .28, 0, .13, .24, NOIR(), rot=DEB))); tourne(g, 0, 0, 0, 'Z', -.55); bouge(g, x, y, z); bloc(x, y + .4, z, .1, .5, .1, NOIR(), .02)
    # lit au premier plan, billes
    y = 6.0; x = X(290, y); zm = Z(600, y); L = 420 * y / F; [barre((x + s * L / 2, y + q, 0), (x + s * L / 2, y + q, zm + .62), .035, n) for s in (-1, 1) for q in (0, .7)]; [barre((x + s * L / 2, y, zm + b), (x + s * L / 2, y + .7, zm + b), .025, n) for s in (-1, 1) for b in (.6, .35)]; bloc(x, y + .35, zm - .14, L, .74, .06, n, .015); bloc(x, y + .35, zm - .05, L - .06, .72, .16, mat('#f1f4f6', .85, bump=.06), .06, seg=5)
    bloc(x + .28, y + .35, zm + .035, L * .58, .75, .045, mat('#f0803a', .85, bump=.2, ech=1.5), .02); bloc(x - L * .36, y + .42, zm + .1, .36, .5, .16, mat('#fbfcfd', .85, bump=.1), .07, .1); sa = mat('#b98a52', .95, bump=.4, ech=1.6); sx = X(236, y); tour(sx + .06, y + .22, zm + .05, [(0, 0), (.13, 0), (.16, .06), (.14, .15), (.05, .21), (.04, .22), (.085, .28), (0, .24)], sa); tore(sx + .06, y + .22, zm + .262, .046, .012, mat('#d8232f', .6)); q = random.Random(9); C = ('#e84a4a', '#3f8fe0', '#4ac07a', '#f0c23a', '#b85ad8')
    for k in range(3 if e else 15): bille(X(330, y) + (k % 5) * .1 + (k // 5 % 2) * .05, y + .08 + k // 5 * .1, zm + .098, .043, mat(C[k % 5], .05, coat=1, sub=.2)); bille(X(330, y) + (k % 5) * .1 + (k // 5 % 2) * .05 - .012, y + .043 + k // 5 * .1, zm + .118, .01, mat('#ffffff', .2, emi=1))
    # cercle de chaises et boîte à musique
    for k in range(9): a = (k + .5) * math.tau / 9 + math.pi / 2; y = PROF(800 + math.sin(a) * 40); chaise_bleue(X(820 + math.cos(a) * 225, y), y, a - math.pi / 2, .74, str(k + 1))
    y = PROF(800); x = X(820, y); cyl(x, y, .015, 1.0 * .55, .03, mat('#f7d9a0', .8), bev=.01); bloc(x, y, .14, .3, .24, .22, mat('#d8432f', .35, coat=.7), .025); [bloc(x, y, z2, .32, .26, .025, LAITON(), .008) for z2 in (.04, .24)]; tour(x + .06, y - .02, .25, [(.025, 0), (.03, .1), (.06, .16), (.15, .26), (.16, .27), (.13, .25), (.04, .15), (0, .1)], LAITON()); fil([(x + .16, y, .15), (x + .22, y, .15), (x + .22, y, .22)], .01, ACIER()); bille(x + .22, y, .24, .02, NOIR()); barre((x - .08, y, .25), (x - .08, y, .31), .006, ACIER()); g = groupe(lambda: (tour(0, 0, 0, [(0, .0), (.06, 0), (.035, .05), (.02, .07), (0, .07)], mat('#fbd0dc', .5)), bille(0, 0, .1, .022, mat('#f3c9a4', .5)))); bouge(g, x - .08, y, .31)
    y = 5.6; x = X(1440, y); bloc(x, y + .25, .2, .62, .46, .05, bois('#c08a54'), .015); [barre((x + a, y + .25 + b, 0), (x + a, y + .25 + b, .19), .02, n) for a in (-.26, .26) for b in (-.18, .18)]; [bloc(x, y + .22, .25 + k * .055, .46 - k * .01, .34, .055, mat(('#f0803a', '#e06f2a', '#f0803a')[k], .85, bump=.15), .025) for k in range(3)]; [bloc(x + a, y + .22, .39, .03, .335, .006, mat('#fffaf0', .7), .002) for a in (-.17, .17)]; bloc(x, y + .16, .392, .2, .12, .008, mat('#fffaf0', .7), .003); q = texte('307', x, y + .16, .4, .09, mat('#d8432f', .6), ep=.001); q.data.bevel_depth = .0005; q.rotation_euler = (0, 0, 0)
    [(bloc(X(p, 5.8), 5.8, Z(34, 5.8), 200 * 5.8 / F, .2, .06, mat('#dfe6ea', .4, .4), .02), rect(p - 90, 38, 180, 9, 5.76, .12, mat('#fff3d8', .3, emi=5), .01)) for p in (160, 560, 960, 1400)]
    ciel('#90b8c8', .42); [aire((X(p, 5.8), 5.6, 2.7), (X(p, 5.8), 6.2, 0), 1.0, 62, '#ffe9c8') for p in (160, 560, 960, 1400)]; aire((0, .6, 3.2), (0, 6.5, 1), 3, 90, '#ffe2c0')
def nuage(k=0):
    m = mat('#ffffff', .8, sub=.1); [bille(a, 0, b, q, m, (1, .35, .9)) for a, b, q in ((-.6, -.05, .32), (-.2, .12, .42), (.3, .1, .38), (.68, -.06, .28), (0, -.12, .36))]
def jeu_cour(e):
    r = random.Random(5); d = 11.0; q2 = lambda x, y, w, h, dd, ep, m, b=.02: rect(x, y, w, h, dd, ep, m, b)
    bloc(0, d + 2, 4, 26, .1, 12, mat('#7cc4f0', .9), 0); [grille(lambda u, v, a=a, c=c: (-13 + 26 * u, d + 1.6 - a * .4, (1 if v else -1) * (1.0 + .5 * math.sin(u * 9 + a * 2) + a * -.35 + 1.0) if v else -.5), 60, 1, mat(c, .9)) for a, c in ((0, '#a8dc98'), (1, '#8acb7c'))]
    m, w = mat('#fffaf0', .6), mat('#8fd0f0', .2, coat=.6)      # façades en carton peint, comme au théâtre
    for i, (c, x) in enumerate((('#f7a8bc', 40), ('#ffd66e', 290), ('#8fc4f4', 545), ('#ffab78', 830), ('#9fe0a8', 1085), ('#d6a8f0', 1430))):
        y = d - (i % 2) * .35; k = 188; b = 636; q2(x, 372, k, b - 372, y, .12, mat(c, .8, bump=.04)); prisme([(x - 18, 378), (x + k / 2, 284), (x + k + 18, 378)], y - .06, .2, mat(('#d8604a', '#4a90c8', '#c85a8a')[i % 3], .7), .03); q2(x + 130, 292, 26, 60, y + .1, .1, mat('#c86a4a', .8))
        for p in (24, 118): q2(x + p, 400, 48, 48, y - .03, .05, m); q2(x + p + 6, 406, 36, 36, y - .045, .05, w, .004); q2(x + p + 22, 406, 4, 36, y - .055, .05, m, 0); q2(x + p, 450, 48, 12, y - .1, .14, mat('#a5683c', .7)); [bille(X(x + p + 6 + j * 9, y), y - .12, Z(448, y), .05, mat(('#ff5a7a', '#fff0a0', '#ffffff')[(i + j) % 3], .7)) for j in range(5)]
        q2(x + 72, 506, 46, b - 506, y - .03, .06, mat(teinte(c, .62), .6)); bille(X(x + 110, y), y - .06, Z(572, y), .035, LAITON()); cyl(X(x + 94, y), y - .03, Z(330, y), .13, .04, m, rot=DEB)
    grille(lambda u, v: (-14 + 28 * u, 1.6 + 13 * v, 0), 2, 2, mat('#ecc98c', .95, bump=.5, ech=.6)); [bloc(-9 + i * .55, d - .75, .22, .09, .04, .46, m, .02) for i in range(34)]; [bloc(0, d - .73, z, 19, .03, .05, m, .008) for z in (.16, .34)]; [bille(-9 + r.random() * 18, d - .45 + r.random() * .1, .12, .24, mat(r.choice(['#6cc05a', '#5ab04c', '#7fcc68']), .85, bump=.6), (1.2, .8, .9)) for i in range(30)]
    for i in range(16): y0 = PROF(842 - i * 1.2); x = X(40 + i * 104, y0); bloc(x, y0, .006, .26, .09, .012, mat('#fffaf0', .9), .004)
    for px, dd, s in ((8, 9.4, 1.1), (802, 10.2, .85)): x = X(px, dd); cyl(x, dd, .55 * s, .1 * s, 1.1 * s, bois('#a5683c', 'z')); [bille(x + a * s, dd, b * s, q * s, mat(c, .9, bump=.4), (1, .5, 1)) for a, b, q, c in ((0, 1.7, .62, '#5ab854'), (-.4, 1.45, .42, '#6cc862'), (.42, 1.5, .44, '#4aa84a'), (.05, 2.1, .42, '#74d068'))]
    x, y0 = X(86, 5.4), 5.4; bille(x, y0, .2, .2, mat('#e8432f', .3, coat=.7)); [tore(x, y0, .2, .202, .016, mat('#fffaf0', .4), t) for t in ((1.2, .5, 0), (-.6, .9, 0))]
    # feu géant
    y0 = 7.4; N = mat('#2c3038', .4, .3, coat=.5); x = X(1350, y0); cyl(x, y0 + .1, .9, .1, 1.8, N); cyl(x, y0 + .1, .06, .34, .12, mat('#e8a83a', .5), .28); q2(1262, 92, 176, 306, y0, .4, N, .16); q2(1272, 102, 156, 286, y0 - .02, .06, mat('#3a404a', .4, .3), .12)
    for b, c in ((160, '#7a1f1a'), (240, '#7a5a1a'), (320, '#1a6a38')): cyl(X(1350, y0), y0 - .05, Z(b, y0), .175, .1, NOIR(), rot=DEB); bille(X(1350, y0), y0 - .08, Z(b, y0), .15, mat(c, .15, coat=1), (1, .4, 1)); g = groupe(lambda: [tour(0, 0, 0, [(.185, 0), (.19, .3)], N)]); tourne(g, 0, 0, 0, 'X', math.pi / 2); bouge(g, X(1350, y0), y0 - .02, Z(b, y0))
    # pivot de la bascule, table de l'hôte
    y0 = PROF(735); x = X(440, y0); zb = Z(655, y0); [barre((x + s * .24, y0 + b, 0), (x, y0 + b, zb), .04, mat('#d8432f', .4, coat=.6)) for s in (-1, 1) for b in (-.14, .14)]; barre((x, y0 - .22, zb), (x, y0 + .22, zb), .045, LAITON()); bloc(x, y0, .03, .7, .5, .05, mat('#d8432f', .4, coat=.6), .015)
    y0 = 6.1; x = X(990, y0); zt = Z(640, y0); bloc(x, y0 + .3, zt, 320 * y0 / F, .7, .06, mat('#fffaf0', .5, coat=.4), .02); grille(lambda u, v: (x - .63 + 1.26 * u, y0 - .06 - .025 * math.sin(u * 44) * (1 - v), zt * v + .02 * (1 - v)), 90, 3, velours('#6a4ac0')); [bloc(x, y0 - .07, zt - .04, 1.28, .03, .07, mat('#f0c23a', .5, .4), .01)]; [cyl(X(910 + k * 80, y0), y0 + .1, zt + .036, .1, .012, mat(c, .5), bev=.004) for k, c in enumerate(('#ff7a6a', '#6ac08a', '#6aa8f0'))]
    [(barre((X(p, 7.6), 7.6, 4.4), (X(p + a, 7.6), 7.6, Z(b, 7.6)), .004, m), g := groupe(nuage), grossit(g, s), bouge(g, X(p + a, 7.6), 7.6, Z(b, 7.6))) for p, a, b, s in ((230, 0, 150, .62), (600, 0, 96, .5), (1010, 0, 170, .55), (1540, 0, 110, .5))]
    so = groupe(lambda: (cyl(0, 0, 0, .4, .08, mat('#ffd23a', .5, emi=.4), rot=DEB, bev=.03), [cone_s(math.cos(a) * .44, math.sin(a) * .44, a) for a in [i * math.tau / 12 for i in range(12)]], [bille(s * .13, -.05, .08, .035, NOIR()) for s in (-1, 1)], fil([(-.14, -.05, -.06), (0, -.055, -.14), (.14, -.05, -.06)], .016, NOIR()), [bille(s * .24, -.045, -.04, .055, mat('#ff9a6a', .7), (1, .3, .8)) for s in (-1, 1)])); bouge(so, X(420, 8), 8, Z(118, 8)); barre((X(420, 8), 8, Z(60, 8)), (X(420, 8), 8, 5), .004, m)
    ciel('#cfe6ff', .85); aire((-3, 1, 6), (0, 9, 1), 4, 900, '#fff2d8'); aire((4, 3, 5.5), (1, 8, 1), 3, 260, '#ffe8d0')
def cone_s(x, z, a, L=.24, r=.1, m='#ffb02a'):
    o = objet(lambda b: bmesh.ops.create_cone(b, cap_ends=True, segments=20, radius1=r, radius2=.01, depth=L), (x + math.cos(a) * L * .4, 0, z + math.sin(a) * L * .4), (0, math.pi / 2 - a, 0)); o.scale = (1, .4, 1); return pose(o, mat(m, .5, emi=.3))
def jeu_grotte(e):
    r = random.Random(8); d = 14.5; ro = lambda c: mat(c, .9, bump=.7, ech=.25)
    grille(lambda u, v: (-11 + 22 * u, d + .9 + 1.6 * abs(u - .5) * -2 + .6, -.3 + 8 * v), 130, 60, ro('#4f6d74'), .85, .55, 3); grille(lambda u, v: (-12 + 24 * u, 1 + 15 * v, 5.0 + .5 * math.sin(u * 5)), 90, 60, ro('#3f5a62'), .9, .5, 7)
    for s in (-1, 1): grille(lambda u, v: (s * (4.6 + 3.6 * v ** .7 + 1.2 * u * u), 4.5 + 11 * v, -.2 + 6.4 * u), 60, 60, ro('#48656c'), .7, .6, 11 + s)
    for i in range(34): y = 7 + r.random() * 7; x = (r.random() - .5) * y * 1.05; L = .5 + r.random() * 1.3; tour(x, y, 5.1 - L, [(.0, 0), (.035, .06), (.08, L * .45), (.2, L), (.3, L + .4)], ro('#56757c'), 14)
    # rivière, berges, pierres du gué
    bloc(0, 9.6, -.16, 26, 9.6, .02, mat('#1f8a9a', .07, .2, coat=1, bump=.12, ech=.12), 0); grille(lambda u, v: (-9 + 18 * u, 1.5 + 3.4 * v, -.02 - .35 * max(0, v - .75) * 4), 90, 20, ro('#5a6e66'), .16, 1.4, 5); grille(lambda u, v: (-10 + 20 * u, 13 + 2.5 * v, -.3 + .35 * min(1, v * 4)), 90, 14, ro('#5a6e66'), .16, 1.4, 2)
    for i in range(8):
        for s in range(2):
            py = (606, 742)[s] + math.sin(i) * 8; y = PROF(py); x = X(342 + i * 125 + s * 24, y); k = 50 * y / F; sg = (i + s) % 2 == 0; o = cyl(x, y, -.09, k, .2, ro('#a8b8ac' if not sg else '#b4c4b4'), k * .86, bev=.05, v=26); relief(o, .035 * k / .3, 3, i + s * 9); tore(x, y, -.145, k * 1.12, .012, mat('#bdf0f4', .3, emi=.3))
            if e and sg: tore(x, y, .015, k * .6, .02, mat('#7affa0', .4, emi=2.5))
    # paroi gravée
    y = 9.2; g2 = mat('#d8fff0', .6, emi=.5); o = rect(56, 108, 252, 326, y + .04, .3, ro('#6d8a88'), .14, 5)
    [setattr(texte(n, X(122 + (k % 2) * 116, y), y - .02, Z(186 + k // 2 * 84, y), .27, g2, ep=.03).data, 'bevel_depth', .004) for k, n in enumerate(('001', '044', '118', '199', '256', '306'))]; [barre((X(80 + k * 13, y), y - .03, Z(376, y)), (X(82 + k * 13, y), y - .03, Z(402, y)), .013, g2) for k in range(4)]; barre((X(74, y), y - .03, Z(398, y)), (X(126, y), y - .03, Z(380, y)), .013, g2)
    # porte du quai
    y = 12.6; c = mat('#e07a34', .45, .4, coat=.4, bump=.03); st = mat('#54626a', .5, .7, bump=.1); rect(1266, 128, 288, 454, y, .5, ro('#7d8f90'), .06); rect(1290, 152, 240, 430, y - .06, .14, c, .05); [rect(1300, 176 + k * 82, 220, 12, y - .1, .06, st, .012) for k in range(5)]; [vis(p, q, y - .08, 5) for p in (1302, 1518) for q in range(196, 560, 41)]; cyl(X(1410, y), y - .12, Z(294, y), .36, .1, st, rot=DEB, v=64); an = mat('#fff4dc', .4, coat=.5); q = y - .2
    P = lambda a, b: (X(1410 + a, q), q, Z(294 + b, q)); barre(P(0, -22), P(0, 26), .03, an); tore(*P(0, -29), .055, .02, an, DEB); barre(P(-14, -12), P(14, -12), .024, an); fil([P(-25, 8), P(-16, 24), P(0, 29), P(16, 24), P(25, 8)], .028, an); rect(1354, 364, 112, 78, y - .16, .1, mat('#fff4dc', .5, coat=.4), .03); tore(X(1500, y), y - .2, Z(480, y), .15, .025, st, DEB); [barre((X(1500, y) + math.cos(a) * .15, y - .2, Z(480, y) + math.sin(a) * .15), (X(1500, y) - math.cos(a) * .15, y - .2, Z(480, y) - math.sin(a) * .15), .016, st) for a in (0, 1.05, 2.1)]
    # torches, bouée, champignons lumineux, barque
    for px, py, y in ((372, 340, 11.5), (800, 318, 13), (1212, 352, 12)): k = y / 7; barre((X(px, y), y + .3, Z(py + 50, y)), (X(px, y), y - .1, Z(py, y)), .05 * k, bois('#7a4a2a', 'z')); tour(X(px, y), y - .12, Z(py + 4, y), [(0, 0), (.09 * k, .02), (.12 * k, .12 * k), (.1 * k, .12 * k), (0, .06)], st); point((X(px, y), y - .6, Z(py - 24, y)), 210, '#ffa04a', .2)
    y = 4.6; x = X(1490, y); tore(x, y, .17, .24, .08, mat('#e8432f', .4, coat=.5), (1.25, .2, .3))
    ciel('#4a8aa0', .5); aire((-1, .5, 3.6), (0, 8, 0), 3, 380, '#c0eef0'); aire((0, 9, 4.6), (0, 10, 0), 4, 620, '#8ae0ee')
def jeu_perso(e):
    def f():
        if e.startswith('hote'):
            m = mat('#6a4ac0', .7, bump=.1); tour(0, 0, -2.1, [(0, 0), (1.05, 0), (.98, .5), (.78, 1.0), (.5, 1.3), (.3, 1.42), (0, 1.42)], m); bloc(0, -.72, -1.35, .5, .3, .9, mat('#fff4dc', .7), .1); [bille(0, -.9 - .02 * k, -1.1 - k * .28, .06, LAITON()) for k in range(3)]; [bille(s * .2, -.78, -.72, 1, mat('#f0c23a', .5), (.22, .12, .15), (0, s * .3, 0)) for s in (-1, 1)]
            j = mat('#ffd23a', .4, coat=.5, sub=.1); cyl(0, -.1, 0, .74, .26, j, rot=DEB, bev=.1, v=64); [cone_s(math.cos(a) * .82, math.sin(a) * .82, a, .5 if i % 2 else .36, .19) for i, a in enumerate([i * math.tau / 14 for i in range(14)])]; h = e[5:]; g = groupe(lambda: ([oeil(s * .27, .12, .15, {'gagne': 'joie', 'perdu': 'peur'}.get(h, ''), -.0, iris='#6a3a1a', s=s) for s in (-1, 1)], sourire(.3, -.2, -.02, 'joie' if h != 'perdu' else 'peur'), joues(.48, -.1, .0, '#ff8a5a', .13))); bouge(g, 0, -.24, 0); CUR.extend(g)
            for s in (-1, 1): p = [(s * .75, -.1, -1.0), (s * 1.12, -.45, -1.35), (s * .7, -1.0, -1.5)] if h != 'gagne' else [(s * .75, -.1, -1.0), (s * 1.2, -.2, -.7), (s * 1.28, -.3, -.2)]; fil(p, .19, m); bille(*p[2], .2, mat('#fffaf0', .5))
        else:                                              # planche de la bascule et ses quatre mannequins
            w = mat('#3f8fe0', .35, coat=.6); bloc(0, 0, 0, 2.62, .34, .07, w, .03); [bloc(s * 1.16, 0, .045, .26, .36, .03, mat('#f0c23a', .5, coat=.4), .01) for s in (-1, 1)]
            for i, (a, c, p, ch) in enumerate(((-1.1, '#f0803a', '#f3c9a4', '#6a3a1a'), (-.62, '#4ab0d8', '#d79a6a', '#1a1a20'), (.7, '#e85a8a', '#f0d0b4', '#d8a040'), (1.14, '#5ac07a', '#9a6440', '#2a1a14'))):
                def man(): P = mat(p, .45, sub=.15, coat=.3); tour(0, 0, .04, [(0, 0), (.13, 0), (.15, .05), (.1, .22), (.05, .27), (0, .27)], mat(c, .6)); bille(0, 0, .43, .165, P); bille(0, .03, .47, 1, mat(ch, .7, bump=.2), (.175, .165, .15)); [fil([(s * .1, 0, .24), (s * .18, -.08, .16), (s * .1, -.15, .1)], .032, mat(c, .6)) for s in (-1, 1)]; [barre((s * .07, -.1, .05), (s * .08, -.2, -.14), .035, mat('#4a5a7a', .7)) for s in (-1, 1)]; k = groupe(lambda: (yeux(.98, .36, -.1, .2, 'joie' if i % 2 else ''), sourire(.22, -.42, -.9, ''), joues(.62, -.3, -.78))); grossit(k, .165); bouge(k, 0, 0, .43); CUR.extend(k)
                g = groupe(man); bouge(g, a, 0, 0); CUR.extend(g)
    g = groupe(f); bas = e == 'bascule'; grossit(g, 1 if bas else .42); bouge(g, 0, 6, Z(450 if bas else 340, 6)); ciel('#cfe0ff', .6); aire((-1.6, 3.4, 3.4), (0, 6, 1.4), 1.6, 80, '#fff0dc'); aire((2, 7.4, 2.6), (0, 6, 1.4), 1, 50, '#c8d8ff')

# ------------------------------------------------------------ La ville vide : rue déserte, station de métro, toit de la tour
def tube_neon(pts, c, r=.025, k=5, cyc=False): return fil(pts, r, mat(c, .3, emi=k), cyc)
def immeuble(px, w, haut, d, c, g, base=None):            # façade à fenêtres, quelques-unes éclairées
    r = random.Random(g); b = 400 + 1.5 * F / d; rect(px, haut, w, b - haut, d, 1.2, mat(c, .85, bump=.06), .03); rect(px - 6, haut - 8, w + 12, 16, d - .1, 1.3, mat(teinte(c, 1.25), .7), .03); n = max(2, int(w / 52)); m = max(2, int((b - haut) / 58))
    for i in range(n):
        for j in range(m): x = px + (i + .5) * w / n - 13; y = haut + 26 + j * 56; y + 34 < b - 10 and (rect(x, y, 26, 34, d - .03, .06, mat('#ffd28a', .4, emi=2.2) if r.random() > .9 else mat('#26345e', .12, coat=1), .01), rect(x - 3, y + 34, 32, 5, d - .08, .12, mat(teinte(c, 1.3), .7), .01))
def vide_rue(e):
    r = random.Random(3); [immeuble(*a) for a in ((-90, 250, 40, 13.6, '#4a4674', 1), (150, 260, -40, 13.2, '#3c4a78', 2), (400, 330, 10, 13.5, '#564a7c', 3), (728, 130, 90, 14.4, '#38406c', 4), (850, 480, -30, 13.1, '#5a4668', 5), (1322, 330, 60, 13.5, '#3e4c76', 6))]
    grille(lambda u, v: (-14 + 28 * u, 1.4 + 11 * v, 0), 2, 2, mat('#4a4e68', .55, .1, bump=.45, ech=.8, coat=.35)); bloc(0, 12.2, .05, 28, 1.9, .16, mat('#7d7f98', .85, bump=.3), .03); [bloc(-13 + i * 1.3, 12.2, .131, .02, 1.9, .01, mat('#565870', .9), 0) for i in range(21)]; [bloc(X(p, 8) , 7.9, .004, .95, .14, .01, mat('#ffd86a', .7), .003) for p in range(-20, 1700, 330)]
    for i in range(7): bloc(-3.7 + i * .42, 5.6, .004, .24, 1.0, .008, mat('#e6e8f4', .8), .002)
    # écrans géants
    y = 11.6; rect(56, 66, 648, 348, y, .35, mat('#23263a', .4, .5, coat=.4), .05); rect(72, 82, 616, 316, y - .02, .04, mat('#1c1238', .25, coat=.6), .01); [barre((X(p, y), y + .3, Z(q, y)), (X(p, y), 13.4, Z(q, y)), .06, ACIER()) for p in (120, 640) for q in (110, 370)]; [bille(X(72 + i * 44, y), y - .04, Z(b, y), .045, mat('#ff8ad8' if i % 2 else '#8ae0ff', .3, emi=4)) for i in range(15) for b in (74, 406)]
    # dépanneur et son enseigne
    y = 12.0; rect(872, 114, 436, 212, y, .3, mat('#1c1e34', .4, .3, coat=.5), .08); f = y - .1; P = lambda a, b: (X(a, f), f, Z(b, f)); tube_neon([P(896, 150), P(910, 134), P(1270, 134), P(1284, 150), P(1284, 290), P(1270, 306), P(910, 306), P(896, 290)], '#ff5aa8', .035, 5, True)
    y = 12.4; rect(872, 336, 436, 258, y, .5, mat('#8a4a5a', .8, bump=.1), .03); rect(892, 384, 250, 160, y - .03, .1, mat('#ffe0a0', .4, emi=1.0), .01); rect(1168, 376, 110, 216, y - .03, .1, mat('#3a6a7a', .4, coat=.4), .02); rect(1184, 392, 78, 120, y - .05, .06, mat('#ffe0a0', .4, emi=.9), .01); B = bois('#c98a52'); [rect(*b, y - .08, .12, B, .012) for b in ((884, 376, 266, 10), (884, 542, 266, 12), (884, 376, 10, 176), (1140, 376, 10, 176), (1012, 380, 8, 166))]
    for j in range(2): rect(894, 452 + j * 46, 246, 5, y - .06, .2, B, .004); [rect(900 + i * 17, 428 + j * 46 - (i * 7 % 3) * 3, 12, 24 + (i * 7 % 3) * 3, y - .12, .1, mat(('#e84a4a', '#4a9ae0', '#5ac07a', '#f0c23a', '#b85ad8')[(i + j * 2) % 5], .4, coat=.4), .02) for i in range(14) if (i * 5 + j) % 7]
    for i in range(11): prisme([(872 + i * 39.6, 338), (872 + (i + 1) * 39.6, 338), (872 + (i + 1) * 39.6, 372), (872 + (i + .5) * 39.6, 382), (872 + i * 39.6, 372)], y - .5, .5, mat('#ff6a9a' if i % 2 else '#fff0e0', .7), .01)
    point((X(1010, 11.6), 11.4, 1.3), 90, '#ffd490', .3); point((X(1090, 11.2), 11.0, Z(220, 11.2)), 130, '#ff5aa8', .5); aire((X(380, 11), 11.2, Z(240, 11)), (X(420, 6), 5, 0), 3.2, 330, '#a07aff')
    # kiosque à journaux
    y = 6.75; x = X(220, y); G, G2 = mat('#2f8a6a', .4, coat=.5), mat('#256e55', .45, coat=.4); w = 270 * y / F; bloc(x, y + .3, .52, w, .5, 1.04, G2, .02); bloc(x, y + .1, .34, w + .02, .14, .68, G, .02); [bloc(x + (i - 1) * .36, y + .02, .4, .3, .02, .4, mat('#f6f2e6', .8), .004) for i in range(3)]; [(bloc(x + (i - 1) * .36, y + .006, .55, .25, .006, .05, mat(('#c8322a', '#2a3a5a', '#c8322a')[i], .7), .001), bloc(x + (i - 1) * .36, y + .006, .42, .25, .006, .12, mat(('#8ab4d8', '#e8b04a', '#a8c88a')[i], .7), .001), [bloc(x + (i - 1) * .36, y + .006, .32 - j * .035, .25 - (j % 2) * .06, .006, .012, mat('#8a8a94', .8), 0) for j in range(3)]) for i in range(3)]
    bloc(x, y + .2, .72, w + .06, .4, .05, bois('#c98a52'), .012); [bloc(x + a, y + .18, .76, .2, .26, .03 + k * .02, mat(c, .6), .004, .1) for k, (a, c) in enumerate(((-.35, '#e84a6a'), (-.08, '#4a9ae0'), (.2, '#f0c23a')))]; [barre((x + s * (w / 2 - .04), y + .06, .7), (x + s * (w / 2 - .04), y + .06, 1.3), .02, G) for s in (-1, 1)]
    for i in range(8): u0, u1 = x - w * .58 + i * w * 1.16 / 8, x - w * .58 + (i + 1) * w * 1.16 / 8; o = bloc((u0 + u1) / 2, y + .1, 1.36, u1 - u0, .72, .03, mat('#fff0e0' if i % 2 else '#2f9a74', .7), .006); o.rotation_euler = (.3, 0, 0)
    texte('JOURNAUX', x, y - .28, 1.2, .1, mat('#ffe6a0', .4, emi=1.5), ep=.008).data.bevel_depth = .002; point((x, y - .1, 1.05), 11, '#ffd490', .1)
    # taxi abandonné, portière ouverte
    y = 7.1; x = X(1200, y); T2, V, N = mat('#f7c22a', .22, .1, coat=1), mat('#2a4468', .08, coat=1), mat('#1c1e26', .7); L = 2.1
    def pr(P2, d0, ep, m, bev=.05): return prisme([(1200 + a * F / d0 , 400 + (1.5 - b) * F / d0) for a, b in P2], d0, ep, m, bev)
    pr([(-1.03, .24), (-1.05, .46), (-.98, .6), (-.62, .66), (1.0, .66), (1.05, .55), (1.05, .24)], y - .42, .86, T2, .07); pr([(-.6, .62), (-.34, .98), (-.26, 1.02), (.42, 1.02), (.52, .98), (.74, .62)], y - .36, .74, T2, .06); pr([(-.48, .66), (-.28, .94), (.0, .94), (.0, .66)], y - .385, .03, V, .01); pr([(.06, .66), (.06, .94), (.4, .94), (.6, .66)], y - .385, .03, V, .01)
    for a in (-.63, .64): cyl(x + a, y - .4, .19, .19, .16, N, rot=DEB, bev=.03); cyl(x + a, y - .49, .19, .11, .03, ACIER(), rot=DEB); tore(x + a, y - .42, .2, .215, .03, mat('#d8a21a', .4), DEB)
    for i in range(12): bloc(x - .9 + i * .165, y - .43, .47, .08, .012, .05, N if i % 2 else mat('#fffaf0', .5), 0)
    bloc(x + .08, y, 1.1, .4, .16, .13, mat('#fff2c0', .3, emi=1.4), .04); texte('TAXI', x + .08, y - .085, 1.1, .11, mat('#2a2a30', .5), ep=.002).data.bevel_depth = .001; bille(x - 1.03, y - .28, .5, .08, mat('#fff4d0', .2, coat=1), (.5, 1, 1)); bloc(x + 1.05, y - .3, .5, .04, .14, .13, mat('#ff3a2a', .3, emi=.8), .015); bloc(x, y - .44, .28, 2.0, .03, .04, ACIER(), .01); [bloc(x + a, y - .44, .57, .11, .02, .025, ACIER(), .008) for a in (-.12, .45)]
    g = groupe(lambda: (bloc(-.24, 0, 0, .48, .05, .42, T2, .03), bloc(-.2, 0, .32, .36, .02, .24, V, .01))); 
    tourne(g, 0, 0, 0, 'Z', .9); bouge(g, x - .14, y - .47, .43)
    # borne, lampadaire, feuilles volantes, cône
    y = 7.6; x = X(790, y); fe = mat('#3a4a5a', .4, .7, coat=.3); cyl(x, y, 1.6, .035, 3.2, fe); cyl(x, y, .08, .1, .16, fe, .07); fil([(x, y, 3.15), (x + .1, y, 3.35), (x + .35, y, 3.38)], .03, fe); tour(x + .38, y, 3.2, [(.17, 0), (.12, .1), (.03, .16)], fe); bille(x + .38, y, 3.22, .09, mat('#ffe8b0', .3, emi=6)); point((x + .38, y - .05, 3.05), 180, '#ffd08a', .15)
    [tourne([bloc(px2, py2, .02, .2, .28, .006, mat('#f2efe4', .85), .001)], px2, py2, .02, 'Z', a) for px2, py2, a in ((-.6, 6.4, .4), (.3, 5.4, 1.2), (-2.4, 5.6, 2.2), (1.9, 5.5, .2), (.9, 8.2, .9))]; x, y = X(1530, 6.4), 6.4; bloc(x, y, .02, .34, .34, .04, mat('#f07a1f', .5), .02); cyl(x, y, .28, .12, .5, mat('#f07a1f', .45, coat=.3), .03); cyl(x, y, .3, .088, .1, mat('#fffaf0', .5), .07)
    if e:
        y = PROF(795); g = groupe(lambda: (bloc(0, 0, 0, .3, .44, .012, mat('#fffaf0', .5, coat=.5), .005), bloc(0, 0, .007, .25, .38, .002, mat('#7a4ad0', .5), .001), cyl(0, .02, .01, .085, .004, mat('#ffd23a', .5), bev=0), [bille(s * .03, .04, .013, .012, NOIR(), (1, 1, .3)) for s in (-1, 1)], [cone_p(s * .075, .11, .012, m2) for s, m2 in ((-1, '#e84a6a'), (1, '#3fb0e0'))])); tourne(g, 0, 0, 0, 'Z', -.3); tourne(g, 0, 0, 0, 'X', .12); bouge(g, X(508, y), y, .04)
    ciel('#5a60a8', .5); aire((-2, .6, 5), (0, 8, 0), 4, 260, '#b8b0ff'); aire((4, 2, 4.6), (2, 8, .5), 2.4, 150, '#ffb8d8')
def cone_p(x, y, z, c): return bille(x, y, z, 1, mat(c, .5), (.05, .075, .004), (0, 0, x * -8))
def vide_metro(e):
    d = MUR; ar = [(380 + math.cos(a) * 300, 340 - math.sin(a) * 300) for a in [math.pi * i / 40 for i in range(41)]]; prisme([(-400, -80), (2000, -80), (2000, 740), (680, 740)] + ar + [(80, 1000), (-400, 1000)], d, .5, mat('#eef2ec', .5), 0); r = random.Random(4)
    for j in range(17):                                    # carreaux de métro
        for i in range(-1, 24):
            x = i * 74 + (j % 2) * 37; y = -8 + j * 37; cx, cy = x + 36, y + 18
            if y > 640 or math.hypot(cx - 380, min(0, cy - 340)) < 352 and cy < 720 or 395 < cy < 446: continue
            rect(x, y, 72, 35, d - .03, .06, mat(r.choice(['#f4f6ef', '#e9efe8', '#f9faf4']), .16, coat=1), .012, 2)
    rect(686, 406, 1000, 34, d - .05, .08, mat('#f0a02a', .3, coat=.7), .01); texte('BERRI-UQAM', X(1360, d), d - .07, Z(424, d), .13, mat('#1f2f52', .5), ep=.004).data.bevel_depth = .001; rect(686, 652, 1000, 70, d - .06, .1, mat('#3a6a8a', .3, coat=.6), .01)
    for i in range(20): a0, a1 = math.pi * i / 20 + .012, math.pi * (i + 1) / 20 - .012; q = lambda a, R: (380 + math.cos(a) * R, 340 - math.sin(a) * R); prisme([q(a0, 298), q((a0 + a1) / 2, 298), q(a1, 298), q(a1, 342), q((a0 + a1) / 2, 342), q(a0, 342)], d - .1, .3, mat('#e8a23a' if i % 2 else '#f4c25a', .35, coat=.6), .012)
    [rect(p, 340 + k * 62, 44, 58, d - .1, .3, mat('#e8a23a' if k % 2 else '#f4c25a', .35, coat=.6), .012) for p in (36, 680) for k in range(7)]
    xc = X(380, d); R1 = 300 * d / F; grille(lambda u, v: (xc + math.cos(math.pi * u) * R1 * 1.01, d + .3 + 13 * v, Z(340, d) + math.sin(math.pi * u) * R1 * 1.01), 40, 20, mat('#3a4258', .85, bump=.3)); [bloc(xc + s * R1 * 1.03, d + 7, .3, .1, 13.4, 3.0, mat('#3a4258', .85, bump=.3), 0) for s in (-1, 1)]; bloc(xc, 21, 1.5, 4, .1, 5, mat('#0a0c14', .95), 0)
    for k in range(5): y = d + 1.2 + k * 2.4; [barre((xc + math.cos(a) * R1, y, Z(340, d) + math.sin(a) * R1), (xc + math.cos(a + .16) * R1, y, Z(340, d) + math.sin(a + .16) * R1), .05, mat('#566078', .7, .3)) for a in [i * .16 for i in range(20)]]; k < 4 and (bille(xc + R1 * .93, y + .6, 1.75, .07, mat('#ffcf7a', .3, emi=6)), point((xc + R1 * .85, y + .6, 1.7), 9 - k, '#ffc070', .08))
    # voie en contrebas, rails, quai
    bloc(xc, 9.5, -.62, 2.9, 22, .1, mat('#4a4a58', .95, bump=.8, ech=.7), 0); [bloc(xc, 2 + k * .62, -.53, 2.1, .2, .1, bois('#5a4234'), .015) for k in range(26)]; [bloc(xc + s * .72, 9.5, -.42, .07, 22, .12, mat('#b8c0cc', .25, .95), .015) for s in (-1, 1)]
    x0 = X(690, d); [bloc(x0 + 6, 4.4, -.3, 12, 6.3, .6, mat('#8d95a4', .7), .02)]
    for j in range(7):
        for i in range(8): bloc(x0 + .62 + i * .82, 1.8 + j * .82, .002, .8, .8, .02, mat(r.choice(['#c4cad2', '#b6bdc8', '#ced3da']), .35, coat=.3, bump=.04), .008, seg=2)
    [bloc(x0 + .1, 1.6 + k * .25, .014, .16, .235, .03, mat('#ffd23a', .5, coat=.3), .008) for k in range(24)]; bloc(xc - 2.6, 4.4, -.3, 2.2, 6.3, .6, mat('#8d95a4', .7), .02)
    # guichet
    y = 6.85; C2 = mat('#4a6aa8', .4, coat=.5); C3 = mat('#5a7cc0', .4, coat=.5); rect(760, 298, 360, 428, y + .5, .1, mat('#f0d8a8', .8), 0); [rect(p, 298, 22, 428, y, .6, C2, .02) for p in (760, 1098)]; rect(752, 284, 376, 44, y - .06, .7, C2, .03); texte('GUICHET', X(940, y), y - .075, Z(306, y), .11, mat('#ffe9b0', .4, emi=1.6), ep=.006).data.bevel_depth = .002; rect(764, 520, 352, 206, y + .02, .5, C3, .02); [rect(782 + k * 112, 540, 100, 166, y + .005, .04, C2, .012) for k in range(3)]
    rect(752, 500, 376, 20, y - .2, .8, bois('#c98a52'), .015); rect(782, 328, 316, 172, y + .06, .015, mat('#cfe8ff', .03, alpha=.12, coat=1), 0); point((X(940, 6.9), 7.0, Z(345, 6.9)), 17, '#ffe0a8', .1); zt = Z(500, y - .1); g = LAITON(); yb = y - .06; x = X(930, yb)
    cyl(x, yb, zt + .015, .1, .03, g); barre((x, yb, zt), (x, yb, zt + .42), .016, g); bille(x, yb, zt + .44, .03, g); a = .0 if e else .07; barre((x - .26, yb, zt + .4 + a), (x + .26, yb, zt + .4 - a), .012, g)
    for s in (-1, 1): zz = zt + .4 - s * a; [barre((x + s * .26, yb, zz), (x + s * .26 + b, yb, zz - .22), .003, g) for b in (-.09, .09)]; tour(x + s * .26, yb, zz - .26, [(0, 0), (.06, .005), (.11, .04), (.1, .04), (0, .015)], g); [cyl(x + s * .26 + b, yb - .01, zz - .228 + b * .1, .035, .016, mat('#ffd86a', .25, .9), bev=.004) for b in (-.03, .035)]
    if not e: [cyl(X(1010 + k % 3 * 26, yb), yb - .06 + (k % 2) * .05, zt + .012 + (k // 3) * .018, .038, .016, mat('#ffd86a' if k != 4 else '#d8dce4', .25, .9), bev=.004) for k in range(8)]
    # plan du métro, affiche du Joker, banc
    y = d - .1; rect(1212, 112, 296, 216, y, .08, mat('#3a4a6a', .4, .4), .02); rect(1224, 124, 272, 192, y - .01, .04, mat('#fbfaf2', .5), .004); q = y - .025; P = lambda a, b: (X(a, q), q, Z(b, q))
    for c, pts in (('#f0a02a', ((1244, 224), (1330, 224), (1370, 210), (1478, 210))), ('#3aa85a', ((1262, 144), (1320, 200), (1346, 260), (1362, 304))), ('#3f7fe0', ((1466, 142), (1410, 190), (1380, 250), (1390, 300))), ('#f0d03a', ((1254, 282), (1330, 274), (1420, 282), (1482, 262)))): fil([P(*p) for p in pts], .017, mat(c, .5)); [cyl(*P(*p), .022, .014, mat('#ffffff', .4), rot=DEB, bev=.002) for p in pts]
    # coffre de chantier et ses mèches
    y = 6.5; x = X(1360, y); w = 300 * y / F; z1 = Z(596, y); O2 = mat('#f28a2a', .4, coat=.5, bump=.03); bloc(x, y + .3, z1 / 2 + .03, w, .6, z1 - .02, O2, .03); [bloc(x + s * (w / 2 - .1), y + .3, .02, .16, .5, .05, NOIR(), .01) for s in (-1, 1)]; bloc(x, y + .3, z1 + .05, w + .05, .66, .1, mat('#e07a1f', .4, coat=.5), .03)
    for i in range(9): px = 1218 + i * 32; prisme([(px, 640), (px + 16, 640), (px + 2, 664), (px - 14, 664)], y - .012, .03, NOIR(), .002)
    bloc(x, y - .02, Z(706, y), .34, .05, .18, mat('#3a4048', .4, .4), .02); bloc(x, y - .05, Z(706, y) + .02, .22, .012, .09, mat('#ff5a3a', .4, emi=2), .004); ho = mat('#d8b888', .95, bump=.5, ech=3)
    zc = z1 + .115; [fil([(x - .45, y + b, zc), (x - .2, y + b + .1, zc), (x + .05, y + b - .08, zc), (x + .3, y + b + .06, zc), (x + .5, y + b, zc)], .018, ho) for b in (.14, .42)]; [bille(x - .45, y + b, zc + .01, .035, mat('#d8322a', .5)) for b in (.14, .42)]
    # lampes, corbeille
    k = 6; [(rect(p - 110, 30, 220, 12, k, .16, mat('#fff6e0', .3, emi=5), .02), rect(p - 118, 18, 236, 14, k, .22, C2, .02)) for p in (900, 1360)]; y = 7.0; x = X(1562, y); cyl(x, y, .3, .16, .6, mat('#3a8a6a', .4, coat=.4), .19); tore(x, y, .6, .19, .02, LAITON())
    ciel('#a8b4d8', .4); [aire((X(p, 6), 5.6, 2.8), (X(p, 6), 6.2, 0), 1.2, 95, '#fff0d4') for p in (900, 1360)]; aire((-1.2, .6, 3.2), (-1.6, 7.5, 1.2), 2.4, 110, '#d8e2ff'); point((xc, 5.6, 2.3), 45, '#ffd9a0', .3)
def vide_toit(e):
    r = random.Random(6)
    for l, (dd, c, h0) in enumerate(((46, '#2e3470', 130), (34, '#282c60', 60), (25, '#22264e', 0))):    # ville éteinte
        x = -.62 * dd
        while x < .62 * dd:
            w = (1.6 + r.random() * 1.8) * dd / 25; h = (2.2 + r.random() * 5.2) * dd / 25; bloc(x + w / 2, dd, h / 2 - 4, w * .94, w, h + 8, mat(c, .8), .03, seg=1); m = mat('#5a64a8', .4, emi=.25)
            for i in range(int(w / .5)):
                for j in range(int(h / .62)): r.random() > .45 and bloc(x + .32 + i * .5, dd - w / 2 - .02, h - .4 - j * .62, .2, .04, .3, mat('#ffd890', .4, emi=2.4) if r.random() > .95 else m, 0)
            if r.random() > .72: bloc(x + w / 2, dd - w / 2 - .06, h * .7, w * .6, .06, .8, mat(r.choice(['#b06aff', '#ff6ab8', '#6ac0ff']), .3, emi=2.6), .02)
            x += w
    grille(lambda u, v: (-9 + 18 * u, 1.4 + 9.2 * v, 0), 2, 2, mat('#5c6484', .8, bump=.4, ech=.7)); [bloc(-8 + i * 1.6, 6, .002, .02, 9.4, .008, mat('#454c6a', .9), 0) for i in range(11)]; [bloc(0, 2.4 + j * 1.6, .002, 18, .02, .008, mat('#454c6a', .9), 0) for j in range(6)]
    y = 10.4; bloc(0, y, .3, 18, .3, .6, mat('#8088a8', .85, bump=.3), .04); bloc(0, y, .63, 18, .44, .08, mat('#9aa2c0', .8, bump=.2), .03); [barre((-8.5 + i * .85, y, .6), (-8.5 + i * .85, y, 1.15), .022, ACIER()) for i in range(21)]; [barre((-9, y, z), (9, y, z), .022, ACIER()) for z in (.9, 1.15)]
    # héliport
    ya, yb = PROF(700), PROF(835); yc = (ya + yb) / 2; J = mat('#ffd23a', .6, coat=.2); ra = 1.12; o = cyl(0, yc, .004, 1, .012, mat('#3f6a9a', .7), bev=0, v=96); o.scale = (ra, (ya - yb) / 2, 1); o = tore(0, yc, .012, 1, .045, J); o.scale = (ra, (ya - yb) / 2, .3); [bloc(s * .3, yc, .012, .14, 1.15, .01, mat('#fffaf0', .7), .004) for s in (-1, 1)]; bloc(0, yc, .012, .6, .2, .01, mat('#fffaf0', .7), .004)
    [(bille(ra * 1.12 * math.cos(a), yc + (ya - yb) / 2 * 1.12 * math.sin(a), .04, .045, mat('#7affc8', .3, emi=4))) for a in [i * math.tau / 12 for i in range(12)]]
    # tableau géant
    y = 9.0; [barre((X(p, y) , y + .3, 0), (X(p, y), y + .3, Z(300, y)), .1, mat('#4a5478', .4, .7)) for p in (560, 1040)]; [barre((X(p, y), y + 1.2, 0), (X(p, y), y + .3, Z(440, y)), .05, mat('#4a5478', .4, .7)) for p in (560, 1040)]; rect(352, 92, 896, 396, y, .4, mat('#6a3ac0', .35, .1, coat=.7), .1); rect(384, 124, 832, 332, y - .02, .05, mat('#0d0a20', .25, coat=.7), .02)
    n = 34; [bille(X(368 + i * 864 / n, y), y - .03, Z(b, y), .042, mat('#ffe08a' if i % 2 else '#ff8ad0', .3, emi=4)) for i in range(n + 1) for b in (108, 472)]; [bille(X(b, y), y - .03, Z(108 + j * 30.3, y), .042, mat('#ffe08a' if j % 2 else '#ff8ad0', .3, emi=4)) for j in range(1, 12) for b in (368, 1232)]; [rect(394 + k * 131, 326, 120, 108, y - .06, .06, mat('#241c4a', .3, coat=.6), .03) for k in range(6)]
    # édicule et porte de l'hélistation
    y = 6.2; bloc(X(1410, y), y + .3, .85, 330 * y / F, .5, 1.7, mat('#a8648a', .8, bump=.15), .03); bloc(X(1410, y), y + .28, 1.74, 350 * y / F, .62, .12, mat('#c87aa4', .7), .03); f = y + .03; rect(1284, 424, 232, 388, f, .1, mat('#3a4468', .4, .5), .03); rect(1300, 442, 200, 368, f - .03, .08, mat('#5aa0c8', .35, .3, coat=.5), .025); [rect(1318, q3, 164, 14, f - .05, .04, mat('#4688b0', .4, .3), .008) for q3 in (520, 700, 760)]
    rect(1346, 552, 108, 84, f - .1, .1, mat('#2a3050', .4, .3, coat=.4), .03); rect(1472, 640, 12, 56, f - .11, .08, ACIER(), .012); cyl(X(1400, f), f - .06, Z(438, f) + .05, .05, .06, mat('#ff5a4a', .3, emi=1), rot=DEB); [rect(1284 + i * 29, 800, 15, 12, f - .06, .04, J if i % 2 else NOIR(), .002) for i in range(8)]; cyl(X(1590, 6.6), 6.6, .9, .13, 1.8, mat('#8a94b8', .4, .6)); tour(X(1590, 6.6), 6.6, 1.8, [(.13, 0), (.22, .1), (.22, .14), (0, .24)], mat('#8a94b8', .4, .6))
    # longue-vue et parapet de gauche
    y = 6.6; x = X(230, y); fe = mat('#e8574a', .35, .2, coat=.7); cyl(x, y, .05, .2, .1, mat('#4a5478', .4, .6)); cyl(x, y, .42, .055, .75, mat('#4a5478', .4, .6)); g = groupe(lambda: (cyl(0, 0, 0, .13, .5, fe, .11, rot=(math.pi / 2, 0, 0)), cyl(0, .3, 0, .14, .1, LAITON(), rot=DEB), [cyl(s * .06, -.28, 0, .045, .1, NOIR(), rot=DEB) for s in (-1, 1)], bloc(0, 0, -.13, .1, .16, .1, fe, .02))); tourne(g, 0, 0, 0, 'X', .12); tourne(g, 0, 0, 0, 'Z', .5); bouge(g, x, y, .95)
    y = 5.6; x = X(70, y); bloc(x, y + .1, .2, .6, .4, .4, mat('#6a7498', .5, .4), .03); [bloc(x, y - .105, .12 + k * .055, .46, .01, .02, NOIR(), .002) for k in range(5)]; plante(X(1180, 7.4), 7.4, 0, .75, n=18, pot='#d8785a')
    ciel('#6a78d0', .6); aire((-2, 0, 5.4), (0, 8, 0), 4, 380, '#c8c0ff'); aire((0, 8.4, 2.6), (0, 6, 0), 2.6, 130, '#ffc0e0'); point((X(1400, 5.8), 5.5, 1.9), 26, '#ffd8a0', .1)
def joueur(c, p, ch, h, lampe=False, bonnet=None):        # petit personnage debout, pieds à l'origine
    P = mat(p, .5, sub=.2); H2 = mat(c, .7, bump=.1); [barre((s * .09, 0, .3), (s * .1, 0, .06), .062, mat('#3a4a72', .7)) for s in (-1, 1)]; [bille(s * .1, -.04, .045, 1, mat('#fffaf0', .5), (.07, .12, .05)) for s in (-1, 1)]; tour(0, 0, .26, [(0, 0), (.17, 0), (.19, .08), (.15, .3), (.08, .37), (0, .37)], H2); k = groupe(lambda: (bille(0, 0, 0, 1, P, (1, .95, .97)), [bille(s * .97, .05, -.05, .16, P) for s in (-1, 1)], bille(0, .16, .28, 1, mat(ch, .7, bump=.25), (1.04, .94, .92)), yeux(.95, .34, -.05, .2, h), sourire(.22, -.44, -.86, h if h != 'peur' else 'triste'), joues(.6, -.3, -.76), bonnet and (bille(0, .1, .45, 1, mat(bonnet, .85, bump=.3), (1.08, 1.02, .75)), tore(0, .05, .4, 1.0, .13, mat(bonnet, .85, bump=.3), (.12, 0, 0)), bille(0, .1, 1.25, .2, mat('#fffaf0', .9))))); grossit(k, .22); bouge(k, 0, 0, .82); CUR.extend(k)
    [fil([(s * .14, 0, .55), (s * .25, -.04, .44), (s * (.17 if lampe and s > 0 else .24), -.18 if lampe and s > 0 else -.04, .4 if lampe and s > 0 else .32)], .048, H2) for s in (-1, 1)]; [bille(s * (.17 if lampe and s > 0 else .24), -.2 if lampe and s > 0 else -.05, .4 if lampe and s > 0 else .28, .055, P) for s in (-1, 1)]
    if lampe: cyl(.17, -.27, .41, .035, .16, mat('#d8322a', .4), rot=DEB); cyl(.17, -.37, .41, .05, .06, mat('#ffe9a0', .3, emi=5), .06, rot=(math.pi / 2, 0, 0))
def vide_perso(e):
    def f():
        if e == 'joueurs': [(lambda g: (bouge(g, a, b, 0), CUR.extend(g)))(groupe(joueur, *k)) for a, b, k in ((-.62, .1, ('#e8574a', '#f0c8a4', '#6a3a1a', '', True)), (-.12, .2, ('#3f8fe0', '#9a6440', '#1a1a20', 'peur')), (.36, .05, ('#f0b03a', '#d79a6a', '#2a1a14', 'triste', False, '#5ac07a')), (.8, .25, ('#a86ae0', '#f3cdb0', '#d8a040', '')))]
        else:                                              # le Joker : fou aux deux grelots, collerette en pointes
            P = mat('#fff4ea', .4, sub=.2, coat=.3); A2, B2 = mat('#e8406a', .5, coat=.3), mat('#38a8e0', .5, coat=.3); bille(0, 0, 0, .8, P, (1, .92, .98)); g = groupe(lambda: (yeux(.77, .29, .06, .19, 'joie' if e == 'joker-rit' else '', iris='#7a3ad0'), sourire(.34, -.24, -.7, 'joie' if e == 'joker-rit' else ''), joues(.52, -.14, -.6, '#ff5a8a', .15))); CUR.extend(g); bille(0, -.8, -.05, .1, mat('#e8406a', .3, coat=1))
            for s, m in ((-1, A2), (1, B2)): meche([(s * .1, .1, .5), (s * .62, .1, .98), (s * 1.18, .08, .86), (s * 1.36, .05, .42)], .62, m); bille(s * 1.37, .04, .34, .15, LAITON())
            bille(-.36, .1, .42, 1, A2, (.5, .72, .5)); bille(.36, .1, .42, 1, B2, (.5, .72, .5)); tore(0, .0, .42, .73, .1, mat('#ffd23a', .4, .3, coat=.5), (-.2, 0, 0)); tour(0, 0, -1.7, [(0, 0), (.85, 0), (.78, .35), (.45, .85), (0, .95)], mat('#7a3ad0', .6)); [cone_s(math.sin(a) * .52, -.82 - .12 * math.cos(a) ** 2, -math.pi / 2 + a * .55, .44, .17, '#e8406a' if i % 2 else '#ffd23a') for i, a in enumerate([-1.5 + k * .5 for k in range(7)])]
            for s, m in ((-1, A2), (1, B2)): p = [(s * .6, .1, -1.05), (s * 1.05, -.2, -1.15), (s * 1.2, -.4, -.75)]; fil(p, .17, m); bille(*p[2], .2, mat('#fffaf0', .5))
    g = groupe(f); b = e == 'joueurs'; grossit(g, 1 if b else .42); bouge(g, 0, 6, Z(560, 6) if b else Z(410, 6)); ciel('#c0c8ff', .55); aire((-1.6, 3.4, 3.4), (0, 6, 1.4), 1.6, 80, '#fff0dc'); aire((2, 7.4, 2.6), (0, 6, 1.4), 1, 60, '#b8c0ff')

# ------------------------------------------------------------ L'Académie de Brumeval : potions, tour d'astronomie, bibliothèque
def fiole(x, y, z, k, c, g):                              # flacon de verre, liquide lumineux, bouchon de liège
    v, l = mat('#e6f4ff', .04, alpha=.22, coat=1), mat(c, .2, emi=1.3, sub=.1); P = ([(0, 0), (.1, 0), (.12, .04), (.12, .1), (.04, .2), (.035, .28), (.05, .3)], [(0, 0), (.07, 0), (.08, .03), (.08, .2), (.035, .25), (.035, .3), (.05, .31)], [(0, 0), (.13, 0), (.13, .02), (.035, .2), (.035, .28), (.05, .3)])[g % 3]; tour(x, y, z, [(a * k, b * k) for a, b in P], v); tour(x, y, z + .008 * k, [(0, 0)] + [(a * k * .9, b * k) for a, b in P[1:4 if g % 3 != 2 else 3]] + [(0, P[3 if g % 3 != 2 else 2][1] * k)], l); cyl(x, y, z + .32 * k, .038 * k, .07 * k, mat('#c89a62', .9, bump=.4), bev=.005)
def applique(px, py, d):                                  # bougeoir mural
    x, z = X(px, d), Z(py, d); g = LAITON(); cyl(x, d + .1, z - .1, .09, .04, g, rot=DEB); fil([(x, d + .08, z - .12), (x, d - .08, z - .2), (x, d - .16, z - .06)], .016, g); tour(x, d - .16, z - .06, [(0, 0), (.05, .01), (.085, .04), (.08, .045), (0, .03)], g); bougie(x, d - .16, z - .03, .2, .038, True, 22)
def magie_potions(e):
    paroi('#8d7ab0'); r = random.Random(2)
    # chaudron
    y = 5.75; x = 0; z0 = Z(560, y); R1 = 240 * y / F; fe = mat('#3a3d52', .35, .7, bump=.08, coat=.4); tour(x, y, .26, [(0, 0), (.3, .02), (.62, .12), (.86, .34), (R1 * 1.03, z0 - .42), (R1 * .97, z0 - .3), (R1 * 1.06, z0 - .26), (R1 * 1.06, z0 - .2), (R1 * .95, z0 - .2), (R1 * .9, z0 - .34)], fe, 72); cyl(x, y, z0 - .06, R1 * .94, .03, mat('#ffd85a' if e == 'fait' else '#5fe08a', .12, emi=.9, coat=1), bev=0, v=72)
    for s in (-1, 1): tore(s * R1 * 1.06, y - .1, z0 - .22, .13, .028, LAITON(), (math.pi / 2, 0, 0)); fil([(s * .55, y - .2, .35), (s * .68, y - .35, .12), (s * .62, y - .4, .0)], .06, fe)
    B = bois('#7a4a2c'); [barre((a, y - .55, .07), (b, y + .4, .16), .065, B) for a, b in ((-.5, .2), (.45, -.25), (-.05, .1))]; [pierre_ronde(math.cos(a) * .95, y + math.sin(a) * .62, .06, .1, i) for i, a in enumerate([k * math.tau / 13 for k in range(13)])]
    [bille((r.random() - .5) * .7, y - .4 + r.random() * .4, .05, .03 + r.random() * .03, mat('#ff6a1f', .6, emi=4)) for _ in range(22)]; point((0, y - .5, .22), 26, '#ff8a3a', .2); point((0, y, z0 + .3), 22, '#ffe08a' if e == 'fait' else '#7affa8', .3)
    # étagères de flacons
    y = 6.7; W2 = bois('#a0643a'); rect(1118, 118, 404, 444, y + .32, .06, bois('#6a4026'), .01); [rect(p, 112, 16, 456, y, .36, W2, .015) for p in (1112, 1512)]; [rect(1112, 226 + k * 104, 416, 13, y - .02, .38, W2, .01) for k in range(4)]; rect(1100, 98, 440, 20, y - .05, .42, W2, .02); C = ('#ff5a9a', '#4ae8c8', '#ffd84a', '#9a6aff', '#4aa8ff', '#ff8a3a', '#7aff7a')
    for j in range(4):
        for k in range(7): fiole(X(1156 + k * 54, y + .15), y + .15, Z(226 + j * 104, y + .15), .72 + r.random() * .28, C[(k * 3 + j * 2) % 7], k + j)
    [point((X(1320, y), y - .25, Z(150 + j * 104, y)), 5, c, .2) for j, c in enumerate(('#ff9ac8', '#a08aff', '#8affd8', '#ffd890'))]
    # table, boîte à baguette et baguette
    y = 6.2; x = X(268, y); zt = Z(690, y); bloc(x, y + .25, zt - .04, 440 * y / F, .62, .07, bois('#b87a4a'), .02); [barre((x + s * .74, y + q, 0), (x + s * .74, y + q, zt - .06), .045, W2) for s in (-1, 1) for q in (.05, .46)]; bo = bois('#8a3a3a'); L = 330 * y / F; bloc(x, y + .22, zt + .13, L, .34, .24, bo, .03); bloc(x, y + .22, zt + .29, L + .03, .37, .09, bois('#a84a44'), .04); [bloc(x + s * L * .36, y + .03, zt + .17, .07, .03, .34, LAITON(), .01) for s in (-1, 1)]; bloc(x, y + .03, zt + .22, .15, .04, .18, LAITON(), .02); cyl(x, y + .008, zt + .23, .022, .02, NOIR(), rot=DEB); [etoile3(x + a, y + .045, zt + .13, .045, LAITON()) for a in (-.26, .26)]
    y2 = 6.1; za = Z(545, y2); bloc(X(262, y2), y2 + .2, zt + .345, .5, .22, .04, velours('#6a3ac0'), .02); barre((X(140, y2), y2, Z(570, y2)), (X(390, y2), y2, Z(542, y2)), .02, bois('#e0b070')); [bille(X(140 + k * 14, y2), y2, Z(570 - k * 1.6, y2), .036 - k * .004, bois('#8a5230')) for k in range(4)]; [barre((X(p, y2), y2, Z(560, y2) - .03), (X(p, y2), y2 + .06, zt + .33), .012, LAITON()) for p in (185, 345)]
    # grimoire tombé, pots, champignons, bougies
    y = PROF(745); x = X(1312, y); g = groupe(lambda: (bloc(0, 0, .025, .92, .6, .05, mat('#7a3ab0', .6), .02), [grille(lambda u, v, s=s: (s * u * .43, -.27 + .54 * v, .055 + .07 * math.sin(math.pi * min(1, u * 1.15)) ** .7), 16, 2, mat('#fff4da', .8)) for s in (-1, 1)], [bloc(s * .22, -.14 + k * .075, .128 - abs(k - 1.5) * .001, .27, .012, .004, mat('#8a6a9a', .8), 0) for s in (-1, 1) for k in range(4)])); tourne(g, 0, 0, 0, 'Z', -.22); tourne(g, 0, 0, 0, 'X', .1); bouge(g, x, y, .04)
    for px, py, k, c in ((1486, 762, 1, '#ff7a9a'), (1530, 775, .75, '#ffd05a'), (560, 745, .8, '#8a7aff')): y = PROF(py); tour(X(px, y), y, 0, [(0, 0), (.05 * k, 0), (.04 * k, .16 * k)], mat('#fff4e0', .6, sub=.2)); tour(X(px, y), y, .13 * k, [(0, .02), (.16 * k, 0), (.13 * k, .09 * k), (0, .15 * k)], mat(c, .4, coat=.5, emi=.25)); [bille(X(px, y) + math.cos(a) * .1 * k, y - .07 * k + math.sin(a) * .03, .215 * k, .02 * k, mat('#ffffff', .5)) for a in (-2.4, -1.2, -.2)]
    applique(186, 330, 7.3); applique(1016, 330, 7.3)
    ciel('#5a4a90', .35); aire((-1.6, .6, 3.4), (0, 7, 1), 2.4, 125, '#d8b8ff'); aire((2.6, 2, 3.4), (2.4, 7, 1), 1.6, 60, '#ffd8b0')
def pierre_ronde(x, y, z, k, g): return bille(x, y, z, 1, pierre('#9a8ab0'), (k * (1 + g % 3 * .12), k, k * .8))
def etoile3(x, y, z, R, m):
    p = []; [p.append((math.cos(math.pi / 2 + i * math.pi / 5) * (R if i % 2 == 0 else R * .45), math.sin(math.pi / 2 + i * math.pi / 5) * (R if i % 2 == 0 else R * .45))) for i in range(10)]; o = prisme([(800 + (x + a) * F / y, 400 - (z + b - 1.5) * F / y) for a, b in p], y, .02, m, .004); return o
def magie_tour(e):
    P1, P2 = pierre('#7f86b8'), pierre('#969dcb'); arc = [(1310 + math.cos(a) * 170, 262 - math.sin(a) * 170) for a in [math.pi * i / 30 for i in range(31)]]; prisme([(-300, -60), (1900, -60), (1900, 760), (1480, 760), (1480, 262)] + arc[1:-1] + [(1140, 262), (1140, 620), (1480, 620), (1480, 760), (-300, 760)], MUR, .4, pierre('#5a6098', .4), 0); r = random.Random(7)
    for j in range(13):
        x = -120 - (j % 2) * 60
        while x < 1700:
            w = 96 + r.random() * 60; cx, cy = x + w / 2, 4 + j * 56 + 27; ins = 1108 - w / 2 < cx < 1512 + w / 2 and cy < 640 and (cy > 250 or math.hypot(cx - 1310, cy - 262) < 215 + w * .3)
            if not ins and math.hypot(cx - 330, cy - 400) > 160: rect(x + 1.5, 5.5 + j * 56, w - 3, 53, MUR - .05 - r.random() * .03, .12, pierre(teinte('#8088ba', r.choice([.84, .94, 1, 1.07]))), .025, 2)
            x += w
    for i in range(13): a0, a1 = math.pi * i / 13 + .01, math.pi * (i + 1) / 13 - .01; q = lambda a, R: (1310 + math.cos(a) * R, 262 - math.sin(a) * R); prisme([q(a0, 168), q(a1, 168), q(a1, 208), q((a0 + a1) / 2, 210), q(a0, 208)], MUR - .12, .5, P2, .02)
    [rect(p, 262 + k * 60, 40, 58, MUR - .12, .5, P2, .02) for p in (1102, 1478) for k in range(6)]; rect(1088, 618, 444, 24, MUR - .25, .7, P2, .03)
    plancher('#8a6a8a', .42); y = 5.9; o = cyl(0, 5.6, .006, 1.55, .014, mat('#4a3a9a', .95, bump=.3), bev=0, v=80); [tore(0, 5.6, .014, k, .014, mat('#ffd86a', .7)) for k in (1.45, 1.2)]; [(bille(math.cos(a) * 1.32, 5.6 + math.sin(a) * 1.32, .014, 1, mat('#ffe9a0', .7), (.05, .05, .006))) for a in [i * math.tau / 16 for i in range(16)]]
    # horloge : anneau de bois, cadran, chiffres
    y = MUR - .35; x, z = X(330, y), Z(400, y); k = y / F; cyl(x, y + .12, z, 206 * k, .3, bois('#8a5230'), rot=DEB, bev=.04, v=80); tore(x, y - .04, z, 200 * k, .06, LAITON(), DEB); cyl(x, y - .04, z, 182 * k, .02, mat('#fff4dc', .5, coat=.3, emi=.3), rot=DEB, bev=0, v=80)
    for i, t in enumerate(('XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI')): a = i * math.tau / 12; texte(t, x + math.sin(a) * 152 * k, y - .055, z + math.cos(a) * 152 * k, .15, mat('#4a2a6a', .5), ep=.004).data.bevel_depth = .001
    [bille(x + math.sin(a) * 200 * k, y - .1, z + math.cos(a) * 200 * k, .035, mat('#ff7aa8', .2, coat=1)) for a in [i * math.tau / 12 for i in range(12)]]; [(barre((x + a, y, z - 200 * k), (x + a, y, .5 + b), .012, LAITON()), tour(x + a, y, .22 + b, [(0, 0), (.06, .02), (.075, .1), (.06, .26), (.02, .3)], LAITON())) for a, b in ((-.28, .02), (.28, .2))]
    # table, cartes, télescope, globe, bougies
    y = 5.9; x = X(830, y); zt = Z(562, y); W2 = bois('#a5683c'); bloc(x, y + .35, zt - .04, 440 * y / F, .86, .08, W2, .025); [tour(x + s * .7, y + q, 0, [(0, 0), (.05, 0), (.07, .08), (.035, .16), (.05, .4), (.07, .55), (.04, zt - .1)], bois('#8a5230')) for s in (-1, 1) for q in (.05, .62)]; bloc(x, y + .3, zt - .14, 1.45, .6, .12, bois('#8a5230'), .015); N2 = mat('#2f3f9a', .7); J = mat('#ffe9a0', .5, emi=1.2)
    for i, (px, a) in enumerate(((676, .18), (815, -.08), (955, .12))):
        def carte(): bloc(0, 0, 0, .5, .4, .012, N2, .003); R3 = random.Random(i * 5 + 3); q = [((R3.random() - .5) * .38, (R3.random() - .5) * .28) for _ in range(6)]; [bille(u, v, .008, 1, J, (.016, .016, .005)) for u, v in q]; [barre((*q[n], .008), (*q[n + 1], .008), .0025, mat('#c8d0ff', .5, emi=.4)) for n in range(5)]; [barre((s * .25, -.2, .012), (s * .25, .2, .012), .018, mat('#fff4dc', .6)) for s in (-1, 1)]
        g = groupe(carte); tourne(g, 0, 0, 0, 'X', .3); tourne(g, 0, 0, 0, 'Z', a); bouge(g, X(px, y), y + .12, zt + .075)
    yb = 6.75; xb = X(812, yb); zb = Z(300, yb); [barre((xb, yb, zb - .25), (xb + a, yb + b, zt - .3), .025, W2) for a, b in ((-.34, -.1), (.34, -.1), (0, .3))]; la = LAITON(); g = groupe(lambda: (cyl(-.12, 0, 0, .13, .8, la, rot=(0, math.pi / 2, 0)), cyl(.42, 0, 0, .16, .5, mat('#5a4ac0', .3, .2, coat=.8), rot=(0, math.pi / 2, 0)), [tore(a, 0, 0, b, .022, la, (0, math.pi / 2, 0)) for a, b in ((.18, .165), (.66, .165), (-.5, .135), (-.2, .135))], cyl(.672, 0, 0, .145, .01, mat('#9ad8ff', .05, coat=1, emi=.3), rot=(0, math.pi / 2, 0)), cyl(-.62, 0, 0, .075, .22, NOIR(), rot=(0, math.pi / 2, 0)))); tourne(g, 0, 0, 0, 'Z', -.35); tourne(g, 0, 0, 0, 'Y', -.42); bouge(g, xb, yb, zb); bille(xb, yb, zb - .2, .07, la)
    y = 7.0; x = X(90, y); [livre(x - .3 + i * .1, y, 0, .09, .3, .42 + (i * 7 % 3) * .05, ('#e05a6a', '#4a8ae0', '#f0b84a', '#6ac08a', '#a06ae0')[i % 5]) for i in range(7)]; y = 6.9; x = X(1040, y); tour(x, y, 0, [(0, 0), (.16, 0), (.05, .08), (.04, .5)], bois('#8a5230')); bille(x, y, .78, .24, mat('#4a8ae0', .3, coat=.7)); [bille(x + a, y - .2, .78 + b, 1, mat('#6ac07a', .5), (q, .05, q * .8)) for a, b, q in ((-.07, .06, .1), (.1, -.05, .08), (.03, .15, .06))]; tore(x, y, .78, .28, .014, la, (0, .4, 1.57))
    applique(606, 250, 7.15); y = 6.0; [bougie(X(p, y), y + .55, zt, h, .034, True, 9) for p, h in ((648, .16), (1010, .22))]
    ciel('#6a78d8', .5); aire((-2.6, .8, 3.6), (0, 7, 1), 2.6, 175, '#c8c8ff'); aire((X(1310, 9), 9, 3.2), (.6, 5.5, .6), 1.6, 130, '#b8d0ff'); aire((1.8, 1.4, 2.8), (0, 6, 1), 1.5, 55, '#ffd0a0')
def magie_biblio(e):
    mur('#6b4a86'); plancher('#a8703f', .36); r = random.Random(5); W2, W3 = bois('#9a5c36'), bois('#7a4528')
    def rayon(x0, w, d, n, g):
        rr2 = random.Random(g); rect(x0, 96, w, 628, d + .34, .05, W3, .01); [rect(p, 90, 16, 634, d, .38, W2, .015) for p in (x0 - 4, x0 + w - 12)]; rect(x0 - 14, 72, w + 28, 26, d - .06, .46, W2, .03)
        for j in range(6):
            zy = 196 + j * 101; rect(x0, zy, w, 12, d - .01, .38, W2, .008); p = x0 + 18
            while p < x0 + w - 44:
                q = 17 + rr2.random() * 14; h = 56 + rr2.random() * 26
                if rr2.random() < .1: p += 34; continue
                livre(X(p + q / 2, d + .1), d + .2, Z(zy, d + .1) + .005, q * d / F * .94, .26, h * d / F, rr2.choice(['#e05a6a', '#4a8ae0', '#f0b84a', '#5ab88a', '#a06ae0', '#e88a4a', '#5ac8d8']), (.12 if rr2.random() < .08 else 0)); p += q
    rayon(80, 404, 6.95, 6, 3)
    [barre((X(p, 6.6), 6.35, 0), (X(p, 6.6), 6.75, 2.85), .024, bois('#d8a060')) for p in (392, 446)]; [barre((X(392, 6.6), 6.36 + .37 * k / 8, .3 + k * .31), (X(446, 6.6), 6.36 + .37 * k / 8, .3 + k * .31), .017, bois('#d8a060')) for k in range(8)]
    # miroir : verre sombre, cadre d'or et volutes
    d = 6.9; g = LAITON(); prisme([(1010, 700), (1010, 320)] + [(800 + math.cos(a) * 210, 320 - math.sin(a) * 180) for a in [math.pi * i / 24 for i in range(1, 24)]] + [(590, 320), (590, 700)], d, .06, mat('#2a2f78', .12, .3, coat=1, emi=.25), 0); pts = [(X(a, d), d - .04, Z(b, d)) for a, b in [(1022, 706), (1022, 520), (1022, 320)] + [(800 + math.cos(q) * 222, 320 - math.sin(q) * 192) for q in [math.pi * i / 10 for i in range(1, 10)]] + [(578, 320), (578, 520), (578, 706)]]; fil(pts, .085, g)
    rect(560, 690, 480, 40, d - .16, .36, g, .06); [bille(X(a, d), d - .1, Z(b, d), .06, mat(c, .1, coat=1, emi=.3)) for a, b, c in ((1022, 330, '#ff6a9a'), (578, 330, '#ff6a9a'), (1022, 520, '#6ad8ff'), (578, 520, '#6ad8ff'), (620, 710, '#8affb0'), (980, 710, '#8affb0'), (800, 710, '#ffd84a'))]
    for s in (-1, 1): [fil([(X(800 + s * a, d), d - .1, Z(b, d)) for a, b in q], .035, g) for q in (((236, 420), (258, 400), (262, 370), (244, 362), (240, 380)), ((236, 620), (262, 600), (264, 565), (246, 560), (242, 580)))]
    # grande porte et ses six runes
    d = 6.95; ar = lambda R, R2, n=20: [(1350 + math.cos(a) * R, 304 - math.sin(a) * R2) for a in [math.pi * i / n for i in range(n + 1)]]; prisme([(1504, 716)] + ar(154, 154) + [(1196, 716)], d + .05, .12, bois('#a5623a', 'z'), .02)
    for i in range(12): a0, a1 = math.pi * i / 12 + .012, math.pi * (i + 1) / 12 - .012; q = lambda a, R: (1350 + math.cos(a) * R, 304 - math.sin(a) * R); prisme([q(a0, 154), q(a1, 154), q(a1, 194), q((a0 + a1) / 2, 196), q(a0, 194)], d - .06, .3, pierre('#a89ac8'), .02)
    [rect(p, 304 + k * 69, 38, 67, d - .06, .3, pierre('#a89ac8'), .02) for p in (1157, 1505) for k in range(6)]; [rect(1196 + k * 51.4, 200, 3, 516, d + .035, .03, mat('#5a3018', .9), 0) for k in range(1, 6)]; rect(1346, 150, 8, 566, d + .02, .06, NOIR(), .004)
    for b in (430, 640): rect(1196, b, 308, 18, d + .01, .05, ACIER(), .01); [bille(X(1210 + k * 32, d), d, Z(b + 9, d), .025, LAITON()) for k in range(10)]
    for k in range(6): a = math.pi - (k + .5) * math.pi / 6; cyl(X(1350 + math.cos(a) * 108, d), d - .01, Z(304 - math.sin(a) * 108, d), .105, .07, mat('#4a3a9a', .3, .3, coat=.7), rot=DEB); tore(X(1350 + math.cos(a) * 108, d), d - .04, Z(304 - math.sin(a) * 108, d), .105, .015, g, DEB)
    for s in (-1, 1): tore(X(1350 + s * 34, d), d - .06, Z(530, d), .07, .016, g, DEB); bille(X(1350 + s * 34, d), d - .05, Z(512, d), .035, g)
    # tapis, piles de livres, bougies
    o = cyl(X(960, 5.8), 5.8, .006, 1, .014, mat('#c0446a', .95, bump=.3), bev=0, v=72); o.scale = (1.75, .85, 1); o = tore(X(960, 5.8), 5.8, .012, 1, .02, mat('#ffd86a', .7)); o.scale = (1.62, .74, .5)
    for px, y, n, g2 in ((548, 6.0, 5, 1), (1560, 6.2, 4, 7)):
        zz = 0
        for i in range(n): h = .07 + (i * 3 + g2) % 3 * .02; w = .42 - i * .03; b2 = groupe(lambda: (bloc(0, 0, h / 2, w, .3, h, mat(('#4a8ae0', '#e05a6a', '#f0b84a', '#5ab88a', '#a06ae0')[(i + g2) % 5], .5, coat=.2), .012), bloc(0, -.006, h / 2, w - .03, .3, h - .03, mat('#fff4da', .8), .002))); tourne(b2, 0, 0, 0, 'Z', (i * 7 % 5 - 2) * .1); bouge(b2, X(px, y), y, zz); CUR.extend(b2); zz += h
        bougie(X(px, y), y, zz, .16, .036, True, 12)
    applique(528, 250, 7.3); applique(1100, 250, 7.3); ciel('#7a5ab0', .4); aire((-1.4, .7, 3.5), (0, 7, 1), 2.4, 150, '#ffd8c0'); aire((2.4, 1.6, 3.2), (2.6, 7, 1.2), 1.6, 75, '#d8c0ff')
def chapeau(c, z=.62, k=1, pench=.25):                    # chapeau pointu mou, ruban et étoile
    m = mat(c, .8, bump=.15); q = groupe(lambda: (cyl(0, 0, 0, .95 * k, .07, m, bev=.03, v=48), meche([(0, 0, .0), (.02, 0, .55 * k), (.16 * k, 0, 1.0 * k), (.5 * k, 0, 1.18 * k)], .62 * k, m, 24), tore(0, 0, .1, .57 * k, .055, mat('#ffd23a', .5)), bille(.52 * k, 0, 1.16 * k, .1, LAITON()))); tourne(q, 0, 0, 0, 'X', -.16); tourne(q, 0, 0, 0, 'Y', pench * .4); bouge(q, 0, .06, z); CUR.extend(q)
def magie_perso(e):
    def f():
        n, _, h = e.partition('-')
        if n == 'crapaud':                                 # apprenti sorcier, cuillère en main
            v = mat('#7ac85a', .4, sub=.12, coat=.4, bump=.05); w = mat('#e6f4b0', .5, sub=.1); bille(0, 0, 0, 1, v, (.95, .8, .7)); bille(0, -.25, -.16, 1, w, (.78, .6, .48)); [bille(s * .48, -.18, .52, .3, v) for s in (-1, 1)]; g = groupe(lambda: ([oeil(s * .48, .56, .2, h, -.4, iris='#c8761a', s=s) for s in (-1, 1)], sourire(.42, -.02, -.86, h), joues(.68, -.08, -.62, '#ff8a8a', .13), [bille(s * .07, -.8, .2, .022, mat('#3a6a2a', .6)) for s in (-1, 1)])); CUR.extend(g); chapeau('#6a3ac0', .82, .72); tour(0, .05, -2.0, [(0, 0), (.95, 0), (.9, .5), (.6, 1.25), (0, 1.4)], mat('#6a3ac0', .8, bump=.15)); [bille(a, -.72 + abs(a) * .3, b, .05, mat('#ffd86a', .5, emi=.6)) for a, b in ((-.4, -1.1), (.35, -1.3), (.0, -1.0), (-.1, -1.6))]
            for s in (-1, 1): p = [(s * .6, -.1, -.85), (s * .85, -.5, -1.1), (s * .35, -.95, -.85)]; fil(p, .17, mat('#6a3ac0', .8)); bille(*p[2], .18, v)
            barre((.0, -1.0, -.4), (.2, -1.0, -1.75), .06, bois('#d8a060')); bille(-.02, -1.0, -.34, .11, bois('#d8a060'))
        elif n == 'hibou':
            b, w = mat('#9a6a4a', .8, bump=.35), mat('#fbe6c4', .8, bump=.3); bille(0, 0, -.55, 1, b, (.82, .72, .95)); bille(0, 0, .28, 1, b, (.86, .74, .66)); bille(0, -.3, -.7, 1, w, (.6, .48, .72)); [bille((i - (j % 2) * .5 - 1) * .3, -.74 - .0 * j, -.4 - j * .22, 1, mat('#c89468', .8), (.09, .05, .07)) for j in range(4) for i in range(3 + j % 2)]
            for s in (-1, 1): cyl(s * .33, -.58, .34, .36, .12, w, rot=(math.pi / 2, 0, s * .22), bev=.05, v=40); meche([(s * .5, -.1, .7), (s * .62, -.1, .95), (s * .72, -.12, 1.18)], .2, b)
            g = groupe(lambda: [oeil(s * .33, .34, .24, h, -.7, iris='#f0a01a', s=s) for s in (-1, 1)]); CUR.extend(g); [tore(s * .33, -.8, .34, .34, .03, LAITON(), DEB) for s in (-1, 1)]; fil([(-.06, -.86, .38), (0, -.88, .42), (.06, -.86, .38)], .025, LAITON()); bille(0, -.86, .12, 1, mat('#f0a83a', .4, coat=.5), (.1, .14, .15)); joues(.62, .02, -.66, '#ff9a8a', .1)
            for s in (-1, 1): bille(s * (1.05 if h else .8), .0, -.35 if h else -.55, 1, mat('#7a5038', .8, bump=.4), (.2, .45, .66), (0, s * (-.9 if h else .14), 0)); [bille(s * .28 + a, -.62, -1.47, 1, mat('#f0a83a', .4), (.06, .12, .06)) for a in (-.1, 0, .1)]
            q = groupe(lambda: (bloc(0, 0, 0, 1.15, 1.0, .06, mat('#3a3a9a', .7), .02), cyl(0, 0, -.12, .5, .2, mat('#3a3a9a', .7)), fil([(0, -.0, .04), (.55, -.35, .05), (.62, -.4, -.35)], .02, LAITON()), bille(.62, -.4, -.4, .07, LAITON()))); tourne(q, 0, 0, 0, 'Z', .6); tourne(q, 0, 0, 0, 'X', -.1); bouge(q, 0, .05, .98); CUR.extend(q)
        elif n == 'livre':                                 # grimoire volant
            for s in (-1, 1):
                a = groupe(lambda: (bloc(s * .62, 0, 0, 1.2, .1, 1.5, mat('#a03ac0', .5, coat=.3), .05), bloc(s * .6, -.12, 0, 1.08, .16, 1.36, mat('#fff4da', .8, bump=.1), .05), bloc(s * 1.12, .0, .62, .2, .14, .28, LAITON(), .03), bloc(s * 1.12, .0, -.62, .2, .14, .28, LAITON(), .03))); tourne(a, 0, 0, 0, 'Z', s * (.42 if h else .2)); CUR.extend(a)
            g = groupe(lambda: ([oeil(s * .5, .2, .23, h, -.3, iris='#7a3ac0', s=s) for s in (-1, 1)], joues(.82, -.14, -.42, '#ff8ab0', .12))); CUR.extend(g); sourire(.3, -.2, -.32, h, .035); fil([(0, -.22, -.6), (.1, -.35, -1.0), (0, -.35, -1.35)], .07, mat('#ff5a7a', .6))
        elif n == 'masque':                                # visage doré au sommet du miroir
            o = mat('#f0c050', .28, .75, coat=.6); bille(0, 0, 0, 1, o, (.95, .5, 1.02)); [meche([(math.cos(a) * .75, .1, math.sin(a) * .8), (math.cos(a) * 1.15, .1, math.sin(a) * 1.2), (math.cos(a + .25) * 1.45, .1, math.sin(a + .25) * 1.4)], .24, o) for a in [i * math.pi / 8 - .2 for i in range(10)]]; bille(0, -.5, -.02, 1, o, (.13, .16, .2)); [fil([(s * .56, -.42, .42), (s * .36, -.5, .52), (s * .16, -.52, .44)], .05, o) for s in (-1, 1)]; g = groupe(lambda: ([oeil(s * .36, .16, .18, h, -.42, iris='#3a6ac0', s=s) for s in (-1, 1)], sourire(.3, -.38, -.46, h), joues(.6, -.16, -.4, '#ff9a6a', .13))); CUR.extend(g)
        elif n == 'balai': L = bois('#b87a4a'); fil([(-1.7, 0, -.1), (-.6, 0, .08), (.5, 0, 0), (.85, 0, 0)], .07, L); [fil([(.75, 0, 0), (1.1, math.cos(a) * .24 * q, math.sin(a) * .24 * q), (1.72, math.cos(a) * .2 * q, math.sin(a) * .2 * q)], .045, mat(('#f0c060', '#e0a848')[i % 2], .8, bump=.2)) for q in (.4, 1) for i, a in enumerate([k * math.tau / 12 for k in range(12)])]; [tore(p, 0, 0, w, .035, mat('#e8406a', .5), (0, math.pi / 2, 0)) for p, w in ((.86, .14), (.96, .2))]; bille(-1.72, 0, -.1, .09, LAITON())
        elif n == 'roue': o = LAITON() if h != 'b' else mat('#e88a6a', .3, .7, coat=.4); cyl(0, 0, 0, 1.3, .16, o, rot=DEB, v=64); [bloc(math.cos(a) * 1.4, 0, math.sin(a) * 1.4, .3, .16, .26, o, .03).__setattr__('rotation_euler', (0, -a, 0)) for a in [i * math.tau / 12 for i in range(12)]]; [cyl(math.cos(a) * .78, -.075, math.sin(a) * .78, .3, .03, mat('#7a4a20', .6), rot=DEB, bev=0) for a in [i * math.tau / 5 for i in range(5)]]; cyl(0, -.08, 0, .32, .12, o, rot=DEB); bille(0, -.15, 0, .12, mat('#ff6a9a', .1, coat=1))
        else: pa = mat('#fbe8bc', .8, bump=.12, ech=2); grille(lambda u, v: (-1.42 + 2.84 * u, -.06 - .07 * math.sin(v * 7) , -.62 + 1.24 * v), 20, 20, pa); [(barre((-1.5, -.08, s * .68), (1.5, -.08, s * .68), .12, pa), [bille(q * 1.62, -.08, s * .68, .1, mat('#e8406a', .3, coat=.8)) for q in (-1, 1)]) for s in (-1, 1)]; [bloc(-.1 * (k % 2), -.15, -.12 - k * .15, 1.9 - k * .3, .02, .035, mat('#a8804a', .8), .004) for k in range(3)]; cyl(1.05, -.16, -.4, .17, .06, mat('#d8324a', .4, coat=.4), rot=DEB)
    g = groupe(f); grossit(g, .42); bouge(g, 0, 6, Z(420, 6)); ciel('#cfd0ff', .55); aire((-1.6, 3.4, 3.4), (0, 6, 1.4), 1.6, 80, '#fff0dc'); aire((2, 7.4, 2.6), (0, 6, 1.4), 1, 60, '#c8b8ff')

# ------------------------------------------------------------ La Famille Corsetti : bar clandestin, bureau du parrain, entrepôt
def bouteille(x, y, z, k, c, g):
    P = ([(0, 0), (.085, 0), (.09, .02), (.09, .27), (.03, .36), (.03, .47), (.036, .48), (0, .48)], [(0, 0), (.1, 0), (.11, .04), (.1, .2), (.035, .3), (.03, .42), (0, .43)], [(0, 0), (.075, 0), (.08, .02), (.075, .33), (.026, .42), (.026, .52), (0, .52)])[g % 3]; tour(x, y, z, [(a * k, b * k) for a, b in P], mat(c, .08, coat=1, sub=.15), 28); cyl(x, y, z + P[-1][1] * k, .032 * k, .06 * k, mat(('#d8b068', '#d8324a', '#f0c040')[g % 3], .5), bev=.005); cyl(x, y, z + .14 * k, .093 * k if g % 3 != 1 else .112 * k, .11 * k, mat('#fff4dc', .7), bev=.003, v=28)
def carte_jeu(x, y, z, a, s=None, c='#d8324a', k=1):      # carte posée à plat, face ou dos
    def f():
        bloc(0, 0, 0, .15 * k, .21 * k, .006, mat('#fffaf0', .5, coat=.4), .003)
        if s: t = texte(s, 0, 0, .004, .1 * k, mat(c, .5), ep=.001); t.rotation_euler = (0, 0, 0); t.data.bevel_depth = .0004
        else: bloc(0, 0, .004, .12 * k, .18 * k, .002, mat('#3a5ac0', .5), .001)
    g = groupe(f); tourne(g, 0, 0, 0, 'Z', a); bouge(g, x, y, z); CUR.extend(g)
def jetons(x, y, z, n, c): [cyl(x + (i * 7 % 3 - 1) * .004, y, z + .011 + i * .021, .055, .018, mat(c if i % 2 == 0 else teinte(c, .8), .4, coat=.4), bev=.004, v=24) for i in range(n)]
def abat(px, haut, py, d, c, r=.3):                       # suspension
    x, z = X(px, d), Z(py, d); barre((x, d, z), (x, d, 4.2), .009, NOIR()); tour(x, d, z - .02, [(r, 0), (r * .96, .03), (r * .42, .2), (.05, .27), (.03, .33), (0, .33)], mat(c, .35, coat=.6)); tour(x, d, z - .015, [(r * .95, 0), (r * .4, .18), (0, .2)], mat('#fff4d8', .5, emi=.7)); bille(x, d, z + .02, .06, mat('#fff0c0', .3, emi=7)); point((x, d, z - .1), 62, '#ffc47a', .12)
def corse_bar(e):
    mur('#8a3f3a'); plancher('#9a5f3a', .34); lambris('#7a4028', 440, trous=((40, 330),)); r = random.Random(3); [rect(p, -60, 26, 560, MUR - .008, .02, mat('#9c4c44', .85), 0) for p in range(-60, 1700, 88)]; W2, W3, g = bois('#9a5530'), bois('#6e3a22'), LAITON()
    y = 7.1; rect(376, 112, 848, 292, y + .3, .04, mat('#c8e0e8', .06, .6, coat=1), 0); [rect(p, 96, 24, 320, y, .36, W2, .02) for p in (364, 1212)]; rect(346, 74, 908, 30, y - .05, .44, W2, .04); prisme([(560, 76), (620, 44), (800, 20), (980, 44), (1040, 76)], y - .02, .2, W3, .03); cyl(X(800, y), y - .05, Z(52, y), .1, .05, g, rot=DEB); [rect(376, 248 + k * 118, 848, 14, y, .34, W2, .012) for k in range(2)]
    C = ('#c8761a', '#3a8a4a', '#b8323a', '#e8b84a', '#4a7ac8', '#8a4ab0')
    for j in range(2):
        for k in range(16): r.random() > .1 and bouteille(X(410 + k * 52, y + .14), y + .14, Z(248 + j * 118, y + .14), .86 + r.random() * .16, C[(k * 5 + j * 3) % 6], k + j)
    [point((X(p, y), y - .2, Z(130 + j * 118, y)), 8, '#ffd8a0', .2) for j in range(2) for p in (560, 1040)]
    # comptoir : dessus vu, façade à panneaux, repose-pieds, tireuse, verres
    y = 6.55; x0, x1 = X(376, y), X(1224, y); zc = Z(438, y); bloc((x0 + x1) / 2, y + .15, zc, x1 - x0 + .1, .5, .07, bois('#b8683a'), .025); bloc((x0 + x1) / 2, y + .18, zc / 2, x1 - x0, .38, zc - .05, W3, .01); [bloc(x0 + .28 + i * .5, y - .02, zc * .52, .4, .04, zc * .62, W2, .025) for i in range(7)]; barre((x0, y - .16, .2), (x1, y - .16, .2), .025, g)
    for a in (430, 470, 1140, 1180): x = X(a, y); tour(x, y + .1, zc + .035, [(0, 0), (.05, 0), (.012, .015), (.01, .09), (.06, .12), (.075, .2), (.07, .2), (0, .13)], mat('#eaf6ff', .04, alpha=.35, coat=1), 24)
    x = X(1080, y); cyl(x, y + .1, zc + .14, .03, .26, g); cyl(x, y + .02, zc + .27, .035, .22, g, rot=DEB); [barre((x + a, y - .02, zc + .28), (x + a, y - .02, zc + .4), .012, W3) for a in (-.05, .05)]
    [abat(p, 0, 104, 6.0, '#3a8a5a', .27) for p in (500, 800, 1100)]
    # table de poker et tabourets
    y = PROF(800) + .1; zt = Z(645, y); R1 = 1.12; o = cyl(0, y, zt - .03, 1, .1, bois('#a5602f'), bev=.04, v=72); o.scale = (R1, .62, 1); o = cyl(0, y, zt + .025, 1, .02, mat('#2f9a5a', .95, bump=.15), bev=0, v=72); o.scale = (R1 * .9, .53, 1); tour(0, y, 0, [(0, 0), (.42, 0), (.38, .06), (.1, .16), (.08, zt - .25), (.2, zt - .08), (0, zt - .08)], W3); z = zt + .04
    for (a, b, t), L in zip(((-.68, .02, .5), (.0, -.3, 0), (.7, .02, -.5)), ((('A', '#d8324a'), ('K', '#2a2a38'), ('9', '#d8324a')), (('Q', '#d8324a'), ('Q', '#2a2a38'), ('J', '#2a2a38')), (('7', '#2a2a38'), ('7', '#d8324a'), ('5', '#d8324a')))): [carte_jeu(a + (i - 1) * .17 * math.cos(t), y + b + (i - 1) * .17 * math.sin(t), z + i * .003, t - (i - 1) * .12, s, c) for i, (s, c) in enumerate(L)]
    [carte_jeu(-.05 + i * .004, y + .3, z + i * .005, .2) for i in range(6)]; [jetons(a, y + b, z - .005, n, c) for a, b, n, c in ((-.3, .06, 5, '#d8324a'), (-.17, .12, 7, '#3a6ad8'), (.24, .1, 4, '#f0c040'), (.37, .06, 6, '#3a3a4a'), (.1, .02, 3, '#d8324a'))]; bouteille(.62, y + .32, z, .7, '#c8761a', 1)
    for a, b in ((-1.45, .1), (1.45, .1)): x = a; cyl(x, y + b, .5, .19, .08, velours('#c0324a'), bev=.03); tore(x, y + b, .47, .19, .016, g); [barre((x + s * .08, y + b + q * .08, .46), (x + s * .18, y + b + q * .16, 0), .018, W3) for s in (-1, 1) for q in (-1, 1)]
    # téléphone mural
    d = MUR - .04; rect(1262, 268, 156, 236, d - .08, .14, bois('#8a4a2a'), .04); [cyl(X(p, d), d - .12, Z(300, d), .07, .05, g, rot=DEB) for p in (1306, 1374)]; x, z = X(1340, d), Z(392, d); cyl(x, d - .13, z, .2, .05, mat('#fff4dc', .4, coat=.5), rot=DEB, v=48); [cyl(x + math.cos(a) * .135, d - .16, z + math.sin(a) * .135, .032, .01, mat('#3a2a2a', .5), rot=DEB, bev=0, v=20) for a in [-.6 + k * .56 for k in range(10)]]; cyl(x, d - .16, z, .06, .03, g, rot=DEB); rect(1284, 456, 112, 34, d - .11, .06, bois('#6e3a22'), .012)
    xh = X(1244, d - .15); barre((xh, d - .15, Z(320, d)), (xh, d - .15, Z(420, d)), .034, NOIR()); [cyl(xh + .03, d - .17, Z(b, d), .06, .07, NOIR(), rot=(0, math.pi / 2, 0)) for b in (318, 422)]; barre((xh, d - .15, Z(334, d)), (X(1266, d), d - .06, Z(334, d)), .014, g); fil([(xh, d - .15, Z(428, d)), (xh + .02, d - .2, Z(500, d)), (x - .1, d - .14, Z(520, d)), (x, d - .1, Z(500, d))], .01, NOIR())
    # porte et mot glissé dessous
    d = MUR - .06; rect(40, 268, 280, 460, d, .1, W3, .02); rect(62, 292, 236, 430, d - .04, .1, W2, .015); [rect(86, b, 188, h, d - .06, .05, bois('#b0683c'), .025) for b, h in ((316, 150), (490, 90), (604, 96))]; rect(140, 366, 80, 34, d - .09, .06, mat('#3a2a2a', .5), .012); bille(X(282, d), d - .12, Z(560, d), .045, g)
    y = 6.7; g2 = groupe(lambda: (bloc(0, 0, 0, .44, .26, .01, mat('#fff6e0', .8), .003), [bloc(-.02 * i, .07 - i * .05, .007, .32 - i * .05, .014, .002, mat('#5a4a8a', .8), 0) for i in range(4)])); tourne(g2, 0, 0, 0, 'Z', -.2); bouge(g2, X(196, y), y, .02 if e else -9)
    y = PROF(745); g2 = groupe(lambda: (relief(bloc(0, 0, .035, .7, .46, .05, mat('#f0e8d4', .85, bump=.3), .02, .1), .018, 5), [bloc(-.2 + i % 2 * .32, .02 - i // 2 * .09, .064, .24, .05, .003, mat('#8a8490', .85), 0) for i in range(4)], bloc(-.02, .16, .064, .56, .06, .003, mat('#3a3440', .85), 0))); tourne(g2, 0, 0, 0, 'Z', .3); bouge(g2, X(1460, y), y, .02); plante(X(1560, 6.6), 6.6, 0, .95, n=20, pot='#c8a040')
    ciel('#8a5a50', .4); aire((-1.2, .6, 3.4), (0, 6.8, 1), 2.6, 130, '#ffd8b0'); aire((2.2, 1.4, 3.2), (2.6, 7, 1), 1.6, 45, '#ffc8c0')
def corse_bureau(e):
    mur('#3f7a62'); plancher('#8a5234', .36); lambris('#7a4028', 520); [rect(p, -60, 6, 560, MUR - .008, .02, mat('#58967a', .8), 0) for p in range(-40, 1700, 62)]; g, W2, W3 = LAITON(), bois('#8a4a2a'), bois('#643420')
    o = cyl(.1, 5.7, .006, 1, .014, mat('#a8323e', .95, bump=.35), bev=0, v=80); o.scale = (2.3, 1.0, 1); [setattr(tore(.1, 5.7, .012, 1, .018, mat('#f0c860', .7)), 'scale', q) for q in ((2.12, .88, .5), (1.8, .7, .5))]
    # carte de Montréal en relief
    d = MUR - .06; rect(76, 116, 428, 388, d, .1, bois('#a5602f'), .04); rect(98, 138, 384, 344, d - .02, .06, mat('#9ad0e8', .6), .004); f = d - .05; prisme([(128, 380), (150, 300), (196, 236), (260, 196), (330, 176), (396, 190), (438, 232), (452, 296), (420, 352), (360, 392), (290, 412), (200, 420), (150, 412)], f, .05, mat('#f6e4b4', .8), .012); prisme([(236, 300), (262, 262), (306, 256), (336, 284), (320, 322), (270, 332)], f - .035, .05, mat('#8ac878', .8), .03)
    [barre((X(a, f), f - .006, Z(b, f)), (X(u, f), f - .006, Z(v, f)), .007, mat('#d8b070', .8)) for a, b, u, v in ((170, 280, 440, 300), (160, 350, 430, 340), (220, 220, 250, 416), (350, 182, 350, 392), (400, 194, 396, 368), (200, 250, 430, 240))]; [barre((X(a, f), f + .0, Z(b, f)), (X(u, f), f, Z(v, f)), .018, mat('#d8624a', .5)) for a, b, u, v in ((400, 360, 440, 440), (250, 410, 262, 470))]
    [(cyl(X(a, f), f - .07, Z(b, f), .008, .1, ACIER(), rot=DEB, bev=0), bille(X(a, f), f - .14, Z(b, f), .045, mat(c, .2, coat=1))) for a, b, c in ((190, 316, '#e8324a'), (324, 220, '#3a6ae8'), (412, 262, '#3ab86a'), (300, 372, '#f0b030'))]; [bille(X(a, d), d - .06, Z(b, d), .03, g) for a in (92, 488) for b in (132, 488)]
    # portrait encadré du parrain : un cigare et un chapeau
    rect(612, 116, 276, 262, d, .1, g, .05); rect(640, 144, 220, 206, d - .03, .05, mat('#5a3a6a', .7), .004); f = d - .06; bille(X(750, f), f, Z(324, f), 1, mat('#2f3040', .8), (.3, .05, .1)); bille(X(750, f), f - .02, Z(268, f), 1, mat('#f0c4a0', .6), (.17, .06, .2)); bloc(X(750, f), f - .03, Z(226, f), .52, .08, .035, NOIR(), .015); bloc(X(750, f), f - .02, Z(204, f), .32, .07, .17, NOIR(), .04); bloc(X(750, f), f - .05, Z(219, f), .325, .07, .035, mat('#d8324a', .6), .005); [bille(X(750 + s * 16, f), f - .08, Z(264, f), .02, NOIR()) for s in (-1, 1)]; [meche([(X(750, f), f - .09, Z(286, f)), (X(750 + s * 16, f), f - .09, Z(284, f)), (X(750 + s * 34, f), f - .07, Z(276, f))], .035, NOIR()) for s in (-1, 1)]; bloc(X(750, f), f - .07, Z(312, f), .1, .03, .06, mat('#d8324a', .5), .02); aire((X(750, 7), 6.9, 3.0), (X(750, 7.4), 7.4, 2.2), .4, 14, '#ffd8a0')
    # bureau, livre de comptes, téléphone, lampe de banquier, bougie, loupe
    y = 6.0; x = X(800, y); zt = Z(556, y); L = 540 * y / F; bloc(x, y + .38, zt - .035, L, .92, .08, bois('#a5602f'), .03); bloc(x, y + .37, zt + .008, L * .55, .6, .008, mat('#3a7a5a', .9), .003); [bloc(x + s * L * .36, y + .38, (zt - .08) / 2, L * .24, .8, zt - .1, W2, .02) for s in (-1, 1)]; bloc(x, y + .7, zt * .55, L * .5, .05, zt * .7, W3, .01)
    [(bloc(x + s * L * .36, y - .03, .16 + k * .235, L * .2, .03, .2, bois('#a5602f'), .015), bille(x + s * L * .36, y - .06, .16 + k * .235, .024, g)) for s in (-1, 1) for k in range(3)]
    q = groupe(lambda: (bloc(0, 0, .02, .98, .58, .04, mat('#a8323e', .6), .015), [grille(lambda u, v, s=s: (s * u * .46, -.26 + .52 * v, .042 + .06 * math.sin(math.pi * min(1, u * 1.15)) ** .7), 16, 2, mat('#fff6e0', .8)) for s in (-1, 1)], [bloc(s * .23, -.18 + k * .06, .107, .3, .01, .003, mat('#6a6a8a', .8), 0) for s in (-1, 1) for k in range(6)], bloc(.36, -.02, .108, .008, .44, .003, mat('#d8324a', .8), 0))); tourne(q, 0, 0, 0, 'X', .13); bouge(q, x, y + .3, zt + .03); bougie(X(612, y), y + .4, zt, .24, .04, True, 14); cyl(X(612, y), y + .4, zt + .012, .1, .02, g)
    xt = X(994, y); T2 = mat('#2c2c38', .2, coat=1); tour(xt, y + .35, zt, [(0, 0), (.17, 0), (.16, .05), (.06, .14), (.05, .2), (0, .2)], T2); barre((xt - .15, y + .35, zt + .25), (xt + .15, y + .35, zt + .25), .024, T2); [cyl(xt + s * .16, y + .35, zt + .22, .05, .07, T2, .035) for s in (-1, 1)]; cyl(xt, y + .22, zt + .09, .07, .02, g, rot=(1.0, 0, 0))
    q = groupe(lambda: (tore(0, 0, 0, .09, .014, g), cyl(0, 0, 0, .085, .008, mat('#cfe8ff', .03, alpha=.3, coat=1), bev=0), barre((.09, 0, 0), (.24, 0, 0), .016, W3))); tourne(q, 0, 0, 0, 'Z', -.6); bouge(q, X(676, y), y + .1, zt + .025)
    yl = 6.35; xl = X(1070, yl); bloc(xl, yl + .1, .4, .5, .42, .06, W2, .02); cyl(xl, yl + .1, .2, .04, .4, W2); cyl(xl, yl + .1, .02, .18, .04, W2); cyl(xl, yl + .1, .45, .1, .03, g); cyl(xl, yl + .1, .66, .016, .42, g); q = groupe(lambda: [cyl(0, 0, 0, .1, .44, mat('#2fa86a', .15, coat=1, emi=.4), rot=(0, math.pi / 2, 0), bev=.03)]); bouge(q, xl, yl + .06, .88); point((xl, yl - .02, .74), 16, '#ffe8a8', .08)
    # coffre-fort vide, porte ouverte vers nous
    d = 6.75; A2 = mat('#5a6a8a', .35, .6, coat=.4); rect(1136, 166, 348, 16, d, .7, A2, .02); rect(1136, 606, 348, 20, d, .7, A2, .02); [rect(p, 166, 18, 456, d, .7, A2, .02) for p in (1136, 1466)]; rect(1140, 170, 340, 450, d + .66, .04, mat('#3a4560', .5, .4), 0); [rect(1154, b, 312, 8, d + .06, .58, mat('#7a8aa8', .35, .7), .005) for b in (320, 466)]; [cyl(X(p, d), d + .1, Z(634, d), .06, .08, NOIR()) for p in (1160, 1460)]; bloc(X(1310, d), d + .3, Z(640, d) / 2, 350 * d / F, .7, Z(630, d), W3, .02)
    P = groupe(lambda: (bloc(.62, 0, 0, 1.24, .16, 1.88, mat('#6a7c9e', .35, .6, coat=.4), .04), bloc(.62, -.09, 0, 1.02, .04, 1.64, A2, .03), cyl(.62, -.14, .08, .2, .1, g, rot=DEB, v=48), cyl(.62, -.2, .08, .13, .05, NOIR(), rot=DEB), [barre((.62, -.16, -.42), (.62 + math.cos(a) * .19, -.16, -.42 + math.sin(a) * .19), .022, g) for a in (.5, 2.6, 4.7)], bille(.62, -.17, -.42, .05, g), [cyl(.1, -.08, b, .035, .3, g) for b in (-.6, .6)])); tourne(P, 0, 0, 0, 'Z', -1.05); bouge(P, X(1484, d), d - .02, Z(394, d)); CUR.extend(P)
    [cyl(X(p, 7.0), 7.0, Z(b, 7.0) + .012, .05, .014, mat('#f0c040', .25, .9), bev=.003) for p, b in ((1230, 602), (1256, 606), (1410, 604))]; bloc(X(1370, 7.0), 7.0, Z(464, 7.0) + .01, .3, .2, .008, mat('#f4ecd8', .8), .002)
    ciel('#5a7a6a', .4); aire((-1.4, .6, 3.4), (0, 6.8, 1), 2.6, 170, '#ffdcb0'); aire((2.0, 1.2, 3.4), (2.0, 7, 1), 1.8, 85, '#ffd0a8')
def corse_quai(e):
    d = MUR; r = random.Random(8); bloc(0, d + .12, 2, 15, .1, 5.2, mat('#3f6a80', .5, .4), 0); [barre((-7 + i * .125, d + .05, 0), (-7 + i * .125, d + .05, 4.6), .05, mat('#4f8098', .45, .5, bump=.05)) for i in range(113)]; [rect(-60, b, 1720, 22, d - .06, .12, mat('#35586c', .4, .6), .02) for b in (96, 452)]; [rect(p, -60, 30, 800, d - .12, .2, mat('#d8763a', .5, .4, coat=.3), .02) for p in (24, 1000, 1546)]; plancher('#8a7060', .5)
    [rect(p, 30, 170, 58, d - .04, .06, mat('#ffe0a0', .4, emi=1.4), .01) for p in (180, 420, 660)]; [rect(p + k * 42, 30, 6, 58, d - .06, .06, NOIR(), .004) for p in (180, 420, 660) for k in range(5)]
    W2, K = bois('#c8904e'), bois('#a8723a')
    def caisse(px, py, w, h, d, nom, c=None):               # caisse de bois, cadre et croisillon
        k = d / F; a = bois(c or '#d8a060'); rect(px, py, w, h, d, w * k * .8, a, .012); [rect(px + i * w / 5 + 1, py + 4, w / 5 - 2, h - 8, d - .012, .02, bois(teinte('#d8a060', .92 + (i * 7 % 3) * .06), 'z'), .006) for i in range(5)]; f = d - .04; [rect(px - 2, b, w + 4, 20, f, .05, K, .012) for b in (py - 2, py + h - 18)]; [rect(b, py, 20, h, f, .05, K, .012) for b in (px - 2, px + w - 18)]
        rect(px + 14, py + h / 2 - 21, w - 28, 42, f, .05, K, .012); texte(nom, X(px + w / 2, f), f - .012, Z(py + h / 2 + 1, f), (.15 if len(nom) < 6 else .115) * d / 6, mat('#fff0d0', .7), ep=.004).data.bevel_depth = .001; [cyl(X(a2, f), f - .005, Z(b, f), .012, .012, ACIER(), rot=DEB, bev=.003, v=10) for a2 in (px + 8, px + w - 8) for b in (py + 8, py + h - 8)]
    caisse(110, 512, 226, 190, 6.75, 'RHUM'); caisse(352, 548, 200, 152, 6.7, 'CAFÉ', '#c88a50'); caisse(566, 492, 236, 208, 6.75, 'SIROP'); caisse(206, 368, 184, 146, 6.9, 'THÉ', '#c88a50'); caisse(606, 372, 160, 122, 6.95, 'VIN'); caisse(822, 580, 168, 126, 6.6, 'FROMAGE', '#e0b070')
    tour(X(480, 5.6), 5.6, 0, [(0, 0), (.2, 0), (.26, .14), (.28, .3), (.26, .46), (.2, .6), (.18, .59), (0, .58)], bois('#b8703a', 'z')); [tore(X(480, 5.6), 5.6, z, q, .016, ACIER()) for z, q in ((.12, .255), (.46, .262))]; tour(X(900, 5.3), 5.3, 0, [(0, 0), (.24, .0), (.27, .1), (.2, .26), (.07, .32), (.1, .38), (0, .36)], mat('#d8b888', .95, bump=.5, ech=2)); tore(X(900, 5.3), 5.3, .32, .075, .016, mat('#d8324a', .7))
    # corde, crochet
    [barre((X(p, 7), 7, 4.4), (X(p, 7), 7, Z(250, 7)), .02, mat('#d8b888', .95, bump=.5)) for p in (880,)]; x, z = X(880, 7), Z(262, 7); bloc(x, 7, z, .14, .1, .16, mat('#e8a03a', .4, .3, coat=.4), .03); fil([(x, 7, z - .08), (x, 7, z - .2), (x + .1, 7, z - .3), (x + .02, 7, z - .4), (x - .1, 7, z - .33)], .03, ACIER())
    # tableau des alibis : liège, portraits, fil rouge
    d = MUR - .14; rect(1052, 112, 396, 336, d, .1, bois('#a5602f'), .035); rect(1072, 132, 356, 296, d - .012, .04, mat('#d8a868', .95, bump=.5, ech=3), .004); P = []
    for k, (c, ch, hat) in enumerate((('#f0c4a0', '#5a3018', '#3a4a8a'), ('#c88a5a', '#1a1a20', None), ('#f0d0b4', '#d88a3a', '#8a3a4a'), ('#9a6440', '#2a1a14', '#4a7a4a'), ('#f0c4a0', '#8a8a94', None))):
        cx, cy = 1142 + k % 3 * 108 + k // 3 * 54, 204 + k // 3 * 140; q = d - .04; m2 = d / F; g = groupe(lambda: (bloc(0, 0, 0, 84 * m2, .012, 108 * m2, mat('#fffaf0', .7), .003), bloc(0, -.008, .035, 70 * m2, .008, 78 * m2, mat(('#8ac0e0', '#f0b8a0', '#a8d8a0', '#f0d890', '#c8b0e8')[k], .8), .001), bille(0, -.015, -.07, 1, mat(('#e8574a', '#3f8fe0', '#5ab87a', '#a86ae0', '#f0a83a')[k], .8), (.1, .03, .065)), bille(0, -.03, .035, 1, mat(c, .6), (.066, .035, .075)), bille(0, -.022, .07, 1, mat(ch, .8), (.072, .035, .055)), hat and (bloc(0, -.035, .085, .18, .04, .016, mat(hat, .7), .006), bloc(0, -.03, .115, .11, .04, .055, mat(hat, .7), .015)), [bille(s * .024, -.066, .035, .009, NOIR()) for s in (-1, 1)])); tourne(g, 0, 0, 0, 'Y', (k * 5 % 3 - 1) * .06); bouge(g, X(cx, q), q, Z(cy, q)); CUR.extend(g); P.append((X(cx, q), q - .05, Z(cy - 48, q))); bille(*P[-1], .026, mat('#e8324a', .2, coat=1))
    [fil([P[a], ((P[a][0] + P[b][0]) / 2, P[a][1], (P[a][2] + P[b][2]) / 2 - .02), P[b]], .006, mat('#e8324a', .8)) for a, b in ((0, 3), (3, 2), (2, 4), (4, 1), (1, 0))]
    # porte de service
    d = MUR - .1; f = d - .03; rect(1232, 486, 276, 238, d, .16, mat('#2c4454', .5, .4), .02); S2 = mat('#e0a83a', .4, .3, coat=.4); rect(1250, 500, 240, 222, f, .12, mat('#4aa0a8', .4, .3, coat=.4), .03); [rect(1250 + i * 30, 704, 16, 16, f - .02, .04, S2, .002) for i in range(8)]; rect(1312, 588, 116, 78, f - .06, .08, mat('#22303e', .4, .4, coat=.4), .025); rect(1290, 512, 160, 44, f - .03, .05, mat('#fff4dc', .5), .012); texte('QUAI 7', X(1370, f), f - .04, Z(535, f), .13, mat('#d8432f', .5), ep=.004).data.bevel_depth = .001; barre((X(1466, f), f - .1, Z(600, f)), (X(1466, f), f - .1, Z(660, f)), .02, ACIER())
    y = 6.0; x = X(1160, y); tore(x, y, .1, .3, .05, mat('#d8b888', .95, bump=.6, ech=3)); tore(x, y, .19, .28, .05, mat('#e0c498', .95, bump=.6, ech=3)); tore(x, y, .28, .25, .05, mat('#d8b888', .95, bump=.6, ech=3))
    ciel('#5a7a94', .45); point((X(700, 6), 5.9, 2.45), 190, '#ffd89a', .15); aire((-1.4, .6, 3.4), (0, 6.8, .8), 2.6, 110, '#cfe0ff'); aire((2.4, 1.2, 3.4), (2.6, 7, 1), 1.8, 75, '#ffd8b0')
def corse_perso(e):
    def f():
        n, _, h = e.partition('-')
        if n == 'chat':                                    # le chat du bar, borsalino et nœud papillon
            b, w = mat('#5a5470', .75, bump=.25), mat('#f4ece4', .8, bump=.2); bille(0, .1, -.95, 1, b, (.72, .6, .75)); bille(0, -.32, -1.0, 1, w, (.42, .3, .55)); bille(0, -.05, .15, 1, b, (.8, .7, .68)); [bille(s * .54, 0, .72, 1, b, (.24, .16, .36), (0, s * .4, 0)) for s in (-1, 1)]; [bille(s * .16, -.68, -.06, 1, w, (.21, .16, .16)) for s in (-1, 1)]; bille(0, -.82, .05, 1, mat('#ff8aa0', .4), (.07, .05, .05)); k = groupe(lambda: ([oeil(s * .32, .28, .2, h, -.62, iris='#3ab86a', s=s) for s in (-1, 1)], sourire(.16, -.1, -.86, h, .022), joues(.55, -.02, -.52, '#ff9a9a', .1))); CUR.extend(k); [barre((s * .3, -.76, -.04 + a), (s * .82, -.7, -.04 + a * 2.6), .01, w) for s in (-1, 1) for a in (-.05, .03)]
            [bille(s * .22, -.62, -.52, 1, mat('#e8324a', .5, coat=.3), (.2, .09, .14), (0, s * .3, 0)) for s in (-1, 1)]; bille(0, -.68, -.52, .08, mat('#c0203a', .5)); [bille(s * .28, -.52, -1.6, 1, b, (.18, .26, .12)) for s in (-1, 1)]
            c = mat('#2f3040', .8, bump=.1); q = groupe(lambda: (cyl(0, 0, 0, .78, .06, c, bev=.03, v=48), tour(0, 0, .02, [(.5, 0), (.48, .22), (.42, .42), (.2, .36), (0, .34)], c, 48), tore(0, 0, .09, .5, .05, mat('#e8324a', .6)))); tourne(q, 0, 0, 0, 'Y', .2); bouge(q, .06, -.05, .66); CUR.extend(q)
        elif n == 'souris':
            b, w = mat('#b0a0b4', .75, bump=.2), mat('#ffd0cc', .6, sub=.2); bille(0, 0, -.8, 1, b, (.6, .55, .7)); bille(0, -.3, -.85, 1, mat('#f8f0ec', .8), (.4, .3, .5)); bille(0, -.05, .1, 1, b, (.72, .66, .62)); [(cyl(s * .66, .05, .66, .42, .14, b, rot=DEB, bev=.06, v=40), cyl(s * .66, -.04, .66, .3, .06, w, rot=DEB, bev=.02, v=40)) for s in (-1, 1)]; bille(0, -.62, -.02, 1, b, (.26, .3, .2)); bille(0, -.93, .04, .08, mat('#ff7a90', .3, coat=.6)); k = groupe(lambda: ([oeil(s * .28, .26, .18, h, -.58, iris='#5a3018', s=s) for s in (-1, 1)], sourire(.2, -.2, -.82, h, .024), joues(.48, -.06, -.5, '#ff9a9a', .1))); CUR.extend(k); [fil([(s * .5, -.1, -.55), (s * .66, -.5, -.75), (s * .34, -.82, -.7)], .1, b) for s in (-1, 1)]; [bille(s * .34, -.84, -.7, .11, w) for s in (-1, 1)]; cyl(0, -.88, -.72, .34, .09, mat('#f0c040', .22, .9), rot=DEB, bev=.02, v=48); texte('$', 0, -.935, -.72, .4, mat('#a8701a', .4, .6), ep=.01); [bille(s * .28, -.25, -1.45, 1, w, (.16, .28, .09)) for s in (-1, 1)]; fil([(.4, .3, -1.35), (.95, .3, -1.3), (1.25, .2, -.95), (1.15, .1, -.6)], .05, w)
        else:                                              # la mouette du port, casquette de docker
            w, b, o = mat('#fffaf4', .75, bump=.15), mat('#8a9ab4', .75, bump=.15), mat('#f5a02a', .35, coat=.6); bille(0, .05, -.75, 1, w, (.68, .72, .66)); bille(0, -.1, .1, 1, w, (.56, .54, .6)); [bille(s * (.68 if not h else .95), .1, -.68 if not h else -.4, 1, b, (.18, .55, .46), (0, s * (.1 if not h else -.9), 0)) for s in (-1, 1)]; k = groupe(lambda: ([oeil(s * .25, .2, .17, h, -.55, iris='#3a4a6a', s=s) for s in (-1, 1)], joues(.42, -.06, -.48, '#ff9a8a', .09))); CUR.extend(k); q = groupe(lambda: (cone_s(0, 0, 0, .55, .13, '#f5a02a'),)); tourne(q, 0, 0, 0, 'Z', -math.pi / 2); bouge(q, 0, -.68, -.02); CUR.extend(q); fil([(-.09, -.72, -.08), (0, -.84, -.12), (.09, -.72, -.08)], .02, NOIR()); [(barre((s * .2, 0, -1.35), (s * .2, 0, -1.68), .04, o), [barre((s * .2, 0, -1.7), (s * .2 + a, -.24, -1.72), .035, o) for a in (-.12, 0, .12)]) for s in (-1, 1)]
            c = mat('#4a6a9a', .85, bump=.2); bille(0, -.02, .56, 1, c, (.58, .56, .24)); bille(0, -.5, .5, 1, c, (.36, .26, .06)); bille(0, -.02, .8, .06, c); fil([(-.35, -.4, -.36), (0, -.6, -.46), (.35, -.4, -.36)], .11, mat('#e8324a', .85, bump=.2))
    g = groupe(f); grossit(g, .42); bouge(g, 0, 6, Z(420, 6)); ciel('#e0d4d0', .55); aire((-1.6, 3.4, 3.4), (0, 6, 1.4), 1.6, 80, '#fff0dc'); aire((2, 7.4, 2.6), (0, 6, 1.4), 1, 60, '#ffd8b8')

# ------------------------------------------------------------ L'Agora du temps : Athènes, salon des Lumières, grande bibliothèque
def marbre(c='#f4ead8'): return mat(c, .35, coat=.4, bump=.04)
def colonne(x, y, h, r, c='#f4ead8'):                     # colonne cannelée, base et chapiteau à volutes
    vs, fs, U = [], [], 80; m = marbre(c)
    for z, k in ((.2, 1), (h * .5, .96), (h - .22, .86)): vs += [(x + math.cos(i * math.tau / U) * r * k * (1 - .07 * abs(math.sin(i * math.pi * 16 / U)) ** .6), y + math.sin(i * math.tau / U) * r * k * (1 - .07 * abs(math.sin(i * math.pi * 16 / U)) ** .6), z) for i in range(U)]
    for j in range(2): fs += [(j * U + i, j * U + (i + 1) % U, (j + 1) * U + (i + 1) % U, (j + 1) * U + i) for i in range(U)]
    me = bpy.data.meshes.new('col'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('col', me); COL.objects.link(o); pose(o, m); bloc(x, y, .06, r * 2.7, r * 2.7, .12, m, .02); tore(x, y, .16, r * 1.08, r * .17, m); tour(x, y, h - .24, [(r * .86, 0), (r * .92, .03), (r * 1.2, .13), (0, .13)], m); bloc(x, y, h - .05, r * 2.7, r * 2.5, .1, m, .02); [cyl(x + s * r * 1.15, y, h - .15, r * .3, r * 2.3, m, rot=DEB) for s in (-1, 1)]
def cristal(k, c, R=1):                                   # solides de Platon
    m = mat(c, .05, coat=1, emi=.35); o = (objet(lambda b: bmesh.ops.create_cone(b, cap_ends=True, segments=3, radius1=R, radius2=0, depth=R * 1.4), (0, 0, 0)), objet(lambda b: bmesh.ops.create_cube(b, size=R * 1.3), (0, 0, 0)), objet(lambda b: bmesh.ops.create_icosphere(b, subdivisions=1, radius=R), (0, 0, 0)))[k]; q = o.modifiers.new('b', 'BEVEL'); q.width = .05; q.segments = 3; pose(o, m, False); return o
def philo_agora(e):
    r = random.Random(4); mb = marbre()
    [grille(lambda u, v, a=a: (-26 + 52 * u, 24 - a * 4, -.5 + v * (2.6 - a * .8 + 1.0 * math.sin(u * 8 + a * 2.2) + .4 * math.sin(u * 19))), 70, 1, mat(c, .95)) for a, c in enumerate(('#c8b0c8', '#b8c088', '#98b070'))]
    [(cyl(q, 14.8, .3, .05, .5, mat('#8a6a4a', .9)), bille(q, 14.8, 1.0 + s * .5, 1, mat(random.Random(i).choice(['#5a8a4a', '#6a9a52', '#4a7a44']), .9, bump=.4), (.24 * s, .24, .85 * s))) for i, (q, s) in enumerate([(-8.6, 1.2), (-7.6, .9), (-5.2, 1.1), (5.4, 1.1), (6.4, .8), (8.4, 1.25), (4.4, .8), (-6.4, .7)])]
    d = 15; [rect(540 - i * 8, 384 + i * 12, 520 + i * 16, 13, d - i * .3, 3, mb, .03) for i in range(3)]
    for k in range(8): x = X(584 + k * 61.7, d); z0, z1 = Z(384, d), Z(264, d); cyl(x, d + .3, (z0 + z1) / 2, .17, z1 - z0, mb, .145); bloc(x, d + .3, z1 - .05, .46, .46, .1, mb, .02); bloc(x, d + .3, z0 + .05, .46, .46, .1, mb, .02)
    rect(556, 240, 488, 26, d, 2.4, mb, .03); prisme([(546, 240), (800, 166), (1054, 240)], d - .1, 2.4, mb, .04); prisme([(600, 232), (800, 180), (1000, 232)], d - .16, .1, mat('#e08a6a', .8), .01); bille(X(800, d), d - .25, Z(214, d), .16, OR())
    bille(0, 15.5, -.42, 1, mat('#a4bc7c', .95), (8, 3.4, 1.9)); bloc(0, 8, -.14, 20, 15, .04, mat('#d8c4a0', .8), 0); sol = 1.6
    for j in range(16):
        for i in range(-9, 9): bloc(i * 1.05 + (j % 2) * .52 + .5, sol + j * .92, -.05, 1.03, .9, .1, mat(r.choice(['#f0e2c8', '#e8d8bc', '#f4e8d2', '#e4d0b4']), .45, coat=.25, bump=.08), .015, seg=2)
    [colonne(X(p, 7.2), 7.2, 3.6, .3) for p in (70, 1536)]; [colonne(X(p, 11), 11, 3.4, .28) for p in (300, 1310)]
    # gradins de Socrate, stèle de Platon
    y = 6.5; x = X(400, y); [bloc(x, y + .45 + k * .3, .13 + k * .24, 1.95 - k * .3, .9 - k * .28, .25, mb, .03) for k in range(2)]; plante(X(180, 6.9), 6.9, 0, .8, c=('#7a9a5a', '#8aac68', '#6a8a50'), pot='#d8784a'); y = 6.6; x = X(1290, y); bloc(x, y + .2, .05, .72, .6, .1, mb, .02); cyl(x, y + .2, .36, .2, .56, mb); bloc(x, y + .2, .68, .66, .56, .08, mb, .02)
    # pupitre et rouleau
    y = 6.1; x = X(790, y); zt = Z(706, y); bloc(x, y + .25, .05, .8, .6, .1, mb, .02); [bloc(x + s * .22, y + .25, .18, .16, .4, .24, mb, .03) for s in (-1, 1)]; bloc(x, y + .25, .36, 1.0, .62, .1, mb, .025); pa = mat('#fbe6b8', .8, bump=.12, ech=2); g = groupe(lambda: (grille(lambda u, v: (-.34 + .68 * u, -.2 + .4 * v, .03 + .03 * math.cos(u * 6.28)), 18, 2, pa), [bloc(-.02 * (k % 2), .1 - k * .065, .046, .4 - (k % 3) * .05, .014, .003, mat('#9a6a3a', .8), 0) for k in range(4)], [(cyl(s * .37, 0, .06, .058, .42, pa, rot=DEB), [bille(s * .37, q * .235, .06, .036, mat('#d8432f', .4, coat=.6)) for q in (-1, 1)]) for s in (-1, 1)])); tourne(g, 0, 0, 0, 'X', .55); bouge(g, x, y + .2, .56)
    # tonneau couché de Diogène
    y = PROF(735); x = X(1478, y); B = bois('#b8743a'); g = groupe(lambda: (tour(0, 0, -.5, [(.0, .06), (.3, .06), (.31, 0), (.36, 0), (.42, .3), (.44, .5), (.42, .7), (.36, 1.0), (0, 1.0)], B, 56), [tore(0, 0, z, q, .02, ACIER()) for z, q in ((-.36, .395), (-.12, .435), (.3, .41))], cyl(0, 0, -.42, .3, .02, mat('#4a2a18', .9), bev=0))); tourne(g, 0, 0, 0, 'X', -math.pi / 2); tourne(g, 0, 0, 0, 'Z', -.45); bouge(g, x, y + .3, .45); [prisme([(1478 + s * 60 - 24, 742), (1478 + s * 60 + 24, 742), (1478 + s * 60, 712)], y - .05, .2, B, .01) for s in (-1, 1)]
    if e: xl = X(1410, 5.9); cyl(xl, 5.9, .02, .08, .04, LAITON()); cyl(xl, 5.9, .13, .06, .18, mat('#ffd88a', .2, emi=4)); tour(xl, 5.9, .22, [(.08, 0), (.05, .05), (0, .08)], LAITON()); tore(xl, 5.9, .33, .05, .008, LAITON(), DEB); point((xl, 5.7, .2), 9, '#ffb860', .06)
    ciel('#ffe6c0', .75); aire((5, 9, 6.5), (0, 6.5, .5), 2.2, 900, '#ffdca0'); aire((-3, .4, 4.6), (0, 7, 1), 3.4, 260, '#ffe8d0')
def philo_salon(e):
    mur('#a8cfc4'); w, g = mat('#fbf4e6', .5, coat=.2), OR(); r = random.Random(2); W2 = bois('#c0824a')
    for j in range(16):
        for i in range(-14, 15): o = bloc(i * .5, 2 + j * .5, -.03, .11, .68, .06, bois(('#b87a45', '#a86a3a', '#c48a54')[(i + j) % 3]), .004, 0, 1); o.rotation_euler = (0, 0, .785 if (i + j) % 2 else -.785)
    bloc(0, 5, -.07, 15, 8, .05, bois('#8a5530'), 0); rect(-60, 600, 1720, 124, MUR - .05, .1, w, .02); rect(-60, 590, 1720, 14, MUR - .1, .16, w, .02); rect(-60, -40, 1720, 50, MUR - .14, .24, w, .04)
    cadre_rond(560, 60, 130, 500, 20, MUR - .02, .05, g, .022)
    cadre_rond(40, 60, 470, 500, 24, MUR - .02, .05, g, .024); cadre_rond(740, 60, 250, 500, 24, MUR - .02, .05, g, .024); cadre_rond(1030, 60, 520, 500, 24, MUR - .02, .05, g, .024)
    # tableau quadrillé de Descartes
    d = MUR - .08; rect(126, 122, 316, 262, d, .1, g, .045); rect(148, 144, 272, 218, d - .03, .06, mat('#fffaf0', .6), .003); f = d - .036; L = mat('#8ac0d8', .7); [rect(148 + k * 34 - 1, 144, 2, 218, f, .01, L, 0) for k in range(1, 8)]; [rect(148, 144 + k * 31 - 1, 272, 2, f, .01, L, 0) for k in range(1, 7)]; N = mat('#4a3a7a', .6); rect(180, 146, 5, 214, f - .01, .015, N, 0); rect(150, 328, 268, 5, f - .01, .015, N, 0); prisme([(182, 144), (174, 160), (191, 160)], f - .01, .015, N, 0); prisme([(420, 330), (404, 322), (404, 339)], f - .01, .015, N, 0)
    # haute fenêtre au centre
    rect(772, 96, 186, 420, MUR - .06, .1, w, .03); rect(788, 112, 154, 388, MUR - .1, .06, mat('#c8ecff', .15, emi=1.2), .004); [rect(862, 112, 7, 388, MUR - .13, .05, w, .005)] + [rect(788, 112 + k * 97, 154, 7, MUR - .13, .05, w, .005) for k in range(1, 4)]; vr = velours('#e07a8a')
    for s in (-1, 1): grille(lambda u, v, s=s: (X(865 + s * (72 + u * 58), 7.2), 7.2 + .05 * math.sin(u * 26), Z(596, 7.2) + (Z(80, 7.2) - Z(596, 7.2)) * v), 60, 2, vr); tore(X(865 + s * 104, 7.2), 7.15, Z(400, 7.2), .13, .025, g, (0, 0, 0))
    barre((X(720, 7.15), 7.15, Z(78, 7.15)), (X(1010, 7.15), 7.15, Z(78, 7.15)), .03, g); [bille(X(p, 7.15), 7.15, Z(78, 7.15), .06, g) for p in (720, 1010)]
    # lustre
    y = 5.6; x = 0; z = Z(108, y); barre((x, y, z), (x, y, 4), .015, g); tour(x, y, z - .16, [(0, 0), (.05, .03), (.03, .1), (.09, .16), (.04, .26), (0, .3)], g)
    for k in range(8): a = k * math.tau / 8 + .2; q = (x + math.cos(a) * .52, y + math.sin(a) * .4); fil([(x, y, z), (x + math.cos(a) * .3, y + math.sin(a) * .22, z - .1), (*q, z + .02)], .014, g); cyl(*q, z + .03, .045, .02, g); bougie(*q, z + .04, .11, .02, False); [bille(q[0], q[1], z - .05 - i * .045, .016, mat('#eaf8ff', .02, coat=1, emi=.3)) for i in range(2)]
    point((0, y - .1, z + .3), 60, '#ffe0a8', .3)
    # console et urne de Rousseau, guéridon et carnet, buste
    y = 6.7; x = X(1452, y); zt = Z(546, y); bloc(x, y + .2, zt - .03, .84, .46, .06, marbre('#f0b8b0'), .02); [meche([(x + s * .34, y + .05, zt - .06), (x + s * .42, y, zt * .55), (x + s * .26, y + .05, .22), (x + s * .36, y, 0)], .05, g) for s in (-1, 1)]; tour(x, y + .2, zt, [(0, 0), (.13, 0), (.1, .05), (.2, .16), (.22, .3), (.17, .4), (.19, .43), (0, .43)], mat('#4a7ac0', .2, coat=1)); tore(x, y + .2, zt + .3, .215, .015, g); bloc(x, y + .2, zt + .435, .15, .035, .01, NOIR(), 0); q = bloc(x + .02, y + .18, zt + .5, .1, .008, .14, mat('#fffaf0', .7), .002); q.rotation_euler = (0, .2, 0); texte('VOTE', x, y - .025, zt + .2, .1, mat('#fff0c0', .4), ep=.003).data.bevel_depth = .001
    y = 5.8; x = X(790, y); zt = Z(676, y); o = cyl(x, y + .2, zt - .03, .56, .06, W2, bev=.025, v=64); tour(x, y + .2, 0, [(0, .06), (.07, .08), (.05, .2), (.08, .3), (.05, zt - .06)], W2); [fil([(x, y + .2, .16), (x + math.cos(a) * .2, y + .2 + math.sin(a) * .2, .14), (x + math.cos(a) * .32, y + .2 + math.sin(a) * .32, .03)], .03, W2) for a in (-1.57, .5, 2.6)]
    q = groupe(lambda: (bloc(0, 0, .02, .74, .48, .04, mat('#c0445a', .6), .015), [grille(lambda u, v, s=s: (s * u * .345, -.215 + .43 * v, .042 + .05 * math.sin(math.pi * min(1, u * 1.15)) ** .7), 16, 2, mat('#fff6e0', .8)) for s in (-1, 1)], [bloc(s * .175, -.13 + k * .055, .098, .22, .009, .003, mat('#8a6a7a', .8), 0) for s in (-1, 1) for k in range(5)])); tourne(q, 0, 0, 0, 'X', .22); bouge(q, x - .04, y + .16, zt + .05); cyl(x + .42, y + .2, zt + .05, .05, .09, mat('#2a3a6a', .1, coat=1)); meche([(x + .42, y + .2, zt + .08), (x + .48, y + .2, zt + .28), (x + .6, y + .2, zt + .42)], .04, mat('#ffffff', .8))
    y = 6.9; x = X(560, y); cyl(x, y, .5, .15, 1.0, marbre('#f0b8b0')); bloc(x, y, 1.02, .4, .4, .06, w, .02); plante(x, y, 1.02, .62, pot='#4a7ac0'); ciel('#d8e8e4', .5); aire((X(865, 7), 6.7, 2.2), (.2, 3.5, .4), 1.1, 70, '#e8f6ff'); aire((-1.8, .6, 3.6), (0, 7, 1), 2.8, 190, '#ffe8cc')
def mur_arche(cx, cy, R, d, ep, m, n=30): return prisme([(-300, -80), (1900, -80), (1900, 760), (cx + R, 760)] + [(cx + math.cos(a) * R, cy - math.sin(a) * R) for a in [math.pi * i / n for i in range(n + 1)]] + [(cx - R, 760), (-300, 760)], d, ep, m, 0)
def philo_biblio(e):
    mur_arche(1350, 300, 150, MUR, .4, mat('#4a5a8a', .85, bump=.05)); plancher('#a8683a', .36); W2, W3, g = bois('#b0703e'), bois('#7a4528'), LAITON(); r = random.Random(9); d = 7.0; x0, x1 = 30, 1130; rect(x0, 96, x1 - x0, 628, d + .34, .05, W3, .01)
    for p in (30, 296, 562, 828, 1112): rect(p, 78, 18, 646, d - .04, .42, W2, .018)
    for j in range(6):
        zy = 194 + j * 101; rect(x0, zy, x1 - x0, 12, d - .01, .38, W2, .008); p = x0 + 24
        while p < x1 - 46:
            if any(abs(p - a) < 32 for a in (290, 556, 822)): p += 14; continue
            q = 17 + r.random() * 15; h = 54 + r.random() * 27
            if r.random() < .07: p += 36; continue
            livre(X(p + q / 2, d + .1), d + .2, Z(zy, d + .1) + .005, q * d / F * .94, .26, h * d / F, r.choice(['#d8584a', '#3f78c8', '#e8b04a', '#4aa07a', '#8a5ac0', '#e08a4a', '#4ab0c0', '#f0e0c0']), .12 if r.random() < .06 else 0); p += q
    rect(14, 52, 1132, 30, d - .1, .52, W2, .04); [bille(X(p, d), d - .1, Z(66, d), .035, g) for p in range(60, 1130, 95)]; barre((X(40, 6.75), 6.75, Z(146, 6.75)), (X(1120, 6.75), 6.75, Z(146, 6.75)), .016, g); [barre((X(p, 6.7), 6.35, 0), (X(p, 6.7), 6.75, Z(140, 6.7)), .024, bois('#e0aa68')) for p in (1022, 1078)]; [barre((X(1022, 6.7), 6.37 + .37 * k / 8, .3 + k * .29), (X(1078, 6.7), 6.37 + .37 * k / 8, .3 + k * .29), .017, bois('#e0aa68')) for k in range(8)]
    # table de Marx, lampe verte, feuilles
    y = 6.3; x = X(470, y); zt = Z(610, y); L = 330 * y / F; bloc(x, y + .25, zt - .03, L, .7, .07, W2, .02); [tour(x + s * (L / 2 - .1), y + q, 0, [(0, 0), (.04, 0), (.055, .08), (.03, .16), (.045, .5), (.035, zt - .06)], W3) for s in (-1, 1) for q in (0, .5)]; [(lambda b2: (tourne(b2, 0, 0, 0, 'Z', a), bouge(b2, x + u, y + v, zt + .008 + i * .004)))(groupe(lambda: (bloc(0, 0, 0, .24, .32, .006, mat('#fff8e8', .8), .001), [bloc(-.01 * k, .1 - k * .04, .004, .17 - (k % 2) * .04, .01, .002, mat('#6a6a8a', .8), 0) for k in range(6)]))) for i, (u, v, a) in enumerate(((.02, .1, .2), (.2, .14, -.15), (-.12, .2, .5)))]
    [bloc(x + .42, y + .3, zt + .04 + i * .07, .32 - i * .03, .24, .06, mat(c, .5, coat=.2), .012) for i, c in enumerate(('#d8584a', '#3f78c8', '#e8b04a'))]; xl = x - .32; cyl(xl, y + .4, zt + .015, .1, .03, g); cyl(xl, y + .4, zt + .16, .014, .3, g); cyl(xl, y + .4, zt + .33, .085, .36, mat('#2fa86a', .15, coat=1, emi=.5), rot=(0, math.pi / 2, 0), bev=.03); point((xl, y + .3, zt + .24), 13, '#ffe8a8', .06); cyl(x + .1, y - .02, zt + .04, .035, .07, mat('#2a2a3a', .1, coat=1))
    # globe terrestre
    y = 6.2; x, z = X(880, y), Z(500, y); R1 = 130 * y / F; bille(x, y, z, R1, mat('#4a98d8', .3, coat=.8)); C = mat('#7ac86a', .6, bump=.25)
    def terre(la, lo, a, b): la, lo = math.radians(la), math.radians(lo); n = Vector((math.sin(lo) * math.cos(la), -math.cos(lo) * math.cos(la), math.sin(la))); q = Vector((x, y, z)) + n * (R1 * .985); o = bille(q.x, q.y, q.z, 1, C, (a * R1, b * R1, .05)); o.rotation_euler = n.to_track_quat('Z', 'Y').to_euler()
    for t in ((48, -30, .34, .16), (42, -8, .2, .14), (52, 14, .3, .2), (40, 38, .26, .2), (26, 46, .17, .2), (10, -28, .27, .2), (-12, -18, .18, .32), (18, 28, .12, .12), (5, 54, .1, .14), (-26, 60, .2, .13), (60, 48, .3, .12)): terre(*t)
    q = [(x + math.cos(a) * R1 * 1.14, y, z + math.sin(a) * R1 * 1.14) for a in [math.radians(k) for k in range(-115, 76, 19)]]; fil(q, .03, g); bille(x + math.cos(1.3) * R1 * 1.14, y, z + math.sin(1.3) * R1 * 1.14, .05, g); tour(x, y, 0, [(0, 0), (.36, 0), (.34, .05), (.12, .1), (.06, .2), (.08, .26), (.04, z - R1 * 1.12)], W2)
    # porte du temps
    for i in range(12): a0, a1 = math.pi * i / 12 + .012, math.pi * (i + 1) / 12 - .012; q = lambda a, R: (1350 + math.cos(a) * R, 300 - math.sin(a) * R); prisme([q(a0, 148), q(a1, 148), q(a1, 190), q((a0 + a1) / 2, 192), q(a0, 190)], MUR - .12, .5, marbre('#f0dcb8'), .02)
    [rect(p, 300 + k * 70, 42, 68, MUR - .12, .5, marbre('#f0dcb8'), .02) for p in (1160, 1498) for k in range(6)]; rect(1150, 704, 400, 24, MUR - .4, .8, marbre('#e8d0a8'), .02); [cyl(X(1350 + math.cos(a) * 169, 7.3), 7.33, Z(300 - math.sin(a) * 169, 7.3), .06, .05, OR(), rot=DEB) for a in [math.pi * (k + .5) / 6 for k in range(6)]]; d = 6.9; cyl(X(1350, d), d, .35, .05, .7, g); cyl(X(1350, d), d, .02, .2, .04, g); rect(1296, 556, 108, 80, d - .04, .08, mat('#2a3050', .4, .3, coat=.5), .03); cadre_rond(1296, 556, 108, 80, 12, d - .05, .05, g, .018)
    o = cyl(X(1200, 5.9), 5.9, .006, 1, .014, mat('#3f5aa8', .95, bump=.3), bev=0, v=72); o.scale = (1.5, .6, 1); o = tore(X(1200, 5.9), 5.9, .012, 1, .02, mat('#ffd86a', .7)); o.scale = (1.38, .52, .5); ciel('#6a6a9a', .4); aire((-1.4, .6, 3.5), (0, 7, 1), 2.6, 165, '#ffdcb0'); aire((X(1350, 6.8), 6.7, 1.9), (.6, 4, .2), .9, 55, '#ffe0a0')
def philo_perso(e):
    def f():
        n, _, h = e.partition('-')
        if n.startswith('solide'): cristal(int(n[6]), ('#6ad8ff', '#ffc84a', '#c88aff')[int(n[6])], 1.1); tourne(CUR, 0, 0, 0, 'X', .5); tourne(CUR, 0, 0, 0, 'Z', .5); return
        S1 = {'socrate': ('#f0c4a0', '#fbf6ea', '#f4efe6'), 'platon': ('#d89a6a', '#5a8ae0', '#7a4a28'), 'descartes': ('#f0c8a8', '#3a3a52', '#4a2a1c'), 'rousseau': ('#f4d0b4', '#b8703f', '#f8f2e8'), 'marx': ('#e8b48c', '#3f4a6a', '#e8e6ea')}[n]; P = mat(S1[0], .5, sub=.2); R2 = mat(S1[1], .8, bump=.12); H2 = mat(S1[2], .85, bump=.35)
        # corps et tête, pieds en z = -1.75
        tour(0, 0, -1.68, [(0, 0), (.6, 0), (.64, .06), (.56, .5), (.42, .95), (.3, 1.12), (0, 1.14)], R2, 48); [bille(s * .24, -.22, -1.68, 1, P if n in ('socrate', 'platon') else mat('#3a2a2a', .3, coat=.6), (.16, .26, .1)) for s in (-1, 1)]; bille(0, 0, .02, 1, P, (.62, .58, .62)); [bille(s * .61, .04, -.02, .1, P) for s in (-1, 1)]; bille(0, -.6, -.06, 1, P, (.1, .12, .1)); q = groupe(lambda: ([oeil(s * .22, .1, .15, h, -.5, iris={'socrate': '#3a6ac0', 'platon': '#5a3018', 'descartes': '#5a3018', 'rousseau': '#3a8a5a', 'marx': '#5a3018'}[n], s=s) for s in (-1, 1)], joues(.38, -.12, -.46, '#ff8a6a', .1))); CUR.extend(q)
        [fil([(s * .14, -.53, .36), (s * .26, -.5, .4), (s * .36, -.44, .34)], .035, H2) for s in (-1, 1)]
        bras = {'socrate': ((-.86, -.42, -.35), (.5, -.62, -1.05)), 'platon': ((-.5, -.62, -1.05), (.92, -.4, -.4)), 'descartes': ((-.9, -.4, -.35), (.45, -.6, -1.05)), 'rousseau': ((-.45, -.6, -1.05), (.9, -.42, -.42)), 'marx': ((-.42, -.66, -1.0), (.42, -.66, -1.0))}[n]
        for s, b in zip((-1, 1), bras): m = ((s * .36 + b[0]) / 2 + s * .16, -.2, (-.68 + b[2]) / 2 - .16); fil([(s * .36, 0, -.68), m, b], .125, R2); bille(*b, .13, P)
        def barbe(L, w=1): [meche([(a * w, -.44 + abs(a) * .5, -.2 + abs(a) * .2), (a * w * 1.05, -.56 + abs(a) * .4, -.42), (a * w * .55, -.5 + abs(a) * .3, -.44 - L * (1 - abs(a) * .8))], .15, H2, 14) for a in (-.5, -.38, -.25, -.12, 0, .12, .25, .38, .5)]; [meche([(0, -.62, -.18), (s * .14, -.62, -.2), (s * .27, -.55, -.26)], .07, H2, 12) for s in (-1, 1)]
        if n == 'socrate': barbe(.42); [bille(math.cos(a) * .58, .12 + abs(math.sin(a)) * .3, .1 + (i % 2) * .12, .17, H2) for i, a in enumerate([-.1 + k * .55 for k in range(7)])]; [bille(s * .52, .1, .2, .16, H2) for s in (-1, 1)]; fil([(-.42, -.2, -.62), (0, -.42, -.9), (.5, -.35, -1.35), (.5, .1, -1.5)], .1, mat('#e8d8b8', .85, bump=.1)); barre((-.86, -.46, -1.72), (-.86, -.46, .2), .035, bois('#b87a45')); bille(-.86, -.46, .22, .06, bois('#b87a45'))
        elif n == 'platon': barbe(.32); [bille(math.cos(a) * .5, .1 + math.sin(a) * .42, .42, .2, H2) for a in [k * .63 for k in range(10)]]; bille(0, .15, .42, 1, H2, (.5, .45, .3)); [bille(s * .55, .12, z2, .17, H2) for s in (-1, 1) for z2 in (.0, .22)]; tore(0, .02, .36, .56, .035, OR(), (.2, 0, 0)); fil([(-.42, -.2, -.62), (0, -.42, -.9), (.5, -.35, -1.35), (.5, .1, -1.5)], .1, mat('#fbf0d8', .85, bump=.1))
        elif n == 'descartes': bille(0, .12, .16, 1, H2, (.68, .6, .58)); [meche([(s * .56, 0, .3), (s * .7, -.05, -.2), (s * .62, -.12, -.72)], .19, H2) for s in (-1, 1)]; [meche([(0, -.5, .56), (s * .3, -.5, .5), (s * .56, -.25, .2)], .16, H2) for s in (-1, 1)]; [meche([(0, -.64, -.19), (s * .13, -.64, -.2), (s * .25, -.58, -.13)], .05, H2, 12) for s in (-1, 1)]; meche([(0, -.56, -.36), (0, -.58, -.46), (0, -.56, -.56)], .06, H2, 12); sourire(.12, -.27, -.6, '', .02); bloc(0, -.3, -.66, .86, .34, .06, mat('#fffaf0', .7), .03); barre((-.9, -.5, -.35), (-1.12, -.62, .12), .03, mat('#fff8e8', .6)); [bille(0, -.5 - k * .035, -.9 - k * .2, .035, OR()) for k in range(3)]
        elif n == 'rousseau': bille(0, .1, .3, 1, H2, (.62, .54, .44)); [cyl(s * .64, .02, z2, .13, .34, H2, rot=DEB, bev=.05) for s in (-1, 1) for z2 in (.14, -.12)]; [bille(a * .26, -.38 + abs(a) * .1, .5, .17, H2) for a in (-1.4, -.5, .5, 1.4)]; bille(0, .62, -.1, 1, mat('#4a4a8a', .6), (.22, .08, .12)); sourire(.24, -.24, -.53, h, .026); [bille((i % 3 - 1) * .13, -.36 - i * .02, -.68 - (i // 3) * .12, .1, mat('#fffaf0', .8)) for i in range(8)]; [bille(0, -.52 - k * .03, -1.0 - k * .17, .04, OR()) for k in range(3)]; bloc(.9, -.5, -.18, .3, .02, .38, mat('#fffaf0', .7), .008); texte('OUI', .9, -.512, -.18, .15, mat('#d8432f', .6), ep=.004)
        else: barbe(.22, 1.18); [bille(math.cos(a) * .62, .08 + math.sin(a) * .3, z2, .24, H2) for z2 in (-.05, .22) for a in (-.25, .5, 1.2, 1.9, 2.6, 3.4)]; [bille(a, -.12 + abs(a) * .2, .56, .22, H2) for a in (-.42, -.15, .15, .42)]; bille(0, .15, .4, 1, H2, (.6, .5, .4)); [bloc(s * .1, -.36, -.72, .16, .08, .2, mat('#fffaf0', .7), .03, 0) for s in (-1, 1)]; bille(0, -.42, -.72, 1, mat('#d8432f', .5), (.1, .06, .07)); bloc(0, -.74, -.9, .62, .1, .44, mat('#d8432f', .5, coat=.3), .03); bloc(0, -.7, -.9, .56, .1, .4, mat('#fff6e0', .8), .01); texte('CAPITAL', 0, -.795, -.88, .11, mat('#ffe6a0', .4), ep=.004)
    g = groupe(f); grossit(g, .42); bouge(g, 0, 6, Z(402, 6)); ciel('#f0e4d4', .6); aire((-1.6, 3.4, 3.4), (0, 6, 1.4), 1.6, 80, '#fff0dc'); aire((2, 7.4, 2.6), (0, 6, 1.4), 1, 60, '#ffe0b0')

# ------------------------------------------------------------ Le Phare de Cap-aux-Brumes : cuisine, salle de veille, lanterne
def planches(c, trous=(), w=88, g=1):                      # mur de planches peintes, vraies ouvertures
    r = random.Random(g); mur(teinte(c, .6), trous); x = -120
    while x < 1720:
        z = [(-80, 760)]
        for a, b, u, v in trous:
            if x + w > a and x < a + u: z = [q for p, q0 in z for q in ((p, min(q0, b)), (max(p, b + v), q0)) if q[1] - q[0] > 4]
        m = mat(teinte(c, r.choice([.94, 1, 1.05])), .7, bump=.1, coat=.1)
        for p, q in z: rect(x + 1.5, p, w - 3, q - p, MUR - .035, .05, m, .008)
        for a, b, u, v in trous:                           # morceaux à gauche et à droite de l'ouverture
            if x + w > a and x < a + u: [rect(p + 1, b, q - p - 2, v, MUR - .035, .05, m, .006) for p, q in ((x, a), (a + u, x + w)) if q - p > 4]
        x += w
def croisee(x, y, w, h, nx, ny, c='#fff6e6'):             # fenêtre à petits bois
    m = mat(c, .45, coat=.3); [rect(*b, MUR - .1, .3, m, .02) for b in ((x - 20, y - 20, w + 40, 24), (x - 20, y + h - 4, w + 40, 24), (x - 20, y, 24, h), (x + w - 4, y, 24, h))]; [rect(x + w * i / nx - 5, y, 10, h, MUR - .02, .08, m, .008) for i in range(1, nx)]; [rect(x, y + h * i / ny - 5, w, 10, MUR - .02, .08, m, .008) for i in range(1, ny)]; rect(x - 40, y + h + 14, w + 80, 16, MUR - .3, .5, m, .02)
def tasse(x, y, z, c, c2, s=1): m = mat(c, .25, coat=.8); tour(x, y, z, [(0, 0), (.06, 0), (.075, .03), (.075, .14), (.066, .14), (.062, .03), (0, .02)], m); tore(x + s * .09, y, z + .075, .04, .011, m, DEB); cyl(x, y, z + .115, .064, .004, mat('#8a4a2a', .2), bev=0); tore(x, y, z + .1, .076, .006, mat(c2, .4))
def phare_cuisine(e):
    planches('#7fb0b8', ((80, 120, 340, 340),)); croisee(80, 120, 340, 340, 2, 2); plancher('#a5683e', .4); W2, W3, g = bois('#b0703e'), bois('#7a4a2c'), LAITON(); rect(-60, 690, 1720, 34, MUR - .08, .1, mat('#fff6e6', .5), .015); vr = mat('#e8574a', .9, bump=.15)
    for s in (-1, 1): grille(lambda u, v, s=s: (X(250 + s * (140 + u * 66), 7.15), 7.2 + .04 * math.sin(u * 22), Z(500, 7.15) + (Z(88, 7.15) - Z(500, 7.15)) * v), 50, 2, vr)
    barre((X(20, 7.12), 7.12, Z(86, 7.12)), (X(480, 7.12), 7.12, Z(86, 7.12)), .024, W2)
    # horloge murale : cadran et vitre (aiguilles et balancier animés)
    d = MUR - .25; rect(494, 96, 132, 300, d, .24, W2, .05); prisme([(484, 98), (560, 52), (636, 98)], d - .03, .28, W2, .03); rect(522, 226, 76, 152, d - .015, .04, mat('#3a2418', .6), .015); cadre_rond(522, 226, 76, 152, 10, d - .03, .05, g, .016); cyl(X(560, d), d - .03, Z(160, d), .22, .04, mat('#fff8e8', .4, coat=.4, emi=.15), rot=DEB, bev=0, v=64); tore(X(560, d), d - .05, Z(160, d), .225, .025, g, DEB); [bloc(X(560, d) + math.sin(a) * .18, d - .055, Z(160, d) + math.cos(a) * .18, .014, .01, .034, mat('#4a3a5a', .6), 0).__setattr__('rotation_euler', (0, a, 0)) for a in [k * math.tau / 12 for k in range(12)]]
    # calendrier
    d = MUR - .05; rect(694, 146, 134, 160, d, .03, mat('#fffaf0', .8), .004); rect(694, 146, 134, 36, d - .01, .03, mat('#d8432f', .6), .004); texte('10 · 1962', X(761, d), d - .025, Z(171, d), .085, mat('#fffaf0', .5), ep=.003).data.bevel_depth = .0006; [rect(704 + k % 7 * 17, 194 + k // 7 * 21, 11, 13, d - .008, .01, mat('#c8c0d0' if k != 17 else '#e8574a', .8), .001) for k in range(31)]; tore(X(704 + 3 * 17 + 5.5, d), d - .02, Z(194 + 42 + 6, d), .058, .008, NOIR(), DEB); cyl(X(761, d), d - .02, Z(140, d), .02, .04, g, rot=DEB)
    # vaisselier, assiettes bleues, boîte à musique
    y = 6.9; [rect(p, 118, 16, 316, y, .3, W2, .015) for p in (1070, 1456)]; rect(1058, 98, 426, 24, y - .04, .36, W2, .025); rect(1086, 214, 372, 12, y, .3, W2, .008); rect(1086, 122, 372, 310, y + .28, .04, mat('#d8e8e0', .8), 0)
    for k in range(6): x = X(1122 + k * 60, y); z = Z(182, y); q = groupe(lambda: (cyl(0, 0, 0, .115, .02, mat('#fbfaf4', .2, coat=.8), rot=DEB, bev=.008, v=40), tore(0, -.012, 0, .085, .01, mat('#4a7ac8', .3), DEB), [bille(math.cos(a) * .04, -.014, math.sin(a) * .04, 1, mat('#4a7ac8', .4), (.018, .004, .018)) for a in [i * math.tau / 5 for i in range(5)]])); tourne(q, 0, 0, 0, 'X', -.2); bouge(q, x, y + .16, z + .01)
    [(tour(X(1112 + k * 52, y), y + .12, Z(432, y) + .02, [(0, 0), (.07, 0), (.075, .02), (.075, .17), (.06, .2), (0, .2)], mat(c, .3, coat=.7)), cyl(X(1112 + k * 52, y), y + .12, Z(432, y) + .235, .065, .04, W2)) for k, c in enumerate(('#f0b84a', '#e8574a'))]
    yb = 6.6; rect(1062, 428, 416, 22, yb, .62, W2, .02); rect(1078, 448, 384, 250, yb + .04, .56, mat('#e8c87a', .5, coat=.3), .015); [(rect(p, 466, 168, 214, yb + .015, .04, mat('#f4dc9a', .5, coat=.3), .02), bille(X(q, yb), yb - .01, Z(572, yb), .028, g)) for p, q in ((1096, 1250), (1276, 1290))]; [rect(p, 690, 20, 70, yb + .1, .1, W2, .01) for p in (1090, 1430)]
    x = X(1250, yb); zb = Z(428, yb); bo = mat('#b8405a', .4, coat=.6); bloc(x, yb + .22, zb + .11, .56, .36, .2, bo, .02); q = groupe(lambda: (bloc(0, 0, .16, .56, .04, .34, bo, .02), bloc(0, -.024, .16, .48, .01, .26, mat('#cfe0f0', .05, .6, coat=1), .004))); tourne(q, 0, 0, 0, 'X', -.25); bouge(q, x, yb + .4, zb + .2); bloc(x, yb + .03, zb + .12, .5, .012, .012, g, .002); [bille(x + a, yb + .03, zb + .06, .018, g) for a in (-.22, 0, .22)]; cyl(x, yb + .2, zb + .22, .09, .02, mat('#ffe0ec', .4))
    # table, mot, tasses, lampe à huile, nappe
    y = 6.2; zt = Z(556, y); x = X(830, y); L = 430 * y / F; bloc(x, y + .35, zt - .035, L, .82, .07, W2, .025); [tour(x + s * (L / 2 - .12), y + q, 0, [(0, 0), (.045, 0), (.06, .09), (.035, .18), (.05, .55), (.04, zt - .07)], W3) for s in (-1, 1) for q in (.06, .62)]; grille(lambda u, v: (x - .45 + .9 * u, y - .065, zt - .3 * (1 - v) * (1 - .12 * abs(math.sin(u * 15.7)))), 60, 3, mat('#fff6e6', .9)); bloc(x, y + .33, zt + .004, .9, .8, .012, mat('#fff6e6', .9), .003); [bloc(x + a, y + .33, zt + .012, .03, .8, .004, mat('#e8574a', .9), 0) for a in (-.4, .4)]
    q = groupe(lambda: (bloc(0, 0, 0, .4, .24, .008, mat('#fff0c8', .8), .002), [bloc(-.02 * k, .06 - k * .05, .006, .3 - k * .05, .012, .002, mat('#5a5a8a', .8), 0) for k in range(3)])); tourne(q, 0, 0, 0, 'Z', .12); bouge(q, X(760, y), y + .22, zt + .02); tasse(X(896, y), y + .2, zt + .015, '#fffaf0', '#4a7ac8', -1); tasse(X(956, y), y + .16, zt + .015, '#fff0d8', '#e8574a')
    xl = X(1000, y); tour(xl, y + .45, zt + .01, [(0, 0), (.1, 0), (.09, .03), (.04, .06), (.1, .13), (.09, .2), (.045, .23), (0, .23)], g); tour(xl, y + .45, zt + .24, [(.05, 0), (.085, .08), (.05, .2), (.045, .27)], mat('#fff6e0', .04, alpha=.25, coat=1)); point((xl, y + .4, zt + .36), 60, '#ffb866', .08)
    # chaise berçante, écharpe, panier de laine
    def berce():
        B = bois('#9a5a32'); [fil([(s * .3, -.6, .12), (s * .3, -.2, .02), (s * .3, .25, .02), (s * .3, .65, .14)], .032, B) for s in (-1, 1)]; [barre((s * .3, a, .04), (s * .28, a * .85, .46), .026, B) for s in (-1, 1) for a in (-.3, .3)]; bloc(0, 0, .48, .68, .66, .06, B, .025); bloc(0, -.02, .54, .56, .54, .09, velours('#e8574a'), .04, seg=5); [barre((s * .29, .3, .48), (s * .31, .46, 1.32), .032, B) for s in (-1, 1)]; [barre((a, .32, .52), (a * 1.05, .45, 1.22), .015, B) for a in (-.18, -.09, 0, .09, .18)]; bloc(0, .46, 1.28, .7, .05, .14, B, .03); [bloc(s * .33, -.02, .76, .07, .6, .035, B, .015) for s in (-1, 1)]; [barre((s * .33, -.26, .5), (s * .33, -.26, .75), .018, B) for s in (-1, 1)]
        ec = mat('#4a80d0', .95, bump=.6, ech=3); grille(lambda u, v: (.12 + .2 * u + .02 * math.sin(v * 9), .37 + .1 * v - .06 - .05 * (v < .02), .66 + .62 * v), 8, 20, ec); [bloc(.22, .36 + .1 * v, .66 + .62 * v, .2, .02, .03, mat('#fff4dc', .95), .004) for v in (.1, .22)]
    q = groupe(berce); tourne(q, 0, 0, 0, 'Z', .62); bouge(q, X(410, 6.1), 6.1, 0); y = 5.7; x = X(262, y); tour(x, y, 0, [(0, 0), (.17, 0), (.23, .1), (.24, .22), (.215, .22), (.2, .1), (0, .06)], mat('#d8a058', .95, bump=.8, ech=1.5)); [bille(x + a, y + b, .24, .1, mat(c, .95, bump=.7, ech=3)) for a, b, c in ((-.09, -.03, '#4a80d0'), (.08, -.05, '#e8574a'), (0, .09, '#f0c860'))]; [barre((x - .08, y - .02, .3), (x + a, y - .06, .55), .008, W2) for a in (.14, -.2)]
    o = cyl(X(800, 5.3), 5.3, .006, 1, .014, mat('#d8785a', .95, bump=.4), bev=0, v=72); o.scale = (1.5, .55, 1); [setattr(tore(X(800, 5.3), 5.3, .012, 1, .03, mat(c, .95, bump=.4)), 'scale', (1.5 * k, .55 * k, .3)) for k, c in ((.92, '#fff0d8'), (.72, '#4a9aa8'), (.5, '#fff0d8'))]
    ciel('#7a94b8', .42); aire((-1.2, .6, 3.4), (0, 6.8, .8), 2.6, 120, '#ffe0b8'); aire((2.2, 1.4, 3.3), (2.2, 7, 1), 1.6, 55, '#ffd8a8'); aire((X(250, 8.5), 8.6, 2.6), (-1, 5, .4), 1.2, 60, '#a8c8ff')
def phare_veille(e):
    planches('#5f7fb0', ((520, 100, 560, 370),)); croisee(520, 100, 560, 370, 3, 2); plancher('#94623e', .4); W2, W3, g = bois('#a86a3c'), bois('#74452a'), LAITON(); rect(-60, 690, 1720, 34, MUR - .08, .1, mat('#fff6e6', .5), .015)
    d = MUR - .1; cyl(X(180, d), d, Z(200, d), .3, .1, W2, rot=DEB, bev=.03, v=56); cyl(X(180, d), d - .05, Z(200, d), .235, .02, mat('#fff8e8', .4, coat=.5), rot=DEB, bev=0, v=56); tore(X(180, d), d - .06, Z(200, d), .24, .02, g, DEB); [bloc(X(180, d) + math.cos(a) * .19, d - .066, Z(200, d) + math.sin(a) * .19, .03, .006, .01, mat(c, .6), 0).__setattr__('rotation_euler', (0, -a, 0)) for a, c in [(-.6 + k * .31, '#e8574a' if k > 8 else '#4a5a8a') for k in range(14)]]
    # classeur
    y = 6.6; x0, k = 122, y / F; M2 = mat('#6aa0a0', .4, .3, coat=.5); rect(x0, 392, 236, 376, y, .7, M2, .03); [(rect(x0 + 14, 408 + j * 118, 208, 106, y - .02, .05, mat('#7ab4b2', .4, .25, coat=.5), .02), rect(x0 + 84, 468 + j * 118, 68, 11, y - .06, .05, g, .01), rect(x0 + 92, 432 + j * 118, 52, 22, y - .035, .02, mat('#fff8e8', .7), .003)) for j in range(3)]; plante(X(312, y), y + .35, Z(392, y), .42, n=16, pot='#e8774a')
    zc = Z(392, y); not_e = groupe(lambda: (bloc(0, 0, 0, .34, .3, .008, mat('#fffaf0', .8), .002), [bloc(0, .08 - i * .05, .006, .26, .01, .002, mat('#8a8aa8', .8), 0) for i in range(4)])); tourne(not_e, 0, 0, 0, 'Z', .2); bouge(not_e, X(214, y), y + .22, zc + .01)
    # bureau, journal, plume, lampe
    y = 6.2; zt = Z(588, y); x = X(800, y); L = 730 * y / F; bloc(x, y + .35, zt - .04, L, .86, .08, W2, .025); [bloc(x + s * L * .37, y + .36, (zt - .08) / 2, L * .23, .76, zt - .08, W3, .02) for s in (-1, 1)]; bloc(x, y + .7, zt * .6, L * .55, .04, zt * .6, W3, .01); [(bloc(x + s * L * .37, y - .03, .14 + j * .22, L * .19, .03, .18, W2, .015), bille(x + s * L * .37, y - .06, .14 + j * .22, .022, g)) for s in (-1, 1) for j in range(3)]
    q = groupe(lambda: (bloc(0, 0, .02, 1.06, .6, .04, mat('#2f5a8a', .6), .015), [grille(lambda u, v, s=s: (s * u * .5, -.27 + .54 * v, .042 + .06 * math.sin(math.pi * min(1, u * 1.15)) ** .7), 16, 2, mat('#fff4da', .8)) for s in (-1, 1)], [bloc(s * .25, -.18 + j * .065, .107, .34 - j % 3 * .04, .01, .003, mat('#5a5a7a', .8), 0) for s in ((-1, 1) if e else (-1,)) for j in range(6)])); tourne(q, 0, 0, 0, 'X', .12); bouge(q, X(800, y), y + .28, zt + .02); cyl(X(1010, y), y + .3, zt + .05, .055, .1, mat('#2a3a6a', .1, coat=1)); meche([(X(1010, y), y + .3, zt + .08), (X(1022, y), y + .3, zt + .3), (X(1052, y), y + .3, zt + .44)], .045, mat('#ffffff', .8))
    xl = X(1108, y); cyl(xl, y + .35, zt + .015, .1, .03, g); cyl(xl, y + .35, zt + .16, .014, .3, g); tour(xl, y + .35, zt + .28, [(.19, 0), (.12, .16), (.06, .18), (0, .18)], mat('#2fa07a', .3, coat=.7)); bille(xl, y + .35, zt + .3, .05, mat('#fff0c0', .3, emi=6)); point((xl, y + .3, zt + .24), 26, '#ffcf88', .06); tasse(X(546, y), y + .25, zt, '#e8574a', '#fff4dc', -1)
    # radio sur étagère, photo de mariage, fauteuil
    d = 7.0; rect(1178, 554, 288, 16, d, .48, W2, .015); [rect(p, 568, 14, 44, d + .2, .25, W2, .01) for p in (1206, 1424)]; rect(1196, 424, 250, 130, d + .06, .34, bois('#c07a44'), .06); rect(1214, 442, 124, 78, d + .035, .05, mat('#fff0c8', .6), .015); [rect(1222 + j * 12, 448, 5, 66, d + .025, .02, W3, .003) for j in range(10)]; rect(1350, 442, 82, 32, d + .035, .05, mat('#ffe9a8', .3, emi=.8), .01); [cyl(X(p, d), d + .02, Z(508, d), .055, .07, g, rot=DEB) for p in (1370, 1414)]; barre((X(1420, d), d + .3, Z(424, d)), (X(1466, d), d + .3, Z(330, d)), .008, ACIER())
    d = MUR - .06; rect(1212, 130, 176, 200, d, .08, g, .035); rect(1230, 148, 140, 164, d - .02, .04, mat('#c8dcec', .8), .003); f = d - .045; bille(X(1300, f), f, Z(306, f), 1, mat('#8ac078', .9), (.3, .03, .09)); [cyl(X(1344, f), f, Z(z, f), .05 - i * .003, .1, mat(('#fffaf0', '#e8574a')[i % 2], .6), rot=(0, 0, 0), bev=0) for i, z in enumerate((288, 266, 244, 222))]; [(bille(X(p, f), f - .02, Z(258, f), .045, mat('#f0c8a4', .6)), bille(X(p, f), f - .005, Z(250, f), .05, mat(c, .9)), tour(X(p, f), f - .02, Z(306, f), [(0, 0), (w2, 0), (.035, .19), (0, .2)], mat(m2, .8))) for p, c, w2, m2 in ((1278, '#4a2a1a', .055, '#3a4a7a'), (1308, '#c8803a', .09, '#ffffff'))]
    y = 5.7; x = X(1300, y); V = velours('#c0483e'); q = groupe(lambda: (bloc(0, .1, .3, .86, .8, .34, V, .1, seg=6), bloc(0, -.02, .5, .6, .62, .14, velours('#d85a4c'), .06, seg=5), bloc(0, .42, .72, .84, .22, .8, V, .1, seg=6), [bloc(s * .42, .04, .5, .18, .76, .42, V, .08, seg=6) for s in (-1, 1)], [cyl(s * .32, b, .06, .035, .12, W3) for s in (-1, 1) for b in (-.22, .4)], [bille(a, .3, .78 + b, .02, g) for a, b in ((-.2, 0), (.2, 0), (0, .12), (-.2, .24), (.2, .24))])); tourne(q, 0, 0, 0, 'Z', -.5); bouge(q, x, y, 0)
    ciel('#6a86b8', .42); aire((-1.4, .6, 3.4), (0, 6.8, .8), 2.6, 125, '#ffe4c0'); aire((2.4, 1.2, 3.3), (2.4, 7, 1), 1.6, 60, '#ffd8a8'); aire((X(800, 8.8), 8.8, 2.6), (0, 5, .4), 1.8, 90, '#a8c8ff')
def phare_lanterne(e):
    W2, g, fe = bois('#b0703e'), LAITON(), mat('#4a6a94', .4, .5, coat=.5); d = 7.4; [rect(p - 11, -80, 22, 660, d, .16, fe, .03) for p in range(2, 1700, 266)]; rect(-60, 80, 1720, 20, d - .02, .2, fe, .03); rect(-60, -60, 1720, 66, d - .1, .3, mat('#d8432f', .4, coat=.5), .04)
    [vis(p, 90, d - .03, 7) for p in range(2, 1700, 133)]; rect(-60, 560, 1720, 26, d - .16, .5, fe, .03); rect(-60, 586, 1720, 140, d, .1, mat('#fff4e4', .55, coat=.2, bump=.05), .01); [rect(p, 600, 238, 100, d - .02, .05, mat('#e8f0f4', .55, coat=.2), .02) for p in range(-250, 1700, 266)]
    for j in range(8):                                     # plancher de tôle à damier
        for i in range(-8, 8): bloc(i * .8 + .4, 1.9 + j * .8, -.03, .79, .79, .06, mat('#6a86a8' if (i + j) % 2 else '#5a7698', .4, .4, coat=.3), .008, seg=1)
    # la grande lentille : anneaux de cristal, montants de laiton
    y = 6.2; k = y / F; x = 0; z0 = Z(772, y); tour(x, y, 0, [(0, 0), (.44, 0), (.42, .06), (.3, .12), (.27, .5), (.36, .56), (.4, .6), (0, .62)], g, 56); V = mat('#a8dcf4', .06, coat=1, emi=.22); zb, zh = .62, Z(214, y); n = 13; tour(x, y, zb, [((.27 + .27 * math.sin(math.pi * u)) * .93, (zh - zb) * u) for u in [q / 16 for q in range(17)]], mat('#7ab8dc', .15, coat=1, emi=.2), 64)
    for i in range(n): u = (i + .5) / n; z = zb + .04 + (zh - zb - .04) * u; r = .3 + .27 * math.sin(math.pi * (u * .94 + .03)); h = (zh - zb) / n; tour(x, y, z - h * .42, [(r * .93, 0), (r * 1.03, h * .4), (r * .93, h * .84), (r * .86, h * .42), (r * .93, 0)], V, 64)
    [fil([(x + math.cos(a) * (.31 + .3 * math.sin(math.pi * u)), y + math.sin(a) * (.31 + .3 * math.sin(math.pi * u)), zb + (zh - zb) * u) for u in [q / 8 for q in range(9)]], .018, g) for a in [math.pi / 4 + i * math.pi / 2 for i in range(4)]]; tour(x, y, zh, [(.36, 0), (.38, .04), (.3, .12), (.1, .2), (.04, .3), (.07, .34), (0, .4)], g, 56); cyl(x, y, (zb + zh) / 2, .07, .36, mat('#fff4d0', .3, emi=1.4 if not e else 9)); cyl(x, y, (zb + zh) / 2 - .5, .05, .7, g); rect(738, 660, 124, 84, y - .42, .06, mat('#2a3a5a', .4, .3, coat=.5), .03); cadre_rond(738, 660, 124, 84, 12, y - .43, .05, g, .018); [barre((X(p, y), y - .4, .02), (X(p, y), y - .4, Z(744, y - .42)), .02, g) for p in (770, 830)]
    # rambarde gravée, carnet, jumelles, caisse à outils
    y = 6.5; zt = Z(638, y); x = X(1310, y); bloc(x, y + .1, zt, 440 * y / F, .3, .07, W2, .025); [bloc(X(p, y), y + .1, zt / 2, .09, .1, zt, W2, .015) for p in (1112, 1506)]; rect(1148, 652, 236, 58, y, .06, bois('#c88a54'), .015); q = y - .006; c2 = mat('#6a3418', .8); tt = texte('É + M', X(1266, q), q, Z(684, q), .13, c2, ep=.002); tt.data.bevel_depth = .0005; fil([(X(1266 + 62 * a, q), q, Z(682 - 25 * b, q)) for a, b in [(1.0 * math.sin(t) ** 3, (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 15) for t in [i * math.tau / 24 for i in range(24)]]], .006, c2, True)
    y = 7.05; zt = Z(566, y); q = groupe(lambda: (bloc(0, 0, .035, .6, .34, .07, mat('#3a7a9a', .6), .015), bloc(.01, -.01, .035, .58, .34, .05, mat('#fff4da', .8), .004), bloc(-.2, 0, .073, .05, .345, .006, mat('#e8574a', .6), .002), bloc(.06, 0, .074, .26, .16, .004, mat('#fff4da', .8), .001))); tourne(q, 0, 0, 0, 'Z', .14); bouge(q, X(320, y), y + .08, zt + .01); x = X(1180, y); [cyl(x + s * .075, y + .05, zt + .07, .06, .3, mat('#3a4a5a', .5), .045, rot=(math.pi / 2 - .1, 0, s * .1)) for s in (-1, 1)]
    y = 5.8; x = X(170, y); bloc(x, y, .16, .6, .34, .3, mat('#e8574a', .4, .2, coat=.6), .03); bloc(x, y, .33, .62, .36, .05, mat('#c8402f', .4, .2, coat=.6), .02); barre((x - .16, y, .44), (x + .16, y, .44), .018, NOIR()); [barre((x + s * .16, y, .34), (x + s * .16, y, .44), .014, ACIER()) for s in (-1, 1)]; tore(X(420, 6.3), 6.3, .06, .22, .035, mat('#e0c498', .95, bump=.6, ech=3)); tore(X(420, 6.3), 6.3, .13, .2, .035, mat('#d8b888', .95, bump=.6, ech=3))
    ciel('#7a9ac8', .5); aire((-1.8, .6, 3.6), (0, 6.6, 1), 2.6, 120, '#ffe4c4'); aire((2.6, 9.4, 3.6), (0, 6, .6), 3, 190, '#a8c8ff'); point((0, 5.6, 1.6), 30, '#ffe0a0', .3)
def phare_perso(e):
    def f():
        n, _, h = e.partition('-')
        if n == 'chat':                                    # le vieux chat du gardien : pull marin, bonnet
            b, w = mat('#e89a4a', .8, bump=.3), mat('#fff4e4', .8, bump=.2); bille(0, .08, -.95, 1, b, (.72, .6, .72)); q = mat('#2f5a9a', .9, bump=.35, ech=2); bille(0, .05, -.82, 1, q, (.75, .64, .55)); [tore(0, .05, z, .74 * r, .035, mat('#fff4e4', .9, bump=.3)) for z, r in ((-.78, 1.0), (-1.0, .96), (-.58, .92))]; bille(0, -.05, .12, 1, b, (.8, .7, .68)); [bille(s * .54, 0, .68, 1, b, (.23, .15, .34), (0, s * .4, 0)) for s in (-1, 1)]; [bille(s * .54, -.09, .66, 1, mat('#ff9a9a', .7), (.12, .09, .2), (0, s * .4, 0)) for s in (-1, 1)]; [bille(s * .16, -.68, -.09, 1, w, (.21, .16, .16)) for s in (-1, 1)]; bille(0, -.83, .03, 1, mat('#ff7a8a', .4), (.07, .05, .05)); [bloc(a, -.56 + abs(a) * .2, .56, .07, .1, .2, mat('#c8702a', .8), .03) for a in (-.16, 0, .16)]
            k = groupe(lambda: ([oeil(s * .33, .26, .2, h, -.6, iris='#3a9a7a', s=s) for s in (-1, 1)], sourire(.16, -.13, -.86, h, .022), joues(.56, -.05, -.52, '#ff8a7a', .1))); CUR.extend(k); [barre((s * .3, -.76, -.07 + a), (s * .82, -.7, -.07 + a * 2.6), .01, w) for s in (-1, 1) for a in (-.05, .03)]; [bille(s * .28, -.52, -1.56, 1, b, (.18, .26, .12)) for s in (-1, 1)]; meche([(.5, .3, -1.4), (1.05, .25, -1.35), (1.2, .2, -.85), (.98, .15, -.45)], .17, b)
        elif n == 'mouette':
            w, b, o = mat('#fffaf4', .75, bump=.15), mat('#8a9ab4', .75, bump=.15), mat('#f5a02a', .35, coat=.6); bille(0, .05, -.75, 1, w, (.68, .72, .66)); bille(0, -.1, .1, 1, w, (.56, .54, .6)); [bille(s * (.68 if not h else .95), .1, -.68 if not h else -.4, 1, b, (.18, .55, .46), (0, s * (.1 if not h else -.9), 0)) for s in (-1, 1)]; k = groupe(lambda: ([oeil(s * .25, .2, .17, h, -.55, iris='#3a4a6a', s=s) for s in (-1, 1)], joues(.42, -.06, -.48, '#ff9a8a', .09))); CUR.extend(k); q = groupe(lambda: (cone_s(0, 0, 0, .55, .13, '#f5a02a'),)); tourne(q, 0, 0, 0, 'Z', -math.pi / 2); bouge(q, 0, -.68, -.02); CUR.extend(q); fil([(-.09, -.72, -.08), (0, -.84, -.12), (.09, -.72, -.08)], .02, NOIR()); [(barre((s * .2, 0, -1.3), (s * .2, 0, -1.6), .04, o), [barre((s * .2, 0, -1.6), (s * .2 + a, -.24, -1.62), .035, o) for a in (-.12, 0, .12)]) for s in (-1, 1)]; [bille(a, .05, .72 + abs(a) * -.3, .1, w) for a in (-.1, 0, .1)]
        else:                                              # la ballerine de bois
            r2, P = mat('#ff9ab8', .6, coat=.3), mat('#f4cfae', .5, sub=.2); barre((0, 0, -1.7), (0, 0, -.7), .06, P); bille(0, 0, -1.7, .08, r2); fil([(0, 0, -.7), (.3, -.05, -.95), (.05, -.05, -1.2)], .06, P); tour(0, 0, -.8, [(0, 0), (.95, -.08), (.98, -.04), (.55, .1), (.2, .22), (0, .24)], r2, 48); tour(0, 0, -.6, [(0, 0), (.2, 0), (.24, .3), (.12, .46), (0, .46)], mat('#ff7aa4', .5)); [fil([(s * .2, 0, -.24), (s * .55, 0, .3), (s * .1, 0, .95)], .055, P) for s in (-1, 1)]; k = groupe(lambda: (bille(0, 0, 0, 1, P), bille(0, .2, .3, 1, mat('#5a3020', .7), (1.03, .95, .9)), bille(0, .1, 1.1, .38, mat('#5a3020', .7)), yeux(.95, .34, -.08, .19, 'clos'), sourire(.24, -.42, -.86, ''), joues(.6, -.3, -.78))); grossit(k, .3); bouge(k, 0, 0, .2); CUR.extend(k)
    g = groupe(f); grossit(g, .42); bouge(g, 0, 6, Z(420, 6)); ciel('#d4dcec', .6); aire((-1.6, 3.4, 3.4), (0, 6, 1.4), 1.6, 80, '#fff0dc'); aire((2, 7.4, 2.6), (0, 6, 1.4), 1, 60, '#c8d8ff')

# ------------------------------------------------------------ L'Autre Moi : salon, chambre au miroir, chambre de Lou
def petit_lou(k=1, h='joie', fleur=True):                 # portrait du petit garçon qui rit, origine au centre du visage
    P = mat('#f6cfae', .55, sub=.2); H2 = mat('#7a4526', .75, bump=.3); q = groupe(lambda: (bille(0, .3, -1.35, 1, mat('#f0b83a', .8), (.95, .4, .7)), bille(0, 0, 0, 1, P, (.95, .7, .95)), [bille(s * .93, .1, -.05, .17, P) for s in (-1, 1)], bille(0, .15, .3, 1, H2, (1.0, .7, .85)), [bille(a, -.42 + abs(a) * .3, .68 - abs(a) * .18, .3, H2) for a in (-.55, -.2, .2, .55)], [oeil(s * .34, .02, .2, h, -.62, iris='#5a3018', s=s) for s in (-1, 1)], sourire(.36, -.32, -.66, 'joie', .04), joues(.58, -.24, -.55, '#ff7a7a', .15))); grossit(q, k); return q
def tournesol(x, y, z, R): return [bille(x + math.cos(a) * R * .8, y, z + math.sin(a) * R * .8, 1, mat('#ffcf3a', .6), (R * .5, R * .16, R * .24), (0, -a, 0)) for a in [i * math.tau / 9 for i in range(9)]] + [bille(x, y - R * .1, z, 1, mat('#8a4a24', .8), (R * .46, R * .3, R * .46))]
def tableau_lou(px, py, w, h, d, c, visage=True, inacheve=False):   # toile violette sur châssis
    rect(px, py, w, h, d, .05, mat('#fff8ec', .8), .008); rect(px + 4, py + 4, w - 8, h - 8, d - .008, .02, mat(c, .75, bump=.15, ech=1.5), .003); f = d - .012; k = min(w, h) * d / F
    if visage: q = petit_lou(k * .2); aplatit(q, .16); bouge(q, X(px + w * .5, f), f - .01, Z(py + h * .42, f)); CUR.extend(q)
    [tournesol(X(px + w * u, f), f - .015, Z(py + h * .86, f), k * .11) for u in ((.18, .82) if not inacheve else (.2,))]
def aplatit(g, k):                                         # écrase en profondeur : bas-relief
    from mathutils import Matrix
    bpy.context.view_layer.update()
    for o in g: o.matrix_world = Matrix.Diagonal((1, k, 1, 1)) @ o.matrix_world
def autre_salon(e):
    mur('#5f8fa8', ((100, 140, 300, 340),)); croisee(100, 140, 300, 340, 2, 2, '#fffaf0'); plancher('#c08a5a', .36); W2, B2, g = bois('#c8905a'), mat('#fffaf0', .5, coat=.2), LAITON(); rect(-60, 682, 1720, 42, MUR - .08, .1, B2, .015); [rect(p, -60, 60, 742, MUR - .01, .02, mat('#6a9ab2', .85), 0) for p in range(-50, 1700, 120) if not (40 < p < 400)]
    rect(40, 494, 420, 20, MUR - .32, .5, B2, .02); plante(X(150, 7.1), 7.1, Z(494, 7.1), .4, n=14, pot='#e8774a')
    # chevalet et toile inachevée
    y = 6.2; [barre((X(p, y) , y + q, 0), (X(600, y) + a, y + .12, 2.7), .028, W2) for p, q, a in ((500, -.05, -.05), (706, -.05, .05), (604, .75, 0))]; rect(484, 478, 232, 14, y - .06, .14, W2, .01); rect(566, 206, 70, 16, y - .03, .1, W2, .01); tableau_lou(494, 222, 212, 256, y - .02, '#8a52c8', True, True); f = y - .06; [rect(636 + k * 12, 408, 2, 60, f, .006, mat('#e8dcff', .7), 0) for k in range(6) if not e]; [rect(636, 408 + k * 12, 62, 2, f, .006, mat('#e8dcff', .7), 0) for k in range(6)] if not e else tournesol(X(666, f), f, Z(438, f), .1)
    x = X(640, 5.95); [cyl(x + a, 5.9, .09, .06, .18, mat('#fffaf0', .4, coat=.4)) or cyl(x + a, 5.9, .182, .052, .01, mat(c, .2, coat=1), bev=0) for a, c in ((0, '#8a4ad0'), (.17, '#ffcf3a'))]; [barre((x + a, 5.9, .15), (x + a * 3, 5.92, .42), .01, W2) for a in (.02, -.02)]; bloc(X(560, 5.8), 5.85, .006, .8, .5, .008, mat('#e8e0d0', .9, bump=.3), .003); [bille(X(530 + i * 24, 5.7), 5.7 + (i % 3) * .12, .012, 1, mat('#8a4ad0', .4, coat=.6), (.03 + i % 2 * .03, .03 + i % 2 * .02, .004)) for i in range(5)]
    # étagère : répondeur, boîte de thé, plante
    d = 7.0; rect(812, 300, 316, 14, d, .48, W2, .012); [rect(p, 314, 12, 34, d + .2, .26, g, .006) for p in (846, 1084)]; rect(848, 254, 104, 46, d + .08, .3, mat('#3a4058', .35, coat=.6), .03); rect(860, 262, 46, 28, d + .06, .04, mat('#8ab0d8', .4), .008); [rect(916, 262 + k * 10, 8, 6, d + .06, .04, mat('#fff4dc', .5), .003) for k in range(3)]; barre((X(858, d), d + .2, Z(250, d)), (X(944, d), d + .2, Z(250, d)), .028, mat('#2a3048', .4, coat=.5))
    rect(1002, 238, 60, 62, d + .1, .25, mat('#8a52c8', .35, coat=.6), .025); rect(998, 230, 68, 14, d + .09, .28, mat('#6a3aa8', .35, coat=.6), .012); rect(1002, 262, 60, 20, d + .09, .02, mat('#ffcf3a', .5), .003); plante(X(1096, d), d + .2, Z(300, d), .4, n=16, pot='#e8774a')
    # canapé, coussins, plaid ; table basse et téléphone
    y = 6.45; x = X(970, y); C = velours('#e08a4a'); C2 = velours('#e89a5a'); L = 440 * y / F; bloc(x, y + .3, .28, L, .8, .32, C, .08, seg=6); bloc(x, y + .62, .66, L, .24, .72, C, .1, seg=6); [bloc(x + s * (L / 2 - .02), y + .25, .44, .22, .86, .5, C, .09, seg=6) for s in (-1, 1)]; [bloc(x + s * L * .22, y + .18, .5, L * .42, .66, .16, C2, .07, seg=6) for s in (-1, 1)]; [cyl(x + s * L * .42, y - .02, .06, .03, .12, W2) for s in (-1, 1)]
    for px, c, a in ((830, '#5fb0a8', .2), (1120, '#8a52c8', -.25)): q = groupe(lambda: bille(0, 0, 0, 1, velours(c), (.24, .1, .22)) and bloc(0, 0, 0, .38, .12, .36, velours(c), .06, seg=5)); tourne(q, 0, 0, 0, 'X', -.2); tourne(q, 0, 0, 0, 'Y', a); bouge(q, X(px, y), y + .38, .78); CUR.extend(q)
    y = 5.6; x = X(966, y); zt = Z(704, y); bloc(x, y + .25, zt - .03, 1.04, .56, .05, W2, .025); [barre((x + s * .42, y + .25 + q * .2, zt - .05), (x + s * .47, y + .25 + q * .23, 0), .022, W2) for s in (-1, 1) for q in (-1, 1)]; q = groupe(lambda: (bloc(0, 0, 0, .19, .36, .022, NOIR(), .012), bloc(0, 0, .012, .165, .32, .004, mat('#a8c8ff', .3, emi=1.6), .004))); tourne(q, 0, 0, 0, 'Z', -1.2); bouge(q, X(960, y), y + .2, zt + .014); point((X(960, y), y + .1, zt + .16), 3, '#9ac0ff', .08); tasse(X(1050, y), y + .3, zt, '#5fb0a8', '#fffaf0'); [bloc(X(870, y), y + .3, zt + .02 + i * .035, .26 - i * .02, .19, .03, mat(c, .5), .006, .1 * i) for i, c in enumerate(('#e84a5a', '#4a7ac0'))]
    # manteau, porte et serrure
    d = MUR - .06; rect(1066, 176, 116, 20, d, .08, W2, .01); [(cyl(X(p, d), d - .06, Z(196, d), .02, .12, g, rot=DEB), bille(X(p, d), d - .13, Z(194, d), .03, g)) for p in (1090, 1124, 1160)]; f = d - .12; M2 = velours('#e8c890'); tour(X(1124, f), f - .02, Z(486, f), [(0, 0), (.27, .0), (.25, .3), (.2, .8), (.19, 1.02), (.1, 1.18), (.06, 1.24), (0, 1.24)], M2, 40); [setattr(o, 'scale', (1, .5, 1)) for o in CUR[-1:]]; [fil([(X(1124, f) + s * .15, f - .02, Z(248, f)), (X(1124, f) + s * .27, f - .04, Z(320, f)), (X(1124, f) + s * .29, f - .05, Z(410, f))], .062, M2) for s in (-1, 1)]; [bille(X(1124, f), f - .13, Z(290 + k * 40, f), .017, bois('#7a4a2a')) for k in range(4)]; rect(1140, 392, 26, 34, f - .15, .008, mat('#ffffff', .7), .001); bloc(X(1150, f), f - .1, Z(424, f), .14, .05, .1, velours('#d8b478'), .015); fil([(X(1124, f) - .1, f - .08, Z(222, f)), (X(1124, f), f - .15, Z(244, f)), (X(1124, f) + .1, f - .08, Z(222, f))], .045, velours('#e84a5a'))
    d = MUR - .06; rect(1284, 186, 212, 538, d, .1, B2, .02); rect(1304, 204, 172, 520, d - .03, .1, mat('#e8574a', .45, coat=.4), .02); [rect(1328, b, 124, h, d - .05, .05, mat('#d84a40', .45, coat=.4), .025) for b, h in ((236, 200), (486, 190))]; bille(X(1326, d), d - .12, Z(462, d), .045, g); cyl(X(1390, d), d - .06, Z(222, d) + .02, .03, .03, g, rot=DEB); rect(1236, 424, 40, 104, d, .06, mat('#2a3048', .4, .3, coat=.5), .02); [rect(1242 + k % 3 * 10, 456 + k // 3 * 17, 8, 12, d - .02, .03, mat('#fff4dc', .5), .003) for k in range(12)]; bloc(X(1392, 6.8), 6.8, .015, .9, .4, .03, mat('#c89a5a', .95, bump=.8, ech=2), .01)
    ciel('#8aa8c0', .5); aire((-1.4, .6, 3.4), (0, 6.8, .8), 2.6, 175, '#ffe6c8'); aire((2.4, 1.2, 3.4), (2.4, 7, 1), 1.8, 75, '#ffe0c0'); aire((X(250, 8.6), 8.6, 2.6), (-1, 5, .4), 1.2, 100, '#e0ecff')
def autre_miroir(e):
    mur('#8a7ab8'); plancher('#a8705a', .36); r = random.Random(3); W2, B2, g = bois('#b87a52'), mat('#fffaf0', .5, coat=.2), LAITON(); rect(-60, 682, 1720, 42, MUR - .08, .1, B2, .015); [bille(X(40 + k * 116 + (j % 2) * 58, MUR), MUR - .002, Z(50 + j * 90, MUR), 1, mat('#a898d0', .8), (.035, .006, .035)) for k in range(14) for j in range(7)]
    # lit
    y = 6.3; x0, x1 = X(74, y), X(470, y); L = x1 - x0; bloc(x0 + .04, y + .45, .62, .09, .96, 1.24, W2, .035); bloc(x1 - .03, y + .45, .36, .08, .96, .72, W2, .03); bloc(x0 + L / 2, y + .45, .3, L, .92, .16, W2, .02); bloc(x0 + L / 2, y + .45, .47, L - .1, .9, .22, mat('#fbf8ff', .85, bump=.08), .08, seg=5); bloc(x0 + L * .63, y + .43, .56, L * .66, .97, .2, mat('#5f7fd0', .88, bump=.25), .09, seg=6); bloc(x0 + L * .33, y + .43, .62, .16, .97, .12, mat('#fff4dc', .88, bump=.1), .05, seg=5); [bloc(x0 + L * .3 + .3 + k * .22, y + .43, .565, .03, .98, .205, mat('#7f9ae0', .88), .08, seg=5) for k in range(4)]
    q = groupe(lambda: bloc(0, 0, 0, .44, .66, .2, mat('#fbf8ff', .85, bump=.12), .09, seg=6)); tourne(q, 0, 0, 0, 'Y', -.3); bouge(q, x0 + .34, y + .42, .72); bille(x0 + .4, y + .14, .8, 1, mat('#8a4ad0', .6), (.07, .012, .035))
    # chevet, lampe, journal
    y = 6.7; x = X(545, y); zt = Z(612, y); bloc(x, y + .2, zt / 2, .54, .46, zt, W2, .025); bloc(x, y + .2, zt, .6, .5, .04, bois('#c88a60'), .015); [(bloc(x, y - .03, zt - .17 - k * .24, .44, .03, .19, bois('#c88a60'), .015), bille(x, y - .06, zt - .17 - k * .24, .024, g)) for k in range(2)]; q = groupe(lambda: (bloc(0, 0, .03, .3, .22, .06, mat('#e84a7a', .5, coat=.3), .012), bloc(.006, -.006, .03, .28, .22, .04, mat('#fff8ec', .8), .003), bloc(.12, 0, .032, .03, .23, .064, g, .006))); tourne(q, 0, 0, 0, 'Z', .15); bouge(q, X(520, y), y + .12, zt + .02)
    xl = X(584, y); tour(xl, y + .28, zt + .02, [(0, 0), (.08, 0), (.09, .06), (.03, .14), (.02, .24), (0, .24)], mat('#5fb0a8', .3, coat=.7)); tour(xl, y + .28, zt + .22, [(.17, 0), (.1, .2), (.09, .2), (.16, 0)], mat('#fff0c8', .7, emi=1.1)); point((xl, y + .24, zt + .3), 20, '#ffd8a0', .07)
    # grand miroir psyché
    d = 6.55; cadre_rond(650, 122, 300, 640, 140, d - .03, .08, g, .06); coins(664, 136, 272, 612, 128, d, mat('#3a3468', .1, .3, coat=1, emi=.15), .04); [bille(X(a, d), d - .08, Z(b, d), .055, mat(c, .1, coat=1, emi=.3)) for a, b, c in ((800, 118, '#ff7ab8'), (650, 420, '#8ad8ff'), (950, 420, '#8ad8ff'))]; [fil([(X(800 + s * a, d), d - .06, Z(b, d)) for a, b in ((0, 112), (40, 82), (84, 96), (74, 126), (48, 118))], .03, g) for s in (-1, 1)]; [barre((X(800 + s * 172, d), d + .05, 0), (X(800 + s * 172, d), d + .05, Z(420, d)), .035, W2) for s in (-1, 1)]; [(barre((X(800 + s * 172, d), d - .3, .03), (X(800 + s * 172, d), d + .4, .03), .035, W2), bille(X(800 + s * 172, d), d + .05, Z(412, d), .06, g)) for s in (-1, 1)]; barre((X(628, d), d + .05, .12), (X(972, d), d + .05, .12), .03, W2)
    # placard, vêtements, boîte à souvenirs
    d = 6.95; A2 = mat('#f4ecf8', .5, coat=.2); rect(1062, 118, 416, 14, d, .5, A2, .02); [rect(p, 118, 18, 608, d, .5, A2, .02) for p in (1062, 1374)]; rect(1074, 130, 306, 590, d + .46, .04, mat('#6a5a98', .8), 0); rect(1062, 716, 330, 14, d, .5, A2, .01); barre((X(1076, d), d + .22, Z(196, d)), (X(1380, d), d + .22, Z(196, d)), .018, ACIER()); q = groupe(lambda: (bloc(.38, 0, 0, .76, .05, 2.64, A2, .02), bloc(.38, -.02, .55, .54, .05, 1.1, mat('#e8dcf0', .5, coat=.2), .02), bloc(.38, -.02, -.7, .54, .05, .9, mat('#e8dcf0', .5, coat=.2), .02), bille(.68, -.07, -.05, .03, g))); tourne(q, 0, 0, 0, 'Z', -.95); bouge(q, X(1392, d), d, Z(422, d)); CUR.extend(q)
    for i, (c, w) in enumerate((('#e8574a', .13), ('#4a7ac8', .12), ('#f0c860', .13), ('#5ab08a', .12), ('#e88ab8', .13))): px = X(1112 + i * 56, d + .2); y = d + .22; tour(px, y, Z(196, d) - 1.0, [(0, 0), (w * 1.0, 0), (w * .88, .5), (w * .95, .78), (w * .4, .9), (0, .92)], velours(c), 28); [fil([(px + s * w * .7, y, Z(196, d) - .22), (px + s * w * 1.05, y - .03, Z(196, d) - .5)], .038, velours(c)) for s in (-1, 1)]; fil([(px, y, Z(196, d) - .1), (px, y, Z(196, d) + .02), (px + .03, y, Z(196, d) + .03)], .007, ACIER())
    zt = Z(684, d); rect(1078, 684, 300, 12, d + .02, .44, A2, .008); x = X(1228, d); bo = mat('#ff7a8a', .5, coat=.4); bloc(x, d + .24, zt + .19, .72, .36, .36, bo, .03); bloc(x, d + .24, zt + .41, .76, .4, .1, mat('#ff9aa8', .5, coat=.4), .025); f = d + .055; bloc(x, f, zt + .13, .42, .015, .12, mat('#fffaf0', .7), .004); texte('♥ ♥ ♥', x, f - .012, zt + .13, .1, mat('#e8324a', .5), ep=.002).data.bevel_depth = .0005; (bloc(x, f - .03, zt + .3, .11, .05, .12, g if not e else ACIER(), .02), tore(x, f - .03, zt + .38, .04, .011, ACIER(), DEB)); bille(X(1330, d), d + .15, zt + .1, .1, mat('#f0c040', .5, coat=.5)); [tore(X(1330, d), d + .15, zt + .1, .101, .008, mat('#e8574a', .5), t) for t in ((0, 0, 0), (1.57, 0, .5))]
    o = cyl(X(800, 5.6), 5.6, .006, 1, .014, mat('#f0a8c0', .95, bump=.5), bev=0, v=72); o.scale = (1.35, .55, 1); [bille(X(1420, 5.9) + a, 5.9 + b, .06, 1, velours('#8ad0c8'), (.09, .19, .06)) for a, b in ((0, 0), (.22, .05))]; ciel('#9a8ab8', .45); aire((-1.4, .6, 3.4), (0, 6.8, .8), 2.6, 155, '#ffe0d0'); aire((2.4, 1.2, 3.4), (2.2, 7, 1), 1.8, 85, '#ffd8d8')
def autre_lou(e):
    mur('#8f62c0'); plancher('#a8708a', .36); W2, B2, g = bois('#d8a070'), mat('#fff4fa', .5, coat=.2), LAITON(); rect(-60, 682, 1720, 42, MUR - .08, .1, B2, .015); r = random.Random(6); [bille(X(r.random() * 1600, MUR), MUR - .003, Z(r.random() * 640, MUR), 1, mat('#a87ad8', .8), (.03, .006, .03)) for _ in range(70)]
    # toiles du petit garçon
    d = MUR - .05
    for i, (x, y, w, h, c) in enumerate(((104, 124, 162, 202, '#7a4ac0'), (284, 150, 122, 152, '#a85ad0'), (422, 116, 138, 182, '#5a4ab8'), (578, 156, 108, 138, '#c86ab8'))): tableau_lou(x, y, w, h, d, c)
    rect(224, 316, 122, 62, d, .05, mat('#fff8ec', .8), .008); rect(228, 320, 114, 54, d - .008, .02, mat('#5a8ad8', .75), .003); [tournesol(X(250 + k * 34, d - .02), d - .02, Z(348, d - .02), .07) for k in range(3)]
    # guirlande : fil et ampoules éteintes (le jeu les allume)
    pts = [(X(x, 7.2), 7.2, Z(60 + 34 * math.sin((x % 200) / 200 * math.pi), 7.2)) for x in range(-60, 1700, 20)]; fil(pts, .008, mat('#5a3a7a', .7)); [bille(X(x, 7.2), 7.18, Z(60 + 34 * math.sin((x % 200) / 200 * math.pi), 7.2) - .04, 1, mat(('#ffd860', '#ff9ad8', '#9ad8ff')[k % 3], .3, emi=1.4), (.032, .032, .045)) for k, x in enumerate(range(-20, 1660, 50))]
    # étagère et lune veilleuse, cubes
    d = 7.0; rect(726, 352, 184, 14, d, .42, W2, .012); [rect(p, 366, 10, 30, d + .2, .2, W2, .005) for p in (750, 876)]; x, z = X(800, d), Z(302, d); n, R1, cx = 40, .21, .115; out = [(math.cos(a) * R1, math.sin(a) * R1) for a in [1.0 + (math.tau - 2.0) * i / n for i in range(n + 1)]]; a1 = math.atan2(out[-1][1], out[-1][0] - cx); a2 = math.atan2(out[0][1], out[0][0] - cx); a1 = a1 % math.tau; ins = [(cx + math.cos(a) * math.hypot(out[0][0] - cx, out[0][1]), math.sin(a) * math.hypot(out[0][0] - cx, out[0][1])) for a in [a1 + (a2 - a1) * i / n for i in range(1, n)]]; o = prisme([(800 + (x + p) * F / d, 400 - (z + q - 1.5) * F / d) for p, q in out + ins], d + .1, .1, mat('#fff0a8', .5, emi=2.2), .025); point((x + .05, d - .05, z), 14, '#fff0b0', .12); cyl(x - .04, d + .15, Z(352, d) + .015, .1, .03, W2); [bloc(X(872, d) + a, d + .18, Z(352, d) + .055 + b, .1, .1, .1, mat(c, .5, coat=.3), .015, t) for a, b, c, t in ((0, 0, '#ff7a8a', .1), (.02, .1, '#6ac8e8', -.2))]
    # bureau, théière, tasses, miel, corbeille
    y = 6.4; zt = Z(534, y); x = X(1230, y); L = 474 * y / F; bloc(x, y + .3, zt - .03, L, .7, .06, W2, .02); [barre((x + s * (L / 2 - .1), y + q, zt - .06), (x + s * (L / 2 - .05), y + q, 0), .035, W2) for s in (-1, 1) for q in (.04, .56)]; bloc(x + L * .1, y + .3, zt - .13, L * .5, .5, .14, bois('#e8b888'), .015); [bille(x + L * .1 + a, y + .03, zt - .13, .022, g) for a in (-.25, .25)]
    xt = X(1096, y); T2 = mat('#fff4fa', .2, coat=1); tour(xt, y + .25, zt, [(0, 0), (.1, 0), (.18, .08), (.19, .16), (.13, .26), (.08, .28), (0, .28)], T2, 48); tour(xt, y + .25, zt + .27, [(.085, 0), (.06, .04), (0, .05)], mat('#a85ad0', .3, coat=.8)); bille(xt, y + .25, zt + .34, .028, mat('#a85ad0', .3, coat=.8)); meche([(xt + .15, y + .25, zt + .1), (xt + .27, y + .25, zt + .16), (xt + .33, y + .25, zt + .27)], .05, T2); tore(xt - .19, y + .25, zt + .16, .075, .018, T2, DEB); [bille(xt + math.cos(a) * .185, y + .25 - math.sin(a) * .185, zt + .13, .024, mat('#a85ad0', .4)) for a in (.5, 1.1, 1.7, 2.3)]
    x2 = X(1206, y); tour(x2, y + .25, zt, [(0, 0), (.075, 0), (.09, .06), (.08, .15), (.06, .16), (0, .16)], mat('#f0a82a', .1, coat=1, emi=.15)); cyl(x2, y + .25, zt + .175, .065, .03, mat('#fff4dc', .6)); bloc(x2, y + .155, zt + .08, .1, .012, .06, mat('#fffaf0', .7), .003); [tasse(X(p, y), y + .22, zt, c, '#a85ad0', s) for p, c, s in ((1270, '#fff4fa', 1), (1346, '#ffd0e0', 1))]; cyl(X(1418, y), y + .3, zt + .09, .06, .18, mat('#6ac8e8', .4, coat=.4)); [barre((X(1418, y), y + .3, zt + .1), (X(1418, y) + a, y + .3 + b, zt + .36), .011, mat(c, .5)) for a, b, c in ((-.08, 0, '#e8574a'), (-.02, .05, '#f0c040'), (.05, .02, '#5ab87a'), (.09, -.03, '#a85ad0'))]
    y = 6.0; x = X(1366, y); tour(x, y, 0, [(0, 0), (.19, 0), (.25, .52), (.235, .52), (.18, .04), (0, .04)], mat('#ff9ac0', .85, bump=.6, ech=2), 40); tore(x, y, .52, .245, .02, mat('#ffb8d4', .7)); (not e) and [relief(bille(x + a, y + b, .56 + c2, .09, mat('#f8f0ff', .85)), .03, 9, i) for i, (a, b, c2) in enumerate(((-.12, -.06, 0), (.08, -.08, .02), (0, .08, .05), (.13, .06, .0)))]
    # petit lit à étoiles, tapis, cubes et ballon
    y = 6.2; x0, x1 = X(92, y), X(520, y); L = x1 - x0; bloc(x0 + .04, y + .4, .55, .08, .84, 1.1, W2, .05); bloc(x1 - .03, y + .4, .36, .07, .84, .72, W2, .05); bloc(x0 + L / 2, y + .4, .28, L, .8, .14, W2, .02); bloc(x0 + L / 2, y + .4, .43, L - .1, .78, .2, mat('#fff8ff', .85, bump=.08), .08, seg=5); N2 = mat('#4a5ac8', .88, bump=.2); bloc(x0 + L * .63, y + .38, .53, L * .68, .86, .2, N2, .09, seg=6)
    [etoile3(x0 + L * .36 + i % 5 * .22, y - .06, .64 - i // 5 * .13 + i % 2 * .03, .05, mat('#ffe07a', .6, emi=.5)) for i in range(10)]; q = groupe(lambda: bloc(0, 0, 0, .4, .56, .18, mat('#fff8ff', .85, bump=.12), .08, seg=6)); tourne(q, 0, 0, 0, 'Y', -.35); bouge(q, x0 + .3, y + .38, .66)
    o = cyl(X(800, 5.5), 5.5, .006, 1, .014, mat('#6ac0c8', .95, bump=.5), bev=0, v=72); o.scale = (1.5, .55, 1); o = tore(X(800, 5.5), 5.5, .012, 1, .03, mat('#fff4dc', .95)); o.scale = (1.4, .49, .3); [bloc(X(1010, 5.4) + a, 5.5 + c3, .08 + b, .16, .16, .16, mat(c, .5, coat=.3), .025, t) for a, b, c3, c, t in ((0, 0, 0, '#ff7a8a', .3), (.2, 0, .1, '#ffd24a', -.2), (.1, .16, .05, '#6ac8e8', .1))]
    ciel('#a888d0', .45); aire((-1.4, .6, 3.4), (0, 6.8, .8), 2.6, 140, '#ffd8e8'); aire((2.4, 1.2, 3.4), (2.2, 7, 1), 1.8, 80, '#ffd8c0')
def autre_perso(e):
    def f():
        n, _, h = e.partition('-')
        if n == 'lapin':                                   # le doudou de Lou
            b, w = mat('#f4d8c8', .92, bump=.5, ech=2), mat('#ffb0c0', .9, bump=.2); bille(0, 0, -.95, 1, b, (.62, .52, .68)); bille(0, -.28, -1.0, 1, mat('#fff8f0', .9, bump=.4), (.4, .3, .46)); bille(0, -.05, .05, 1, b, (.74, .64, .62)); [(bille(s * .34, 0, .95, 1, b, (.17, .13, .56), (0, s * .16, 0)), bille(s * .34, -.1, .95, 1, w, (.09, .06, .42), (0, s * .16, 0))) for s in (-1, 1)]; bille(0, -.66, -.02, 1, w, (.08, .06, .06)); [bille(s * .5, -.35, -1.45, 1, b, (.2, .34, .18)) for s in (-1, 1)]; [fil([(s * .45, 0, -.6), (s * .75, -.1, -.75 if not h else -.4), (s * .85, -.15, -1.0 if not h else -.05)], .15, b) for s in (-1, 1)]
            k = groupe(lambda: ([oeil(s * .3, .17, .16, h, -.55, iris='#5a3018', s=s) for s in (-1, 1)], sourire(.2, -.2, -.64, h, .026), joues(.5, -.1, -.5, '#ff8a9a', .12))); CUR.extend(k); bille(-.3, -.42, -.8, 1, mat('#a85ad0', .8), (.12, .1, .12)); [barre((-.3 + a, -.53, -.72 + c), (-.3 + b2, -.53, -.72 + d2), .012, NOIR()) for a, b2, c, d2 in ((-.1, .1, -.18, 0), (-.1, .1, 0, -.18))]; meche([(0, -.5, -.42), (.24, -.55, -.36), (.4, -.45, -.5)], .11, mat('#5a8ad8', .8)); meche([(0, -.5, -.42), (-.24, -.55, -.36), (-.4, -.45, -.5)], .11, mat('#5a8ad8', .8))
        else:                                              # le reflet : même personne, éclairée par un autre monde
            P, H2 = mat('#e8b896', .5, sub=.2), mat('#3a2a5a', .75, bump=.3); tour(0, 0, -1.9, [(0, 0), (.95, 0), (.92, .5), (.74, .95), (.3, 1.14), (.2, 1.2), (0, 1.2)], mat('#8a52c8', .8, bump=.2)); cyl(0, 0, -.66, .19, .3, P); bille(0, 0, .02, 1, P, (.66, .6, .66)); [bille(s * .64, .05, -.02, .1, P) for s in (-1, 1)]; bille(0, .14, .2, 1, H2, (.72, .62, .6)); [meche([(s * .6, .05, .3), (s * .78, 0, -.15), (s * .62, -.06, -.55)], .2, H2) for s in (-1, 1)]; [meche([(-.1, -.5, .56), (a, -.55, .44), (a * 1.6, -.4, .2)], .15, H2) for a in (-.36, -.1, .22, .42)]; bille(0, -.62, -.08, 1, P, (.08, .1, .08))
            k = groupe(lambda: ([oeil(s * .25, .06, .16, h if h != 'triste' else '', -.53, iris='#8a4ad0', s=s) for s in (-1, 1)], sourire(.2, -.28, -.57, h, .026), joues(.42, -.16, -.5, '#ff8a9a', .11))); CUR.extend(k); [fil([(s * .14, -.58, .27 + (.05 if h == 'triste' else 0)), (s * .27, -.54, .3), (s * .38, -.47, .25)], .028, H2) for s in (-1, 1)]; [fil([(s * .7, 0, -.98), (s * .85, -.3, -1.4), (s * .3, -.72, -1.15)], .15, mat('#8a52c8', .8, bump=.2)) if not (h == 'joie' and s > 0) else fil([(.7, 0, -.98), (1.02, -.4, -1.0), (.95, -.65, -.4)], .15, mat('#8a52c8', .8, bump=.2)) for s in (-1, 1)]; [bille(*((s * .28, -.76, -1.1) if not (h == 'joie' and s > 0) else (.94, -.7, -.3)), .15, P) for s in (-1, 1)]
    g = groupe(f); grossit(g, .42); bouge(g, 0, 6, Z(420, 6)); ciel('#dcd0f0', .6); aire((-1.6, 3.4, 3.4), (0, 6, 1.4), 1.6, 80, '#fff0dc'); aire((2, 7.4, 2.6), (0, 6, 1.4), 1, 60, '#d8b8ff')

# ------------------------------------------------------------ La Recette de Bà Hạnh : appartement, salle du restaurant, cuisine
def tete_ba(h='', jeune=False):                          # Bà Hạnh, origine au centre du visage (rayon ~ .66)
    P = mat('#f0c49c', .55, sub=.2); H2 = mat('#e8e4ea' if not jeune else '#2a2028', .75, bump=.3); bille(0, 0, 0, 1, P, (.68, .6, .64)); [bille(s * .66, .05, -.02, .1, P) for s in (-1, 1)]; bille(0, .16, .16, 1, H2, (.74, .6, .62)); [bille(s * .34, -.36, .45, 1, H2, (.4, .22, .2), (0, s * .45, 0)) for s in (-1, 1)]; bille(0, .1, .86, .27, H2); tore(0, .1, .7, .17, .04, mat('#e8574a', .5)); bille(0, -.61, -.08, 1, P, (.08, .1, .07))
    [oeil(s * .25, .05, .14, h or 'joie', -.53, iris='#5a3018', s=s) for s in (-1, 1)]; sourire(.21, -.27, -.56, 'joie', .026); joues(.42, -.15, -.49, '#ff8a7a', .12)
def tete_ong(): P = mat('#eebf96', .55, sub=.2); H2 = mat('#3a2a28', .75, bump=.3); bille(0, 0, 0, 1, P, (.68, .6, .66)); [bille(s * .66, .05, -.02, .1, P) for s in (-1, 1)]; bille(0, .17, .24, 1, H2, (.73, .58, .56)); [bille(a, -.36, .56, .2, H2) for a in (-.3, -.02, .26)]; bille(0, -.61, -.08, 1, P, (.08, .1, .07)); [oeil(s * .25, .05, .14, '', -.53, iris='#4a2a18', s=s) for s in (-1, 1)]; sourire(.2, -.28, -.56, 'joie', .024); joues(.42, -.15, -.49, '#ff8a7a', .1)
def portrait_ba(px, py, w, h, d, qui):                    # cadre doré et buste en bas-relief
    rect(px - 7, py - 7, w + 14, h + 14, d, .06, OR(), .015); rect(px, py, w, h, d - .012, .03, mat('#f6e2bc' if qui == 'ba' else '#cfe4e0', .8), .004); f = d - .03
    def b(): bille(0, .3, -1.25, 1, mat('#a8324a' if qui == 'ba' else '#fff8ec', .8), (.95, .4, .75)); (tete_ba() if qui == 'ba' else tete_ong())
    q = groupe(b); grossit(q, w * .0019 * d / 6.9); aplatit(q, .2); bouge(q, X(px + w / 2, f), f - .02, Z(py + h * .5, f)); CUR.extend(q)
def bol(x, y, z, k=1, plein=False):                       # bol de porcelaine à filet bleu
    tour(x, y, z, [(0, 0), (.07 * k, 0), (.07 * k, .02 * k), (.15 * k, .07 * k), (.185 * k, .14 * k), (.175 * k, .14 * k), (.13 * k, .07 * k), (0, .05 * k)], mat('#fffaf0', .2, coat=1), 48); tore(x, y, z + .115 * k, .172 * k, .008 * k, mat('#3a6ac0', .3, coat=.8))
    if plein: cyl(x, y, z + .118 * k, .162 * k, .012, mat('#d8964a', .1, coat=1), bev=0); [fil([(x + a * k, y - .1 * k, z + .13 * k), (x + a * k * .6, y, z + .145 * k), (x + a * k * 1.1, y + .09 * k, z + .13 * k)], .009 * k, mat('#fff4d8', .5)) for a in (-.1, -.07, -.04, -.01, .02)]; [bille(x + a * k, y + b * k, z + .145 * k, 1, mat(c, .55), (r * k, r * .8 * k, .016 * k), (0, .2, a * 9)) for a, b, r, c in ((.06, -.05, .05, '#c8605a'), (.1, .02, .045, '#a84a40'), (.04, .05, .05, '#d8786a'))]; [bille(x + math.cos(i * 2.4) * .1 * k, y + math.sin(i * 2.4) * .1 * k, z + .15 * k, .013 * k, mat(('#4aa850', '#fff8e0', '#7ac850')[i % 3], .5)) for i in range(12)]
def lampion(px, py, d, k=1, c='#e83a3a'):
    x, z = X(px, d), Z(py, d); barre((x, d, z + .2 * k), (x, d, 3.4), .008, NOIR()); bille(x, d, z, 1, mat(c, .6, emi=.55), (.2 * k, .2 * k, .17 * k)); [tore(x, d, z + a * k, r * k, .006, mat('#ffb04a', .5, emi=.4)) for a, r in ((-.1, .163), (-.035, .197), (.035, .197), (.1, .163))]; [cyl(x, d, z + a * k, .09 * k, .035 * k, OR()) for a in (-.17, .17)]; [barre((x + a, d, z - .18 * k), (x + a * 1.6, d, z - .4 * k), .008, mat('#ffcf4a', .7)) for a in (-.03, -.01, .01, .03)]
def tabouret(px, d, h=.46, c='#e8483a'): x = X(px, d); bloc(x, d, h, .4, .4, .06, mat(c, .4, coat=.4), .025); [barre((x + a * .14, d + b * .14, h), (x + a * .19, d + b * .19, 0), .026, mat(c, .4, coat=.4)) for a in (-1, 1) for b in (-1, 1)]
def pho_appart(e):
    mur('#e0b070', ((70, 110, 320, 320),)); croisee(70, 110, 320, 320, 2, 2, '#fffaf0'); plancher('#b87848', .36); W2, B2, R2 = bois('#a8643a'), mat('#fffaf0', .5, coat=.2), mat('#b02a30', .35, coat=.7); rect(-60, 682, 1720, 42, MUR - .08, .1, B2, .015); [rect(p, -60, 5, 742, MUR - .008, .012, mat('#ecc48a', .85), 0) for p in range(-40, 1700, 64) if not 40 < p < 420]; rect(40, 434, 380, 20, MUR - .3, .48, B2, .02); plante(X(110, 7.1), 7.1, Z(434, 7.1), .38, n=16, pot='#4a90b8'); bille(X(330, 7.1), 7.1, Z(434, 7.1) + .07, .07, mat('#f5a02a', .5, bump=.1)); barre((X(40, 7.35), 7.35, Z(98, 7.35)), (X(424, 7.35), 7.35, Z(98, 7.35)), .018, LAITON())
    [rect(p + k * 13, 100, 15, 330, MUR - .13 - (k % 2) * .035, .05, velours('#c8484a'), .02) for p in (36, 386) for k in range(3)]
    d = MUR - .04; rect(450, 140, 84, 120, d, .04, mat('#fffaf0', .8), .006); rect(450, 140, 84, 28, d - .01, .05, mat('#d8323a', .5), .006); cyl(X(492, d), d - .03, Z(134, d), .018, .04, LAITON(), rot=DEB)
    # autel laqué, portraits, encens, fruits, bougies
    d = 7.2; rect(576, 126, 408, 290, d, .1, R2, .02); [rect(*q, d - .03, .06, OR(), .008) for q in ((584, 134, 392, 7), (584, 134, 7, 272), (969, 134, 7, 272))]; rect(594, 144, 372, 262, d - .015, .02, mat('#8a1c28', .6), .003); portrait_ba(620, 160, 120, 160, d - .05, 'ong'); portrait_ba(820, 160, 120, 160, d - .05, 'ba'); f = d - .06; rect(757, 214, 46, 62, f, .04, OR(), .01); rect(762, 219, 36, 52, f - .012, .03, mat('#fff0cc', .8), .003); [bille(X(p, f - .03), f - .03, Z(q, f), 1, mat(c, .7), (.012 * g, .008, .012 * g)) for p, q, c, g in ((780, 236, '#c8743a', 2), (776, 250, '#5a7ac8', 2.2), (784, 250, '#e8574a', 2.2))]
    d = 6.75; R3 = mat('#9a2028', .35, coat=.7); rect(552, 406, 456, 26, d - .06, .66, R2, .018); rect(570, 430, 420, 318, d, .55, R3, .02); [(rect(p, 452, 180, 240, d - .02, .04, R2, .015), [rect(*q, d - .035, .03, OR(), .006) for q in ((p + 8, 460, 164, 5), (p + 8, 679, 164, 5), (p + 8, 460, 5, 224), (p + 167, 460, 5, 224))], fleur3(X(p + 90, d - .05), d - .05, Z(572, d), .2)) for p in (590, 790)]; zt = Z(406, d - .06)
    xb = X(785, d); tour(xb, d + .05, zt, [(0, 0), (.09, 0), (.1, .03), (.17, .1), (.18, .15), (.16, .15), (.14, .1), (0, .1)], OR(), 48); cyl(xb, d + .05, zt + .13, .155, .02, mat('#d8ccc0', .95, bump=.4), bev=0); [barre((xb + a * .7, d + .05, zt + .13), (xb + a, d + .05, zt + .36), .007, mat('#d8323a', .7)) for a in (-.055, 0, .055)]
    xf = X(935, d); tour(xf, d + .05, zt, [(0, 0), (.08, 0), (.04, .05), (.2, .1), (.21, .12), (0, .1)], OR(), 40); [bille(xf + a, d + .05 + b, zt + c, r, mat(k, .45, coat=.3, bump=.05)) for a, b, c, r, k in ((-.1, 0, .18, .075, '#f5982a'), (.1, 0, .18, .075, '#f5982a'), (0, -.08, .18, .075, '#e8483a'), (0, .05, .28, .085, '#f0d23a'), (0, .08, .18, .07, '#7ab84a'))]
    for p in (616, 990): x = X(p, d); tour(x, d + .02, zt, [(0, 0), (.06, 0), (.03, .03), (.025, .1), (.05, .12), (0, .12)], OR(), 28); cyl(x, d + .02, zt + .17, .028, .13, mat('#e8483a', .5, sub=.2))
    # étagère et lecteur de cassettes
    d = 7.0; rect(1100, 268, 420, 14, d, .46, W2, .012); [rect(p, 282, 12, 32, d + .2, .24, LAITON(), .005) for p in (1140, 1468)]; rect(1158, 188, 184, 80, d + .08, .25, mat('#3a9aa0', .4, coat=.5), .04); rect(1176, 202, 110, 46, d + .06, .03, mat('#20323c', .3, coat=.6), .01); rect(1296, 204, 32, 12, d + .06, .03, mat('#e8483a', .5), .005); [rect(1296, 222 + k * 9, 32, 4, d + .06, .03, mat('#20323c', .5), .002) for k in range(4)]; [rect(1180 + k * 27, 253, 20, 9, d + .05, .04, mat('#fff4dc', .5), .004) for k in range(4)]; fil([(X(1174, d), d + .2, Z(188, d)), (X(1180, d), d + .2, Z(164, d)), (X(1320, d), d + .2, Z(164, d)), (X(1326, d), d + .2, Z(188, d))], .016, mat('#2a7a80', .4)); [livre(X(p, d + .1), d + .1, Z(268, d), .1, .22, h, c, q) for p, h, c, q in ((1382, .27, '#e8b04a', 0), (1408, .24, '#5a90c8', 0), (1434, .29, '#c84a5a', 0), (1462, .25, '#5aa870', -.14))]
    # petite table, carnet, lampe
    y = 6.3; zt = Z(566, y); x = X(1246, y); bloc(x, y + .22, zt - .025, .76, .56, .05, W2, .02); bloc(x, y + .22, zt - .12, .64, .46, .13, W2, .015); bille(x, y - .03, zt - .12, .022, LAITON()); [barre((x + a * .3, y + .22 + b * .2, zt - .1), (x + a * .34, y + .22 + b * .22, 0), .026, W2) for a in (-1, 1) for b in (-1, 1)]; xl = X(1309, y); tour(xl, y + .3, zt, [(0, 0), (.085, 0), (.09, .05), (.035, .16), (.02, .32), (0, .32)], mat('#4a90b8', .25, coat=.9)); tour(xl, y + .3, zt + .3, [(.18, 0), (.1, .19), (.09, .19), (.17, 0)], mat('#fff0c8', .7, emi=1.1)); point((xl, y + .2, zt + .38), 24, '#ffd8a0', .07)
    if not e: [bloc(X(p, y), y + b, zt + .008 + i * .006, .15, .11, .005, mat('#fff4dc', .85), .001, a) for i, (p, b, a) in enumerate(((1192, .02, -.3), (1236, .0, .25), (1212, .14, .1), (1256, .16, -.5), (1218, .05, .7)))]
    else: q = groupe(lambda: (bloc(0, 0, .035, .26, .19, .07, mat('#c8384a', .5, coat=.3), .012), bloc(.006, -.006, .035, .245, .19, .045, mat('#fff4dc', .8), .003), bloc(-.03, 0, .072, .03, .194, .004, mat('#ffcf4a', .5), .001))); tourne(q, 0, 0, 0, 'Z', .15); bouge(q, X(1224, y), y + .1, zt)
    # fauteuil au coussin brodé
    y = 6.1; x = X(1458, y); C = velours('#4a8a70'); C2 = velours('#5a9c80'); bloc(x, y + .3, .3, .86, .74, .28, C, .08, seg=6); bloc(x, y + .6, .72, .82, .22, .9, C, .12, seg=6); [bloc(x + s * .42, y + .26, .44, .19, .76, .46, C, .09, seg=6) for s in (-1, 1)]; bloc(x, y + .2, .47, .64, .6, .16, C2, .07, seg=6); [cyl(x + s * .34, y, .07, .035, .14, W2) for s in (-1, 1)]; q = groupe(lambda: (bloc(0, 0, 0, .46, .13, .42, velours('#fff0cc'), .06, seg=6), [fil([(-.12, -.075, -.1), (0, -.085, .02), (.1, -.075, .12)], .014, mat('#fffdf8', .8)), fil([(-.02, -.08, 0), (.02, -.078, -.13)], .008, mat('#3a3a4a', .8)), bille(0, -.075, -.01, 1, mat('#8ac0d8', .8), (.09, .012, .045), (0, -.6, 0)), bille(.11, -.078, .13, .02, mat('#e8483a', .7))])); tourne(q, 0, 0, 0, 'X', -.25); bouge(q, x, y + .28, .76); CUR.extend(q)
    o = cyl(X(800, 5.5), 5.5, .006, 1, .014, mat('#b83a3a', .95, bump=.5), bev=0, v=72); o.scale = (1.75, .5, 1); o = tore(X(800, 5.5), 5.5, .012, 1, .03, mat('#ffcf6a', .95)); o.scale = (1.62, .43, .3); [bloc(X(p, 5.35), 5.35, .02 + .03, .1, .24, .05, mat('#d8323a', .5), .03) for p in (560, 590)]
    ciel('#c8a880', .45); aire((-1.4, .6, 3.4), (0, 6.8, .8), 2.6, 165, '#ffe0b8'); aire((2.4, 1.2, 3.4), (2.2, 7, 1), 1.8, 75, '#ffd8b0'); aire((X(230, 8.6), 8.6, 2.6), (-1, 5, .4), 1.2, 60, '#c8d8ff')
def fleur3(x, y, z, k): [bille(x + math.cos(a) * k * .5, y, z + math.sin(a) * k * .5, 1, OR(), (k * .34, .014, k * .24), (0, -a, 0)) for a in [i * math.tau / 6 + .5 for i in range(6)]]; bille(x, y - .01, z, 1, mat('#ffe9a8', .4), (k * .2, .02, k * .2))
def pho_salle(e):
    mur('#62b09a', ((70, 90, 330, 330),)); croisee(70, 90, 330, 330, 2, 1, '#fffaf0'); W2, B2, g = bois('#b87040'), mat('#fffaf0', .5, coat=.2), LAITON(); rect(-60, 556, 1720, 168, MUR - .06, .08, mat('#2f7a70', .5, coat=.2), .01); rect(-60, 546, 1720, 14, MUR - .09, .1, B2, .008); a1, a2 = mat('#fff6e4', .35, coat=.5), mat('#d8574a', .35, coat=.5); [bloc(-4.95 + i * .55, 3.0 + j * .55, -.02, .545, .545, .04, a1 if (i + j) % 2 else a2, .004, seg=1) for i in range(19) for j in range(10)]; rect(40, 424, 390, 20, MUR - .3, .48, B2, .02); plante(X(120, 7.1), 7.1, Z(424, 7.1), .4, n=16, pot='#e8a03a')
    lampion(470, 74, 6.6); lampion(1110, 74, 6.6); lampion(1520, 60, 6.6, .9, '#ffb03a')
    d = MUR - .06; rect(512, 102, 576, 216, d, .08, W2, .02); rect(526, 116, 548, 188, d - .02, .06, mat('#24564c', .8, bump=.05), .006); [bille(X(p, d), d - .06, Z(q, d), .03, OR()) for p in (519, 1081) for q in (109, 311)]
    r = random.Random(8)
    for k in range(6): x, y0 = 1160 + k % 3 * 100, 96 + k // 3 * 86; c = ('#e8574a', '#f0b83a', '#5a90c8', '#5aa870', '#e88ab0', '#8a6ac8')[k]; rect(x - 4, y0 - 4, 92, 80, d, .05, mat(c, .4, coat=.4), .01); rect(x + 4, y0 + 4, 76, 64, d - .015, .04, mat(('#fff0d0', '#d8f0f0')[k % 2], .8), .003); [(bille(X(x + p, d - .04), d - .04, Z(y0 + 32, d), 1, mat(q, .6), (.042, .014, .045)), bille(X(x + p, d - .04), d - .035, Z(y0 + 26, d), 1, mat(h, .8), (.046, .014, .032)), bille(X(x + p, d - .04), d - .035, Z(y0 + 58, d), 1, mat(v, .8), (.06, .012, .05))) for p, q, h, v in ((28, '#f0c49c', '#2a2028', '#e8574a'), (56, '#eebf96', ('#e8e4ea', '#2a2028')[k % 2], '#5a90c8'))]
    # table, chaises basses, assiette d'herbes, condiments
    y = 5.8; zt = Z(604, y); x = X(350, y); L = 486 * y / F; bloc(x, y + .3, zt - .025, L, .68, .05, W2, .02); [barre((x + a * L * .44, y + .3 + b * .26, zt - .04), (x + a * L * .47, y + .3 + b * .28, 0), .032, W2) for a in (-1, 1) for b in (-1, 1)]; tabouret(180, 5.35, .4); tabouret(500, 5.35, .4, '#4a90c8')
    xp = X(340, y); tour(xp, y + .26, zt, [(0, 0), (.14, 0), (.3, .035), (.31, .045), (.15, .018), (0, .018)], mat('#fffaf0', .2, coat=1), 56); tore(xp, y + .26, zt + .042, .3, .006, mat('#3a6ac0', .3))
    if e != 'herbes': [feuille(xp + a, y + .22, zt + .03, .16, .07, az, .3, mat('#5ab050', .6), .4) for a, az in ((-.08, .5), (.02, 1.6), (.06, 2.6))]
    else: [feuille(xp + math.cos(i * 2.4) * .1, y + .26 + math.sin(i * 2.4) * .08, zt + .04, .2, .08, i * 1.1, .4, mat(('#3a9a48', '#6ac058', '#2a7a3a', '#8ad060')[i % 4], .6), .9) for i in range(16)]; [fil([(xp + .12 + i * .012, y + .12 + i % 3 * .03, zt + .05), (xp + .18 + i * .008, y + .14, zt + .08), (xp + .23, y + .1 + i * .012, zt + .05)], .009, mat('#fffae8', .5)) for i in range(8)]; [bille(xp + a, y + .06, zt + .06, 1, mat('#a8e04a', .5, coat=.3), (.05, .035, .035)) for a in (-.16, -.07)]; [tore(xp + .03 + i * .05, y + .05, zt + .055, .017, .007, mat('#f0322a', .4, coat=.5), (.4 * i, 0, 0)) for i in range(4)]
    cyl(X(465, y), y + .22, zt + .12, .048, .24, mat('#e8382a', .35, coat=.6)); tour(X(465, y), y + .22, zt + .24, [(.045, 0), (.02, .05), (.008, .09), (0, .09)], mat('#3aa04a', .4)); cyl(X(501, y), y + .22, zt + .1, .046, .2, mat('#6a3420', .25, coat=.9)); cyl(X(501, y), y + .22, zt + .23, .025, .06, mat('#ffcf4a', .4)); cyl(X(501, y), y + .22, zt + .1, .048, .08, mat('#fff0cc', .7), bev=0); cyl(X(536, y), y + .26, zt + .08, .05, .16, mat('#4a90c8', .3, coat=.7)); [barre((X(536, y), y + .26, zt + .1), (X(536, y) + a, y + .26 + b, zt + .33), .007, bois('#e0b070')) for a, b in ((-.05, 0), (-.02, .03), (.02, -.02), (.05, .02))]
    # comptoir de bois, mot, bols, caisse, chat porte-bonheur
    y = 6.0; zt = Z(472, y); x = X(1206, y); L = 690 * y / F; bloc(x, y + .32, zt / 2, L - .06, .6, zt, W2, .02); bloc(x, y + .3, zt, L + .04, .72, .06, bois('#e0a868'), .02); [bloc(X(938 + k * 134, y), y + .01, zt * .5 - .02, .44, .04, zt * .72, mat('#d8574a', .5, coat=.3), .025) for k in range(5)]; [fleur3(X(938 + k * 134, y), y - .015, zt * .5, .15) for k in range(5)]; zt += .03; bloc(X(960, y), y + .06, zt + .005, .36, .13, .006, mat('#ffe26a', .8), .002, .08); [bloc(X(960, y) + .01, y + .03 + k * .035, zt + .009, .28 - k * .05, .008, .002, mat('#7a5a30', .8), 0, .08) for k in range(3)]; barre((X(1012, y), y + .08, zt + .01), (X(1034, y), y + .02, zt + .01), .008, mat('#e8574a', .5))
    if e != 'bol': [bol(X(1086 + s * 58, y), y + .3, zt + k * .055, .56) for s in range(3) for k in range(4)]
    else: [bol(X(1086 + s * 116, y), y + .34, zt + k * .055, .56) for s in range(2) for k in range(4)]; bol(X(1144, y), y + .16, zt, .92, True); [barre((X(1190, y), y + .02 + a, zt + .012), (X(1246, y), y + .06 + a, zt + .012), .006, bois('#c84a3a')) for a in (0, .025)]
    cyl(X(1262, y), y + .3, zt + .08, .05, .16, mat('#fff4dc', .4, coat=.4)); [barre((X(1262, y), y + .3, zt + .08), (X(1262, y) + a, y + .3, zt + .26), .008, ACIER()) for a in (-.05, -.02, .02, .05)]
    xr = X(1398, y); rg = mat('#e8b04a', .35, .2, coat=.6); bloc(xr, y + .3, zt + .1, .54, .42, .2, rg, .03); q = groupe(lambda: bloc(0, 0, 0, .5, .24, .05, mat('#fff0cc', .5), .02) and [bloc(-.19 + i % 6 * .076, -.05 + i // 6 * .085, .035, .05, .055, .03, mat('#d8574a' if i % 6 == 5 else '#3a5a6a', .4, coat=.4), .01) for i in range(12)]); tourne(q, 0, 0, 0, 'X', .5); bouge(q, xr, y + .2, zt + .24); bloc(X(1410, y), y + .42, zt + .38, .4, .14, .2, rg, .03); bloc(X(1410, y), y + .345, zt + .38, .32, .02, .11, mat('#1a3a30', .3), .005)
    xc, w = X(1516, y), mat('#fffaf0', .35, coat=.6); bille(xc, y + .3, zt + .1, 1, w, (.11, .1, .12)); bille(xc, y + .28, zt + .25, 1, w, (.11, .1, .095)); [tour(xc + s * .065, y + .28, zt + .31, [(.04, 0), (.004, .075), (0, .075)], mat('#ffb0a8', .5), 20) for s in (-1, 1)]; bille(xc + .1, y + .26, zt + .28, 1, w, (.03, .035, .09)); tore(xc, y + .28, zt + .175, .075, .014, mat('#e8382a', .5)); bille(xc, y + .19, zt + .165, .022, OR()); bille(xc, y + .19, zt + .08, 1, OR(), (.04, .015, .055)); [fil([(xc + s * .04 - .018, y + .182, zt + .255), (xc + s * .04, y + .178, zt + .27), (xc + s * .04 + .018, y + .182, zt + .255)], .005, NOIR()) for s in (-1, 1)]
    ciel('#a8c8b8', .5); aire((-1.4, .6, 3.4), (0, 6.8, .8), 2.6, 170, '#fff0d8'); aire((2.4, 1.2, 3.4), (2.2, 7, 1), 1.8, 90, '#ffe0c0'); aire((X(235, 8.6), 8.6, 2.6), (-1, 5, .4), 1.2, 60, '#c8d8ff')
def pho_cuisine(e):
    mur('#e8ece0'); a1, a2 = mat('#f8f6ea', .25, coat=.7), mat('#7ac0b0', .25, coat=.7); s = 60; [rect(-60 + i * s + 1.5, -40 + j * s + 1.5, s - 3, s - 3, MUR - .01, .03, a2 if j == 7 or (j == 9 and i % 2) else a1, .006, 2) for i in range(29) for j in range(13)]; b1, b2 = mat('#c87850', .5, coat=.3), mat('#b86a46', .5, coat=.3); [bloc(-4.95 + i * .55, 3.0 + j * .55, -.02, .535, .535, .04, b1 if (i * 7 + j * 3) % 4 else b2, .008, seg=1) for i in range(19) for j in range(10)]; W2, g = bois('#b87040'), LAITON()
    # ampoule, étagère à épices, balance
    x = X(780, 6.4); barre((x, 6.4, Z(48, 6.4)), (x, 6.4, 3.6), .008, NOIR()); tour(x, 6.4, Z(66, 6.4), [(.24, 0), (.08, .13), (.05, .17), (0, .17)], mat('#e8574a', .4, coat=.6)); bille(x, 6.4, Z(66, 6.4), .06, mat('#fff4c8', .4, emi=5)); point((x, 6.35, Z(84, 6.4)), 30, '#ffe6b0', .08)
    d = 7.0; [rect(90, b, 380, 14, d, .42, W2, .012) for b in (270, 410)]; [rect(p, 176, 12, 248, d + .02, .4, W2, .01) for p in (80, 468)]; cols = ('#8a4426', '#d8783a', '#a86a3a', '#c8a050', '#e8c850', '#9a7a3a', '#f0a830', '#6a3a20', '#c8884a')
    for k, c in enumerate(cols): h = k < 5; px = 126 + k * 74 if h else 138 + (k - 5) * 84; zb = Z(270 if h else 410, d); H = .2 + k % 3 * .035; xx = X(px, d); cyl(xx, d + .2, zb + H / 2, .115, H, mat(c, .8, bump=.4, ech=3)); tour(xx, d + .2, zb, [(.121, 0), (.121, H + .02), (.1, H + .05)], mat('#e8f4f4', .1, coat=1, alpha=.25)); cyl(xx, d + .2, zb + H + .07, .105, .05, mat(('#e8574a', '#4a90c8')[k % 2], .4, coat=.4)); bloc(xx, d + .075, zb + H * .5, .12, .008, .08, mat('#fffaf0', .8), .002)
    # note de goût au mur
    q = groupe(lambda: (bloc(0, 0, 0, 1.31, .012, .52, mat('#fff0cc', .85), .004), [cyl(s * .6, -.015, .2, .022, .03, mat('#e8574a', .4), rot=DEB) for s in (-1, 1)])); bouge(q, X(770, MUR - .05), MUR - .05, Z(150, MUR - .05)); CUR.extend(q)
    # fourneau et marmite
    y = 5.4; zt = Z(704, y); x = X(760, y); L = 460 * y / F; A3 = mat('#d8574a', .35, coat=.6); bloc(x, y + .4, zt / 2 + .02, L - .06, .8, zt - .06, A3, .04); bloc(x, y + .4, zt, L + .02, .88, .05, mat('#fff0dc', .3, coat=.5), .015); [cyl(x + (k - 1.5) * .3, y - .03, zt - .12, .045, .05, g, rot=DEB) for k in range(4)]; bloc(x, y - .02, zt - .29, .9, .04, .14, mat('#a83a34', .4, coat=.4), .02); [tore(x, y + .42, zt + .045, r, .014, NOIR()) for r in (.3, .5)]
    R0, H = 180 * (y + .42) / F, .9; po = mat('#d4dae0', .22, .9); tour(x, y + .42, zt + .07, [(0, 0), (R0 * .96, 0), (R0, .05), (R0, H), (R0 + .025, H + .01), (R0 + .025, H + .035), (R0 - .03, H + .035), (R0 - .03, H - .12), (0, H - .12)], po, 72); cyl(x, y + .42, zt + .07 + H - .06, R0 - .03, .02, mat('#d8964a', .1, coat=1), bev=0); [fil([(x + s * R0, y + .3, zt + .72), (x + s * (R0 + .13), y + .3, zt + .72), (x + s * (R0 + .13), y + .3, zt + .54), (x + s * R0, y + .3, zt + .54)], .025, mat('#e8574a', .4)) for s in (-1, 1)]; barre((x + .3, y + .42, zt + .8), (x + .66, y + .3, zt + 1.36), .02, po); tore(x + .68, y + .3, zt + 1.4, .04, .01, po, DEB)
    # brasero de terre cuite sur son tabouret
    y = 6.2; xb = X(1110, y); tabouret(1110, y, .5, '#4a90b8'); tour(xb, y, .55, [(0, 0), (.2, 0), (.22, .04), (.27, .3), (.29, .33), (.25, .33), (.22, .24), (0, .24)], mat('#d87a48', .8, bump=.2), 44); r = random.Random(2); [relief(bille(xb + math.cos(i * 2.4) * .16, y + math.sin(i * 2.4) * .16, .83, .055, mat('#ff6a2a' if i % 2 else '#4a3028', .8, emi=1.6 if i % 2 else 0)), .012, 9, i) for i in range(9)]; [barre((xb + a, y - .27, .89), (xb + a, y + .27, .89), .008, NOIR()) for a in (-.16, -.08, 0, .08, .16)]; relief(bille(xb - .09, y - .03, .95, 1, mat('#a8683a', .85, bump=.3), (.09, .075, .06)), .012, 6, 1); relief(bille(xb + .09, y, .94, 1, mat('#8a4a28', .85, bump=.3), (.08, .07, .05)), .012, 6, 4); bille(xb + .01, y - .16, .93, 1, mat('#e8c890', .8), (.05, .04, .035))
    # plan de travail, planche, couperet
    y = 6.0; zt = Z(604, y); x = X(285, y); L = 450 * y / F; bloc(x, y + .3, zt / 2, L - .05, .56, zt, mat('#4a9a90', .5, coat=.3), .025); [(bloc(x + s * L * .24, y, zt * .46, L * .43, .04, zt * .7, mat('#5aaca0', .5, coat=.3), .02), bille(x + s * .07, y - .03, zt * .6, .025, g)) for s in (-1, 1)]; bloc(x, y + .3, zt, L + .03, .68, .06, mat('#fff0dc', .3, coat=.5), .015); xp = X(262, y); cyl(xp, y + .24, zt + .065, .32, .07, bois('#e8b070')); [bille(xp - .2 + k * .07, y + .12, zt + .13, 1, mat(('#d8605a', '#e88078')[k % 2], .5, coat=.2), (.07, .1, .035), (.0, .5, 0)) for k in range(5)]; [cyl(xp + .06 + i % 3 * .05, y + .34 + i // 3 * .06, zt + .115, .02, .025, mat('#8ad060', .5)) for i in range(6)]
    q = groupe(lambda: (bloc(0, 0, 0, .3, .012, .17, ACIER(), .005), barre((.15, 0, .05), (.36, 0, .05), .024, bois('#8a4a2a')))); tourne(q, 0, 0, 0, 'X', -.12); bouge(q, xp + .22, y + .08, zt + .19); [relief(bille(X(p, y), y + .36, zt + .1, 1, mat('#e8c080', .7), (.08, .07, .075)), .008, 8, p) for p in (88, 122)]; [barre((X(440 + i * 9, y), y + .4, zt + .04), (X(446 + i * 13, y), y + .44, zt + .42), .013, mat('#7ac060', .5)) for i in range(5)]
    # étagère haute, boîte en fer à fleurs, bols
    d = 6.95; rect(1120, 270, 400, 14, d, .46, W2, .012); [rect(p, 284, 12, 32, d + .2, .24, g, .005) for p in (1150, 1476)]; bx = mat('#3a6ac8', .35, .2, coat=.7); rect(1190, 184, 150, 86, d + .06, .34, bx, .03); rect(1184, 176, 162, 20, d + .04, .38, mat('#4a7ad8', .35, .2, coat=.7), .015); rect(1190, 252, 150, 6, d + .045, .02, OR(), .002); [(fleur3(X(1212 + k * 26, d), d + .045, Z(222, d), .075)) for k in range(5) if k != 2]; cadenas(1265, 236, d + .02, 26); [bol(X(1392 + s * 50, d), d + .24, Z(270, d) + k * .05, .52) for s in range(3) for k in range(3 - s % 2)]
    # jarre de riz
    y = 5.9; x = X(1340, y); J = mat('#a85a34', .3, coat=.9, bump=.05); tour(x, y, 0, [(0, 0), (.24, 0), (.34, .2), (.375, .42), (.32, .64), (.25, .72), (.27, .76), (.22, .76), (0, .7)], J, 64); tore(x, y, .5, .365, .014, mat('#e8a860', .5)); tore(x, y, .3, .368, .01, mat('#e8a860', .5)); tour(x, y, .76, [(.28, 0), (.27, .04), (.1, .09), (.04, .1), (.06, .16), (0, .18)], bois('#c88a50'), 48); fleur3(x, y - .385, .4, .16); r = random.Random(5); [bille(x - .5 + r.random() * .3, y - .2 + r.random() * .2, .01, 1, mat('#fffaf0', .6), (.014, .007, .007), (0, 0, r.random() * 3)) for _ in range(16)]
    ciel('#c8d8d0', .5); aire((-1.4, .6, 3.4), (0, 6.8, .8), 2.6, 165, '#fff0d8'); aire((2.4, 1.2, 3.4), (2.2, 7, 1), 1.8, 80, '#ffe4c8')
def pho_perso(e):
    def f():
        n, _, h = e.partition('-')
        if n == 'chat':                                    # la chatte tricolore du restaurant, chapeau conique et tablier
            b, o, k2 = mat('#fffaf0', .85, bump=.4, ech=2), mat('#f0a04a', .85, bump=.4, ech=2), mat('#4a3a3c', .85, bump=.4, ech=2); bille(0, .08, -.95, 1, b, (.74, .6, .72)); bille(0, -.08, -.98, 1, mat('#d8404a', .8, bump=.1), (.62, .5, .6)); bille(0, -.5, -1.0, 1, mat('#ffd24a', .8), (.17, .1, .15)); bille(0, -.05, .08, 1, b, (.8, .7, .66)); bille(-.4, .02, .32, 1, o, (.42, .6, .42)); bille(.42, .02, .3, 1, k2, (.4, .6, .44)); [bille(s * .54, 0, .62, 1, (o if s < 0 else k2), (.22, .15, .32), (0, s * .45, 0)) for s in (-1, 1)]; tour(0, .02, .52, [(1.02, 0), (0, .62), (0, .58), (.98, -.02)], mat('#f0d090', .85, bump=.4, ech=3), 56); [tore(0, .02, .52 + .62 * q, 1.01 * (1 - q), .012, mat('#c89a50', .8)) for q in (.02, .25, .5, .75)]
            k = groupe(lambda: ([oeil(s * .32, .12, .19, h, -.6, iris='#3a9a5a', s=s) for s in (-1, 1)], sourire(.16, -.18, -.74, h, .022), joues(.56, -.1, -.56, '#ff8a7a', .11), bille(0, -.75, -.06, 1, mat('#ff8a8a', .5), (.055, .04, .04)))); CUR.extend(k); [bille(s * .28, -.5, -1.55, 1, b, (.18, .26, .13)) for s in (-1, 1)]; [fil([(s * .55, 0, -.65), (s * .8, -.25, -.8 if not h else -.45), (s * (.5 if not h else .85), -.55, -.85 if not h else -.1)], .15, b) for s in (-1, 1)]; meche([(.5, .3, -1.35), (1.05, .25, -1.2), (1.1, .2, -.65)], .15, o)
        else:                                              # Bà Hạnh, souvenir chaleureux au-dessus de la marmite
            V = mat('#b8405a', .8, bump=.2); tour(0, 0, -1.9, [(0, 0), (.95, 0), (.92, .5), (.72, .95), (.3, 1.14), (.2, 1.2), (0, 1.2)], V); tour(0, -.05, -1.9, [(0, 0), (.9, 0), (.87, .45), (.6, .8), (0, .8)], mat('#fff4dc', .8, bump=.15)); cyl(0, 0, -.66, .19, .3, mat('#f0c49c', .5)); tete_ba(h); j = h == 'joie'
            [fil([(s * .7, 0, -.98), (s * (.95 if j else .85), -.35, -1.3 if not j else -.95), (s * (.28 if not j else 1.0), -.75, -1.15 if not j else -.4)], .15, V) for s in (-1, 1)]; [bille(*((s * .22, -.8, -1.12) if not j else (s * 1.0, -.8, -.28)), .15, mat('#f0c49c', .5, sub=.2)) for s in (-1, 1)]; [fil([(s * .14, -.58, .3), (s * .27, -.54, .34), (s * .38, -.47, .29)], .024, mat('#d8d0d8', .8)) for s in (-1, 1)]
    g = groupe(f); grossit(g, .42); bouge(g, 0, 6, Z(420, 6)); ciel('#f0e4d4', .6); aire((-1.6, 3.4, 3.4), (0, 6, 1.4), 1.6, 80, '#fff0dc'); aire((2, 7.4, 2.6), (0, 6, 1.4), 1, 60, '#ffd8a8')

# ------------------------------------------------------------ Le Serment du Lac de Jade : pavillon des écritures, pavillon du qin, grotte gelée
def cloison_ronde(x0, y0, x1, y1, cx, cy, R, d, ep, m, n=48):     # mur percé d'une ouverture ronde, en deux moitiés
    for s in (-1, 1): prisme([(x0 if s < 0 else x1, y0), (cx, y0)] + [(cx + s * math.sin(a) * R, cy - math.cos(a) * R) for a in [math.pi * i / n for i in range(n + 1)]] + [(cx, y1), (x0 if s < 0 else x1, y1)], d, ep, m, 0)
def anneau(cx, cy, R, d, r, m): return tore(X(cx, d), d, Z(cy, d), R * d / F, r, m, DEB)
def nuage3(px, py, d, k, m): [fil([(X(px, d) + s * k * a, d, Z(py, d) + k * b) for a, b in ((0, .0), (.35, .16), (.7, .05), (.62, -.12), (.42, -.06))], .014, m) for s in (-1, 1)]
def petale(x, y, z, k, m, n=5, inc=0): return [bille(x + math.cos(a) * k * .55, y - math.sin(a) * k * .55 * inc, z + math.sin(a) * k * .55 * (1 - inc * .6), 1, m, (k * .42, k * .3, k * .34)) for a in [i * math.tau / n + .3 for i in range(n)]] + [bille(x, y - k * .3, z, k * .2, mat('#ffd24a', .5))]
TRIG = [(1, 1, 1), (1, 1, 0), (1, 0, 1), (1, 0, 0), (0, 0, 0), (0, 0, 1), (0, 1, 0), (0, 1, 1)]
def wux_ecrits(e):
    d = 11; W2, W3, R2, B2 = bois('#8a4a30'), bois('#c88a5a'), mat('#c83030', .35, coat=.7), mat('#fff2dc', .5, coat=.1); cloison_ronde(-300, -120, 1900, 640, 800, 230, 146, d, .16, mat('#d8a878', .85, bump=.08)); [bloc(-7.2 + i * .42, 3.4 + j * 2.6 + (i % 3) * .8, -.02, .41, 2.59, .04, bois(('#a86a48', '#b47450', '#9c6040')[(i * 5 + j * 3) % 3], 'y'), .008, seg=1) for i in range(36) for j in range(-1, 4)]; rect(-300, 566, 2200, 60, d - .06, .1, W2, .015); rect(-300, -20, 2200, 36, d - .1, .2, R2, .02); anneau(800, 230, 152, d - .02, .075, R2); anneau(800, 230, 140, d - .03, .02, OR())
    [barre((X(800 + k * 50, d), d, Z(230 - math.sqrt(146 ** 2 - (k * 50) ** 2), d)), (X(800 + k * 50, d), d, Z(230 + math.sqrt(146 ** 2 - (k * 50) ** 2), d)), .022, W2) for k in (-2, -1, 1, 2)]; [barre((X(800 - math.sqrt(146 ** 2 - q * q), d), d, Z(230 + q, d)), (X(800 + math.sqrt(146 ** 2 - q * q), d), d, Z(230 + q, d)), .022, W2) for q in (-50, 50)]
    for px in (580, 1040): y = 10.4; cyl(X(px, y), y, 2, .15, 4.4, R2); tour(X(px, y), y, 0, [(0, 0), (.24, 0), (.24, .12), (.17, .2), (0, .2)], mat('#e8dcc8', .7)); [tore(X(px, y), y, z, .155, .02, OR()) for z in (.32, 3.1)]
    [rect(px, 40, 74, 240, d - .02, .03, mat('#fff4dc', .85), .003) or rect(px - 6, 30, 86, 14, d - .03, .06, W2, .01) or rect(px - 6, 276, 86, 14, d - .03, .06, W2, .01) for px in (372, 1172)]; f = d - .05; m = mat('#3a5a78', .8); [bille(X(px + a, f), f, Z(q, f), 1, m, (.14 * k, .006, .2 * k)) for px, a, q, k in ((372, 30, 230, 1.1), (372, 52, 240, .8), (1172, 26, 238, .8), (1172, 48, 226, 1.1))]; [bille(X(px, f), f - .01, Z(80, f), .06, mat('#e8483a', .7)) for px in (424, 1198)]
    # étagères de rouleaux
    d = 8.6
    for gx in (34, 1340):
        rect(gx - 4, 118, 228, 566, d + .42, .04, mat('#6a3424', .8), 0); [rect(gx + a, 108, 14, 574, d, .46, W2, .015) for a in (-8, 214)]; [rect(gx - 14, 112 + r * 112, 248, 14, d - .01, .48, W2, .012) for r in range(6)]
        for r in range(5):
            for k in range(6): c = ('#d8483a', '#3a9a78', '#e8a83a', '#4a78c8', '#a85ac0')[(r * 2 + k) % 5]; px, py = gx + 26 + k * 34, 200 + r * 112 - (k % 2) * 32 - 0; x, z = X(px, d), Z(py + 4, d); cyl(x, d + .22, z, .085, .4, mat('#fff0d0', .8), rot=DEB); cyl(x, d + .04, z, .045, .1, mat(c, .4, coat=.4), rot=DEB); cyl(x, d + .012, z, .088, .02, mat(c, .5, coat=.3), rot=DEB)
    [lampion(px, 160, 8.4, 1.15, '#ff7a3a') for px in (470, 1130)]
    # lutrin et chronique
    y = 9.4; x = X(400, y); bloc(x, y, .05, .62, .4, .08, W3, .02); cyl(x, y, .5, .045, .9, W3); q = groupe(lambda: (bloc(0, 0, 0, 1.24, .05, .52, W3, .02), bloc(0, -.05, -.25, 1.24, .1, .05, W3, .015), [bloc(-.52 + k * .08, -.04, .02, .07, .03, .46, mat('#ffe2a0', .6), .012) for k in range(14)] if e == 'chron' else [bloc(-.48 + k * .12, -.05 - k % 2 * .02, .02 + (k % 3 - 1) * .05, .07, .03, .44, mat('#ffe2a0', .6), .012, 0) for k in range(9)], [fil([(-.55, -.07, z), (.55, -.07, z)], .008, mat('#d8483a', .7)) for z in (.14, -.1)] if e == 'chron' else 0, [bloc(-.52 + k * .08, -.058, .03 + j * .06, .02, .004, .03, mat('#4a2a1a', .8), 0) for k in range(14) for j in range(-2, 3)] if e == 'chron' else 0)); tourne(q, 0, 0, 0, 'X', -.35); bouge(q, x, y, Z(440, y)); CUR.extend(q)
    # table basse, mot, brûle-parfum
    y = 9.6; zt = Z(514, y); x = X(712, y); bloc(x, y + .3, zt, 1.36, .72, .06, W3, .025); [barre((x + a * .56, y + .3 + b * .26, zt), (x + a * .6, y + .3 + b * .28, 0), .045, W3) for a in (-1, 1) for b in (-1, 1)]; q = groupe(lambda: (bloc(0, 0, 0, .74, .01, .24, mat('#fff4dc', .85), .003), [bloc(.27 - k * .105, -.008, .0, .025, .004, .16, mat('#3a2a2a', .8), 0) for k in range(6)], [cyl(s * .39, 0, 0, .022, .3, mat('#d8483a', .4)) for s in (-1, 1)])); tourne(q, 0, 0, 0, 'X', -1.0); bouge(q, x, y + .12, zt + .11); [tour(x + .5, y + .4, zt + .02, [(0, 0), (.06, 0), (.085, .06), (.07, .12), (0, .1)], mat('#7ac0b0', .25, coat=.9))]
    x = X(915, y); g = OR(); tour(x, y + .2, Z(590, y) + .02, [(0, 0), (.1, 0), (.24, .14), (.27, .3), (.22, .4), (.28, .43), (.25, .43), (.18, .38), (0, .36)], g, 48); [barre((x + math.cos(a) * .18, y + .2 + math.sin(a) * .18, Z(580, y)), (x + math.cos(a) * .25, y + .2 + math.sin(a) * .25, 0), .035, g) for a in (.5, 2.6, 4.7)]; [tore(x + s * .29, y + .2, Z(515, y), .07, .02, g, DEB) for s in (-1, 1)]; [barre((x + a, y + .2, Z(502, y)), (x + a * 1.5, y + .2, Z(502, y) + .28), .008, mat('#d8483a', .7)) for a in (-.05, 0, .05)]
    # coffret des cinq éléments
    y = 9.3; L = 200 * y / F; x = X(1190, y); rect(1090, 338, 200, 246, y, .6, mat('#3a2438', .3, coat=.9), .03); rect(1082, 328, 216, 14, y - .03, .66, mat('#4a2e48', .3, coat=.9), .015); [(rect(1104, 350 + k * 46, 172, 40, y - (.16 if e == 'tiroirs' else .02), .2, mat(c, .3, coat=.9), .02), cyl(x, y - (.19 if e == 'tiroirs' else .05), Z(370 + k * 46, y), .035, .04, g, rot=DEB), tore(x, y - (.21 if e == 'tiroirs' else .07), Z(378 + k * 46, y), .035, .008, g, DEB)) for k, c in enumerate(('#2fa050', '#e03a30', '#f0c038', '#fff8ee', '#2a2a38'))]; [rect(p, 584, 18, 74, y + .05, .5, mat('#3a2438', .3, coat=.9), .015) for p in (1096, 1266)]; tour(x - .2, y + .3, Z(328, y), [(0, 0), (.1, 0), (.14, .12), (.06, .26), (.07, .3), (.05, .3), (0, .2)], mat('#7ac0b0', .25, coat=.9)); [(fil([(x - .2, y + .3, Z(328, y) + .28), (x - .2 + a, y + .3, Z(328, y) + .62)], .012, bois('#6a4030')), [petale(x - .2 + a * u, y + .28, Z(328, y) + .3 + .34 * u, .055, mat('#ff9ab8', .6)) for u in (.5, 1)]) for a in (-.16, .02, .2)]
    # formation des huit trigrammes, incrustée dans le sol
    y0, R0 = 7.35, 1.66; ok = e == 'forme'; go = mat('#ffcf5a', .3, .3, coat=.5, emi=1.1) if ok else OR(); cyl(0, y0, .004, R0, .012, mat('#6a3a2a' if not ok else '#8a4a2a', .5, coat=.4), bev=0, v=96); [tore(0, y0, .014, R0 * q, r, go) for q, r in ((.98, .035), (.44, .022))]
    for k, tr in enumerate(TRIG):
        a = math.radians(-90 - k * 45); cx, cy = math.cos(a) * R0 * .71, -math.sin(a) * R0 * .71
        for j, v in enumerate(tr):
            rr2 = -.13 + j * .13; ux, uy = math.cos(a), -math.sin(a)
            for s in ((0,) if v else (-1, 1)): L = .46 if v else .19; bloc(cx + ux * rr2 - uy * s * .135, y0 + cy + uy * rr2 + ux * s * .135, .03, L, .085, .04, go, .006, math.atan2(uy, ux) + math.pi / 2)
    r1 = R0 * .38; bl, no = mat('#fff8ec', .4, coat=.6), mat('#2a2030', .3, coat=.8); cyl(0, y0, .012, r1, .012, bl, bev=0, v=72); o = [(math.sin(a) * r1, math.cos(a) * r1) for a in [math.pi * i / 30 for i in range(31)]] + [(-math.sin(a) * r1 / 2, -r1 / 2 - math.cos(a) * r1 / 2) for a in [math.pi * i / 20 for i in range(1, 20)]] + [(math.sin(a) * r1 / 2, r1 / 2 - math.cos(a) * r1 / 2) for a in [math.pi * i / 20 for i in range(1, 20)]]
    from mathutils import Matrix
    q = groupe(lambda: prisme([(800 + a * F / 6, 400 - (b) * F / 6 + 1.5 * F / 6) for a, b in o], 6, .012, no, 0)); bpy.context.view_layer.update()
    for ob in q: ob.matrix_world = Matrix.Translation((0, y0, .022)) @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Translation((0, -6, 0)) @ ob.matrix_world
    cyl(0, y0 + r1 / 2, .03, r1 * .15, .012, bl, bev=0); cyl(0, y0 - r1 / 2, .03, r1 * .15, .012, no, bev=0)
    ciel('#c8a088', .5); aire((-1.8, .8, 3.8), (0, 8.5, .6), 3, 300, '#ffe0b8'); aire((3, 2, 3.8), (3, 9.5, 1), 2, 150, '#ffd0a0'); aire((-3.4, 3, 3.6), (-3, 9.5, 1), 2, 150, '#ffd8a8'); aire((X(800, 12.5), 12.5, 3.4), (0, 7, 0), 1.6, 120, '#c8d8ff')
def wux_qin(e):
    r = random.Random(4); R2, W2, W3 = mat('#c83030', .35, coat=.7), bois('#6a3426'), bois('#c08050'); d = 9.4; mb, st = mat('#fff0dc', .85, bump=.1), mat('#a8a4b8', .8, bump=.3, ech=.8); cloison_ronde(-300, 146, 470, 656, 260, 430, 168, d, .22, mb); anneau(260, 430, 172, d - .02, .07, mat('#8a94a8', .6, bump=.1)); tu = mat('#3a5a7a', .4, coat=.6); [cyl(X(p, d), d + .1, Z(140, d), .075, .46, tu, rot=DEB) for p in range(-60, 480, 24)]; rect(-300, 122, 786, 14, d - .16, .5, tu, .02)
    # avant-toit de tuiles, poutre rouge
    y = 6.2; [cyl(X(p, y), y - .1, Z(18, y) + .1, .07, .5, tu, rot=(DEB[0] - .35, 0, 0)) for p in range(-20, 1640, 34)]; [cyl(X(p, y), y - .36, Z(30, y), .062, .03, OR(), rot=DEB) for p in range(-20, 1640, 34)]; rect(-60, 44, 1720, 22, y, .16, R2, .02); [rect(p, 60, 60, 16, y - .02, .12, OR(), .01) for p in (180, 500, 1060, 1380)]; [lampion(px, 150, 6.1, .95, '#ff7a3a') for px in (520, 1080)]
    # terrasse, balustrade, bassin
    [bloc(-7.4 + i * 1.02 + (j % 2) * .5, 7.1 + j * 1.02, -.05, 1.0, 1.0, .1, mat(('#b8b0c0', '#aaa4b8', '#c4bcc8')[(i * 5 + j * 3) % 3], .75, bump=.15), .015) for i in range(16) for j in range(5)]; bloc(0, 6.56, -.08, 16, .12, .2, mat('#d8d0d8', .7, bump=.1), .03); y = 11.4; [barre((X(480, y), y, z), (7, y, z), .05, mat('#f0e8e4', .7)) for z in (.42, .72)]; [(cyl(1.0 * k - 2.2, y, .42, .075, .84, mat('#f0e8e4', .7)), bille(1.0 * k - 2.2, y, .9, .1, mat('#f0e8e4', .7))) for k in range(10)]
    bloc(0, 4.4, -.2, 16, 4.3, .06, mat('#1f5a78', .05, .1, coat=1, bump=.05, ech=.4), 0)
    for px, py, k, fl in ((180, 806, 1, 1), (330, 846, 1.1, 0), (500, 812, .9, 1), (1130, 834, 1.1, 1), (1360, 808, 1, 0), (700, 868, .8, 0)):
        y = 1.66 * F / (py - 400); x = X(px, y); o = cyl(x, y, -.155, .23 * k, .014, mat('#3a9a5a', .5, coat=.3), bev=0, v=40)
        if fl: [bille(x + math.cos(a) * .07 * q, y + math.sin(a) * .07 * q, -.08 + .03 * (2 - q), 1, mat('#ff9ac0' if q > 1 else '#ffc8dc', .5, sub=.2), (.035, .035, .075), (math.sin(a) * -.6 * q, math.cos(a) * .6 * q, 0)) for q in (1, 1.8) for a in [i * math.tau / 7 + q for i in range(7)]]
    # vieux prunier en fleurs
    d = 8.6; br = bois('#5a3428'); P = lambda a, b, dy=0: (X(a, d), d + dy, Z(b, d)); [fil([P(*q) for q in pts], w, br) for w, pts in ((.17, ((1430, 690), (1416, 600), (1396, 500), (1400, 440))), (.12, ((1400, 460), (1360, 400), (1330, 340), (1290, 300))), (.1, ((1400, 460), (1450, 400), (1490, 330), (1530, 260))), (.075, ((1330, 340), (1270, 290), (1210, 262), (1160, 270))), (.07, ((1330, 345), (1340, 260), (1364, 180), (1350, 130))), (.06, ((1490, 330), (1450, 270), (1420, 220), (1430, 170))), (.06, ((1500, 310), (1540, 230), (1560, 160), (1600, 130))))]
    seg = [((1360, 400), (1290, 300)), ((1330, 340), (1210, 262)), ((1210, 262), (1160, 270)), ((1336, 280), (1364, 170)), ((1364, 180), (1350, 126)), ((1450, 400), (1530, 260)), ((1480, 320), (1420, 220)), ((1420, 220), (1430, 166)), ((1510, 290), (1560, 160)), ((1560, 160), (1600, 130))]
    for i in range(110): (a, b), (p, q) = seg[i % 10]; u = r.random(); x, y2, z = P(a + (p - a) * u + (r.random() - .5) * 46, b + (q - b) * u + (r.random() - .5) * 46, (r.random() - .6) * .5); petale(x, y2, z, .055 + r.random() * .03, mat(('#ff9ab8', '#ffc4d4', '#ff7aa4')[i % 3], .6, sub=.1))
    tour(X(1430, d), d, 0, [(0, 0), (.5, 0), (.42, .08), (0, .12)], mat('#6a9a5a', .9, bump=.5), 30); [bille(*(X(1100 + r.random() * 460, 7.6), 6.9 + r.random() * 1.6, .01), 1, mat('#ffb0c8', .6), (.035, .025, .006), (0, 0, r.random() * 3)) for _ in range(40)]
    # table et qin, partition, coussin
    y = 7.2; zt = Z(652, y); x = X(830, y); bloc(x, y + .25, zt, 2.42, .6, .06, W3, .025); [barre((x + a * 1.08, y + .25 + b * .2, zt), (x + a * 1.12, y + .25 + b * .22, 0), .045, W3) for a in (-1, 1) for b in (-1, 1)]; q = groupe(lambda: (bloc(0, 0, 0, 2.06, .34, .13, bois('#8a3424', 'x', .25), .06, seg=6), bloc(.94, 0, .07, .05, .3, .03, OR(), .01), bloc(-.99, 0, .06, .04, .28, .03, OR(), .01), [barre((-.98, -.1 + k * .034, .082), (.94, -.1 + k * .034, .088), .0035, mat('#fff4d8', .4, emi=.3)) for k in range(7)], [bille(-.76 + k * .125, -.14, .066, .013, mat('#fff8ec', .3)) for k in range(13)], [barre((.98, -.12, -.02), (.98 + a, -.16, -.3), .012, mat('#e8483a', .7)) for a in (-.02, .02)])); tourne(q, 0, 0, 0, 'X', -.22); bouge(q, x, y + .2, zt + .12)
    y = 7.5; x = X(514, y); cyl(x, y, .03, .16, .05, W3); barre((x, y, 0), (x, y + .02, Z(540, y)), .025, W3); q = groupe(lambda: (bloc(0, .02, 0, .5, .03, .38, W3, .015), bloc(0, 0, .01, .44, .01, .32, mat('#fff4dc', .85), .003), [bloc(.15 - k * .1, -.008, .01, .02, .004, .24, mat('#3a2a2a', .8), 0) for k in range(4)])); tourne(q, 0, 0, 0, 'X', -.25); bouge(q, x, y, Z(512, y)); bille(X(830, 6.8), 6.85, .08, 1, velours('#e8a83a'), (.3, .2, .09))
    # banc de pierre, paquet du pêcheur
    y = 7.0; x = X(1300, y); zt = Z(700, y); bloc(x, y + .25, zt - .04, 1.16, .46, .1, mat('#c8c0cc', .75, bump=.2), .03); [bloc(x + s * .4, y + .25, (zt - .08) / 2, .16, .38, zt - .06, mat('#b0a8b8', .75, bump=.2), .03) for s in (-1, 1)]; t2 = mat('#3a7ac0', .85, bump=.25)
    if e != 'ouvert': bille(x, y + .22, zt + .14, 1, t2, (.32, .2, .16)); [meche([(x, y + .2, zt + .27), (x + s * .12, y + .16, zt + .4), (x + s * .24, y + .12, zt + .36)], .07, t2) for s in (-1, 1)]; tore(x, y + .2, zt + .29, .06, .03, t2); [bille(x + a, y + .02, zt + .06, 1, mat('#bfe8ff', .05, coat=1), (.015, .015, .022)) for a in (-.2, .1, .25)]
    else: o = cyl(x, y + .22, zt + .02, .36, .02, t2); o.scale = (1.3, .62, 1); q = groupe(lambda: (bloc(0, 0, 0, .7, .2, .08, bois('#b0703a'), .035, seg=5), [barre((-.32, -.05 + k * .03, .045), (.32, -.05 + k * .03, .045), .004, mat('#fff4d8', .4)) for k in range(4)])); tourne(q, 0, 0, 0, 'Z', .12); bouge(q, x - .02, y + .2, zt + .09); bloc(x + .4, y + .1, zt + .035, .2, .14, .008, mat('#fff4dc', .85), .002, .3)
    ciel('#8a9ad0', .5); aire((-2.4, 1.2, 4.2), (0, 7.4, .4), 3, 230, '#ffe4cc'); aire((3.4, 3, 4), (2.6, 8.4, 1.4), 2, 170, '#ffd8d0'); aire((0, 13, 6), (0, 7, 0), 3, 260, '#c8d8ff')
def wux_glace(e):
    r = random.Random(7); ro = lambda c: mat(c, .6, bump=.6, ech=.3, coat=.3); d = 10.5; grille(lambda u, v: (-9 + 18 * u, d + 1.2 - 2.0 * abs(u - .5), -.3 + 7 * v), 120, 60, ro('#5a88b8'), .75, .55, 3); grille(lambda u, v: (-10 + 20 * u, 1 + 11 * v, 4.4 + .4 * math.sin(u * 5)), 90, 50, ro('#456f9f'), .8, .5, 7); [grille(lambda u, v, s=s: (s * (4.0 + 1.6 * v ** .7 + 1.1 * u * u), 4.0 + 8 * v, -.2 + 5.6 * u), 50, 50, ro('#4f7cae'), .55, .6, 11 + s) for s in (-1, 1)]
    gl = mat('#c4ecff', .12, coat=1, emi=.22, sub=.3); gl2 = mat('#8ad0f4', .12, coat=1, emi=.2, sub=.3)
    for i in range(38): y = 5.4 + r.random() * 4.4; x = (r.random() - .5) * y * 1.02; L = .35 + r.random() * .85; tour(x, y, 4.3 - L - .1, [(0, 0), (.025, .06), (.06, L * .45), (.13, L), (.2, L + .5)], gl if i % 2 else gl2, 9)
    # lac gelé
    bloc(0, 7, -.05, 24, 12, .1, mat('#a8dcf4', .12, coat=1, bump=.06, ech=.4), 0); [fil([(x, y, .004), (x + .3 * k, y + .14, .004), (x + .62 * k, y + .06, .004), (x + .9 * k, y + .24, .004)], .0028, mat('#e8f8ff', .5)) for x, y, k in [((r.random() - .5) * 6, 4.9 + r.random() * 2.2, r.choice((-1, 1))) for _ in range(12)]]; [bille((r.random() - .5) * 6, 4.8 + r.random() * 2, .012, 1, mat('#ffb0c8', .6), (.04, .028, .007), (0, 0, r.random() * 3)) for _ in range(34)]
    # porte aux six sceaux
    d = 7.2; st, st2 = mat('#6a84a8', .7, bump=.3, ech=.8), mat('#8aa4c4', .6, bump=.2, ech=.8); arc = lambda x0, x1, yb, ys, yt, n=24: [(x0, yb), (x0, ys)] + [(x0 + (x1 - x0) * i / n, ys - math.sin(math.pi * i / n) ** .8 * (ys - yt)) for i in range(1, n)] + [(x1, ys), (x1, yb)]; prisme(arc(586, 1014, 736, 270, 146), d, .5, st, .03); prisme(arc(620, 980, 736, 286, 184), d - .1, .14, st2, .025); rect(797, 186, 6, 548, d - .118, .04, mat('#3a5478', .8), 0); bloc(0, d - .16, .05, 2.2, .5, .12, st, .03)
    for px in (710, 890):
        for py in (340, 470, 600): x, z = X(px, d - .12), Z(py, d - .12); cyl(x, d - .13, z, .2, .06, mat('#d83a3a' if e != 'or' else '#ffcf5a', .35, coat=.8), rot=DEB); tore(x, d - .16, z, .2, .025, OR(), DEB)
    [nuage3(px, 246, d - .13, .3, OR()) for px in (724, 876)]; [(tore(X(800 + s * 26, d), d - .2, Z(480, d), .09, .016, OR(), DEB), bille(X(800 + s * 26, d), d - .16, Z(464, d), .04, OR())) for s in (-1, 1)]; [(relief(bille(X(px, d), d - .05, .02, 1, ro('#7aa4cc'), (.34 * k, .26 * k, .22 * k)), .05, 3, int(px))) for px, k in ((560, 1), (1040, 1.1), (506, .7), (1090, .7))]
    # miroir de bronze sur son pied sculpté
    d = 7.4; x, z = X(320, d), Z(380, d); R = 104 * d / F; cyl(x, d + .06, z, R + .07, .08, mat('#c87a2a', .3, .7, coat=.4), rot=DEB, v=72); tore(x, d, z, R + .02, .045, OR(), DEB); cyl(x, d + .015, z, R - .02, .03, mat('#fff0c8' if e == 'or' else '#a8b8d8', .1, .2, coat=1, emi=.4), rot=DEB, v=72); [bille(x + math.cos(a) * (R + .06), d - .02, z + math.sin(a) * (R + .06), .035, OR()) for a in [i * math.tau / 12 for i in range(12)]]; W2 = bois('#8a4030'); [fil([(x + s * .5, d + .06, z - .28), (x + s * .36, d + .04, z - .56), (x + s * .1, d + .04, z - .66)], .05, W2) for s in (-1, 1)]; barre((x, d + .04, z - .62), (x, d + .04, .05), .065, W2); bloc(x, d + .04, .06, .76, .44, .12, W2, .04); tore(x, d + .04, .5, .08, .025, OR())
    # cristaux de glace
    d = 7.7; [relief(bille(X(px, d), d + .1, .1, 1, ro('#6a98c4'), (.5 * k, .4, .5 * k)), .08, 2.4, int(px)) for px, k in ((1230, .9), (1360, 1.2), (1490, .9))]
    for px, w, h, a in ((1250, .15, 1.15, -.12), (1330, .17, 1.75, 0), (1412, .19, 1.3, .12), (1482, .13, .95, .28), (1200, .11, .75, -.3), (1370, .11, .9, .06), (1290, .1, .8, -.06)):
        o = tour(X(px, d), d - (.2 if w < .12 else 0), .35, [(0, 0), (w, 0), (w * 1.05, h * .74), (0, h)], gl if w > .13 else gl2, 6); o.rotation_euler = (0, a, 0); [setattr(p, 'use_smooth', False) for p in o.data.polygons]
    point((X(1350, 7), 6.9, 1.3), 26, '#a8e0ff', .2); ciel('#6a90c8', .5); aire((-1.8, .8, 3.4), (0, 7, 1), 2.6, 190, '#f0e8ff'); aire((2.6, 1.4, 3.4), (2.4, 7.4, 1), 1.8, 90, '#d8f0ff'); aire((-2.6, 2, 3), (-2.2, 7.4, 1.4), 1.4, 60, '#ffe4c0')
def wux_perso(e):
    def f():
        n, _, h = e.partition('-')
        if n == 'grue':                                    # la grue gardienne de la montagne
            b, k2, ro = mat('#fffaf6', .8, bump=.15), mat('#2e3048', .7, bump=.15), mat('#e8382f', .6); bille(0, .1, -.55, 1, b, (.62, .72, .5), (0, -.15, 0)); j = bool(h); fil([(-.41, -.2, .2), (-.32, -.25, .48), (-.1, -.28, .78)], .16, b); fil([(-.24, -.05, -.45), (-.42, -.16, -.1), (-.42, -.2, .22)], .165, k2); bille(0, -.28, .92, 1, b, (.4, .38, .36)); bille(0, -.24, 1.2, 1, ro, (.24, .22, .1)); meche([(0, -.6, .86), (.16, -.86, .8), (.34, -1.06, .7)], .1, mat('#f0a83a', .35, coat=.6))
            k = groupe(lambda: ([oeil(s * .2, .08, .13, h, -.38, iris='#3a4a7a', s=s) for s in (-1, 1)], joues(.3, -.12, -.33, '#ff9aa0', .08))); CUR.extend(bouge(k, 0, -.28, .92) or k); [bille(s * (.58 if not j else .92), .1, (-.5 if not j else -.2), 1, b, (.16 if not j else .5, .5, .4 if not j else .2), (0, s * (.12 if not j else -.5), 0)) for s in (-1, 1)]; [bille(s * (.66 if not j else 1.28), .14, (-.74 if not j else .06), 1, k2, (.12 if not j else .24, .44, .2 if not j else .16), (0, s * (.2 if not j else -.5), 0)) for s in (-1, 1)]; [(barre((s * .2, .05, -.95), (s * .2, 0, -1.72), .035, mat('#4a4a62', .6)), [barre((s * .2, 0, -1.72), (s * .2 + a, -.24, -1.76), .03, mat('#4a4a62', .6)) for a in (-.14, 0, .14)]) for s in (-1, 1)]
        else:                                              # la Maîtresse Su Yunqing
            P, H2, V, V2 = mat('#f6d6bc', .5, sub=.2), mat('#2a2438', .5, bump=.2, coat=.2), mat('#e8f4f4', .75, bump=.12), mat('#5ab0a8', .7, bump=.12); bille(0, .3, -.5, 1, H2, (.76, .3, 1.0)); tour(0, 0, -1.9, [(0, 0), (1.0, 0), (.95, .5), (.72, .95), (.3, 1.14), (.2, 1.2), (0, 1.2)], V); [fil([(s * .3, -.18, -.74), (s * .12, -.62, -1.1), (-s * .1, -.86, -1.5)], .07, V2) for s in (-1, 1)]; tore(0, -.02, -1.62, .93, .1, V2); cyl(0, 0, -.66, .18, .3, P); bille(0, 0, 0, 1, P, (.64, .58, .64)); bille(0, .15, .18, 1, H2, (.7, .6, .6)); [bille(s * .32, -.34, .42, 1, H2, (.38, .22, .22), (0, s * .55, 0)) for s in (-1, 1)]; [bille(s * .2, .12, .88, 1, H2, (.24, .2, .22)) for s in (-1, 1)]; barre((-.62, .02, .74), (.62, .02, .86), .03, mat('#6ad0b0', .2, coat=1, emi=.15)); petale(.62, -.06, .86, .11, mat('#ff9ab8', .6)); [meche([(s * .56, -.1, .2), (s * .66, -.12, -.3), (s * .56, -.2, -.85)], .1, H2) for s in (-1, 1)]; bille(0, -.6, -.07, 1, P, (.065, .09, .06)); bille(0, -.565, .3, .035, mat('#e8383a', .5))
            k = groupe(lambda: ([oeil(s * .24, .05, .15, h, -.51, iris='#3a8a80', s=s) for s in (-1, 1)], sourire(.16, -.28, -.55, h, .024), joues(.4, -.16, -.47, '#ff8a9a', .1))); CUR.extend(k); [fil([(s * .7, 0, -.98), (s * .9, -.3, -1.35), (s * .2, -.78, -1.2)], .19, V) for s in (-1, 1)]; [bille(s * .13, -.84, -1.16, .13, P) for s in (-1, 1)]
    g = groupe(f); grossit(g, .42); bouge(g, 0, 6, Z(420, 6)); ciel('#dce4f4', .6); aire((-1.6, 3.4, 3.4), (0, 6, 1.4), 1.6, 80, '#fff0dc'); aire((2, 7.4, 2.6), (0, 6, 1.4), 1, 60, '#c8dcff')

# ------------------------------------------------------------ Le Dernier Rappel : loge de Victor, scène, dessous de scène
def feuille_p(px, py, w, h, d, a=0, n=4, c='#fff4dc', lie='#8a7a6a'):    # papier écrit, épinglé ou posé debout
    k = d / F; q = groupe(lambda: (bloc(0, 0, 0, w * k, .008, h * k, mat(c, .85), .002), [bloc(-w * k * .04 * (i % 2), -.006, h * k * (.28 - i * .56 / max(1, n - 1)), w * k * (.72 - .16 * (i % 2)), .003, .012, mat(lie, .8), 0) for i in range(n)])); tourne(q, 0, 0, 0, 'Y', a); bouge(q, X(px + w / 2, d), d, Z(py + h / 2, d)); CUR.extend(q); return q
def rideau(x0, x1, d, haut, bas, c, n=9, w=.16):           # grands plis de velours
    m = velours(c); a, b = X(x0, d), X(x1, d); grille(lambda u, v: (a + (b - a) * u, d + w * math.cos(u * n * math.tau) * (.75 + .25 * v), bas + (haut - bas) * v), n * 14, 8, m)
def etoile_plate(px, py, R, d, ep, m): return prisme([(px + math.sin(i * math.pi / 5) * (R if i % 2 == 0 else R * .48), py - math.cos(i * math.pi / 5) * (R if i % 2 == 0 else R * .48)) for i in range(10)], d, ep, m, .012)
def th_loge(e):
    mur('#c86a78'); plancher('#a86a48', .36); W2, B2, g = bois('#a8603a'), mat('#fff2e0', .5, coat=.2), OR(); [rect(p, -60, 26, 742, MUR - .008, .012, mat('#d88490', .85), 0) for p in range(-40, 1700, 62)]; rect(-60, 682, 1720, 42, MUR - .08, .1, B2, .015); rect(-60, 60, 1720, 12, MUR - .06, .08, B2, .01)
    # portant, manteau, écharpe, chapeaux
    y = 6.6; [barre((X(p, y), y + .15, .05), (X(p, y), y + .15, Z(152, y)), .025, g) for p in (124, 366)]; barre((X(108, y), y + .15, Z(152, y)), (X(382, y), y + .15, Z(152, y)), .025, g); [barre((X(p, y), y - .15, .05), (X(p, y), y + .45, .05), .03, g) for p in (124, 366)]; x = X(244, y); M2 = velours('#4a3a78'); o = tour(x, y + .12, Z(650, y), [(0, 0), (.42, 0), (.37, .5), (.31, 1.2), (.33, 1.62), (.26, 1.84), (.08, 1.94), (0, 1.94)], M2, 48); o.scale = (1, .55, 1); [fil([(x + s * .24, y + .1, Z(650, y) + 1.76), (x + s * .42, y + .06, Z(650, y) + 1.3), (x + s * .43, y + .02, Z(650, y) + .75)], .095, M2) for s in (-1, 1)]; [bille(x + .05, y - .1 + (k == 0) * .02, Z(280 + k * 80, y), .025, g) for k in range(4)]; prisme([(202, 176), (244, 176), (244, 290)], y - .1, .04, velours('#e8485a'), .01); prisme([(286, 176), (246, 176), (246, 290)], y - .1, .04, velours('#e8485a'), .01); bloc(X(296, y), y - .1, Z(436, y), .22, .05, .16, velours('#5a4888'), .02); (e != 'poche') and feuille_p(280, 394, 36, 42, y - .11, .2, 3)
    fil([(X(338, y), y + .1, Z(156, y)), (X(344, y), y + .02, Z(300, y)), (X(338, y), y + .0, Z(470, y))], .055, velours('#f0b83a')); fil([(X(338, y), y + .2, Z(156, y)), (X(352, y), y + .24, Z(360, y))], .055, velours('#f0b83a')); cyl(X(190, y), y + .15, Z(143, y), .2, .03, NOIR()); cyl(X(190, y), y + .15, Z(143, y) + .13, .12, .24, NOIR()); cyl(X(190, y), y + .15, Z(143, y) + .06, .123, .05, mat('#e8485a', .6), bev=0); [bloc(X(p, y), y - .05, .06, .13, .3, .1, mat('#3a2430', .25, coat=.9), .045) for p in (216, 262)]
    # miroir aux ampoules
    d = MUR - .06; rect(554, 104, 492, 302, d, .12, mat('#f0c060', .4, .1, coat=.5), .03); rect(586, 136, 428, 238, d - .02, .04, mat('#b8d4e8', .12, .1, coat=1, emi=.25), .006); am = mat('#fff2c8', .4, emi=2.6)
    for px, py in [(570 + k * 51, b) for k in range(10) for b in (120, 390)] + [(a, 174 + k * 54) for a in (570, 1029) for k in range(4)]: cyl(X(px, d), d - .03, Z(py, d), .035, .05, g, rot=DEB); bille(X(px, d), d - .09, Z(py, d), .055, am)
    rect(952, 142, 66, 80, d - .06, .02, mat('#fff8ec', .7), .003); f = d - .075; rect(958, 148, 54, 58, f, .01, mat('#8ac0d8', .8), .002); [(bille(X(p, f), f - .01, Z(174, f), 1, mat('#f0c8a4', .7), (.045, .012, .05)), bille(X(p, f), f - .006, Z(167, f), 1, mat(h, .8), (.05, .012, .04)), bille(X(p, f), f - .006, Z(198, f), 1, mat(c, .8), (.06, .012, .05))) for p, h, c in ((973, '#4a2a22', '#4a3a78'), (997, '#e8b04a', '#e8485a'))]; feuille_p(596, 300, 62, 44, d - .06, -.1, 3, '#fff0a8'); feuille_p(616, 332, 60, 40, d - .075, .12, 3, '#fff0a8')
    # coiffeuse, dossier, fards, télégrammes, flasque
    y = 6.55; zt = Z(468, y); x = X(770, y); L = 604 * y / F; bloc(x, y + .32, zt - .03, L, .74, .06, W2, .025); bloc(x, y + .34, zt - .19, L - .12, .62, .26, W2, .02); [(bloc(x + k * .8, y + .02, zt - .19, .72, .04, .2, bois('#c87a4a'), .02), bille(x + k * .8, y - .02, zt - .19, .03, g)) for k in (-1, 0, 1)]; [barre((x + a * (L / 2 - .14), y + .34 + b * .24, zt - .3), (x + a * (L / 2 - .09), y + .34 + b * .26, 0), .045, W2) for a in (-1, 1) for b in (-1, 1)]
    q = groupe(lambda: (bloc(0, 0, .11, .34, .03, .25, mat('#e8b870', .7), .012), bloc(0, -.008, .23, .34, .035, .04, mat('#e8485a', .6), .008), bloc(-.01, .012, .13, .31, .02, .26, mat('#fff8ec', .8), .003))); tourne(q, 0, 0, 0, 'X', -.18); bouge(q, X(544, y), y + .2, zt)
    x2 = X(650, y); cyl(x2, y + .2, zt + .08, .125, .16, mat('#ffd8c0', .3, coat=.8)); cyl(x2, y + .2, zt + .165, .11, .02, mat('#ffc0a0', .8), bev=0); tore(x2, y + .2, zt + .15, .125, .012, g); q = groupe(lambda: (barre((0, 0, 0), (0, 0, .22), .012, W2), bille(0, 0, .28, 1, mat('#ffb0b8', .9, bump=.4), (.05, .05, .08)))); tourne(q, 0, 0, 0, 'Y', .5); bouge(q, x2, y + .2, zt + .17); [feuille_p(px, 418, 62, 46, y + .3 - i * .05, a, 4, '#fff0a8') for i, (px, a) in enumerate(((708, -.08), (776, .1)))]
    if e != 'flasque': xf = X(930, y); bloc(xf, y + .2, zt + .15, .25, .1, .3, mat('#d8e0ec', .18, .9), .05, seg=6); cyl(xf, y + .2, zt + .33, .045, .07, mat('#d8e0ec', .18, .9)); bille(xf, y + .148, zt + .15, 1, g, (.05, .012, .05))
    cyl(X(1006, y), y + .2, zt + .05, .03, .1, g); cyl(X(1006, y), y + .2, zt + .12, .024, .06, mat('#e8385a', .4, coat=.4)); cyl(X(1038, y), y + .24, zt + .08, .05, .16, mat('#8ad0c8', .2, coat=1)); bille(X(1038, y), y + .24, zt + .2, .045, mat('#e88ab8', .3, coat=.6)); x3 = X(780, 5.9); cyl(x3, 5.95, .58, .27, .1, velours('#e8485a')); [barre((x3 + a * .14, 5.95 + b * .14, .54), (x3 + a * .2, 5.95 + b * .2, 0), .03, W2) for a in (-1, 1) for b in (-1, 1)]
    # porte étoilée, consignes, mallette du labo
    d = MUR - .06; rect(1244, 160, 272, 564, d, .1, B2, .02); rect(1264, 180, 232, 542, d - .03, .1, mat('#4a7a98', .45, coat=.4), .02); [rect(1288, b, 184, h, d - .05, .05, mat('#5a8cac', .45, coat=.4), .025) for b, h in ((390, 130), (548, 140))]; etoile_plate(1384, 326, 44, d - .06, .05, g); bille(X(1476, d), d - .13, Z(470, d), .05, g); rect(1316, 366, 136, 24, d - .07, .03, g, .006); feuille_p(1322, 190, 122, 82, d - .06, .04, 5); bille(X(1384, d), d - .08, Z(198, d), .022, mat('#e8383a', .4))
    y = 6.2; x = X(1310, y); zt = Z(742, y); bloc(x, y + .3, zt - .03, 1.14, .5, .06, W2, .02); [bloc(x + s * .48, y + .3, zt / 2 - .03, .07, .42, zt - .02, W2, .015) for s in (-1, 1)]; N2 = mat('#3a5a68', .45, coat=.4); bloc(x, y + .3, zt + .17, 1.0, .38, .32, N2, .04); bloc(x, y + .3, zt + .38, 1.0, .38, .1, mat('#4a7080', .45, coat=.4), .035); [bloc(x + s * .32, y + .1, zt + .33, .08, .03, .1, g, .01) for s in (-1, 1)]; fil([(x - .12, y + .3, zt + .42), (x - .1, y + .3, zt + .52), (x + .1, y + .3, zt + .52), (x + .12, y + .3, zt + .42)], .02, NOIR()); bloc(x - .1, y + .105, zt + .15, .56, .012, .11, mat('#fff4dc', .7), .003); bloc(x + .34, y + .105, zt + .15, .15, .012, .15, mat('#ffffff', .5), .01); [bloc(x + .34, y + .094, zt + .15, a, .008, b, mat('#e8383a', .5), .002) for a, b in ((.1, .034), (.034, .1))]
    o = cyl(X(790, 5.4), 5.45, .006, 1, .014, mat('#8a3a68', .95, bump=.5), bev=0, v=72); o.scale = (1.5, .46, 1); o = tore(X(790, 5.4), 5.45, .012, 1, .03, mat('#ffcf8a', .95)); o.scale = (1.4, .41, .3)
    ciel('#c898a0', .45); aire((-1.4, .6, 3.4), (0, 6.8, .8), 2.6, 150, '#ffe0c8'); aire((2.4, 1.2, 3.4), (2.2, 7, 1), 1.8, 80, '#ffd8c8'); aire((X(800, 6.6), 6.6, Z(250, 6.6)), (X(800, 6), 5, .8), 1.2, 26, '#ffe2b0')
def th_scene(e):
    W2, g, R2 = bois('#a8603a'), OR(), '#c82a3a'; r = random.Random(3); [bloc(-7.2 + i * .4, 3.2 + j * 2.6 + (i % 3) * .8, -.02, .39, 2.59, .04, bois(('#b8784a', '#c48656', '#ac6c42')[(i * 5 + j * 3) % 3], 'y'), .008, seg=1) for i in range(37) for j in range(-1, 5)]
    # toile peinte : salle du trône au clair de lune
    d = 12.5; rect(120, 40, 1360, 560, d, .06, mat('#5a4aa0', .9, bump=.08), 0); [(rect(px, 150, 44, 440, d - .03, .04, mat('#8a78c8', .9), .004), rect(px - 12, 138, 68, 18, d - .04, .05, mat('#f0c060', .8), .004), rect(px - 12, 572, 68, 22, d - .04, .05, mat('#f0c060', .8), .004)) for px in (330, 520, 1040, 1230)]; [fil([(X(a + math.cos(t) * 85, d), d - .04, Z(140 - math.sin(t) * 60, d)) for t in [math.pi * i / 16 for i in range(17)]], .06, mat('#8a78c8', .9)) for a in (447, 1157)]; bille(X(800, d), d - .02, Z(180, d), 1, mat('#fff0b0', .8, emi=.7), (.42, .03, .42)); bille(X(822, d), d - .05, Z(168, d), 1, mat('#5a4aa0', .9), (.37, .03, .37)); [etoile3(X(p, d), d - .04, Z(q, d), .07, mat('#fff0b0', .8, emi=.6)) for p, q in ((640, 120), (700, 210), (910, 130), (960, 220), (660, 270), (890, 250))]; [bille(X(p, d), d - .03, Z(600, d), 1, mat(c, .9), (1.6, .03, h)) for p, h, c in ((560, 1.2, '#7a5ab8'), (1050, 1.35, '#6a50b0'), (800, .9, '#8a68c4'))]
    # rideaux, cantonnière à franges
    rideau(-80, 306, 8.6, 3.9, .02, R2, 6, .15); rideau(1262, 1700, 8.6, 3.9, .02, R2, 7, .15); y = 6.9; m = velours(R2)
    for k in range(9): a = -60 + k * 192; x0, x1 = X(a, y), X(a + 192, y); grille(lambda u, v, x0=x0, x1=x1: (x0 + (x1 - x0) * u, y - .08 * math.sin(math.pi * u) * (1 + math.cos(v * 20)) * .8, 3.35 - v * (.42 + .3 * math.sin(math.pi * u))), 26, 26, m); fil([(x0 + (x1 - x0) * u, y - .14 * math.sin(math.pi * u) - .03, 3.35 - .42 - .3 * math.sin(math.pi * u)) for u in [i / 14 for i in range(15)]], .035, g); [bille(x0 + (x1 - x0) * u, y - .14 * math.sin(math.pi * u) - .03, 3.35 - .5 - .3 * math.sin(math.pi * u), 1, g, (.014, .014, .06)) for u in [i / 12 for i in range(13)]]
    [(bille(X(p, 8.3), 8.3, Z(420, 8.3), 1, g, (.12, .07, .12))) for p in (296, 1272)]
    # trône
    y = 9.8; x = X(1070, y); V = velours('#a83a8a'); bloc(x, y + .3, .06, 1.1, .9, .12, V, .02); bloc(x, y + .3, .4, .84, .7, .3, g, .04); bloc(x, y + .28, .6, .72, .66, .16, V, .07, seg=5); bloc(x, y + .6, 1.1, .86, .14, 1.4, g, .05); bloc(x, y + .52, 1.05, .66, .08, 1.1, V, .05, seg=5); etoile_plate(1070, 318, 24, y + .5, .06, g); [bille(x + s * .43, y + .6, 1.86, .09, mat('#e8485a', .2, coat=1)) for s in (-1, 1)]; [(bloc(x + s * .4, y + .22, .84, .12, .62, .1, g, .04), bille(x + s * .4, y - .1, .84, .08, g)) for s in (-1, 1)]
    # table du banquet
    y = 8.0; zt = Z(542, y); x = X(800, y); L = 484 * y / F; bloc(x, y + .35, zt - .02, L, .8, .06, mat('#fff4e4', .8), .02); grille(lambda u, v: (x - L / 2 + L * u, y - .06 - .03 * math.cos(u * 60) * (1 - v), .08 + (zt - .08) * v), 150, 6, velours('#d83a4a')); fil([(x - L / 2 + L * i / 40, y - .1, .1 + (i % 2) * .04) for i in range(41)], .02, g); [fil([(x - L / 2 + L * (k + u) / 5, y - .1, zt - .06 - .22 * math.sin(math.pi * u)) for u in [i / 10 for i in range(11)]], .025, g) for k in range(5)]
    [bille(X(p, y), y + .25 + b, zt + .08 + q, .085, mat(c, .4, coat=.4)) for p, b, q, c in ((610, 0, .05, '#f5a02a'), (640, .05, .05, '#e8483a'), (626, -.05, .16, '#8aba3a'), (964, 0, 0, '#8aba3a'), (988, .08, 0, '#e8483a'))]; tour(X(625, y), y + .25, zt, [(0, 0), (.08, 0), (.04, .03), (.2, .05), (.21, .07), (0, .06)], g, 40); tour(X(700, y), y + .3, zt, [(0, 0), (.09, 0), (.1, .16), (.04, .3), (.045, .38), (0, .38)], mat('#a83a6a', .1, coat=1)); tour(X(880, y), y + .25, zt, [(0, 0), (.13, 0), (.24, .04), (.22, .05), (0, .03)], mat('#fff8ec', .25, coat=.9)); bille(X(880, y), y + .25, zt + .11, 1, mat('#d88a3a', .5, coat=.3, bump=.1), (.16, .13, .09)); [(cyl(X(p, y), y + .35, zt + .12, .03, .24, g), cyl(X(p, y), y + .35, zt + .31, .026, .15, mat('#fffaf0', .5, sub=.2))) for p in (742, 1010)]
    if e != 'coupe': q = groupe(lambda: tour(0, 0, 0, [(0, 0), (.1, 0), (.1, .02), (.02, .05), (.02, .14), (.07, .18), (.12, .32), (.105, .32), (.05, .2), (0, .19)], g, 40)); tourne(q, 0, 0, 0, 'Y', 1.35); bouge(q, X(790, y), y + .02, zt + .12); bille(X(836, y), y + .02, zt + .018, 1, mat('#a82a5a', .1, coat=1), (.13, .07, .008))
    # coulisse gauche : feuille de présence, tableau des clés, malle
    d = 7.3; rect(56, 214, 218, 512, d, .1, bois('#8a5a48'), .02); feuille_p(80, 236, 170, 184, d - .02, 0, 9); [bille(X(p, d), d - .05, Z(246, d), .022, mat('#e8383a', .4)) for p in (92, 238)]; rect(76, 452, 178, 124, d - .04, .06, bois('#c88a5a'), .015); None
    for k in range(6):
        px, py = 104 + k % 3 * 58, 482 + k // 3 * 46; cyl(X(px, d), d - .07, Z(py, d), .014, .06, g, rot=DEB)
        if not (k == 4 and e == 'cle'): tore(X(px, d), d - .1, Z(py + 12, d), .032, .009, g, DEB); barre((X(px, d), d - .1, Z(py + 18, d)), (X(px, d), d - .1, Z(py + 32, d)), .009, g); bloc(X(px, d) + .018, d - .1, Z(py + 30, d), .03, .012, .014, g, .002)
    y = 6.75; x = X(395, y); bloc(x, y + .25, .2, .84, .5, .36, mat('#3a8a8a', .5, coat=.3), .03); bloc(x, y + .25, .4, .88, .54, .1, mat('#4a9c9a', .5, coat=.3), .035); [bloc(x + s * .3, y - .01, .22, .07, .03, .4, g, .01) for s in (-1, 1)]; bloc(x, y - .02, .35, .12, .04, .12, g, .015)
    # régie : panneau de leviers, téléphone, papiers, coffre
    d = 7.4; rect(1284, 196, 420, 330, d, .12, mat('#4a5a78', .5, coat=.3), .03); rect(1304, 224, 250, 126, d - .03, .06, mat('#6a7c9c', .5, coat=.3), .015)
    for k in range(7): px = 1326 + k * 33; rect(px - 5, 240, 10, 84, d - .05, .04, NOIR(), .004); q = 262 + (k * 37 % 50); barre((X(px, d), d - .06, Z(q, d)), (X(px, d), d - .2, Z(q - 6, d)), .016, ACIER()); bille(X(px, d), d - .21, Z(q - 7, d), .034, mat(('#e8483a', '#4ac070', '#ffcf4a')[k % 3], .3, coat=.7, emi=.25)); bille(X(px, d), d - .06, Z(338, d), .018, mat(('#ff8a5a', '#8affa8')[k % 2], .4, emi=1.6))
    y = 6.7; zt = Z(456, y); bloc(X(1450, y) + .1, y + .3, zt - .04, 1.5, .62, .07, W2, .02); [barre((X(p, y), y + .1, zt - .06), (X(p, y), y + .1, 0), .035, W2) for p in (1300, 1590)]; [feuille_p(1296 + i * 9, 402 + i * 3, 74, 50, y + .34 - i * .05, a, 5) for i, a in enumerate((-.08, .06))]; xt = X(1430, y); tp = mat('#d83a4a', .2, coat=1); tour(xt, y + .25, zt, [(0, 0), (.19, 0), (.19, .03), (.12, .13), (.09, .17), (0, .17)], tp, 40); cyl(xt, y + .11, zt + .09, .075, .02, mat('#fff4dc', .4), rot=(DEB[0] - .5, 0, 0)); barre((xt - .15, y + .25, zt + .22), (xt + .15, y + .25, zt + .22), .03, tp); [bille(xt + s * .17, y + .25, zt + .2, .055, tp) for s in (-1, 1)]
    y = 6.5; x = X(1396, y); bloc(x, y + .33, .39, .74, .62, .7, mat('#6a90a0', .4, .3, coat=.4), .04); bloc(x, y + .01, .39, .6, .04, .56, mat('#7ea6b6', .4, .3, coat=.4), .03); cyl(x - .04, y - .04, .4, .1, .05, g, rot=DEB); [barre((x - .04 + math.cos(a) * .05, y - .07, .4 + math.sin(a) * .05), (x - .04 + math.cos(a) * .13, y - .07, .4 + math.sin(a) * .13), .014, g) for a in (.5, 2.6, 4.7)]; bloc(x + .2, y - .03, .4, .035, .04, .18, g, .01); [cyl(x + s * .28, y + .33, .03, .05, .06, NOIR()) for s in (-1, 1)]
    ciel('#a898c0', .4); aire((-1.6, .8, 3.6), (0, 7.6, .8), 2.8, 170, '#ffe6d0'); aire((2.6, 1.4, 3.6), (2.6, 7.4, 1), 1.8, 80, '#ffd8c0'); aire((0, 7.4, 4.6), (0, 8.4, .5), .8, 190, '#fff0cc'); aire((0, 9.4, 4.4), (0, 12.5, 1.6), 2.4, 160, '#d8c8ff')
def th_dessous(e):
    r = random.Random(12); d = 10.4; W2, W3, g = bois('#8a5a40'), bois('#a87450'), LAITON(); [bloc(-6.4 + i * .5, d + .05, 1.9, .49, .08, 4.2, mat(('#5a5a88', '#64648f', '#525280')[i * 7 % 3], .85, bump=.2), .015, seg=1) for i in range(27)]; bloc(0, 7, -.03, 16, 9, .06, mat('#9a7a80', .95, bump=.35, ech=1.2), 0)
    y = 6.2; [bloc(X(p, y) * 1.0, 8.2, 3.1, .2, 5, .22, W2, .02) for p in (-20, 260, 540, 1060, 1340, 1620)]; [rect(-100, 6 + k * 20, 1800, 26, 7.2 + k * .9, .3, W3, .015) for k in range(2)]; [(barre((X(p, 9.6), 9.6, 0), (X(p, 9.6), 9.6, 3.4), .1, W2), barre((X(p, 9.6), 9.55, 2.2), (X(p, 9.6) + .55, 9.55, 2.95), .06, W2), barre((X(p, 9.6), 9.55, 2.2), (X(p, 9.6) - .55, 9.55, 2.95), .06, W2)) for p in (560, 1070)]
    # trappe lumineuse, échelle
    d = 8.0; rect(716, 14, 168, 30, d, 1, mat('#fff0c0', .5, emi=4), .01); rect(700, 8, 200, 12, d - .06, 1.1, g, .01); [barre((X(p, d), d + .5, 3.3), (X(p + s * 14, d), d - .25, 0), .045, W3) for p, s in ((752, -1), (848, 1))]; [barre((X(750 - k * 1.6, d), d + .44 - k * .078, 3.05 - k * .33), (X(850 + k * 1.6, d), d + .44 - k * .078, 3.05 - k * .33), .032, W3) for k in range(9)]
    # étagère : bobines, pots, corde, raticide
    y = 7.7; [rect(p, 172, 16, 540, y, .5, W2, .012) for p in (74, 392)]; [rect(74, q, 334, 14, y - .01, .52, W2, .01) for q in (240, 400, 560, 632)]; [(cyl(X(118 + k * 64, y), y + .25, Z(240, y) + .1, .09, .18, mat(c, .4, coat=.5)), cyl(X(118 + k * 64, y), y + .25, Z(240, y) + .2, .092, .03, mat('#fff4dc', .5))) for k, c in enumerate(('#e8574a', '#4a90c8', '#f0b83a', '#5ab08a'))]; bille(X(372, y), y + .25, Z(240, y) + .1, .1, mat('#e88ab8', .5))
    [tore(X(332, y), y + .2, Z(560, y) + .03 + k * .05, .16 - k * .01, .028, mat('#e8c088', .9, bump=.5, ech=2)) for k in range(4)]; [cyl(X(116 + k * 40, y), y + .25, Z(560, y) + .1 + (k % 2) * .03, .07, .2 + (k % 2) * .06, mat(c, .5, coat=.3)) for k, c in enumerate(('#8a7ac8', '#e8a83a', '#5a90b0', '#d8605a'))]; [livre(X(326 + k * 18, y), y + .2, Z(400, y), .07, .2, .28 + k % 2 * .04, c) for k, c in enumerate(('#c84a5a', '#4a8a7a', '#e8b04a'))]; [bloc(X(130 + k * 90, y), y + .25, Z(632, y) + .12, .34, .34, .22, bois(c), .02) for k, c in enumerate(('#b88050', '#a87048', '#c08858'))]
    if e != 'boite': x = X(225, y); z = Z(400, y); bloc(x, y + .15, z + .18, .5, .28, .36, mat('#f0c838', .4, coat=.4), .025); bloc(x, y + .005, z + .2, .5, .01, .13, mat('#e8383a', .5), .001); bille(x, y, z + .32, 1, mat('#3a3040', .6), (.06, .012, .045)); [bille(x + s * .05, y, z + .355, 1, mat('#3a3040', .6), (.026, .012, .026)) for s in (-1, 1)]; cyl(x, y + .15, z + .38, .1, .04, mat('#e8383a', .4))
    # vieux décors : château peint, masque de comédie, coffre et rideau roulé
    d = 8.8; prisme([(1150, 662), (1150, 250), (1180, 250), (1180, 224), (1210, 224), (1210, 250), (1240, 250), (1240, 300), (1300, 300), (1300, 190), (1326, 190), (1326, 164), (1358, 164), (1358, 190), (1390, 190), (1390, 164), (1420, 164), (1420, 190), (1444, 190), (1444, 662)], d, .06, mat('#7aa0d8', .85, bump=.08), .008); [rect(px, py, 34, 50, d - .03, .04, mat('#3a4a88', .9), .012) for px, py in ((1178, 300), (1330, 230), (1382, 230))]; prisme([(1262, 662), (1262, 520), (1276, 492), (1300, 480), (1324, 492), (1338, 520), (1338, 662)], d - .03, .04, mat('#8a4a3a', .9), .01); [barre((X(1160 + (k * 97 % 270), d), d - .04, Z(340 + k * 26, d)), (X(1186 + (k * 97 % 270), d), d - .04, Z(340 + k * 26, d)), .008, mat('#5a80b8', .9)) for k in range(11)]; prisme([(1373, 164), (1373, 110), (1420, 126), (1376, 142)], d, .03, mat('#e8574a', .8), .004)
    y = 8.0; xm, zm = X(1490, y), Z(300, y); q = groupe(lambda: (bille(0, 0, 0, 1, mat('#fff4dc', .5, coat=.3), (.3, .14, .36)), [bille(s * .11, -.11, .07, 1, mat('#3a2a40', .7), (.055, .04, .075)) for s in (-1, 1)], fil([(-.15, -.115, -.08), (-.08, -.13, -.17), (0, -.135, -.2), (.08, -.13, -.17), (.15, -.115, -.08)], .025, mat('#3a2a40', .7)), joues(.18, -.04, -.1, '#ff8a7a', .05), [fil([(s * .28, 0, .1), (s * .42, -.02, -.2), (s * .36, 0, -.55)], .025, mat(c, .6)) for s, c in ((-1, '#e8485a'), (1, '#4a90c8'))])); tourne(q, 0, 0, 0, 'Y', .16); bouge(q, xm, y + .5, zm); CUR.extend(q)
    y = 7.6; q = groupe(lambda: cyl(0, 0, 0, .13, 1.1, velours('#c83a6a'), rot=(0, math.pi / 2, 0))); tourne(q, 0, 0, 0, 'Y', -.18); bouge(q, X(1440, y), y, .3); bloc(X(1330, y) - .1, y + .3, .22, .66, .46, .4, bois('#b0703a'), .03); [bloc(X(1330, y) - .1 + s * .24, y + .06, .22, .06, .02, .42, g, .008) for s in (-1, 1)]
    # empreintes fraîches, de l'échelle à l'étagère et retour
    em = mat('#5a4048', .98)
    for k in range(9): p = k / 8; px, py = 830 - p * 500 + (24 if k % 2 else -24) * (1 - p * .4), 846 - p * 160; yy = 1.5 * F / (py - 400); xx = X(px, yy); s = 1.0; q = groupe(lambda: (bille(0, .07, .002, 1, em, (.062, .1, .006)), bille(0, -.1, .002, 1, em, (.05, .055, .006)))); tourne(q, 0, 0, 0, 'Z', .75); bouge(q, xx, yy, 0)
    [relief(bille(X(p, 8.4), 8.4 + a, .0, 1, mat('#b89498', .95, bump=.4), (.5, .3, .07)), .03, 3, p) for p, a in ((480, .2), (1080, .5), (980, -.2))]; [fil([(X(a, 7.3), 7.3, Z(b, 7.3)) for a, b in pts], .004, mat('#e8e0f0', .8)) for pts in (((408, 174), (440, 150), (470, 110)), ((408, 230), (450, 180), (470, 110)), ((408, 200), (432, 178), (446, 184)))]
    point((X(800, 7.8), 7.4, 2.7), 90, '#ffe6b0', .25); ciel('#8a84b8', .5); aire((-1.8, .8, 3.0), (-1, 7.4, .8), 2.4, 120, '#ffe2c8'); aire((2.8, 1.6, 2.9), (2.6, 8, 1), 1.8, 85, '#e0d0ff')
def th_perso(e):
    def f():
        n, _, h = e.partition('-'); j = h == 'joie'; pe = h == 'peur'
        if n == 'souris':                                  # la souris du théâtre, fraise blanche et cape
            b, w = mat('#b8a8c8', .85, bump=.3), mat('#ffb8c4', .7); bille(0, .22, -.95, 1, velours('#c82a4a'), (.86, .42, .85)); bille(0, 0, -1.0, 1, b, (.6, .52, .7)); bille(0, -.22, -1.04, 1, mat('#fff4ec', .85, bump=.2), (.4, .34, .5)); [bille(math.cos(a) * .52, math.sin(a) * .46 - .02, -.5, 1, mat('#fffaf4', .7), (.15, .15, .1)) for a in [i * math.tau / 14 for i in range(14)]]; bille(0, 0, .12, 1, b, (.72, .62, .62)); [(bille(s * .66, .08, .66, 1, b, (.42, .13, .42)), bille(s * .66, -.02, .66, 1, w, (.3, .08, .3))) for s in (-1, 1)]; bille(0, -.6, -.02, 1, w, (.09, .08, .07)); k = groupe(lambda: ([oeil(s * .27, .2, .17, h, -.53, iris='#5a3a7a', s=s) for s in (-1, 1)], sourire(.17, -.16, -.62, h, .024), joues(.48, -.06, -.46, '#ff8a9a', .11))); CUR.extend(k); [bille(s * .26, -.4, -1.62, 1, w, (.17, .26, .1)) for s in (-1, 1)]; [fil([(s * .48, -.05, -.72), (s * (.72 if not j else .85), -.3, -.95 if not j else -.5), (s * (.3 if not j else .95), -.55, -.95 if not j else -.1)], .11, b) for s in (-1, 1)]; meche([(.45, .3, -1.5), (1.0, .25, -1.35), (1.15, .2, -.8)], .08, w)
        else:
            paul = n == 'paul'; P = mat('#f4ccaa' if paul else '#ecc0a0', .5, sub=.2); H2 = mat('#a8683a' if paul else '#c8c4d0', .75, bump=.3); V = mat('#3aa088' if paul else '#33304e', .75, bump=.12); tour(0, 0, -1.55, [(0, 0), (.56, 0), (.6, .3), (.48, .75), (.2, .96), (0, .96)], V, 48); cyl(0, 0, -.62, .17, .26, P); [(cyl(s * .22, -.02, -1.62, .15, .22, mat('#f0d060' if paul else '#33304e', .7)), bille(s * .23, -.12, -1.74, 1, mat('#8a3a3a' if paul else '#241f30', .3, coat=.8), (.18, .27, .1))) for s in (-1, 1)]
            bille(0, 0, .02, 1, P, (.68, .6, .66)); [bille(s * .66, .05, 0, .1, P) for s in (-1, 1)]; bille(0, .15, .24, 1, H2, (.74, .6, .58))
            if paul: [bille(a, -.38 + abs(a) * .25, .52, .19, H2) for a in (-.42, -.16, .12, .38)]; [bille(s * .6, .02, .06, 1, H2, (.16, .34, .34)) for s in (-1, 1)]; [bille(math.cos(a) * .3, math.sin(a) * .28 - .02, -.62, 1, mat('#fffaf0', .7), (.12, .12, .07)) for a in [i * math.tau / 11 for i in range(11)]]; q = groupe(lambda: (bille(0, 0, 0, 1, velours('#d83a5a'), (.62, .56, .2)), meche([(.3, 0, .1), (.62, .05, .42), (.95, .1, .4)], .12, mat('#ffe08a', .8)))); tourne(q, 0, 0, 0, 'Y', .15); bouge(q, 0, .1, .78); CUR.extend(q); [bille(0, -.56 + i * .02, -.86 - i * .17, .035, OR()) for i in range(4)]; tore(0, 0, -1.25, .59, .045, mat('#8a3a3a', .5))
            else: [bille(s * .5, -.1, .42, 1, H2, (.24, .34, .2)) for s in (-1, 1)]; bille(0, -.4, -.88, 1, mat('#fffaf0', .7), (.17, .2, .3)); [bille(s * .1, -.6, -.68, 1, mat('#d83a4a', .5), (.09, .05, .06), (0, s * .4, 0)) for s in (-1, 1)]; [tore(s * .26, -.6, .06, .19, .02, OR(), DEB) for s in (-1, 1)]; barre((-.08, -.62, .08), (.08, -.62, .08), .016, OR()); [fil([(0, -.62, -.17), (s * .14, -.61, -.2), (s * .27, -.54, -.13)], .045, H2) for s in (-1, 1)]
            bille(0, -.62, -.07, 1, P, (.09, .1, .08)); k = groupe(lambda: ([oeil(s * .26, .06, .145, h if not pe else '', -.53, iris='#3a7a5a' if paul else '#4a5a8a', s=s) for s in (-1, 1)], (sourire(.2, -.29, -.57, h, .026) if not pe else bille(0, -.57, -.32, 1, mat('#8a3040', .6), (.07, .03, .085))), joues(.44, -.17, -.5, '#ff8a7a', .11))); CUR.extend(k); [fil([(s * .14, -.58, .33 + (.07 if pe else 0)), (s * .27, -.54, .35), (s * .4, -.47, .3 - (.05 if pe else 0))], .026, H2) for s in (-1, 1)]
            [fil([(s * .42, 0, -.86), (s * (.72 if not j else .8), -.2, -1.05 if not j else -.8), (s * (.22 if pe else .5 if not j else .92), -.55 if pe else -.42, -1.0 if pe else -1.3 if not j else -.3)], .12, V) for s in (-1, 1)]; [bille(*((s * .16, -.62, -.98) if pe else (s * .47, -.48, -1.36) if not j else (s * .94, -.46, -.2)), .12, P) for s in (-1, 1)]
    g = groupe(f); grossit(g, .42); bouge(g, 0, 6, Z(420, 6) + (0 if e.startswith('souris') else .055)); ciel('#e8dcec', .6); aire((-1.6, 3.4, 3.4), (0, 6, 1.4), 1.6, 80, '#fff0dc'); aire((2, 7.4, 2.6), (0, 6, 1.4), 1, 60, '#ffd8c8')

# ------------------------------------------------------------ La Toile disparue : salle 3, atelier de restauration, poste de sécurité
def melange(a, b, u): a, b = a.lstrip('#'), b.lstrip('#'); return '#' + ''.join('%02x' % round(int(a[i:i + 2], 16) * (1 - u) + int(b[i:i + 2], 16) * u) for i in (0, 2, 4))
def degrade(x, y, w, h, d, cs, n=16, emi=0, r=.8):      # bandes de couleur peintes, du haut vers le bas
    for i in range(n): u = i / (n - 1) * (len(cs) - 1); k = min(int(u), len(cs) - 2); rect(x, y + h * i / n, w, h - h * i / n, d - i * .0012, .02, mat(melange(cs[k], cs[k + 1], u - k), r, emi=emi), 0)
def moulure(x, y, w, h, d, c=None):                       # cadre doré sculpté
    g = c or OR(); [rect(a, b, l, k, d - .07, .09, g, .025, 4) for a, b, l, k in ((x - 24, y - 24, w + 48, 24), (x - 24, y + h, w + 48, 24), (x - 24, y - 4, 24, h + 8), (x + w, y - 4, 24, h + 8))]; [rect(a, b, l, k, d - .085, .04, mat('#fff0b8', .35, .5), .01) for a, b, l, k in ((x - 8, y - 8, w + 16, 5), (x - 8, y + h + 3, w + 16, 5), (x - 8, y, 5, h), (x + w + 3, y, 5, h))]
    for a in (x - 12, x + w + 12):
        for b in (y - 12, y + h + 12): bille(X(a, d), d - .1, Z(b, d), 1, g, (.085, .06, .085)); [bille(X(a, d) + math.cos(q) * .085, d - .1, Z(b, d) + math.sin(q) * .085, .036, g) for q in [i * math.tau / 7 for i in range(7)]]
def baie(x, y, w, h, d):                                  # « La Baie au crépuscule »
    P = lambda pts, e, c: prisme([(x + w * a, y + h * b) for a, b in pts], d - e, .02, mat(c, .75), .004); degrade(x, y, w, h * .6, d, ['#3a4a8a', '#8a5a98', '#e87a6a', '#ffb860'], 14); degrade(x, y + h * .6, w, h * .4, d, ['#c8788a', '#5a5a98', '#2a3a70'], 10)
    bille(X(x + w * .7, d), d - .02, Z(y + h * .54, d), 1, mat('#fff0b0', .6, emi=.8), (.12, .02, .12)); P([(0, .62), (0, .5), (.12, .42), (.22, .37), (.33, .46), (.46, .51), (.6, .57), (.6, .62)], .03, '#4a3a70'); P([(.55, .62), (.72, .55), (.86, .47), (1, .55), (1, .62)], .03, '#5a4680')
    for i in range(7): q = (.17 - i * .02) * w; rect(x + w * .7 - q / 2 + (i * 37 % 11 - 5), y + h * (.65 + i * .045), q, 4, d - .02, .02, mat('#ffd890', .6, emi=.4), .003)
    P([(.16, .73), (.38, .73), (.34, .79), (.2, .79)], .04, '#2a2040'); P([(.268, .72), (.268, .5), (.36, .7)], .04, '#ffe8d0'); P([(.258, .72), (.258, .54), (.19, .7)], .04, '#e8a890')
def hiver(x, y, w, h, d):
    P = lambda pts, e, c: prisme([(x + w * a, y + h * b) for a, b in pts], d - e, .02, mat(c, .8), .004); degrade(x, y, w, h * .7, d, ['#8ab4e0', '#c8dcf0', '#ffe8dc'], 10); P([(0, 1), (0, .66), (.3, .5), (.62, .62), (1, .52), (1, 1)], .03, '#f4f8ff'); P([(0, 1), (0, .84), (.4, .74), (1, .86), (1, 1)], .06, '#dce8fa')
    for i, (a, b, k) in enumerate(((.18, .72, 1), (.3, .68, .8), (.78, .74, 1.15), (.9, .7, .85))): [P([(a - .055 * k + j * .008, b - j * .1 * k), (a, b - (.17 + j * .1) * k), (a + .055 * k - j * .008, b - j * .1 * k)], .05, ('#3a7a64', '#4a8e74', '#e8f4ff')[j]) for j in range(3)]
    P([(.46, .74), (.46, .62), (.64, .62), (.64, .74)], .05, '#b8503a'); P([(.43, .63), (.55, .5), (.67, .63)], .06, '#f0f6ff'); P([(.53, .69), (.53, .65), (.57, .65), (.57, .69)], .07, '#ffd870')
def nuit_neige(x, y, w, h, d, sol=.72):                   # derrière une vitre : ciel de nuit, sapins et congères (les flocons sont animés par le jeu)
    degrade(x, y, w, h, d + .5, ['#24366e', '#3e5a9a', '#7a94c8'], 12, .35); r = random.Random(int(x)); q = mat('#eaf2ff', .8, emi=.25)
    for i in range(6): a = X(x + w * (i + .5) / 6 + r.uniform(-10, 10), d + .4); z = Z(y + h * sol, d + .4); k = .5 + r.random() * .4; [(cone_n(a, d + .4, z + j * .24 * k, .26 * k - j * .06 * k, .36 * k, mat('#38608a', .8)), cone_n(a, d + .38, z + j * .24 * k + .13 * k, .15 * k - j * .035 * k, .22 * k, q)) for j in range(3)]
    [bille(X(x + w * a, d + .3), d + .35, Z(y + h * (sol + .16), d + .3), 1, q, (w * d / F * .4, .16, h * d / F * .2)) for a in (.15, .55, .95)]; rect(x, y + h * (sol + .1), w, h * (.92 - sol), d + .3, .1, q, 0)
def cone_n(x, y, z, r0, h, m): return tour(x, y, z - h / 2, [(0, 0), (r0, 0), (r0 * .5, h * .5), (0, h)], m, 20)
def manteau(px, haut, bas, y, w, c, c2, bout='#fff0c0'):  # sur cintre
    M2 = velours(c); x, z0, z1 = X(px, y), Z(bas, y), Z(haut, y); h = z1 - z0; o = tour(x, y, z0, [(0, 0), (w * .56, 0), (w * .5, h * .4), (w * .44, h * .74), (w * .34, h * .92), (w * .1, h), (0, h)], M2, 40); o.scale = (1, .5, 1); [fil([(x + s * w * .34, y, z0 + h * .9), (x + s * w * .56, y - .03, z0 + h * .62), (x + s * w * .56, y - .06, z0 + h * .3)], w * .13, M2) for s in (-1, 1)]; [prisme([(px + s * 1, haut + 4), (px + s * 15, haut + 8), (px + s * 2, haut + 62)], y - w * .24, .03, velours(c2), .008) for s in (-1, 1)]; [bille(x + .015, y - w * .27, z0 + h * (.52 - i * .13), .02, mat(bout, .3, coat=.6)) for i in range(3)]; tore(x, y, z1 + .05, .035, .008, ACIER(), DEB)
def mu_salle(e):
    r = random.Random(8); mur('#4e8a8c', [(1268, 206, 224, 516)]); plancher('#c08a5c', .34); B2, g = mat('#fff4e4', .5, coat=.2), OR()
    rect(-60, 676, 1300, 48, MUR - .08, .1, B2, .015); rect(1530, 676, 200, 48, MUR - .08, .1, B2, .015); rect(-60, 14, 1720, 24, MUR - .12, .14, B2, .03); rect(-60, 40, 1720, 8, MUR - .05, .07, g, .008); [[rect(a, b, l, k, MUR - .03, .05, mat('#5e9a9c', .7), .012) for a, b, l, k in ((x, 80, w, 8), (x, 636, w, 8), (x, 80, 8, 564), (x + w - 8, 80, 8, 564))] for x, w in ((14, 380), (420, 760))]
    # rail et projecteurs
    rect(180, 44, 1040, 12, 6.6, .1, NOIR(), .01); [(cyl(X(p, 6.5), 6.5, Z(66, 6.5), .02, .12, NOIR()), tourne(groupe(lambda p=p: cyl(X(p, 6.5), 6.5, Z(88, 6.5), .085, .22, mat('#f0b84a', .35, coat=.5), bev=.02)), X(p, 6.5), 6.5, Z(88, 6.5), 'X', -.5)) for p in (250, 700, 900, 1140)]
    # caméra
    d = MUR - .05; rect(52, 44, 24, 44, d, .06, mat('#e8ecf4', .4, coat=.4), .015); q = groupe(lambda: (bloc(0, 0, 0, .26, .44, .2, mat('#f4f6fa', .35, coat=.5), .05), cyl(0, -.25, 0, .08, .1, NOIR(), rot=DEB), bille(0, -.29, 0, 1, mat('#3a6ae8', .1, coat=1), (.055, .03, .055)), bille(.09, -.215, .07, .018, mat('#5aff8a', .4, emi=5)))); tourne(q, 0, 0, 0, 'Z', .75); bouge(q, X(118, 7), 7.05, Z(92, 7)); barre((X(66, d), d, Z(76, d)), (X(112, 7), 7.1, Z(88, 7)), .03, mat('#c8d0dc', .4))
    d = MUR - .02; hiver(134, 184, 212, 162, d); moulure(134, 184, 212, 162, d); baie(622, 152, 356, 246, d); moulure(622, 152, 356, 246, d); rect(752, 438, 96, 30, d - .03, .03, g, .006)
    # cordon de velours
    y = 6.55; [(cyl(X(p, y), y, .02, .16, .04, g), cyl(X(p, y), y, .46, .022, .9, g), bille(X(p, y), y, .94, .055, g)) for p in (590, 800, 1010)]; [fil([(X(a + 210 * u, y), y, .86 - .24 * math.sin(math.pi * u)) for u in [i / 16 for i in range(17)]], .032, velours('#d8324a')) for a in (590, 800)]
    # vestiaire
    y = 6.2; [(barre((X(p, y), y, .04), (X(p, y), y, Z(436, y)), .024, g), barre((X(p, y), y - .28, .04), (X(p, y), y + .28, .04), .026, g)) for p in (72, 338)]; barre((X(60, y), y, Z(436, y)), (X(350, y), y, Z(436, y)), .024, g); [manteau(p, 452, b, y, .3, c, c2) for p, b, c, c2 in ((104, 690, '#3a6a9a', '#2a4e78'), (166, 706, '#d8a868', '#b8884a'), (232, 690, '#f0e4d0', '#d8c4a4'), (296, 670, '#a83a5a', '#842844'))]; [bloc(X(p, 5.9), 5.9, .05, .13, .3, .1, mat(c, .25, coat=.9), .045) for p, c in ((128, '#3a2430'), (158, '#3a2430'), (222, '#8a4a2a'), (252, '#8a4a2a'))]
    rect(136, 396, 138, 28, MUR - .04, .05, B2, .012)
    # banquette, note, flûtes, programme
    y = 5.5; x, zt = X(866, y), Z(610, y); L = 520 * y / F; V = velours('#c8465e'); bloc(x, y + .3, zt - .08, L, .64, .2, V, .08, seg=6); [bille(x + a * L / 2, y + .3 + b * .13, zt + .015, .022, g) for a in [-.8 + i * .2 for i in range(9)] for b in (-1, 1)]; bloc(x, y + .3, zt - .2, L - .1, .56, .06, bois('#8a5030'), .02); [tour(x + a * (L / 2 - .16), y + .3 + b * .2, 0, [(0, 0), (.035, 0), (.025, .06), (.05, zt * .4), (.06, zt - .2), (0, zt - .2)], bois('#8a5030'), 20) for a in (-1, 1) for b in (-1, 1)]
    q = groupe(lambda: (bloc(0, 0, 0, .44, .3, .01, mat('#fffbe8', .8), .002), bloc(-.15, .09, .012, .12, .1, .012, mat('#ffd84a', .7), .002), [bloc(.02, .02 - i * .055, .008, .3 - i % 2 * .07, .012, .004, mat('#6a7ab0', .7), 0) for i in range(4)])); tourne(q, 0, 0, 0, 'X', .32); tourne(q, 0, 0, 0, 'Z', .06); bouge(q, X(724, y), y + .24, zt + .075)
    vr = mat('#e8f4ff', .05, coat=1, alpha=.35); [(cyl(X(918 + k * 38, y), y + .25 + (k % 2) * .1, zt + .02, .05, .012, vr), cyl(X(918 + k * 38, y), y + .25 + (k % 2) * .1, zt + .08, .007, .12, vr), tour(X(918 + k * 38, y), y + .25 + (k % 2) * .1, zt + .13, [(0, 0), (.026, .02), (.036, .12), (.033, .21), (.03, .21), (.03, .12), (0, .03)], vr, 24), cyl(X(918 + k * 38, y), y + .25 + (k % 2) * .1, zt + .18, .026, .05, mat('#ffd060', .1, coat=1))) for k in range(3)]; q = groupe(lambda: (bloc(0, 0, 0, .22, .3, .02, mat('#2a4a8a', .4, coat=.5), .004), bloc(0, .04, .012, .14, .1, .006, mat('#ffb860', .5), .002), bloc(0, -.07, .012, .15, .02, .006, g, .001))); tourne(q, 0, 0, 0, 'X', .4); tourne(q, 0, 0, 0, 'Z', -.25); bouge(q, X(1062, y), y + .22, zt + .09)
    # issue de secours vitrée
    d = MUR; nuit_neige(1268, 206, 224, 300, d + .1, .74); m = mat('#c84a42', .45, coat=.4); [rect(a, b, l, k, d - .08 - i * .004, .16 + i * .01, m, .02) for i, (a, b, l, k) in enumerate(((1246, 196, 24, 530), (1490, 196, 24, 530), (1244, 184, 272, 26)))]; m2 = mat('#e0685a', .45, coat=.4); rect(1268, 500, 224, 222, d - .02, .1, m2, .015); rect(1290, 604, 180, 96, d - .04, .05, m, .015); [rect(a, 206, 12, 300, d - .02, .08, m2, .008) for a in (1268, 1480)]; rect(1276, 548, 208, 18, d - .16, .05, ACIER(), .02); [rect(p, 542, 16, 32, d - .14, .14, NOIR(), .008) for p in (1282, 1462)]; rect(1306, 132, 148, 46, d - .08, .1, mat('#26a858', .4, emi=.9), .015); bille(X(1380, d), d - .3, .02, 1, mat('#4a6a8a', .95, bump=.3), (.62, .4, .02))
    # tapis et plante
    y = 5.0; o = cyl(X(800, y), y + .3, .006, 1, .014, mat('#a83a58', .95, bump=.4), bev=0, v=72); o.scale = (2.3, .62, 1); o = tore(X(800, y), y + .3, .012, 1, .022, mat('#ffcf7a', .95)); o.scale = (2.18, .56, .3); plante(X(1590, 6.4), 6.5, 0, 1.5, pot='#f0ead8'); plante(X(1180, 7), 7.05, 0, 1.0, pot='#e8b04a')
    ciel('#b8c8d0', .42); aire((-1.6, .6, 3.6), (0, 7, .8), 2.8, 165, '#fff0dc'); aire((2.6, 1.2, 3.6), (2.4, 7.2, 1), 1.8, 75, '#e4ecff'); aire((X(800, 6), 5.4, 3.3), (0, MUR, Z(275, MUR)), .5, 46, '#ffe8b8'); aire((X(240, 6), 5.4, 3.3), (X(240, MUR), MUR, Z(265, MUR)), .4, 26, '#ffe8b8'); point((X(1380, 7.8), 7.7, 2.2), 14, '#a8c4ff', .3)
def chevalet(px, haut, bas, d, W2):
    [barre((X(px, d) + s * .04, d + .2, Z(haut, d)), (X(px + s * 150, d), d + .06, 0), .038, W2) for s in (-1, 1)]; barre((X(px, d), d + .1, Z(haut + 30, d)), (X(px, d) + .1, d + 1.0, 0), .034, W2); rect(px - 9, haut - 14, 18, bas - haut - 60, d + .02, .06, W2, .01)
def mu_atelier(e):
    mur('#e0b88a', [(82, 432, 256, 276)]); plancher('#a8744c', .3); W2, W3, g, N = bois('#a86a3c'), bois('#c88a52'), LAITON(), NOIR(); [rect(-60, 60 + k * 92, 1720, 5, MUR - .008, .012, mat('#d0a474', .85), 0) for k in range(7)]; rect(-60, 676, 1720, 46, MUR - .07, .09, W2, .015); rect(-60, 6, 1720, 26, MUR - .2, .22, W2, .02)
    r = random.Random(5); [bille(X(300 + r.random() * 1000, 6), 4 + r.random() * 3, .003, 1, mat(r.choice(['#e8584a', '#4a8ad0', '#f0c040', '#5ab08a', '#f4f0e8']), .6), (.03 + r.random() * .07, .02 + r.random() * .05, .004)) for i in range(46)]
    # liège et fenêtre sur la baie
    d = MUR - .03; rect(126, 136, 238, 228, d, .06, W2, .015); rect(140, 150, 210, 200, d - .015, .04, mat('#d8a868', .95, bump=.4, ech=2), .004); feuille_p(152, 160, 82, 96, d - .05, -.06, 6); feuille_p(248, 166, 90, 68, d - .05, .05, 4, '#dcecff'); feuille_p(238, 254, 98, 84, d - .055, -.03, 5, '#ffeec0'); feuille_p(158, 270, 66, 62, d - .05, .07, 0, '#ffb0a0'); [bille(X(a, d), d - .08, Z(b, d), .026, mat(c, .3, coat=.7)) for a, b, c in ((193, 168, '#e8383a'), (293, 174, '#3a7ae8'), (287, 262, '#e8383a'), (191, 278, '#3aa868'))]
    nuit_neige(82, 432, 256, 276, MUR + .1, .7); B2 = mat('#fff6e8', .45, coat=.3); [rect(a, b, l, k, MUR - .08 - i * .004, .14 + i * .006, B2, .02) for i, (a, b, l, k) in enumerate(((80, 556, 262, 12), (201, 430, 14, 280), (64, 422, 22, 292), (334, 422, 22, 292), (62, 412, 296, 24), (52, 702, 316, 24)))]; [bille(X(p, 7.3), 7.3, Z(702, 7.3), 1, mat('#f4f8ff', .8), (.24, .05, .05)) for p in (130, 280)]
    # lampe UV sur pied
    y = 6.4; x = X(450, y); cyl(x, y, .03, .26, .06, N, bev=.02); barre((x, y, .05), (x, y, Z(292, y)), .026, mat('#8a90a0', .3, .8)); q = groupe(lambda: (bloc(0, 0, 0, .52, .26, .17, mat('#5a4a9a', .4, coat=.5), .05), bloc(0, -.02, -.085, .44, .2, .04, mat('#b070ff', .3, emi=7), .01))); tourne(q, 0, 0, 0, 'Y', .45); bouge(q, x, y - .06, Z(272, y)); aire((x + .15, y - .1, Z(310, y)), (x + .7, y, .4), .3, 16, '#9a50ff')
    # chevalet et châssis nu
    y = 6.3; chevalet(740, 146, 660, y, W2); rect(590, 438, 300, 18, y - .16, .2, W2, .015); rect(594, 204, 292, 218, y - .02, .015, mat('#f8ecd0', .95, bump=.25, ech=3), 0); [rect(a, b, l, k, y - .06 - i * .004, .06, W3, .01) for i, (a, b, l, k) in enumerate(((731, 206, 16, 212), (588, 200, 18, 226), (876, 200, 18, 226), (585, 195, 312, 19), (585, 411, 312, 19)))]; [barre((X(a, y), y - .075, Z(b, y)), (X(a + c, y), y - .075, Z(b + f, y)), .02, W3) for a, b, c, f in ((604, 236, 24, -24), (876, 236, -24, -24), (604, 392, 24, 22), (876, 392, -24, 22))]; [bille(X(612 + i * 38, y), y - .075, Z(205 if i % 2 else 421, y), .009, ACIER()) for i in range(8)]; rect(712, 160, 58, 20, y - .06, .1, W2, .01)
    # étagères et tubes saisis
    d = MUR - .3; [(rect(1030, b, 344, 13, d, .34, W2, .012), [rect(p, b + 12, 12, 26, d + .1, .2, g, .005) for p in (1060, 1332)]) for b in (300, 390)]; cs = ['#ffffff', '#fbf6ea', '#f0f4fa', '#fff0d8', '#9aa0aa', '#c8843a', '#2a56b0', '#f4f0ff']
    for k, c in enumerate(cs):
        px = 1072 + (k % 4) * 74 + (0 if k < 4 else 14); zz = Z(300 if k < 4 else 390, d); x = X(px, d); a = mat('#e8ecf4', .25, .6, coat=.4)
        q = groupe(lambda: (prisme([(800 - 14, 400 - 50), (800 + 14, 400 - 50), (800 + 9, 400 + 0), (800 - 9, 400 + 0)], 1, .001, a, 0) and None, tour(0, 0, .05, [(0, 0), (.05, 0), (.052, .03), (.06, .2), (.062, .29), (0, .29)], a, 24), bloc(0, 0, .35, .13, .02, .03, a, .006), cyl(0, 0, .025, .034, .05, N, bev=.008), cyl(0, 0, .17, .0605, .2, mat(c, .45, coat=.3), bev=0))); [bpy.data.objects.remove(o) for o in q if abs(o.location.y - 1) < .2 and o.location.z > 1]; bouge([o for o in q if o.name in bpy.data.objects], x, d + .16, zz)
    rect(1140, 196, 124, 34, MUR - .04, .04, mat('#e8584a', .5), .01)
    # table, carnet, pinceaux, palette
    y = 5.9; zt = Z(562, y); x = X(1090, y); L = 300 * y / F; bloc(x, y + .3, zt - .03, L, .7, .07, W3, .02); [barre((x + a * (L / 2 - .1), y + .3 + b * .25, zt - .05), (x + a * (L / 2 - .05), y + .3 + b * .28, 0), .04, W2) for a in (-1, 1) for b in (-1, 1)]; bloc(x, y + .3, .32, L - .16, .5, .04, W2, .015); [bloc(x - .3 + k * .3, y + .3, .44, .2, .3, .2, mat(c, .7), .02) for k, c in enumerate(('#5a8ac0', '#e8a84a', '#c85a6a'))]
    if e != 'carnet':
        q = groupe(lambda: (bloc(0, 0, 0, .56, .36, .03, mat('#3a4a7a', .6), .01), [bloc(s * .135, 0, .025, .26, .32, .03, mat('#fff6e0', .85), .012) for s in (-1, 1)], [fil([(s * .135 - .1 + i * .02, -.05 + .05 * math.sin(i * .8 + s), .043) for i in range(11)], .004, mat('#5a4a6a', .8)) for s in (-1, 1)], fil([(.05 + i * .02, .06 + .03 * math.sin(i), .043) for i in range(9)], .004, mat('#c85a4a', .8)))); tourne(q, 0, 0, 0, 'X', .5); bouge(q, X(1080, y), y + .2, zt + .11)
    x = X(1190, y); tour(x, y + .3, zt, [(0, 0), (.085, 0), (.1, .2), (.09, .2), (.078, .02), (0, .02)], mat('#4a9ac0', .2, coat=1), 32); [(lambda q: (tourne(q, 0, 0, 0, 'Y', a), bouge(q, x + a * .1, y + .3 + (i % 2) * .03, zt + .1)))(groupe(lambda: (barre((0, 0, 0), (0, 0, .3), .009, W2), cyl(0, 0, .32, .014, .05, ACIER()), bille(0, 0, .38, 1, mat(c, .8), (.018, .018, .05))))) for i, (a, c) in enumerate(((-.35, '#e8483a'), (-.12, '#3a72d8'), (.12, '#f0c838'), (.34, '#4a3a4a')))]
    # tabouret à palette
    y = 5.2; x = X(600, y); cyl(x, y + .1, .62, .24, .06, W3, bev=.02); [barre((x + a * .1, y + .1 + b * .1, .6), (x + a * .19, y + .1 + b * .19, 0), .026, W2) for a in (-1, 1) for b in (-1, 1)]; o = cyl(x, y + .06, .67, .23, .025, W2, bev=.01); o.scale = (1.15, .8, 1); [bille(x + math.cos(a) * .17, y + .06 + math.sin(a) * .11, .69, 1, mat(c, .25, coat=.8), (.045, .035, .022)) for a, c in ((.3, '#e8483a'), (1.1, '#f0c838'), (1.9, '#3aa868'), (2.7, '#3a72d8'), (3.6, '#ffffff'), (5.3, '#8a4ac0'))]; plante(X(1560, 6.6), 6.7, 0, 1.35, pot='#5a8ac0')
    [(barre((X(p, 5.6), 5.8, 3.6), (X(p, 5.6), 5.8, 2.95), .012, N), tour(X(p, 5.6), 5.8, 2.7, [(.3, 0), (.29, .02), (.12, .2), (.05, .26), (0, .26), (.04, .24), (.1, .18), (.28, .01)], mat('#e8a83a', .35, coat=.5), 40), bille(X(p, 5.6), 5.8, 2.74, .07, mat('#fff0c0', .4, emi=5))) for p in (620, 1200)]
    ciel('#d8c4b0', .4); aire((-1.6, .6, 3.5), (0, 7, .7), 2.8, 150, '#fff0dc'); aire((2.6, 1.0, 3.5), (2, 7, .8), 1.8, 90, '#ffe0bc'); point((X(210, 7.8), 7.8, 1.0), 14, '#a8c4ff', .3)
def mu_poste(e):
    mur('#5a6c9c', [(1116, 86, 388, 198)]); r = random.Random(2); [bloc(-6 + i * .6, 2.4 + j * .6 + .3, -.02, .594, .594, .04, mat(('#8a94b4', '#a4aecb')[(i + j) % 2], .4, coat=.3), .006, seg=1) for i in range(22) for j in range(9)]; g, N, A2 = LAITON(), NOIR(), ACIER(); rect(-60, 520, 1720, 10, MUR - .02, .03, mat('#f0b84a', .6), .004); rect(-60, 690, 1720, 32, MUR - .05, .07, mat('#3e4c78', .5), .012); rect(-60, 10, 1720, 22, MUR - .1, .12, mat('#46568a', .5), .02)
    # mur d'écrans : images fixes, les parasites sont animés par le jeu
    d = MUR - .1; rect(98, 98, 464, 304, d, .16, N, .03)
    for k in range(6):
        x, y = 114 + (k % 3) * 148, 114 + k // 3 * 140; degrade(x, y, 136, 128, d - .02, [('#3a2a5a', '#1e1a38'), ('#3a7a9a', '#22506e'), ('#4a8a7a', '#22564e'), ('#6a6aa8', '#34386e'), ('#4a80a8', '#25486e'), ('#8a7a9a', '#4a4468')][k], 6, .7, .3)
        if k: P = lambda pts, c, q=.03: prisme([(x + a, y + b) for a, b in pts], d - q, .015, mat(c, .4, emi=.8), .001); P([(0, 128), (30, 88), (106, 88), (136, 128)], '#9ab8d0'); [P([(a, b), (a + w, b), (a + w, b + h), (a, b + h)], c, .045) for a, b, w, h, c in (((44, 30, 48, 34, '#ffd880'), (48, 34, 40, 26, '#e88a6a')), ((20, 40, 26, 60, '#c8e8f0'), (88, 40, 26, 60, '#c8e8f0')), ((40, 60, 56, 40, '#e8b87a'),), ((30, 36, 20, 66, '#ffe8c0'), (70, 50, 40, 50, '#ffb090')), ((16, 24, 104, 30, '#dceeff'),))[k - 1]]
    # bureau, ordinateur, clavier, téléphone, tasse
    y = 6.2; zt = Z(520, y); x = X(380, y); L = 580 * y / F; bloc(x, y + .32, zt - .035, L, .76, .07, bois('#b8784a'), .025); m = mat('#7482b4', .5, coat=.3); [bloc(x + s * (L / 2 - .28), y + .34, zt / 2 - .03, .5, .62, zt - .08, m, .02) for s in (-1, 1)]; [(bloc(x + s * (L / 2 - .28), y + .015, zt * .2 + k * .24, .42, .03, .2, mat('#8e9ccc', .45, coat=.3), .015), bloc(x + s * (L / 2 - .28), y - .01, zt * .2 + k * .24, .14, .03, .025, g, .008)) for s in (-1, 1) for k in range(3)]
    xm = X(284, y); bloc(xm, y + .3, zt + .245, .92, .08, .44, N, .03); bloc(xm, y + .255, zt + .245, .84, .012, .36, mat('#0e3a2c', .3, emi=.8), .004); bloc(xm, y + .34, zt + .05, .1, .06, .12, N, .01); bloc(xm, y + .32, zt + .01, .34, .2, .02, N, .01); bloc(xm, y + .08, zt + .015, .62, .2, .03, mat('#e8ecf8', .4), .012); [bloc(xm - .27 + i * .06, y + .02 + j * .055, zt + .034, .048, .042, .014, mat('#ffffff' if (i + j) % 7 else '#ffb84a', .4), .005) for i in range(10) for j in range(3)]
    xt = X(568, y); tp = mat('#e8483a', .2, coat=1); bloc(xt, y + .3, zt + .06, .32, .3, .1, tp, .045); [bloc(xt - .05 + i * .05, y + .18 + j * .05, zt + .115, .036, .036, .012, mat('#fff4e0', .4), .005) for i in range(3) for j in range(3)]; barre((xt - .15, y + .36, zt + .19), (xt + .15, y + .36, zt + .19), .032, tp); [bille(xt + s * .15, y + .36, zt + .165, .055, tp) for s in (-1, 1)]; bille(X(604, y), y + .2, zt + .12, .02, mat('#ffb0a0', .3, emi=3)); tasse(X(452, y), y + .28, zt, '#ffd060', '#ffffff', 1); bloc(X(140, y), y + .3, zt + .03, .26, .34, .05, mat('#5a8ad0', .6), .01); feuille_p(118, 470, 46, 40, y + .3, .06, 3)
    x = X(390, 5.4); cyl(x, 5.5, .52, .28, .1, velours('#e8a83a'), bev=.04); cyl(x, 5.5, .27, .035, .42, A2); [barre((x, 5.5, .1), (x + math.cos(a) * .27, 5.5 + math.sin(a) * .27, .05), .024, N) for a in [i * math.tau / 5 for i in range(5)]]
    # casiers
    y = 6.9
    for k in range(3):
        px = 650 + k * 74; c = ('#e88a4a', '#4aa8a0', '#d8586e')[k]; rect(px, 200, 70, 530, y, .5, mat(teinte(c, .8), .45, coat=.4), .02)
        for b, h in ((212, 246), (466, 244)): rect(px + 6, b, 58, h, y - .025, .04, mat(c, .4, coat=.5), .012); [rect(px + 17, b + 14 + s * 11, 36, 5, y - .04, .03, mat(teinte(c, .6), .6), .002) for s in range(4)]; rect(px + 50, b + h * .5 - 14, 7, 30, y - .06, .05, A2, .006)
    rect(668, 378, 46, 22, y - .045, .03, mat('#fff4dc', .6), .003); [bloc(X(p, y), y + .25, Z(200, y) + h / 2, w, .34, h, mat(c, .7), .02) for p, w, h, c in ((690, .36, .2, '#c8945a'), (820, .3, .26, '#d8a868'))]
    # porte vitrée du quai
    d = MUR; nuit_neige(1116, 86, 388, 198, d + .1, .62); m = mat('#e8b04a', .4, coat=.4); [rect(a, b, l, k, d - .08 - i * .004, .16 + i * .008, m, .02) for i, (a, b, l, k) in enumerate(((1300, 80, 16, 210), (1110, 282, 400, 22), (1094, 74, 26, 650), (1500, 74, 26, 650), (1092, 62, 436, 28)))]; m2 = mat('#46568a', .45, coat=.4); [rect(1118 + s * 194, 302, 190, 422, d - .02, .1, m2, .02) for s in (0, 1)]; [rect(p, 330, 16, 70, d - .12, .08, A2, .015) for p in (1282, 1322)]
    # caisse n° 12
    y = 5.7; W2, W3 = bois('#c88a4e'), bois('#a86a38'); x0, w = 1112, 376; [rect(x0 + 4, 420 + k * 58, w - 8, 56, y + .03, .1, mat(teinte('#d89a5c', 1 - (k * 37 % 5) * .03), .6, bois='x'), .012) for k in range(5)]; rect(x0, 418, w, 290, y + .1, .9, W2, .015); [rect(a, b, l, k, y - .03 - i * .005, .07, W3, .015) for i, (a, b, l, k) in enumerate(((x0 + 4, 422, 34, 284), (x0 + w - 38, 422, 34, 284), (x0 - 2, 414, w + 4, 36), (x0 - 2, 676, w + 4, 36)))]; [bille(X(a, y), y - .055, Z(b, y), .016, A2) for a in (x0 + 16, x0 + w - 16) for b in (434, 500, 566, 630, 692)]; [rect(p, 410, 22, 48, y - .06, .12, mat('#e8483a', .6), .008) for p in (1190, 1390)]; [rect(p, 712, 40, 24, y + .1, .8, W3, .01) for p in (1130, 1430)]
    if e != 'bordereau': q = groupe(lambda: (bloc(0, 0, 0, .44, .02, .27, bois('#b87848'), .012), bloc(0, -.014, -.01, .39, .012, .22, mat('#fff8e4', .8), .002), [bloc(-.03 - (i % 2) * .03, -.022, .06 - i * .035, .28 - (i % 2) * .06, .004, .009, mat('#6a78b0', .8), 0) for i in range(5)], bloc(0, -.02, .13, .12, .03, .035, A2, .008))); tourne(q, 0, 0, 0, 'X', -.22); bouge(q, X(1180, y), y + .16, Z(418, y) + .18)
    q = groupe(lambda: (barre((0, 0, 0), (0, 0, 1.1), .03, mat('#e8483a', .4, coat=.5)), bloc(0, -.05, .14, .4, .1, .05, A2, .01), [cyl(s * .16, 0, .08, .08, .06, N, rot=(0, math.pi / 2, 0)) for s in (-1, 1)], barre((-.16, 0, 1.1), (.16, 0, 1.1), .03, N))); bouge(q, X(1562, 6), 6.2, 0); [cone(X(p, 6.4), 6.6) for p in (1074,)]
    ciel('#9aa8d8', .42); aire((-1.4, .6, 3.4), (-.4, 7, .8), 2.6, 125, '#ffeedc'); aire((2.8, .8, 3.4), (2.4, 6.6, .8), 1.8, 85, '#ffe4c4'); aire((X(330, 6.4), 6.3, Z(250, 6.4)), (X(330, 5), 4.6, .6), 1.2, 16, '#8ac8ff'); point((X(1310, 7.8), 7.75, 2.6), 12, '#a8c4ff', .3)
def mu_perso(e):
    def f():
        n, _, h = e.partition('-'); j = h == 'joie'; pe = h == 'peur'; ju = n == 'julien'; ch = n == 'chloe'
        P = mat({'chloe': '#f4cfa8', 'ines': '#d8a07a', 'julien': '#f0c8a8'}[n], .5, sub=.2); H2 = mat({'chloe': '#33262e', 'ines': '#4a2c24', 'julien': '#a8aab8'}[n], .7, bump=.3); V = mat({'chloe': '#3a8ac0', 'ines': '#fff4e4', 'julien': '#34508a'}[n], .75, bump=.12); B = mat({'chloe': '#34406a', 'ines': '#5a4a7a', 'julien': '#28386a'}[n], .7)
        tour(0, 0, -1.55, [(0, 0), (.56, 0), (.6, .3), (.48, .75), (.2, .96), (0, .96)], V, 48); cyl(0, 0, -.62, .17, .26, P); [(cyl(s * .22, -.02, -1.62, .15, .22, B), bille(s * .23, -.12, -1.74, 1, mat({'chloe': '#e8584a', 'ines': '#8a5a3a', 'julien': '#241f30'}[n], .3, coat=.8), (.18, .27, .1))) for s in (-1, 1)]
        bille(0, 0, .02, 1, P, (.68, .6, .66)); [bille(s * .66, .05, 0, .1, P) for s in (-1, 1)]; bille(0, .15, .24, 1, H2, (.74, .6, .58))
        if ch:                                             # directrice adjointe du musée : cheveux longs, badge et foulard
            bille(0, .3, -.25, 1, H2, (.78, .42, .85)); [bille(s * .66, .08, -.35, 1, H2, (.17, .3, .6)) for s in (-1, 1)]; [bille(a, -.36 + abs(a) * .3, .5 - abs(a) * .1, 1, H2, (.24, .2, .16)) for a in (-.4, -.1, .25, .45)]; tore(0, -.02, -.62, .22, .08, velours('#ffcf4a')); bille(.12, -.34, -.78, 1, velours('#ffcf4a'), (.12, .06, .2)); bloc(-.2, -.52, -1.02, .18, .03, .24, mat('#ffffff', .4), .02); bloc(-.2, -.54, -.98, .1, .02, .09, mat('#ff9a7a', .5), .01)
        elif ju:                                           # gardien de nuit : casquette, moustache, insigne
            q = groupe(lambda: (bille(0, 0, .1, 1, V, (.74, .66, .32)), cyl(0, 0, -.06, .7, .16, mat('#28386a', .5, coat=.3)), bille(0, -.6, -.1, 1, mat('#1e2440', .2, coat=1), (.46, .3, .05)), etoile3(0, -.71, .06, .13, OR()))); bouge(q, 0, .03, .5); CUR.extend(q); [fil([(0, -.62, -.18), (s * .16, -.61, -.24), (s * .3, -.52, -.16)], .06, H2) for s in (-1, 1)]; etoile3(-.24, -.53, -.95, .12, OR()); prisme([(0, 0)] * 0 or [(800 - 1, 1), (801, 1), (800, 2)], 60, .001, V, 0); barre((0, -.52, -.7), (0, -.6, -1.15), .06, mat('#1e2440', .5)); tore(0, 0, -1.25, .59, .045, mat('#1e2440', .4, coat=.4))
        else:                                              # restauratrice : chignon, blouse tachée de peinture, tablier
            bille(0, .2, .86, .3, H2); tore(0, .2, .68, .2, .05, mat('#e8584a', .5)); [barre((-.3, .1, .72), (.4, .1, 1.0), .022, mat('#e8a84a', .5))]; [bille(a, -.36 + abs(a) * .3, .52 - abs(a) * .12, 1, H2, (.26, .2, .15)) for a in (-.36, .0, .36)]; [bille(s * .69, -.02, -.16, .06, OR()) for s in (-1, 1)]; [bille(a, -math.sqrt(max(.01, (.58 - (z + 1.4) * .2) ** 2 - a * a)) - .005, z, 1, mat(c, .4, coat=.4), (.06, .02, .05)) for a, z, c in ((-.2, -1.2, '#e8483a'), (.15, -1.05, '#3a72d8'), (.05, -1.38, '#f0c838'), (-.05, -.98, '#3aa868'), (.3, -1.3, '#8a4ac0'))]
        bille(0, -.62, -.07, 1, P, (.08, .09, .07)); k = groupe(lambda: ([oeil(s * .26, .06, .15, h if not pe else '', -.53, iris={'chloe': '#6a4a2a', 'ines': '#4a7a4a', 'julien': '#4a6aa0'}[n], s=s) for s in (-1, 1)], (sourire(.19, -.29, -.57, h, .026) if not pe else bille(0, -.57, -.32, 1, mat('#8a3040', .6), (.07, .03, .085))), joues(.44, -.17, -.5, '#ff8a7a', .11))); CUR.extend(k); [fil([(s * .14, -.58, .3 + (.07 if pe else 0)), (s * .27, -.54, .33), (s * .4, -.47, .28 - (.05 if pe else 0))], .024, H2) for s in (-1, 1)]
        [fil([(s * .42, 0, -.86), (s * (.72 if not j else .8), -.2, -1.05 if not j else -.8), (s * (.22 if pe else .5 if not j else .92), -.55 if pe else -.42, -1.0 if pe else -1.3 if not j else -.3)], .12, V) for s in (-1, 1)]; hd = [((s * .16, -.62, -.98) if pe else (s * .47, -.48, -1.36) if not j else (s * .94, -.46, -.2)) for s in (-1, 1)]; [bille(*p, .12, P) for p in hd]
        a, b, c = hd[1]
        if ch: bloc(a, b - .1, c + .08, .17, .04, .3, NOIR(), .03); bloc(a, b - .125, c + .08, .14, .01, .24, mat('#6ac0ff', .2, emi=1), .01)
        elif ju and not pe: cyl(a, b - .1, c + .02, .06, .4, mat('#2a2a3a', .3, coat=.6)); cyl(a, b - .1, c + .24, .085, .08, mat('#ffe08a', .3, emi=1.5))
        elif not ju: barre((a, b - .08, c - .12), (a + .06, b - .16, c + .42), .022, mat('#e8a84a', .4)); bille(a + .07, b - .175, c + .5, 1, mat('#e8483a', .5, coat=.4), (.035, .035, .1))
    g = groupe(f); grossit(g, .42); bouge(g, 0, 6, Z(420, 6) + .055); ciel('#e8e4ec', .6); aire((-1.6, 3.4, 3.4), (0, 6, 1.4), 1.6, 80, '#fff0dc'); aire((2, 7.4, 2.6), (0, 6, 1.4), 1, 60, '#d8dcff')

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
                  'stationC': (quartiers, {'': None, 'tiroir': (110, 620, 310, 125), 'ouvert': None}),
                  'cityA': (bureau, {'': None, 'coffre': (100, 620, 290, 230)}),
                  'cityB': (rue_impair, {'': None, 'libre': None}), 'cityC': (rue_pair, {'': None, 'libre': None}),
                  'cityS': (etal, {k: (590, 136, 420, 414) for k in ('ludo', 'bake', 'book', 'flow', 'hard', 'phar')}),
                  'cityD': (boutique, {'': None}),
                  'lanternA': (atelier, {'': None, 'soie': (556, 156, 388, 368)}), 'lanternB': (cour, {'': None}), 'lanternC': (ancetres, {'': None}),
                  'trainA': (compartiment, {'': None, 'range': None}), 'trainB': (restaurant, {'': None}), 'trainC': (fourgon, {'': None}),
                  'hallA': (manoir_hall, {'': None, 'ancetres': (560, 96, 500, 356)}), 'hallB': (manoir_grenier, {'': None, 'ouvert': (1070, 440, 390, 350)}), 'hallC': (manoir_jardin, {'': None}),
                  'xmasA': (noel_atelier, {'': None}), 'xmasB': (noel_cuisine, {'': None, 'ouvert': (610, 50, 430, 400)}), 'xmasC': (noel_cour, {'': None}),
                  'xmasS': (noel_perso, {k: (590, 220, 420, 400) for k in ('cloche', 'lutin', 'lutin-joie', 'lutine', 'lutine-joie', 'renne', 'renne-nez', 'traineau')}),
                  'gamesA': (jeu_dortoir, {'': None, 'billes': (290, 520, 210, 90)}), 'gamesB': (jeu_cour, {'': None}), 'gamesC': (jeu_grotte, {'': None, 'gue': (270, 560, 1010, 230)}),
                  'gamesS': (jeu_perso, {k: (420, 240, 760, 260) if k == 'bascule' else (590, 180, 420, 460) for k in ('hote', 'hote-gagne', 'hote-perdu', 'bascule')}),
                  'emptyA': (vide_rue, {'': None, 'carte': (420, 715, 180, 160)}), 'emptyB': (vide_metro, {'': None, 'juste': (755, 325, 370, 200)}), 'emptyC': (vide_toit, {'': None}),
                  'emptyS': (vide_perso, {k: (490, 260, 620, 340) if k == 'joueurs' else (570, 200, 460, 420) for k in ('joker', 'joker-rit', 'joueurs')}),
                  'magicA': (magie_potions, {'': None, 'fait': (520, 420, 560, 360)}), 'magicB': (magie_tour, {'': None}), 'magicC': (magie_biblio, {'': None}),
                  'magicS': (magie_perso, {k: (590, 220, 420, 400) for k in ('crapaud', 'crapaud-joie', 'hibou', 'hibou-joie', 'livre', 'livre-joie', 'masque', 'masque-joie', 'balai', 'roue', 'roue-b', 'parchemin')}),
                  'mafiaA': (corse_bar, {'': None, 'mot': (90, 690, 220, 90)}), 'mafiaB': (corse_bureau, {'': None}), 'mafiaC': (corse_quai, {'': None}),
                  'mafiaS': (corse_perso, {k: (590, 220, 420, 400) for k in ('chat', 'chat-joie', 'souris', 'souris-joie', 'mouette', 'mouette-joie')}),
                  'philoA': (philo_agora, {'': None, 'feu': (1360, 560, 100, 200)}), 'philoB': (philo_salon, {'': None}), 'philoC': (philo_biblio, {'': None}),
                  'philoS': (philo_perso, {k: (590, 220, 420, 400) for k in [a + b for a in ('socrate', 'platon', 'descartes', 'rousseau', 'marx') for b in ('', '-joie')] + ['solide0', 'solide1', 'solide2']}),
                  'phareA': (phare_cuisine, {'': None}), 'phareB': (phare_veille, {'': None, 'ecrit': (640, 500, 330, 130)}), 'phareC': (phare_lanterne, {'': None}),
                  'phareS': (phare_perso, {k: (590, 220, 420, 400) for k in ('chat', 'chat-joie', 'mouette', 'mouette-joie', 'ballerine')}),
                  'otherA': (autre_salon, {'': None, 'peint': (610, 385, 100, 100)}), 'otherB': (autre_miroir, {'': None, 'ouvert': (1130, 540, 200, 160)}), 'otherC': (autre_lou, {'': None, 'vide': (1280, 590, 180, 90)}),
                  'otherS': (autre_perso, {k: (590, 220, 420, 400) for k in ('lapin', 'lapin-joie', 'reflet', 'reflet-joie', 'reflet-triste')}),
                  'phoA': (pho_appart, {'': None, 'carnet': (1170, 515, 130, 60)}), 'phoB': (pho_salle, {'': None, 'herbes': (230, 545, 210, 75), 'bol': (1045, 385, 210, 95)}), 'phoC': (pho_cuisine, {'': None}),
                  'phoS': (pho_perso, {k: (590, 220, 420, 400) for k in ('chat', 'chat-joie', 'ba', 'ba-joie')}),
                  'wuxA': (wux_ecrits, {'': None, 'chron': (285, 375, 235, 130), 'tiroirs': (1075, 325, 230, 270), 'forme': (420, 655, 760, 175)}), 'wuxB': (wux_qin, {'': None, 'ouvert': (1160, 600, 280, 125)}), 'wuxC': (wux_glace, {'': None}),
                  'wuxS': (wux_perso, {k: (590, 220, 420, 400) for k in ('grue', 'grue-joie', 'su', 'su-joie')}),
                  'thA': (th_loge, {'': None, 'poche': (268, 380, 62, 72), 'flasque': (880, 370, 100, 104)}), 'thB': (th_scene, {'': None, 'coupe': (730, 470, 135, 80), 'cle': (140, 516, 50, 56)}), 'thC': (th_dessous, {'': None, 'boite': (155, 300, 145, 104)}),
                  'thS': (th_perso, {k: (590, 220, 420, 400) for k in ('souris', 'souris-joie', 'paul', 'paul-joie', 'paul-peur', 'armand', 'armand-joie', 'armand-peur')}),
                  'muA': (mu_salle, {'': None}), 'muB': (mu_atelier, {'': None, 'carnet': (985, 480, 180, 90)}), 'muC': (mu_poste, {'': None, 'bordereau': (1098, 312, 164, 106)}),
                  'muS': (mu_perso, {k: (590, 220, 420, 400) for k in ('chloe', 'chloe-joie', 'chloe-peur', 'ines', 'ines-joie', 'ines-peur', 'julien', 'julien-joie', 'julien-peur')}),
                  'hallS': (manoir_perso, {k: (540, 420, 400, 460) if k == 'chaise' else (590, 220, 420, 400) for k in ('chaise', 'fantome', 'fantome-rire', 'fantome-edgar', 'araignee', 'chauve1', 'chauve2')}),
                  'lanternS': (lampion, {k: (680, 250, 240, 340) for k in ('ronde', 'goutte', 'losange', 'lotus', 'etoile', 'carpe', 'eteinte')})}.items():
    for e, r in z.items(): T[n + ('-' + e if e else '')] = (f, e, r)
def camera():
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); COL.objects.link(o); o.location = (0, 0, OEIL); o.rotation_euler = (math.pi / 2, 0, 0); c.sensor_width = 36; c.lens = 36 * F / LAR; c.shift_y = -(HAU / 2 - HOR) / LAR; c.clip_end = 100; S.camera = o
OUT = os.path.abspath(OUT); os.makedirs(OUT, exist_ok=True)
for job in JOBS:
    t0 = time.time(); raz(); decoupe = job.endswith('-lampe'); zone = None
    if decoupe: zone = {'classA': lampe, 'shipA': lanterne, 'stationC': nounours}[job[:-6]]()
    else: f, e, zone = T[job]; f(e)
    camera(); r = S.render; r.engine = 'CYCLES'; c = S.cycles; c.device = 'CPU'; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 5; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.transparent_max_bounces = 6; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4
    k = ECH * (.5 if job.endswith('eclair') else 1); r.resolution_x, r.resolution_y, r.resolution_percentage = LAR, HAU, int(100 * k); alpha = decoupe or job in ('classA', 'shipA', 'stationA') or job.startswith(('stationC', 'cityA', 'cityB', 'cityC', 'cityS', 'lanternA', 'lanternB', 'lanternS', 'trainA', 'trainB', 'hallB', 'hallC', 'hallS', 'xmasB', 'xmasC', 'xmasS', 'gamesS', 'emptyA', 'emptyC', 'emptyS', 'thS', 'muS', 'wuxA', 'wuxB', 'wuxS', 'phoA', 'phoB', 'phoS', 'otherA', 'otherS', 'phareA', 'phareB', 'phareC', 'phareS', 'philoA', 'philoC', 'philoS', 'mafiaS', 'magicB', 'magicS')); r.film_transparent = alpha   # les vitres restent vides : le jeu y dessine la pluie
    S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Punchy'; S.view_settings.exposure = 1.7 if job.startswith('templeC') else .6 if 'lum' in job else 1.0 if job.startswith(('cityB', 'cityC', 'cityS')) else 1.35 if job.startswith('city') else 1.3 if job.startswith('lanternB') else 1.3 if job.startswith(('train', 'hall', 'th', 'mu', 'wux', 'pho', 'other', 'phare', 'empty', 'phare', 'philo', 'mafia', 'magic')) else 1.15 if job.startswith(('lanternA', 'lanternC', 'xmas', 'games')) else 1.0
    r.image_settings.file_format = 'WEBP'; r.image_settings.color_mode = 'RGBA' if alpha else 'RGB'; r.image_settings.quality = 88
    if zone: x, y, w, h = zone; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x = x / LAR, (x + w) / LAR; r.border_min_y, r.border_max_y = 1 - (y + h) / HAU, 1 - y / HAU
    r.threads_mode = 'FIXED'; r.threads = 4; r.filepath = os.path.join(OUT, job + '.webp'); bpy.ops.render.render(write_still=True); print('FAIT', job, round(time.time() - t0), 's', flush=True)
