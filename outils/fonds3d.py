# Terrains, ciels et salles des jeux hors ligne (Blender 4.5) → decors3d/fonds/. Coordonnées : largeur = 1, hauteur = rapport du canevas.
# blender -b --factory-startup -P fonds3d.py -- <dossier> <largeur en pixels> <échantillons> <travaux séparés par des virgules>
import bpy, bmesh, sys, math, os, random, time
from mathutils import Vector, noise
A = sys.argv[sys.argv.index('--') + 1:]; OUT, PX, SPP, JOBS = os.path.abspath(A[0]), int(A[1]), int(A[2]), A[3].split(',')
ECH = 1.0; ICI = os.path.dirname(os.path.abspath(__file__)); _e = open(os.path.join(ICI, 'evasion3d.py'), encoding='utf8').read()
_s = open(os.path.join(ICI, 'restaurant3d.py'), encoding='utf8').read(); exec(_s[_s.index('def rgb('):_s.index('JEUX = {')])
exec(_e[_e.index('X = lambda'):_e.index('# ------------------------------------------------------------ La classe')])
for _d in ('toit', 'bambou', 'sapin', 'lampion', 'soie', 'pompon', 'lisse', 'velours', 'neige', 'bouge', 'tonneau', 'grossit', 'corde', 'prisme', 'barre', 'melange', 'crepi', 'mousse', 'meche', 'grille'):
    i = _e.index('def ' + _d + '('); j = _e.index('\n', i)
    while _e[j + 1] in ' \n': j = _e.index('\n', j + 1)
    exec(_e[i:j])
DEB = (math.pi / 2, 0, 0); OR = lambda: mat('#e8b040', .25, 1); BL = lambda c='#ffffff': mat(c, .45, coat=.3)
MODE = 'dessus'; RAP = 1.5; EXPO = 0; ALPHA = False; F = 1100.0; HOR = 300.0; OEIL = 1.6; MUR = 9.0; LAR = 1000; HAU = 1000
X = lambda px, d: (px - LAR / 2) * d / F
Z = lambda py, d: OEIL - (py - HOR) * d / F
R0 = random.Random(7)
# ---- vue de dessus : 1 largeur = 10 unités
def dessus(r): global MODE, RAP; MODE, RAP = 'dessus', r
def dal(x, y, w, h, z0, z1, m, bev=.05, seg=3): return bloc((x + w / 2) * 10, -(y + h / 2) * 10, (z0 + z1) / 2, w * 10, h * 10, z1 - z0, m, bev, seg=seg)
def rond(x, y, r, z, ep, m, bev=.02): return cyl(x * 10, -y * 10, z + ep / 2, r * 10, ep, m, bev=bev, v=96)
def anneau(x, y, r, e, z, m): return tore(x * 10, -y * 10, z, r * 10, e * 10, m)
def semis(pts, r, z, m, v=10):                            # beaucoup de pastilles en un seul objet
    def f(b):
        for x, y in pts: q = bmesh.ops.create_circle(b, cap_ends=True, segments=v, radius=r * 10); bmesh.ops.translate(b, vec=(x * 10, -y * 10, z), verts=q['verts'])
    return pose(objet(f, (0, 0, 0)), m, False)
def deux(c1, c2, ech, r=.8, bump=.2, det=6, a=.35, b=.65, coat=0, etire=(1, 1, 1)):   # matière à deux tons
    m = bpy.data.materials.new('d'); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; p = n['Principled BSDF']; g = n.new('ShaderNodeNewGeometry'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = etire; l.new(g.outputs['Position'], mp.inputs[0])
    t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = ech; t.inputs['Detail'].default_value = det; l.new(mp.outputs[0], t.inputs['Vector']); c = n.new('ShaderNodeValToRGB'); e = c.color_ramp.elements; e[0].color, e[0].position, e[1].color, e[1].position = rgb(c1), a, rgb(c2), b
    l.new(t.outputs['Fac'], c.inputs[0]); l.new(c.outputs[0], p.inputs['Base Color']); p.inputs['Roughness'].default_value = r; p.inputs['Coat Weight'].default_value = coat
    if bump: q = n.new('ShaderNodeBump'); q.inputs['Strength'].default_value = bump; q.inputs['Distance'].default_value = .06; l.new(t.outputs['Fac'], q.inputs['Height']); l.new(q.outputs[0], p.inputs['Normal'])
    return m
def nappe(r, f, m, n=150, marge=.03):                     # surface sculptée : f(x, y) = hauteur
    ny = int(n * r); L = 1 + 2 * marge; H = r + 2 * marge; vs = [((-marge + L * i / n) * 10, -(-marge + H * j / ny) * 10, f(-marge + L * i / n, -marge + H * j / ny)) for j in range(ny + 1) for i in range(n + 1)]
    me = bpy.data.meshes.new('n'); me.from_pydata(vs, [], [(j * (n + 1) + i, (j + 1) * (n + 1) + i, (j + 1) * (n + 1) + i + 1, j * (n + 1) + i + 1) for j in range(ny) for i in range(n)]); o = bpy.data.objects.new('n', me); COL.objects.link(o); return pose(o, m)
def brins(pts, m, h=.22, l=.03, k=3):                     # touffes d'herbe
    vs, fs = [], []
    for x, y in pts:
        for _ in range(k):
            a = R0.random() * 6.28; q = h * (.6 + R0.random() * .7); u, v = math.cos(a), math.sin(a); X0, Y0 = x * 10 + R0.random() * .1, -y * 10 + R0.random() * .1; t = .5 + R0.random() * .7; i = len(vs)
            vs += [(X0 - v * l, Y0 + u * l, 0), (X0 + v * l, Y0 - u * l, 0), (X0 + u * q * t, Y0 + v * q * t, q)]; fs.append((i, i + 1, i + 2))
    me = bpy.data.meshes.new('b'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('b', me); COL.objects.link(o); return pose(o, m, False)
def soleil(p, vers, e, c='#fff4e0', ang=.25):
    l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.color = rgb(c)[:3]; l.angle = ang; o = bpy.data.objects.new('s', l); o.rotation_euler = (Vector(vers) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); COL.objects.link(o)
def jour_dessus(e=3.0, c='#fff2dc', a='#dfe8ff', k=.75): soleil((-3, 4, 7), (0, 0, 0), e, c, .35); ciel(a, k)
def surf(r, m, z=0): return dal(-.05, -.05, 1.1, r + .1, z - .3, z, m, 0)

def hockey():
    r = 1.5; dessus(r); surf(r, deux('#d9efff', '#f4fbff', .5, .16, .02, 2, coat=.7)); b = mat('#2f7fe0', .3, coat=.8); n = mat('#16223c', .5)
    semis([((i + .5) / 26, (j + .5) * r / 39) for i in range(26) for j in range(39)], .0028, .004, mat('#8fb9d8', .6)); rg = mat('#ec4a66', .4, coat=.4); bl = mat('#3a86e4', .4, coat=.4)
    dal(0, r / 2 - .005, 1, .01, 0, .012, rg, 0); anneau(.5, r / 2, .16, .0045, .0, rg); rond(.5, r / 2, .02, 0, .014, rg, .003); [anneau(.5, y, .24, .0045, .0, bl) for y in (0, r)]; [rond(x, y, .012, 0, .014, bl, .003) for x in (.2, .8) for y in (.32, r - .32)]
    [dal(x, -.05, .05 + .013, r + .1, -.1, .42, b, .05) for x in (-.05, 1 - .013)]
    for y in (-.05, r - .013): dal(-.05, y, .35, .063, -.1, .42, b, .05); dal(.7, y, .35, .063, -.1, .42, b, .05); dal(.3, y, .4, .063, .0, .02, n, 0)
    [rond(x, y, .012, .3, .14, OR(), .03) for x in (.3, .7) for y in (.004, r - .004)]; jour_dessus()
def pingpong():
    r = 1.45; dessus(r); surf(r, mat('#a86a3c', .4, bois='x', coat=.3), -1); dal(.0, .0, 1, r, -.4, 0, mat('#1d86ad', .42, bump=.03, coat=.35), .06); w = mat('#ffffff', .5)
    [dal(*q, 0, .01, w, 0) for q in ((.008, .008, .984, .012), (.008, r - .02, .984, .012), (.008, .008, .012, r - .016), (.98, .008, .012, r - .016), (.497, .02, .006, r - .04))]
    dal(-.02, r / 2 - .004, 1.04, .008, .02, .62, mat('#f7fafc', .7, bump=.3, ech=4), .02); dal(-.02, r / 2 - .006, 1.04, .012, .56, .7, w, .03); [dal(x, r / 2 - .016, .03, .032, 0, .75, mat('#26303c', .4, coat=.5), .05) for x in (-.012, .982)]; jour_dessus()
def billard():
    r = 1.75; M = .07; PR = .063 * .9; dessus(r); surf(r, mat('#1f9c68', .92, bump=.12, ech=2.5)); a = bois('#8a4524', 'y'); h = bois('#8a4524'); g = mat('#178456', .9, bump=.1, ech=2.5); q = M * .52
    [dal(x, -.05, .05 + q, r + .1, 0, .62, a, .12) for x in (-.05, 1 - q)]; [dal(-.05, y, 1.1, .05 + q, 0, .625, h, .12) for y in (-.05, r - q)]
    P = [(M, M), (1 - M, M), (M - .007, r / 2), (1 - M + .007, r / 2), (M, r - M), (1 - M, r - M)]; k = PR + .012
    for s in (0, 1):
        x = q if not s else 1 - M; [dal(x, y0, M - q, y1 - y0, 0, .44, g, .1) for y0, y1 in ((M + k, r / 2 - k), (r / 2 + k, r - M - k))]; dal(M + k, q if not s else r - M, 1 - 2 * (M + k), M - q, 0, .44, g, .1)
    for x, y in P: rond(x, y, PR, .63, .015, mat('#0b0d10', .9), .0); anneau(x, y, PR + .004, .009, .63, mat('#3a2418', .5, coat=.4)); anneau(x, y, PR + .001, .003, .69, OR())
    [rond(x, y, .005, .62, .02, mat('#fff4d8', .3), .01) for y in [r * i / 8 for i in (1, 2, 3, 5, 6, 7)] for x in (.018, .982)]; [rond(x, y, .005, .62, .02, mat('#fff4d8', .3), .01) for x in (.25, .5, .75) for y in (.018, r - .018)]
    rond(.5, r * .76, .006, 0, .01, mat('#d8f4e4', .8), 0); jour_dessus(2.6); aire((5, -8, 9), (5, -8, 0), 5, 500, '#ffe6b8')
def gazon(r, bandes=0, c1='#4fae48', c2='#74cb58'):
    m1, m2 = deux(c1, c2, 1.8, .85, .35), deux(teinte(c1, 1.1), teinte(c2, 1.1), 1.8, .85, .35)
    if bandes: [dal(-.05, r * i / bandes, 1.1, r / bandes, -.3, 0, (m1, m2)[i % 2], 0) for i in range(bandes)]
    else: surf(r, m1)
    n = int(5200 * r); [brins([(R0.random(), R0.random() * r) for _ in range(n // 3)], mat(teinte(c2, q), .7, sub=.1), .16, .022) for q in (.8, .95, 1.1)]
def golf(): dessus(1.4); gazon(1.4, 14); jour_dessus(3.2)
def herbe():
    dessus(1); gazon(1); r = R0
    for i in range(26):
        x, y, c = r.random(), r.random(), r.choice(['#ffffff', '#ffe27a', '#ffb0cc']); [bille(x * 10 + math.cos(a) * .07, -y * 10 + math.sin(a) * .07, .2, .05, mat(c, .6)) for a in [k * 1.257 for k in range(5)]]; bille(x * 10, -y * 10, .22, .045, mat('#f5b82e', .5))
    jour_dessus(3.2)
def sable(): dessus(1); nappe(1, lambda x, y: .09 * math.sin((y + .03 * math.sin(x * 9)) * 75) + .1 * noise.noise((x * 7, y * 7, 0)), deux('#e6c98a', '#f6e2b0', 14, .95, .3), 260); jour_dessus(2.6)
def eau(): dessus(1); nappe(1, lambda x, y: .2 * noise.noise((x * 9, y * 13, 1)) + .1 * noise.noise((x * 22, y * 30, 4)), mat('#2f9ae6', .08, coat=1), 240); jour_dessus(2.6); aire((2, 2, 6), (5, -5, 0), 4, 900, '#ffffff')
def route(): dessus(1); surf(1, deux('#4b4d57', '#666975', 9, .9, .35)); jour_dessus(2.8)
def poudreuse():
    dessus(1.35); g = random.Random(3); T = [(g.random(), g.random() * 1.35, .03 + g.random() * .06) for _ in range(16)]
    nappe(1.35, lambda x, y: .32 * noise.noise((x * 4, y * 4, 2)) + .1 * noise.noise((x * 13, y * 13, 5)) + sum(.35 * max(0, 1 - ((x - a) ** 2 + (y - b) ** 2) / (c * c)) for a, b, c in T), mat('#f3f8ff', .7, sub=.15, bump=.12, ech=3), 260); soleil((-4, 4, 3.6), (0, 0, 0), 3.0, '#fff0dc', .3); ciel('#b8d4ff', .75)
def curling():
    r = 1.25; H = r; dessus(r); surf(r, deux('#e2f1fb', '#f7fcff', .7, .14, .05, 3, coat=.8)); x0, y0 = .5, H * .22
    for i, (c, k) in enumerate((('#3a7ce8', .23), ('#f8fbff', .17), ('#ec4a50', .11), ('#f8fbff', .05))): rond(x0, y0, k, .002 + i * .004, .004, mat(c, .3, coat=.8), 0)
    ln = mat('#7fa6c4', .5); dal(.4985, 0, .003, H, .02, .022, ln, 0); dal(0, y0 - .0015, 1, .003, .02, .022, ln, 0); dal(0, H * .55 - .005, 1, .01, .004, .012, mat('#ec4a50', .4, coat=.5), 0); b = mat('#2c5fae', .35, coat=.7); [dal(x, -.05, .072, r + .1, 0, .5, b, .08) for x in (-.05, .978)]; [dal(x, -.05, .012, r + .1, .4, .56, BL('#f4f8ff'), .03) for x in (.012, .976)]; jour_dessus(2.7, '#ffffff', '#cfe4ff')
def bowling():
    r = 1.55; dessus(r); surf(r, deux('#2f1f58', '#3d2a72', 5, .95, .3), .1); m = [mat(teinte('#dba862', q), .22, bois='y', coat=.9) for q in (.88, .96, 1.03, 1.1)]
    dal(.154, -.05, .692, r + .1, .0, .12, mat('#150d28', .3, coat=.5), 0); [dal(.2 + i * .05, -.05, .0493, r + .1, 0, .3, m[(i * 7) % 4], .012) for i in range(12)]; [cyl(x * 10, -r * 5, .1, .16, r * 10 + 1, mat('#1b1233', .25, coat=.6), rot=DEB, bev=0) for x in (.177, .823)]
    dal(.2, .86 * r + .061, .6, .008, .29, .305, mat('#ec4a50', .4, coat=.5), 0); s = mat('#7a4a28', .5)
    for i in range(5): x, y = (.2 + .6 * (.2 + i * .15)) * 10, -.62 * r * 10; me = bpy.data.meshes.new('f'); me.from_pydata([(x, y, .306), (x - .09, y - .24, .306), (x + .09, y - .24, .306)], [], [(0, 1, 2)]); o = bpy.data.objects.new('f', me); COL.objects.link(o); pose(o, s, False)
    semis([(.2 + .6 * (.14 + i * .08), .74 * r) for i in range(10)], .004, .306, s); [dal(x, -.05, .012, r + .1, .1, .3, mat(c, .4, emi=3), .04) for x, c in ((.13, '#ff5ac8'), (.858, '#4ad0ff'))]
    [semis([(x + R0.random() * .1, R0.random() * r) for _ in range(16)], .006, .105, mat(c, .6)) for x in (.01, .885) for c in ('#ff8ac0', '#6ad8ff', '#ffd84a')]; soleil((-2, 3, 7), (0, 0, 0), 1.9, '#fff0dc', .3); ciel('#c8c0ff', .6)
def piscine():
    r = .75; H = r; LY, LH = H * .12, H / 4.4; dessus(r); nappe(r, lambda x, y: .07 * noise.noise((x * 16, y * 24, 1)) + .04 * noise.noise((x * 40, y * 50, 4)), mat('#2aa4e4', .08, coat=1), 300); k = [mat(c, .35, coat=.6) for c in ('#f04a50', '#ffffff')]
    [dal(-.05, a, 1.1, b, -.2, .35, mat('#e6eef2', .5, coat=.3), .06) for a, b in ((-.05, .05 + LY * .8), (H - LY * .4, .1))]; [dal(i / 14, a, .0695, b, .35, .37, mat(c, .5, coat=.4), .01) for i in range(14) for a, b, c in ((0, LY * .72, '#f4f8fa'), (H - LY * .33, .05, '#f4f8fa'))]
    [cyl((j + .5) / 40 * 10, -(LY + i * LH) * 10, .1, .09, .22, k[j % 2], rot=(0, math.pi / 2, 0), bev=.04, v=14) for i in range(4) for j in range(40)]
    [dal(.08, LY + i * LH + LH / 2 - .004, .84, .008, .05, .06, mat('#1d6cb4', .3, alpha=.45), 0) for i in range(4)]; [dal(x, LY * .8, .012, H, .0, .2, mat('#1d4f96', .4, coat=.5), .02) for x in (.068, .92)]
    for i in range(4): dal(.012, LY + i * LH + LH * .28, .05, LH * .44, .1, .5, BL('#f4f8fa'), .06); dal(.018, LY + i * LH + LH * .34, .038, LH * .32, .5, .53, mat('#3a86e4', .6), .02)
    jour_dessus(2.8); aire((2, 3, 6), (5, -3, 0), 4, 700, '#ffffff')
def neon_grille():
    r = 44 / 32; dessus(r); surf(r, mat('#0d1330', .3, coat=.6)); t = [mat(c, .28, coat=.8) for c in ('#141c40', '#18224c', '#121838')]; [dal(i / 16 + .003, j / 16 + .003, 1 / 16 - .006, 1 / 16 - .006, 0, .12, t[(i * 5 + j * 3) % 3], .04, 2) for i in range(16) for j in range(22)]
    e = mat('#3a9cff', .4, emi=4); [dal(*q, .05, .25, e, .03) for q in ((0, 0, 1, .006), (0, r - .006, 1, .006), (0, 0, .006, r), (.994, 0, .006, r))]; soleil((-3, 4, 6), (0, 0, 0), 1.6, '#c8d8ff', .4); ciel('#5a6cff', .5)
def cour():
    r = .78; dessus(r); surf(r, mat('#8a6a48', .95), -.02); c = [mat(teinte('#d9a878', q), .85, bump=.3, ech=1.5) for q in (.86, .94, 1, 1.07)]; n = 14
    for j in range(int(r * n) + 1):
        for i in range(-1, n + 1): dal((i + (j % 2) * .5) / n + .002, j / n + .002, 1 / n - .004, 1 / n - .004, -.1, .02 + R0.random() * .02, R0.choice(c), .03, 2)
    f = [mat(q, .6, sub=.1) for q in ('#e8a02e', '#d8602e', '#8ab04a')]
    for i in range(26): feuille(R0.random() * 10, -R0.random() * r * 10, .06, .32, .09, R0.random() * 6.3, .5, R0.choice(f), .12)
    [bille(x * 10, -y * 10, .1, .12 + R0.random() * .1, mat('#b8b2a8', .9), (1.2, 1, .5)) for x, y in [(R0.random(), R0.choice([.012, r - .012])) for _ in range(20)]]; soleil((-3, 4, 5.5), (0, 0, 0), 3.0, '#ffe8c4', .3); ciel('#d0dcff', .7)
def capiton(r, c, pas, rail, prof=.38, br='#ffffff'):     # panneau matelassé et montants
    def f(): 
        dessus(r); g = lambda x, y: prof * (abs(math.sin((x / pas + y / pas) * math.pi / 2)) * abs(math.sin((x / pas - y / pas) * math.pi / 2))) ** .55
        nappe(r, g, mat(c, .5, sub=.05, coat=.35), 300); n = int(1 / pas) + 2; semis([(i * pas, j * pas) for i in range(n) for j in range(int(r / pas) + 2) if (i + j) % 2 == 0], .006, .05, OR(), 14)
        soleil((-3, 4, 3.4), (0, 0, 0), 2.0, '#ffeedc', .3); ciel(br, .55)
    return f
def caisse():                                             # intérieur d'une caisse à fruits
    r = 1.4; dessus(r); [dal(i / 7 + .002, -.05, 1 / 7 - .004, r + .1, -.1, .06 + (i * 5 % 3) * .02, mat(teinte('#e0b074', (.92, 1, 1.07)[i * 5 % 3]), .55, bois='y', coat=.15), .03) for i in range(7)]
    [dal(-.05, y, 1.1, .05, .1, .2, mat('#cf985a', .5, bois='x', coat=.2), .04) for y in (.34, .98)]; [rond((i + .5) / 7, y + .025, .006, .19, .05, ACIER(), .02) for i in range(7) for y in (.34, .98)]; soleil((-3, 4, 5), (0, 0, 0), 2.7, '#fff0d8', .35); ciel('#ffeedd', .75)
def planche():                                            # plan de travail et planche à découper
    r = 1.4; dessus(r); [dal(i / 5 + .001, -.05, .198, r + .1, -.6, -.3, mat(teinte('#5a3826', (.9, 1.05, .97)[i % 3]), .5, bois='y', coat=.3), .02) for i in range(5)]
    [dal(.09, .16 + i * .108, .82, .1075, -.3, .12, mat(teinte('#a8683a', (.9, 1.04, .97, 1.1)[i % 4]), .5, bois='x', coat=.2), .03) for i in range(10)]
    for i in range(16): a = R0.random() * 6.28; feuille(R0.choice([.04, .96]) * 10 + R0.random() * .3, -R0.random() * r * 10, -.2, .7, .2, a, .5, mat('#5cae4a', .5, sub=.1), .25)
    for x, y, c, d in ((.07, .08, '#ffd23a', '#fff2a8'), (.94, 1.31, '#ff8a2a', '#ffc070'), (.92, .07, '#8ed04a', '#dcf4a8')):
        rond(x, y, .062, -.28, .18, mat(c, .4, coat=.4), .05); rond(x, y, .054, -.1, .015, mat(d, .4), 0); [prisme_plat(x, y, .049, k * math.tau / 8, mat(c, .3, coat=.6)) for k in range(8)]
    soleil((-3, 4, 5), (0, 0, 0), 2.5, '#ffe8c8', .3); ciel('#ffe8d8', .6)
def prisme_plat(x, y, q, a, m):
    P = [(x * 10 + math.cos(a + e) * q * 10 * k, -y * 10 + math.sin(a + e) * q * 10 * k, -.08) for e, k in ((0, .12), (-.32, .95), (.32, .95))]; me = bpy.data.meshes.new('q'); me.from_pydata(P, [], [(0, 1, 2)]); o = bpy.data.objects.new('q', me); COL.objects.link(o); pose(o, m, False)
def clavier():
    r = 1.55; dessus(r); surf(r, mat('#2a2030', .3, coat=.8), -.2); [dal(i / 4 + .003, -.05, .244, r + .1, -.2, .15, mat('#fbf6ea', .25, coat=.8), .06) for i in range(4)]; soleil((-3, 4, 5), (0, 0, 0), 2.6, '#fff4e4', .3); ciel('#eae6ff', .75)
def tapis():                                              # natte tressée
    dessus(1); c = [mat(teinte('#e8bd78', q), .75, bump=.2) for q in (.9, 1, 1.08)]
    for j in range(36):
        for i in range(-1, 19): dal((i + (j % 2) * .5) / 18 + .001, j / 36 + .001, 1 / 18 - .002, 1 / 36 - .003, 0, .12, c[(i * 5 + j * 3) % 3], .05, 2)
    surf(1, mat('#8a5c30', .9), .02); soleil((-3, 4, 4.4), (0, 0, 0), 2.7, '#fff0d8', .3); ciel('#ffeedd', .7)

# ---- vue de face : 1000 pixels de large
def face(r, hor, bas, oeil=1.6, f=1100.0):
    global MODE, RAP, HAU, HOR, OEIL, F, MUR; MODE, RAP, HAU, HOR, OEIL, F = 'face', r, 1000 * r, 1000 * r * hor, oeil, f; MUR = F * OEIL / (HAU * bas - HOR)
def voute(cs, emi=1.0, d=60):                             # ciel en dégradé, du haut vers le bas de l'image
    m = bpy.data.materials.new('v'); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; n.clear(); t = n.new('ShaderNodeTexCoord'); s = n.new('ShaderNodeSeparateXYZ'); c = n.new('ShaderNodeValToRGB'); e = n.new('ShaderNodeEmission'); o = n.new('ShaderNodeOutputMaterial')
    l.new(t.outputs['Window'], s.inputs[0]); l.new(s.outputs[1], c.inputs[0]); l.new(c.outputs[0], e.inputs[0]); l.new(e.outputs[0], o.inputs[0]); e.inputs[1].default_value = emi; q = c.color_ramp.elements
    while len(q) < len(cs): q.new(.5)
    for i, (p, k) in enumerate(sorted((1 - a, b) for a, b in cs)): q[i].position = p; q[i].color = rgb(k)
    k = rect(-400, -400, LAR + 800, HAU + 800, d, .1, m, 0); k.visible_shadow = k.visible_diffuse = k.visible_glossy = False; return k
JOUR = [(0, '#4fb2f2'), (.45, '#a4dcfb'), (.8, '#e4f6ff')]
def coton(px, py, d, w, c='#ffffff'):                     # nuage rebondi ; w : largeur en pixels
    k = w * d / F / 2; m = mat(c, .9, sub=.1, emi=.12); [bille(X(px, d) + a * k, d + b2, Z(py, d) + b * k, q * k, m, (1, .6, .92)) for a, b, q, b2 in ((-.68, -.06, .32, 0), (-.28, .14, .42, .1), (.22, .2, .46, .15), (.66, -.02, .34, 0), (0, -.12, .4, -.1))]
def colline(py, d, amp, c1, c2, g, lon=3, ech=.6):         # relief arrondi dont la crête passe vers py
    zc = Z(py, d); lx = LAR * 1.5 * d / F; n, k = 70, 14; vs = []
    for j in range(k + 1):
        for i in range(n + 1): u = i / n - .5; t = j / k; h = zc + amp * d / F * (noise.noise((u * lon + g * 7.3, g, 0)) * 1.2); vs.append((u * lx, d + t * d * .5 - d * .1, h * math.sin(min(1, t * 1.9) * math.pi / 2) - (0 if t > 0 else 3)))
    me = bpy.data.meshes.new('c'); me.from_pydata(vs, [], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(k) for i in range(n)]); o = bpy.data.objects.new('c', me); COL.objects.link(o); return pose(o, deux(c1, c2, ech, .9, .25))
def arbre(x, y, z, k, c='#4aa84c'):
    cyl(x, y, z + k * .22, k * .07, k * .46, bois('#8a5c38', 'z'), k * .05); [bille(x + a * k, y + b * k, z + h * k, q * k, mat(teinte(c, t), .8, sub=.08, bump=.4, ech=.3 / k)) for a, b, h, q, t in ((0, 0, .72, .32, 1), (-.22, -.05, .56, .22, .9), (.23, -.05, .58, .23, .94), (.06, -.14, .92, .22, 1.12))]
def sol(m, y1=None): bloc(0, 0, -.1, 60, 2 * (y1 or 60), .2, m, 0)
def plage(px0, px1, py0, py1, m, h=.012, bev=.0): y0, y1 = PROF(py1), PROF(py0); bloc((X(px0, (y0 + y1) / 2) + X(px1, (y0 + y1) / 2)) / 2, (y0 + y1) / 2, h / 2, abs(X(px1, (y0 + y1) / 2) - X(px0, (y0 + y1) / 2)), y1 - y0, h, m, bev)
PEAU = ['#f6cfa8', '#e8b48a', '#c98a5c', '#9a6238', '#fbdcc0']; HAUTS = ['#ec5a66', '#4a98ee', '#ffcf46', '#5cc478', '#a070e0', '#ff945a', '#f4f4f8', '#40c0c8']; CHEV = ['#2a1c18', '#5a3420', '#c08a40', '#18181e', '#8a3a20']
def public(x0, x1, y, z, rangs, pas=.52, monte=.42, k=1, g=1, plein=.93, sombre=1):   # tribune : gradins et spectateurs poupées
    r = random.Random(g)
    for j in range(rangs):
        yy, zz = y + j * .62, z + j * monte; bloc((x0 + x1) / 2, yy + .31, zz - .3, x1 - x0, .62, .6, mat(teinte('#7c8cb4', sombre), .8), .03); i = 0; x = x0 + pas * (.3 + .5 * (j % 2))
        while x < x1:
            if r.random() < plein:
                p, h, c = mat(teinte(r.choice(PEAU), sombre), .6, sub=.08), mat(teinte(r.choice(HAUTS), sombre), .75), mat(teinte(r.choice(CHEV), sombre), .7); o = r.random() * .07; a = x + (r.random() - .5) * .08
                bille(a, yy + .2, zz + .2 * k + o, 1, h, (.185 * k, .14 * k, .27 * k)); bille(a, yy + .16, zz + .56 * k + o, .16 * k, p); bille(a, yy + .2, zz + .61 * k + o, .168 * k, c, (1.03, 1, .92))
                if r.random() < .25: [barre((a + s * .16 * k, yy + .15, zz + .3 * k + o), (a + s * .27 * k, yy + .1, zz + .74 * k + o), .045 * k, p) for s in (-1, 1)]
            x += pas
def guirlande(px0, px1, py, d, creux=40, n=14):
    c = ['#ec5a66', '#ffcf46', '#4a98ee', '#5cc478', '#ff945a']; P = [(X(px0 + (px1 - px0) * i / n, d), d, Z(py + creux * 4 * (i / n) * (1 - i / n), d)) for i in range(n + 1)]; fil(P, .012, mat('#f4f4f8', .6))
    for i in range(n): (x, y, z), (a, _, b) = P[i], P[i + 1]; mx, mz = (x + a) / 2, (z + b) / 2; w = (a - x) * .36; me = bpy.data.meshes.new('t'); me.from_pydata([(mx - w, d, mz), (mx + w, d, mz), (mx, d - .05, mz - w * 2.3)], [], [(0, 2, 1)]); o = bpy.data.objects.new('t', me); COL.objects.link(o); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .02; pose(o, mat(c[i % 5], .7), False)
def lames(c, d0, d1, larg=.32, demi=9):                   # plancher en perspective
    r = random.Random(4); x = -demi; M = [bois(teinte(c, q), 'y', .32) for q in (.86, .95, 1.03, 1.12)]
    while x < demi: bloc(x, (d0 + d1) / 2, -.04, larg - .012, d1 - d0, .08, r.choice(M), .008, seg=1); x += larg
def projecteur(px, py, d, c='#fff4d0'): x, z = X(px, d), Z(py, d); cyl(x, d, z, .16, .3, mat('#23283a', .4, coat=.4), .12, rot=(.5, 0, 0)); bille(x, d - .1, z - .13, .11, mat(c, .4, emi=12))

def prairie(r=.62, gy=.8):                                # ciel fixe de la course et du vol
    face(r, gy - .1, gy); voute(JOUR); d = 40; bille(X(820, d), d, Z(HAU * .18, d), HAU * .07 * d / F, mat('#ffd964', .5, emi=1.1)); [coton(a, HAU * b, 34, w) for a, b, w in ((120, .52, 210), (400, .6, 150), (690, .5, 190), (930, .57, 160))]
    colline(HAU * (gy - .16), 30, 60, '#9ad8c0', '#b4e6cc', 1, 4); colline(HAU * (gy - .1), 22, 60, '#7fcf96', '#9ae0a0', 2, 4); soleil((-3, -5, 6), (0, 0, 0), 2.6); ciel('#cfe8ff', .8)
def bandeau(larg, haut, f, alpha=True):                   # bande qui se répète : vue de face sans perspective, période = larg
    global MODE, RAP, ALPHA, BL0; MODE, RAP, ALPHA = 'bande', haut / larg, alpha; BL0 = (larg, haut); [f(s * larg) for s in (-1, 0, 1)]
def relief(dx, L, y, h0, amp, m, g=0, prof=1.2, n=80, k=8):       # bourrelet périodique : (hauteur moyenne, amplitude)
    P = lambda x: h0 + amp * (math.sin(x / L * math.tau + g) + .5 * math.sin(2 * x / L * math.tau + g * 2.3) + .25 * math.sin(5 * x / L * math.tau + g * 4)); vs = []
    for j in range(k + 1):
        a = j / k * math.pi / 2
        for i in range(n + 1): x = L * i / n; vs.append((dx + x, y - math.cos(a) * prof, P(x) - (1 - math.sin(a)) * prof * .8 - (0 if j else 4)))
    me = bpy.data.meshes.new('r'); me.from_pydata(vs, [], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(k) for i in range(n)]); o = bpy.data.objects.new('r', me); COL.objects.link(o); pose(o, m); return P
def jour_face(e=2.8, c='#fff0d8', a='#d4e8ff', k=.8): soleil((-3, -5, 6), (0, 0, 0), e, c, .3); ciel(a, k)
def b_collines():
    m = mat('#8ed67c', .9, bump=.12, ech=.6); m2 = mat('#6cc264', .9, bump=.12, ech=.6); r = random.Random(3); T = [(r.random() * 12, .5 + r.random() * .55, r.random()) for _ in range(9)]
    def f(dx):
        P = relief(dx, 12, 3, 1.5, .34, m, 1.1); Q = relief(dx, 12, 1, .75, .22, m2, 3.0)
        for x, k, q in T: arbre(dx + x, 2.4 if q < .5 else .7, (P if q < .5 else Q)(x) - .12, k, '#4fae52' if q < .7 else '#e8a040')
        if 1: x = 4.6; z = P(x) - .1; bloc(dx + x, 2.2, z + .3, .8, .5, .6, mat('#fff0d4', .7), .03); prisme3([(dx + x - .52, z + .56), (dx + x + .52, z + .56), (dx + x, z + 1.02)], 1.9, .62, mat('#e0604a', .6)); bloc(dx + x, 1.94, z + .2, .17, .05, .36, mat('#8a5434', .6), .02)
    bandeau(12, 3.2, f); jour_face()
def prisme3(pts, y, ep, m):
    n = len(pts); vs = [(a, y, b) for a, b in pts] + [(a, y + ep, b) for a, b in pts]; fs = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    me = bpy.data.meshes.new('p'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('p', me); COL.objects.link(o); b = o.modifiers.new('b', 'BEVEL'); b.width = .03; b.segments = 2; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); return pose(o, m, False)
def b_sol():                                              # herbe au-dessus, terre et cailloux dessous
    r = random.Random(5); C = [(r.random() * 12, -.55 - r.random() * 1.3, .07 + r.random() * .13) for _ in range(46)]; G = [(r.random() * 12, r.random(), r.random()) for _ in range(620)]; V = [mat(c, .7, sub=.1) for c in ('#58b248', '#74c955', '#8ad862')]
    def f(dx):
        bloc(dx + 6, 1, -1.5, 12, 1.4, 2.6, mat('#c98d58', .95, bump=.35, ech=.5), 0); bloc(dx + 6, .95, -.12, 12, 1.6, .34, mat('#66bd4e', .85, bump=.4, ech=.8), 0); [bille(dx + (i + .5) * .4, .22, -.3, .24, V[(i * 7) % 3], (1, .5, .8 + .5 * ((i * 5) % 3) / 2)) for i in range(30)]
        [bille(dx + x, .3, z, q, mat(teinte('#e2c298', .85 + q), .85), (1.2, .5, .85)) for x, z, q in C]; [feuille(dx + x, .3 + a * .7, .02, .16 + b * .12, .03, a * 6.3, .4, V[int(b * 3)], 1.0) for x, a, b in G[:230]]
    bandeau(12, 2.4, f); jour_face()
def b_sol2(): b_sol()
def b_gradins():                                          # tribune couverte et panneaux
    def f(dx):
        public(dx, dx + 11.96, 3.0, 1.15, 5, .52, .46, 1, 4); bloc(dx + 6, 2.75, .55, 12, .18, 1.1, mat('#f4f6fb', .5, coat=.3), 0); [bloc(dx + (i + .5) * 1.5, 2.64, .55, 1.42, .06, .82, mat(c, .5, coat=.4), .05) for i, c in enumerate(('#ec5a66', '#4a98ee', '#ffcf46', '#5cc478', '#a070e0', '#ff945a', '#40c0c8', '#4a98ee'))]
        [cyl(dx + (i + .5) * 1.5, 2.6, .55, .22, .04, BL(), rot=DEB) for i in range(0, 8, 2)]; [bloc(dx + (i + .5) * 1.5, 2.6, .55, .7, .04, .12, BL(), .03) for i in range(1, 8, 2)]; bloc(dx + 6, 4.6, 4.35, 12, 3.4, .16, mat('#e8eef8', .5), 0); bloc(dx + 6, 2.9, 4.3, 12, .1, .4, mat('#3a68c0', .45, coat=.4), 0); [cyl(dx + 1.5 + i * 3, 3.0, 3.2, .05, 2.4, BL('#d8e0ee')) for i in range(4)]
    bandeau(12, 4.55, f); jour_face(2.4, a='#dce8ff', k=1.0)
def b_dunes():
    def f(dx): relief(dx, 12, 4, 2.0, .5, mat('#f0a878', .9), .5); relief(dx, 12, 2, 1.2, .4, mat('#e08a66', .9), 2.4); [cactus(dx + x, 1.2, z, k) for x, z, k in ((2.2, .75, .7), (6.8, 1.0, .5), (10.2, .7, .8))]
    bandeau(12, 3.2, f); jour_face(2.8, '#ffdcb0', '#ffd8c8')
def cactus(x, y, z, k): m = mat('#5a9a62', .7, bump=.2); cyl(x, y, z + k * .5, k * .13, k, m, bev=.02); bille(x, y, z + k, k * .13, m); [(fil([(x, y, z + k * a), (x + s * k * .28, y, z + k * a), (x + s * k * .3, y, z + k * (a + .3))], k * .085, m)) for s, a in ((-1, .4), (1, .55))]
def b_lune():
    r = random.Random(2); C = [(r.random() * 12, r.random() * .9, .15 + r.random() * .3) for _ in range(16)]
    def f(dx): bloc(dx + 6, 1.5, -.7, 12, 3, 1.4, deux('#5c4a86', '#7a66a8', 1.4, .95, .5), 0); [bille(dx + x, 0, -z, q, mat('#6b5896', .95), (1.3, .35, .7)) for x, z, q in C]; [tore(dx + x, .02, -z * .8 - .15, q * .7, q * .16, mat('#8a78b8', .9), DEB) for x, z, q in C[:8]]
    bandeau(12, 1.25, f); soleil((-3, -5, 6), (0, 0, 0), 2.4, '#e0d4ff', .3); ciel('#8a7ae0', .6)

def etoiles(n, d=50, g=4):
    r = random.Random(g)
    for c in ('#ffffff', '#bfe0ff', '#ffe6b0'): m = mat(c, .5, emi=5); [bille(X(r.random() * LAR, d), d, Z(r.random() * HAU, d), (1.0 + r.random() ** 3 * 2.4) * d / F, m) for _ in range(n // 3)]
def planete(px, py, w, c, anneaux=None, taches=(), d=30):
    k = w * d / F / 2; x, z = X(px, d), Z(py, d); bille(x, d, z, k, deux(c, teinte(c, 1.35), 1.1 / k, .8, .12, 3, etire=(.35, 1, 3))); [bille(x + a * k, d - math.sqrt(max(0, 1 - a * a - b * b)) * k * .98, z + b * k, q * k, mat(teinte(c, .72), .9), (1, .25, 1)) for a, b, q in taches]
    if anneaux: [tore(x, d, z, k * q, k * .07, mat(t, .6, emi=.15), (.42, .3, 0)).__setattr__('scale', (1, 1, .25)) for q, t in ((1.45, anneaux), (1.68, teinte(anneaux, .8)), (1.88, anneaux))]
def espace():
    r = 1.45; face(r, .5, .9); voute([(0, '#0b0d33'), (.4, '#1c1650'), (.75, '#33206c'), (1, '#4a2a7c')]); etoiles(210); planete(205, 330, 170, '#7a5ad8', '#f0b46a'); planete(820, 640, 88, '#e0705c', None, ((-.3, .3, .22), (.35, -.1, .16), (-.1, -.45, .14))); planete(130, 1010, 60, '#48b4c8'); planete(760, 160, 40, '#f4d890')
    [[bille(X(x + (q.random() - .5) * w, 44), 44, Z(y + (q.random() - .5) * w * .5, 44), w * .2 * 44 / F * (.4 + q.random()), mat(c, .9, emi=.15, alpha=.05)) for _ in range(22)] for q in (random.Random(6),) for x, y, w, c in ((650, 420, 500, '#a04ad0'), (300, 830, 520, '#3a6ae0'))]
    soleil((-4, -6, 4), (0, 0, 0), 3.0, '#ffe8d0', .1); ciel('#4a3aa0', .35)
def haut_ciel():
    face(1.5, .8, .95); voute([(0, '#58b8f6'), (.55, '#a8defc'), (1, '#e8f8ff')]); [coton(a, HAU * b, d, w) for a, b, w, d in ((140, .93, 420, 30), (520, .97, 520, 28), (900, .92, 420, 31), (300, .99, 500, 24), (780, 1.0, 560, 23), (880, .6, 130, 44), (110, .42, 150, 44), (640, .22, 120, 46))]; soleil((-3, -5, 6), (0, 0, 0), 2.6); ciel('#cfe8ff', .85)
def ville_nuit():
    face(1.4, .7, .9); voute([(0, '#141a4a'), (.5, '#3a2f7c'), (.85, '#a0588e'), (1, '#f09a78')]); etoiles(110); d = 40; bille(X(790, d), d, Z(220, d), 62 * d / F, mat('#fff0c4', .6, emi=1.2)); r = random.Random(8); L = [mat('#ffd98a', .5, emi=2.6), mat('#ffb86a', .5, emi=2)]
    for y, h0, c in ((26, 330, '#3c3a86'), (20, 230, '#2d2c6a'), (15, 130, '#201f50')):
        px = -60
        while px < 1060:
            w = 70 + r.random() * 70; h = h0 * (.55 + r.random() * .75); rect(px, HAU - h, w - 8, h + 50, y, 1.2, mat(teinte(c, .9 + r.random() * .3), .7), .05); r.random() < .4 and rect(px + w * .4, HAU - h - 34, 5, 40, y + .3, .05, ACIER(), 0)
            for a in range(int((w - 24) / 16)):
                for b in range(int(h / 24)):
                    if r.random() < .42: rect(px + 9 + a * 16, HAU - h + 14 + b * 24, 8, 11, y - .01, .03, r.choice(L), 0)
            px += w
    soleil((-3, -5, 6), (0, 0, 0), 1.0, '#c8c0ff', .3); ciel('#6a5ac0', .7)
def crepuscule():
    face(1.25, .62, .7); voute([(0, '#ff9a62'), (.45, '#ffc583'), (.75, '#ffe8b8')]); d = 40; bille(X(750, d), d, Z(HAU * .2, d), 80 * d / F, mat('#fff2b8', .5, emi=1.3)); [coton(a, b, 34, w, '#ffe6cc') for a, b, w in ((200, 170, 220), (520, 330, 170), (900, 430, 210))]
    colline(HAU * .6, 32, 80, '#f2b48a', '#ffcaa0', 3, 4); [bille(X(a, 12), 12, Z(HAU * 1.03, 12), w * 12 / F, mat('#ffe0c4', .9, sub=.1, emi=.2), (1, .6, .5)) for a, w in ((60, 170), (300, 190), (560, 180), (800, 200), (980, 160))]; soleil((3, 2, 5), (0, 0, 0), 2.6, '#ffd8a8', .3); ciel('#ffd8c0', .8)
def gymnase():
    r = 1.4; face(r, .62, .9, 1.6); d = MUR; H = HAU; bloc(0, d + .1, 4, 20, .2, 14, mat('#4a76b8', .8, bump=.06), 0); rect(-50, H * .9 - 190, 1100, 190, d - .05, .1, bois('#c98a50', 'z'), .02); rect(-50, H * .9 - 200, 1100, 14, d - .1, .16, BL('#fff0d8'), .02); lames('#d99a58', 1.5, d, .3)
    for x in (90, 370): rect(x - 14, 96, 228, 208, d - .04, .1, BL(), .02); degr = rect(x, 110, 200, 180, d - .1, .05, mat('#bfe6ff', .3, emi=.8), 0); [rect(x + 96, 110, 8, 180, d - .13, .05, BL(), .01), rect(x, 196, 200, 8, d - .13, .05, BL(), .01)]
    guirlande(-20, 1020, 380, d - .25, 60, 16); [rect(x, 640, 86, 210, d - .06, .03, mat(c, .8), .01) for x, c in ((60, '#ec5a66'), (180, '#ffcf46'))]; [cyl(X(a, d), d - .1, Z(745, d), .16, .03, BL(), rot=DEB) for a in (103, 223)]
    public(X(-80, d - 1.4), X(560, d - 1.4), d - 1.25, .3, 2, .5, .4, 1, 9, .8); soleil((-3, -5, 6), (0, 0, 0), 2.0, '#fff0d8', .3); ciel('#dce6ff', .8)
def tir_arc():
    r = 1.25; face(r, .66, .78, 1.6); voute(JOUR); [coton(a, b, 34, w) for a, b, w in ((130, 190, 220), (880, 130, 200), (930, 640, 190))]; colline(HAU * .7, 30, 60, '#8cd4a4', '#a8e4b0', 1, 4); sol(deux('#58b04c', '#7cce5e', 1.4, .9, .4)); q = random.Random(4)
    [arbre(X(a, d), d, 0, 1.6 + q.random() * .8) for a, d in ((20, 13), (110, 15), (225, 17), (330, 19), (690, 19), (790, 16.5), (890, 15), (985, 13))]; d = PROF(HAU * .82); W = bois('#a06c3e', 'z'); [barre((X(500 + s * 90, d), d, 1.6), (X(500 + s * 300, d), d - .2, 0), .075, W) for s in (-1, 1)]; barre((0, d + .1, 2), (0, d + 1.5, 0), .07, W)
    g = .37 * 1000 * d / F * 1.08; cyl(0, d + .22, Z(HAU * .42, d), g, .3, mat('#e4bd6c', .9, bump=.8, ech=2), rot=DEB, bev=.08, v=72); [tore(0, d + .06, Z(HAU * .42, d), g * k, .03, mat('#c8983e', .8), DEB) for k in (.98, .86)]
    [brins2(X(a, y), y, .22) for a, y in [(q.random() * 1000, 4 + q.random() * 5) for _ in range(150)]]; soleil((-3, -5, 6), (0, 0, 0), 2.7); ciel('#d4e8ff', .8)
def brins2(x, y, h): m = mat(('#68be50', '#82d25e', '#4ea646')[int(abs(x * 91)) % 3], .8, sub=.1); [feuille(x + k * .05, y, 0, h * (.8 + .2 * k), .02, k * 2.1 + x, .4, m, 1.0) for k in range(3)]
def salle_escrime():
    r = .62; face(r, .5, .66, 1.5); d = MUR; H = HAU; bloc(0, d + .1, 4, 30, .2, 10, mat('#35437c', .85, bump=.05), 0); [rect(i * 125 + 14, H * .17, 97, H * .36, d - .04, .06, mat('#46579a', .7), .03) for i in range(8)]; [rect(i * 125 + 26, H * .17 + 12, 73, H * .36 - 24, d - .06, .04, mat('#53669f', .75), .02) for i in range(8)]
    for x in (187, 812): g = mat('#e0e6f2', .2, 1); [barre((X(x - s * 34, d - .15), d - .15, Z(H * .24, d)), (X(x + s * 34, d - .15), d - .15, Z(H * .46, d)), .02, g) for s in (-1, 1)]; [bille(X(x + s * 34, d - .17), d - .17, Z(H * .46, d), .06, OR()) for s in (-1, 1)]
    rect(-50, H * .6, 1100, H * .06 + 2, d - .06, .1, bois('#b87a48'), .02); lames('#c98a54', 1.2, d, .3); y0, y1 = PROF(H * .82), PROF(H * .715); bloc(0, (y0 + y1) / 2, .02, 14, y1 - y0, .06, mat('#aab4c8', .3, .7, bump=.1, ech=3), .02)
    [bloc(X((m) * 1000 / 11, (y0 + y1) / 2), (y0 + y1) / 2, .052, .05, y1 - y0 - .05, .006, BL(), 0) for m in (1.5, 4, 5.5, 7, 9.5)]; rect(370, H * .035, 260, H * .11, d - .1, .1, mat('#1c2238', .4, coat=.5), .06); [projecteur(a, 20, d - .8) for a in (120, 300, 700, 880)]
    soleil((-3, -5, 6), (0, 0, 0), 1.7, '#fff0d8', .3); ciel('#c8d0ff', .75); [aire((X(a, d) * .7, d - 2.5, 4), (X(a, d) * .7, d, 1.5), .8, 130, '#ffe6b8') for a in (200, 800)]
def penalty():
    r = .95; face(r, .36, .46, 2.0, 1300); voute(JOUR); H = HAU; sol(mat('#3aa64c', .95)); e = [deux('#3da24a', '#54ba56', 2, .9, .35), deux('#4cb256', '#66c862', 2, .9, .35)]; ys = [PROF(H * (.46 + .09 * i)) if i else 40 for i in range(7)]; [bloc(0, (ys[i] + ys[i + 1]) / 2, .0, 40, ys[i] - ys[i + 1], .02, e[i % 2], 0) for i in range(6)]
    d = PROF(H * .46); public(-9, 9, d + 4.2, 1.25, 7, .52, .44, 1, 12); bloc(0, d + 3.9, .55, 20, .15, 1.2, BL('#f4f6fb'), 0); [bloc(-8.2 + i * 1.8, d + 3.8, .55, 1.7, .05, .9, mat(c, .5, coat=.4), .05) for i, c in enumerate(('#ec5a66', '#4a98ee', '#ffcf46', '#5cc478', '#a070e0', '#ff945a', '#40c0c8', '#ec5a66', '#4a98ee', '#ffcf46'))]
    b = BL(); k = 9 * d / F; x0, x1, zt = X(140, d), X(860, d), Z(H * .14, d); [cyl(x, d, zt / 2, k, zt, b, bev=0) for x in (x0, x1)]; cyl(0, d, zt, k, x1 - x0 + 2 * k, b, rot=(0, math.pi / 2, 0)); n = mat('#eef4ff', .6, alpha=.75); p = 1.1
    [barre((x0 + (x1 - x0) * i / 22, d + p, 0), (x0 + (x1 - x0) * i / 22, d + p * .7, zt), .011, n) for i in range(23)]; [barre((x0, d + p, zt * j / 9), (x1, d + p, zt * j / 9), .011, n) for j in range(9)]; [barre((x0 + (x1 - x0) * i / 22, d, zt), (x0 + (x1 - x0) * i / 22, d + p * .7, zt), .009, n) for i in range(23)]; [barre((x, d, zt), (x, d + p, 0), .02, b) for x in (x0, x1)]
    bloc(0, d - .02, .015, 30, .09, .012, b, 0); y0, y1 = PROF(H * .93), PROF(H * .86); bille(0, PROF(H * .885), .012, 1, b, (.09, .12, .01)); [brins2(X(a, y), y, .1) for a, y in [(R0.random() * 1000, 3.3 + R0.random() * 3) for _ in range(110)]]; soleil((-3, -5, 6), (0, 0, 0), 2.6); ciel('#d4e8ff', .8)
def patinoire(r):
    def f():
        face(r, .5, .6, 1.7); H = HAU; d = MUR; voute([(0, '#181048'), (.5, '#34308a'), (1, '#34308a')]); sol(deux('#d4ebfb', '#eef8ff', .35, .07, .015, 2, coat=1)); w = 5 + d
        public(-w * .62, w * .62, d + .5, 1.15, 8 if r < .8 else 13, .52, .44, 1, 5, .95, .8); bloc(0, d + .1, .5, 40, .2, 1.05, BL('#f4f9ff'), .06); [bloc(-w * .62 + i * 1.9, d - .02, .52, 1.75, .06, .7, mat(c, .4, coat=.6), .05) for i, c in enumerate(['#ec4a78', '#46b8f0', '#8a66ea'] * 6)]; bloc(0, d - .02, 1.02, 40, .3, .08, mat('#ffd36a', .4, coat=.5), .03)
        guirlande(-30, 1030, H * .03, d - 1, 46, 18); [projecteur(a, H * .05, d - 1.2, c) for a, c in ((90, '#ff9ad0'), (300, '#fff0c0'), (500, '#9ad8ff'), (700, '#fff0c0'), (910, '#ff9ad0'))]; soleil((-3, -5, 6), (0, 0, 0), 1.7, '#fff0ff', .4); ciel('#8a8cff', .8); aire((0, d * .5, 6), (0, d * .6, 0), 3, 420, '#ffeedd')
    return f
def halterophilie():
    r = .78; face(r, .6, .8, 1.6); H = HAU; d = MUR; voute([(0, '#1c1746'), (1, '#3c2f7c')]); public(-6, 6, d + 1.5, .3, 7, .52, .5, 1, 3, .95, .62); sol(mat('#2c2456', .5, coat=.5)); c = velours('#c03048')
    for s in (-1, 1): [cyl(X(500 + s * (520 - i * 24), d - .5), d - .5 + (i % 2) * .08, 2.6, .13, 6.4, c, bev=.01) for i in range(8)]
    y0, y1 = PROF(H * .86, .32), PROF(H * .8, .32); a = bois('#d29a5c'); x = 350 * PROF(H * .86, .32) / F; bloc(0, (y0 + y1) / 2 + .2, .16, 2 * x + .3, y1 - y0 + 1.0, .32, a, .03); bloc(0, y0 - .32, .16, 2 * x + .32, .06, .26, mat('#3a68c0', .4, coat=.5), .03); [bloc(-x + .2 + i * (2 * x - .4) / 9, y0 - .36, .16, .1, .04, .1, OR(), .02) for i in range(10)]
    rect(330, H * .09, 340, H * .14, d - 1, .12, mat('#1a2036', .4, coat=.6), .06); [projecteur(a, 14, d - 1.2) for a in (110, 260, 740, 890)]; soleil((-2, -5, 6), (0, 0, 0), 1.5, '#fff0d8', .3); ciel('#7a70e0', .6); aire((0, d * .5, 6), (0, y1, 0), 1.6, 480, '#ffe8c0')
def halle_bad():
    r = .6; face(r, .56, .74, 1.7); H = HAU; d = MUR; voute([(0, '#1d3a52'), (1, '#3a7286')]); public(-7, 7, d + .7, 1.0, 6, .52, .44, 1, 6, .95, .85); bloc(0, d + .3, .45, 30, .15, 1.0, BL('#eef4fa'), .04); [bloc(-7 + i * 1.75, d + .2, .47, 1.62, .06, .7, mat(q, .45, coat=.5), .05) for i, q in enumerate(('#ec5a66', '#4a98ee', '#ffcf46', '#5cc478', '#a070e0', '#ff945a', '#40c0c8', '#4a98ee', '#ec5a66'))]
    sol(mat('#2f9a68', .55, bump=.05, coat=.25)); b = BL(); [bloc(0, PROF(H * y), .004, 1.84 * 500 * PROF(H * y) / F, .05, .008, b, 0) for y in (.8, .93)]; [barre((X(500 + s * 460, PROF(H * .8)), PROF(H * .8), .004), (X(500 + s * 460, PROF(H * .93)), PROF(H * .93), .004), .02, b) for s in (-1, 1)]; guirlande(-20, 1020, 14, d - .5, 36, 18); [projecteur(a, 16, d - .8) for a in (180, 500, 820)]; soleil((-3, -5, 6), (0, 0, 0), 2.0, '#fff4e0', .3); ciel('#c8e8f0', .75)
def piste():                                              # sol de la piste d'athlétisme, seul
    face(.55, -.1, .02, 3.0); sol(deux('#c4513a', '#d9674a', 6, .95, .3)); soleil((-3, -5, 6), (0, 0, 0), 2.6); ciel('#ffe8dc', .8)
def dacau():
    r = 1.35; face(r, .68, .8, 1.6); H = HAU; voute([(0, '#ffc98a'), (.5, '#ffe2b4'), (.9, '#fff4dc')]); d = 40; bille(X(800, d), d, Z(H * .15, d), 80 * d / F, mat('#ffd070', .5, emi=1.2)); [coton(a, b, 34, w, '#fff0dc') for a, b, w in ((210, 240, 230), (560, 140, 170))]; colline(H * .7, 30, 70, '#a8cf9a', '#c0dea8', 2, 4); sol(deux('#d6ab78', '#e8c494', 1.2, .95, .35))
    y = MUR; rect(-60, H * .52, 420, H * .3, y, 1.5, mat('#fff0cc', .85, bump=.1), .03); toit(X(-90, y), X(395, y), y - .5, Z(H * .53, y), 1.9, 1.3, '#d0623e', .2); rect(170, H * .6, 110, H * .22, y - .04, .08, bois('#9a5c34', 'z'), .02); rect(20, H * .6, 100, 110, y - .04, .08, bois('#9a5c34'), .02); rect(28, H * .6 + 8, 84, 94, y - .07, .05, mat('#5a3a2a', .6), 0); [rect(28 + i * 17, H * .6 + 8, 5, 94, y - .1, .03, bois('#c88a54', 'z'), 0) for i in range(6)]
    [bambou(X(a, y + .6), y + .6, 0, h, .05, '#8fbe58', p) for a, h, p in ((800, 4.6, .03), (850, 5.2, -.02), (905, 4.8, .04), (955, 5.4, .0))]; r2 = random.Random(3); [feuille(X(790 + r2.random() * 200, y + .5), y + .5, 2.2 + r2.random() * 3, .8, .09, r2.random() * 6.3, .8, mat(r2.choice(['#6cb04a', '#84c45a', '#559a3e']), .6, sub=.1), .5) for _ in range(90)]
    [arbre(X(a, y + 1.5), y + 1.5, 0, 1.5, '#5cae50') for a in (430, 560, 690)]; plante(X(70, 5.2), 5.2, 0, .9); plante(X(940, 5.0), 5.0, 0, 1.0); soleil((-3, -5, 6), (0, 0, 0), 2.6, '#ffe4bc', .3); ciel('#ffe8d8', .8)
def rizieres():
    r = .66; face(r, .62, .74, 1.7); H = HAU; voute([(0, '#52b2f2'), (.45, '#a8defa'), (.75, '#ffeecb')]); colline(H * .56, 34, 90, '#8accb4', '#a4dcc0', 5, 4); colline(H * .63, 26, 60, '#78c480', '#94d890', 2, 5); sol(deux('#6cbc48', '#8ed45c', .9, .9, .35)); q = random.Random(4)
    for i, (y0, y1) in enumerate(((22, 18), (17, 14), (13.4, 11))): [bloc(-16 + k * 6.4 + i, (y0 + y1) / 2, .02, 6.0, y0 - y1, .05, mat(c, .15, coat=.8) if k % 2 else deux('#a8d858', '#c4e678', 3, .9, .5), .03) for k, c in enumerate(['#8ed0ea'] * 6)]
    [arbre(X(a, d), d, 0, k) for a, d, k in ((40, 12, 1.5), (560, 19, 1.7), (900, 13, 1.6), (980, 11, 1.4))]; y = 14; bloc(X(740, y), y, .5, 1.5, 1.1, 1.0, mat('#f0cf94', .85), .03); toit(X(740, y) - .95, X(740, y) + .95, y - .8, .95, 1.0, .75, '#d8a850', .16); [brins2(X(a, y), y, .3) for a, y in [(q.random() * 1000, 4.2 + q.random() * 5) for _ in range(190)]]; soleil((-3, -5, 6), (0, 0, 0), 2.7); ciel('#d8e8ff', .8)
def jardin():                                             # cache-cache
    r = .8; face(r, .12, .26, 5.5, 900); H = HAU; voute(JOUR); sol(deux('#74c452', '#92d866', .7, .9, .3)); d = MUR; [arbre(X(a, d + 1.5), d + 1.5, 0, 4.2 + (a % 7) * .15, c) for a, c in ((10, '#4fae52'), (150, '#68bc58'), (330, '#4aa84c'), (690, '#5cb452'), (850, '#4aa84c'), (990, '#68bc58'))]
    W = bois('#e6c08c', 'z'); [(bloc(X(i * 34, d), d, .6, .22, .06, 1.2, W, .03)) for i in range(-2, 33)]; [bloc(0, d + .05, z, 26, .06, .12, bois('#d4a468'), .02) for z in (.35, .85)]; bloc(X(510, d), d + 1.6, 1.4, 3.0, 2.2, 2.8, mat('#fff0cc', .8), .04); toit(X(510, d) - 1.9, X(510, d) + 1.9, d + .1, 2.6, 2.0, 1.5, '#d0623e', .24)
    q = random.Random(6); P = [(0, 3.5), (.8, 5.5), (-.4, 7.6), (.4, d - .6)]; [bille(a + (b - a) * 0 + q.random() * .5 - .25, y, .01, 1, mat('#e6d8bc', .9, bump=.2), (.5, .34, .05)) for (a, y0), (b, y1) in zip(P, P[1:]) for y in [y0 + (y1 - y0) * i / 4 for i in range(4)]]; [brins2(X(a, y), y, .3) for a, y in [(q.random() * 1000, 5.5 + q.random() * 9) for _ in range(150)]]
    for _ in range(46): a, y = q.random() * 1000, 5.5 + q.random() * 9; c = q.choice(['#ff8ab4', '#ffe066', '#ffffff', '#a88af0']); x = X(a, y); [bille(x + math.cos(t) * .09, y, .25 + math.sin(t) * .09, .07, mat(c, .6)) for t in [k * 1.257 for k in range(5)]]; bille(x, y - .05, .25, .055, mat('#f5b82e', .5))
    soleil((-3, -4, 7), (0, 0, 0), 2.7); ciel('#d8ecff', .85)
def fete_village():                                       # kéo co
    r = .46; face(r, .45, .56, 1.7); H = HAU; voute([(0, '#6cc0f4'), (.55, '#d4f0ff')]); colline(H * .47, 30, 50, '#8cd0a0', '#a4deac', 4, 4); sol(deux('#dcb47c', '#ecca98', 1.1, .95, .35)); d = MUR; public(-7.5, 7.5, d + 1.0, .3, 3, .56, .36, 1, 8, .9); [bloc(0, d + .7, z, 17, .08, .14, bois('#c8905a'), .03) for z in (.3, .6)]; [bloc(-8 + i * 1.6, d + .68, .4, .12, .12, .8, bois('#a8703c', 'z'), .03) for i in range(11)]
    guirlande(-20, 505, 30, d - .4, 40, 12); guirlande(495, 1020, 30, d - .4, 40, 12); [arbre(X(a, d + 3.5), d + 3.5, 0, 3.2) for a in (20, 980, 330, 670)]; soleil((-3, -5, 6), (0, 0, 0), 2.7); ciel('#d8ecff', .8)
def natte():                                              # chuyền : pièce et natte
    r = .75; face(r, .05, .36, 3.2, 900); H = HAU; d = MUR; bloc(0, d + .1, 3, 20, .2, 8, mat('#ffe2b4', .85, bump=.06), 0); rect(-50, H * .29, 1100, H * .07, d - .05, .1, bois('#b87a48'), .02); lames('#c08652', 2, d, .34); y0, y1 = PROF(H * .95), PROF(H * .42); w0 = .88 * 1000 * y0 / F
    c = [mat(teinte('#efd088', q), .8, bump=.25) for q in (.92, 1, 1.07)]; n, k = 30, 22; me = [(-w0 / 2 * 1.0, y0)]
    for j in range(k):
        for i in range(n): bloc(-w0 / 2 + (i + .5) * w0 / n, y0 + (j + .5) * (y1 - y0) / k, .02 + .008 * ((i + j) % 2), w0 / n - .006, (y1 - y0) / k - .006, .03, c[(i * 5 + j * 3) % 3], .008, seg=1)
    [bloc(x, (y0 + y1) / 2, .03, .09, y1 - y0 + .1, .06, mat('#c8503c', .8), .02) for x in (-w0 / 2, w0 / 2)]; [bloc(0, y, .03, w0, .09, .06, mat('#c8503c', .8), .02) for y in (y0, y1)]; plante(X(930, d - .7), d - .7, 0, 1.0); soleil((-3, -4, 6), (0, 0, 0), 2.5, '#fff0d8', .3); ciel('#ffeedd', .75)
def cadre():                                              # cadre de tableau : le milieu est caché par l'œuvre
    dessus(1); a, b, w = bois('#a86a38', 'y'), bois('#a86a38'), .058; [dal(x, 0, w, 1, 0, .4, a, .1, 5) for x in (0, 1 - w)]; [dal(0, y, 1, w, .01, .41, b, .1, 5) for y in (0, 1 - w)]; dal(w * .6, w * .6, 1 - w * 1.2, 1 - w * 1.2, -.1, .12, mat('#5a3418', .7), 0); [rond(x, y, .012, .4, .05, OR(), .04) for x in (.029, .971) for y in (.029, .971)]; soleil((-3, 4, 5), (0, 0, 0), 2.6, '#fff0d8', .3); ciel('#ffeedd', .7)
def atelier_potier(r=1.1, base=.82, k0=1.0):
    face(r, .62, .84, 1.6); H = HAU; d = MUR; bloc(0, d + .1, 3, 20, .2, 10, mat('#eac79a', .88, bump=.14), 0); lames('#a86e44', 1, d, .34); q = random.Random(4); W = bois('#a06a3c'); K = ['#e07a50', '#4a90b8', '#f0dcb8', '#70a878', '#d8a040', '#b05a40']
    for y in (250, 480):
        for x0, w in ((-40, 280), (770, 280)):
            rect(x0, y, w, 16, d - .4, .45, W, .015); [tour(X(x0 + 55 + i * 76, d - .2), d - .2, Z(y, d - .2), [(0, 0), (a * .6, 0), (a, h * .35), (a * .85, h * .65), (a * .45, h * .85), (a * .55, h), (a * .45, h)], mat(K[q.randrange(6)], .35, coat=.6)) for i, (a, h) in enumerate([(.17 + q.random() * .06, .5 + q.random() * .35) for _ in range(3)])]
    rect(330, 90, 340, 300, d - .06, .12, bois('#8a5832'), .02); rect(350, 110, 300, 260, d - .1, .1, mat('#cfeeff', .3, emi=.95), 0); [rect(*k, d - .14, .06, bois('#8a5832'), .01) for k in ((494, 110, 12, 260), (350, 232, 300, 12))]
    y = 4.2; k = 1000 * y / F; z = Z(H * base, y); x = 0; k *= k0; tour(x, y, 0, [(.42 * k * .62, 0), (.42 * k * .6, .1), (.42 * k * .4, .35), (.42 * k * .34, z - .2), (.0, z - .2)], bois('#8a5832', 'z')); cyl(x, y, z - .07, .47 * k, .12, mat('#a8aebc', .28, .85), bev=.04, v=96); [tore(x, y, z - .01, .42 * k * a, .008, mat('#80869a', .3, .8)) for a in (.35, .6, .85, 1.05)]
    soleil((-3, -5, 5), (0, 0, 0), 2.2, '#ffecd0', .3); ciel('#ffeedd', .75)
def dojo():                                               # lancer de couteaux : mur de planches bleu nuit
    r = 1.45; face(r, .5, .93, 1.6); H = HAU; d = MUR; c = ['#2f4a86', '#35529a', '#2a4178', '#3a589c']; [rect(-20 + i * 95, -30, 94, H * .97, d, .12, bois(c[(i * 3) % 4], 'z'), .02) for i in range(12)]; [rect(-20, y, 1040, 26, d - .08, .12, bois('#24386c'), .02) for y in (30, H * .62)]; lames('#7a5034', 1, d, .34)
    cyl(X(500, d), d - .03, Z(H * .3, d), 265 * d / F, .05, mat('#3f63b0', .6), rot=DEB, bev=.02, v=96); tore(X(500, d), d - .06, Z(H * .3, d), 265 * d / F, .035, OR(), DEB)
    for x in (110, 890): lm(x, H * .2, d - .7); lm(x, H * .5, d - .7, .8)
    rect(-20, H * .9, 1040, 30, d - .9, 1, bois('#a8703c'), .02); soleil((-3, -5, 6), (0, 0, 0), 1.6, '#e8e4ff', .3); ciel('#9aa8ff', .6); [point((X(x, d - 1), d - 1.1, Z(H * y, d)), 40, '#ffb060', .2) for x in (110, 890) for y in (.2, .5)]
def lm(px, py, d, k=1): x, z = X(px, d), Z(py, d); bille(x, d, z, .34 * k, mat('#ff6a4a', .6, emi=.9), (1, 1, .82)); [tore(x, d, z + h * k, q * k, .012, OR()) for h, q in ((0, .345), (.14, .295), (-.14, .295))]; [cyl(x, d, z + s * .28 * k, .15 * k, .07, OR()) for s in (-1, 1)]; barre((x, d, z + .3 * k), (x, d, z + 1.1 * k), .012, OR()); barre((x, d, z - .3 * k), (x, d, z - .7 * k), .03 * k, mat('#ffcf46', .7))
def diorama():                                            # paysage du jeu des différences et du pendu
    r = .72; face(r, .4, .5, 2.0); voute(JOUR); H = HAU; colline(H * .47, 28, 70, '#8ed4a0', '#a8e4b0', 3, 4); colline(H * .52, 20, 50, '#78c878', '#94dc88', 6, 5); sol(deux('#6cc054', '#8cd868', .8, .9, .3)); q = random.Random(4); [brins2(X(a, y), y, .22) for a, y in [(q.random() * 1000, 4 + q.random() * 6) for _ in range(160)]]; soleil((-3, -5, 6), (0, 0, 0), 2.7); ciel('#d8ecff', .85)
def trous():                                              # tape-taupe : pelouse seule
    dessus(1); gazon(1, 0, '#58b04a', '#7cce5a'); jour_dessus(3.2)

T = {'hockey': hockey, 'pingpong': pingpong, 'billard': billard, 'golf': golf, 'herbe': herbe, 'sable': sable, 'eau': eau, 'route': route, 'poudreuse': poudreuse, 'curling': curling, 'bowling': bowling, 'piscine': piscine, 'neon': neon_grille, 'cour': cour,
     'violet': capiton(1.3, '#4a3690', .125, 0), 'bleu': capiton(1.45, '#2c4a8c', .125, 0), 'encre': capiton(1.6, '#322a52', .125, 0), 'peche': capiton(1, '#ffc79a', .125, 0, .3), 'caisse': caisse, 'planche': planche, 'clavier': clavier, 'tapis': tapis, 'pelouse': trous,
     'prairie': prairie, 'prairie-haute': lambda: prairie(1.4, .93), 'b-collines': b_collines, 'b-sol': b_sol, 'b-gradins': b_gradins, 'b-dunes': b_dunes, 'b-lune': b_lune, 'espace': espace, 'ciel': haut_ciel, 'ville': ville_nuit, 'crepuscule': crepuscule, 'gymnase': gymnase, 'arc': tir_arc, 'escrime': salle_escrime, 'penalty': penalty,
     'patinoire': patinoire(.62), 'patinoire-haute': patinoire(.95), 'halteres': halterophilie, 'badminton': halle_bad, 'piste': piste, 'dacau': dacau, 'rizieres': rizieres, 'jardin': jardin, 'village': fete_village, 'natte': natte, 'potier': atelier_potier, 'socle': lambda: atelier_potier(1.15, .945, .93), 'cadre': cadre, 'dojo': dojo, 'diorama': diorama}
os.makedirs(OUT, exist_ok=True)
for job in JOBS:
    t0 = time.time(); raz(); ALPHA = False; R0.seed(7); T[job](); c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); COL.objects.link(o); S.camera = o; c.clip_end = 300; r = S.render; r.resolution_percentage = 100
    if MODE == 'dessus': c.type = 'ORTHO'; c.ortho_scale = 10 * max(1, RAP); o.location = (5, -RAP * 5, 40); r.resolution_x, r.resolution_y = PX, round(PX * RAP)
    elif MODE == 'bande': L, H = BL0; c.type = 'ORTHO'; c.ortho_scale = L; bas = {'b-sol': -2.1, 'b-lune': -1.05}.get(job, 0); o.location = (L / 2, -30, bas + H / 2); o.rotation_euler = (math.pi / 2, 0, 0); r.resolution_x, r.resolution_y = round(PX * 1.5), round(PX * 1.5 * H / L)
    else: o.location = (0, 0, OEIL); o.rotation_euler = (math.pi / 2, 0, 0); c.sensor_fit = 'HORIZONTAL'; c.sensor_width = 36; c.lens = 36 * F / LAR; c.shift_y = -(HAU / 2 - HOR) / LAR; r.resolution_x, r.resolution_y = PX, round(PX * RAP)
    r.engine = 'CYCLES'; c = S.cycles; c.device = 'CPU'; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = .04; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transparent_max_bounces = 6; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4
    S.view_settings.view_transform = 'Khronos PBR Neutral'; S.view_settings.look = 'None'; S.view_settings.exposure = {'neon': .3}.get(job, -.25 if MODE == 'dessus' else -.2); r.film_transparent = ALPHA; r.image_settings.file_format = 'WEBP'; r.image_settings.color_mode = 'RGBA' if ALPHA else 'RGB'; r.image_settings.quality = 82
    r.threads_mode = 'FIXED'; r.threads = 4; r.filepath = os.path.join(OUT, job + '.webp'); bpy.ops.render.render(write_still=True); print('FAIT', job, round(time.time() - t0), 's', flush=True)
