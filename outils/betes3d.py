# Animaux et petits héros des jeux hors ligne (Blender 4.5) : une bande d'images par personnage, une case de 3 x 3 unités par pose (ames.js les affiche).
# blender -b --factory-startup -t 4 -P betes3d.py -- <dossier absolu> <taille d'une case> <échantillons> <personnages séparés par des virgules>
import bpy, bmesh, sys, math, os, random, time
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index('--') + 1:]; OUT, PX, SPP, JOBS = os.path.abspath(A[0]), int(A[1]), int(A[2]), A[3].split(',')
ICI = os.path.dirname(os.path.abspath(__file__)); _s = open(os.path.join(ICI, 'restaurant3d.py'), encoding='utf8').read(); exec(_s[_s.index('def rgb('):_s.index('JEUX = {')])
_s = open(os.path.join(ICI, 'ames3d.py'), encoding='utf8').read(); exec(_s[_s.index('def barre3('):_s.index('def coiffure(')]); exec(_s[_s.index('def soleil('):_s.index('os.makedirs(')])

def tourne(f, rz=0, rx=0, loc=(0, 0, 0), e=1, ry=0):       # construit f, puis tourne et déplace l'ensemble
    global CUR
    g = groupe(f); bpy.context.view_layer.update(); M = Matrix.Translation(loc) @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Scale(e, 4)
    for o in g: o.matrix_world = M @ o.matrix_world
    CUR += g
def poil(c, **k): return mat(c, k.pop('r', .62), sub=.1, coat=k.pop('coat', .1), bump=k.pop('bump', .06), **k)
NOIR = lambda: mat('#17120f', .4, coat=.6)
def oeil(x, z, r, h, y, iris='#3a2014', gx=.1, gz=0, s=1):   # œil posé sur la face avant (y = profondeur de la peau)
    if h == 'joie': fil([(x - r * .85, y - .05, z - r * .25), (x, y - .1, z + r * .45), (x + r * .85, y - .05, z - r * .25)], r * .17, NOIR()); return
    if h == 'clos': fil([(x - r * .85, y - .05, z + r * .2), (x, y - .1, z - r * .4), (x + r * .85, y - .05, z + r * .2)], r * .17, NOIR()); return
    if h == 'sonne': [fil([(x - r * .7, y - .08, z - q * r * .7), (x + r * .7, y - .08, z + q * r * .7)], r * .17, NOIR()) for q in (-1, 1)]; return
    bille(x, y + .25 * r, z, 1, mat('#fcfcf8', .15, coat=.9), (r, r * .62, r * 1.18)); k = .4 if h == 'peur' else .66
    def pt(dx, dz, q, c, av, em=0): bille(x + dx * r, y - av * r, z + dz * r, 1, mat(c, .15, coat=1, emi=em), (q * r, r * .1, q * r * 1.1), (dz * .8, 0, dx * 1.0))
    pt(gx, gz, k, iris, .33); pt(gx, gz, k * .64, '#0e0a08', .39); pt(gx - .2, gz + .28, .17, '#ffffff', .46, 1.5); pt(gx + .2, gz - .22, .08, '#ffffff', .44, 1)
    if h == 'colere': barre3((x - s * r * .95, y - .1, z + r * .95), (x + s * r * .9, y - .2, z + r * .45) if s < 0 else (x + s * r * .9, y - .1, z + r * 1.0), .001, NOIR()); fil([(x - s * r * .9, y - .12, z + r * .5), (x, y - .15, z + r * .85), (x + s * r * .95, y - .08, z + r * 1.15)], r * .15, NOIR())
def yeux(R, ex, ez, r, h, **k):
    for s in (-1, 1): oeil(s * ex, ez, r, h, -math.sqrt(max(.01, R * R - ex * ex - ez * ez)), s=s, **k)
def sourire(w, z, y, h, r=.028):
    if h == 'joie': bille(0, y, z - w * .25, 1, mat('#5a1a1c', .5), (w * .8, .05, w * .55)); bille(0, y - .03, z - w * .5, 1, mat('#f07a86', .4), (w * .5, .04, w * .26))
    elif h == 'peur': bille(0, y, z - w * .2, 1, mat('#5a1a1c', .5), (w * .42, .05, w * .55))
    elif h in ('triste', 'sonne'): fil([(-w * .7, y, z - w * .4), (0, y - .02, z), (w * .7, y, z - w * .4)], r, NOIR())
    else: fil([(-w * .8, y, z + w * .1), (0, y - .02, z - w * .35), (w * .8, y, z + w * .1)], r, NOIR())
def joues(x, z, y, c='#ff8a7a', r=.13): [bille(s * x, y, z, 1, mat(c, .7, alpha=.5), (r, .03, r * .7), (0, 0, s * .6)) for s in (-1, 1)]
def cone(a, b, r, m, plat=1): v = Vector(b) - Vector(a); o = objet(lambda q: bmesh.ops.create_cone(q, cap_ends=True, segments=28, radius1=r, radius2=r * .12, depth=v.length), (Vector(a) + Vector(b)) / 2, v.to_track_quat('Z', 'Y').to_euler()); o.scale = (1, plat, 1); q = o.modifiers.new('b', 'BEVEL'); q.width = r * .3; q.segments = 3; return pose(o, m)

# ---- oiseau de « Envol »
def oiseau(aile, h):
    def f():
        b = poil('#2f86f0'); c = poil('#e8f6ff'); bille(0, 0, 0, .9, b, (1, .96, .95)); bille(0, -.28, -.3, .68, c, (1, .95, .85)); yeux(.9, .34, .24, .25, h, iris='#2a1a10'); joues(.6, -.06, -.7)
        o = mat('#ff9a2a', .35, coat=.5); cone((0, -.78, .04), (0, -1.28, -.04), .2, o); h in ('peur', 'sonne') and cone((0, -.78, -.12), (0, -1.1, -.28), .15, o)
        [meche([(x * .4, -.1, .85), (x, .05, 1.15), (x * 1.6, .3, 1.3)], .1, mat('#1a5ac8', .5)) for x in (-.12, .06, .2)]
        [meche([(x * .5, .75, -.05), (x, 1.15, .05), (x * 1.6, 1.5, .2)], .2, mat('#1a5ac8', .5)) for x in (-.2, 0, .2)]
        for s in (-1, 1): a = {'h': 1.0, 'm': .05, 'b': -.9}[aile]; [meche([(s * .8, .05 + i * .1, .05), (s * (.8 + .4 * math.cos(a)), .15 + i * .2, .05 + .45 * math.sin(a)), (s * (.8 + .75 * math.cos(a)), .3 + i * .32, .05 + .85 * math.sin(a))], .24 - i * .03, mat(['#1a5ac8', '#5ab0ff', '#1a5ac8'][i], .5)) for i in range(3)]
    tourne(f, math.radians(52), math.radians(8))
# ---- taupes et bombe
def taupe(h, casque=False):
    def f():
        b = poil('#7a4e34', bump=.15); bille(0, .1, -.55, 1, b, (.92, .75, 1.1)); bille(0, 0, .15, .86, b, (1, .92, .9)); bille(0, -.35, -.75, 1, poil('#d8a67c'), (.6, .5, .75)); [bille(s * .7, -.05, .7, .2, b, (1, .5, 1)) for s in (-1, 1)]; [bille(s * .7, -.13, .7, .12, mat('#ff9aa8', .6), (1, .4, 1)) for s in (-1, 1)]
        yeux(.86, .32, .2, .2, h, iris='#2a1208'); bille(0, -.8, -.08, 1, poil('#d8a67c'), (.38, .26, .26)); bille(0, -1.06, .02, .15, mat('#ff6f8c', .25, coat=.9), (1.15, .8, .9)); joues(.6, -.1, -.62)
        if h == 'sonne': bille(0, -.98, -.3, 1, mat('#5a1a1c', .5), (.13, .05, .1))
        else: bloc(-.055, -1.0, -.3, .1, .05, .16, mat('#fffdf4', .2, coat=.6), .02); bloc(.055, -1.0, -.3, .1, .05, .16, mat('#fffdf4', .2, coat=.6), .02); fil([(-.22, -.97, -.18), (0, -1.04, -.24), (.22, -.97, -.18)], .025, NOIR())
        for s in (-1, 1):
            bille(s * .68, -.55, -.85, .24, mat('#ffb0a8', .5, sub=.1), (1.1, .8, .8)); [cone((s * .68 + i * .13, -.72, -.88), (s * .68 + i * .16, -.92, -1.0), .055, mat('#fff4e8', .3)) for i in (-1, 0, 1)]
            [fil([(s * .3, -.95, -.05 + i * .06), (s * .62, -1.0, .0 + i * .12)], .009, NOIR()) for i in (-1, 1)]
        if casque: m = mat('#ffc62a', .2, coat=1); tour(0, .02, .42, [(1.02, 0), (1.0, .05), (.9, .06), (.86, .35), (.62, .66), (.3, .8), (0, .84)], m); bloc(0, -.78, .82, .3, .14, .22, mat('#4a4f5c', .3, .6), .05); bille(0, -.9, .82, .11, mat('#fff6c0', .1, emi=4), (1, .5, 1)); [bloc(s * .22, -.05, 1.1, .07, .9, .1, m, .03) for s in (-1, 1)]
        if h == 'sonne': [bille(.75 * math.cos(a), .6 * math.sin(a), 1.12 + .06 * math.sin(a * 2), .1, mat('#ffe14a', .3, emi=1.2), (1, .5, 1)) for a in [i * math.tau / 5 for i in range(5)]]
    tourne(f, 0, math.radians(6), (0, 0, -.1))
def bombe():
    def f():
        bille(0, 0, -.2, .95, mat('#23242e', .22, coat=1)); yeux(.95, .34, -.05, .23, 'colere', iris='#e83a2a'); fil([(-.3, -.88, -.62), (-.1, -.93, -.55), (.1, -.93, -.62), (.3, -.88, -.55)], .035, mat('#ffffff', .3)); cyl(0, 0, .78, .24, .2, mat('#5a5e70', .3, .8)); fil([(0, 0, .85), (.1, 0, 1.08), (.36, 0, 1.12)], .045, mat('#b8905a', .8)); bille(.42, 0, 1.12, .14, mat('#ffb02a', .3, emi=6)); bille(.42, -.05, 1.12, .08, mat('#fff6c0', .3, emi=9))
    tourne(f, 0, math.radians(4))
# ---- chaton de profil : ph = phase du galop
def chat(ph, h='', saut=0, assis=False):
    o, d, c = poil('#ff9838', bump=.12), poil('#d9651a'), poil('#fff0dc')
    def corps():
        bille(0, 0, -.12, 1, o, (.82, .44, .43)); bille(.08, -.05, -.26, 1, c, (.6, .42, .34)); [fil([(x, -.42 * k, .0), (x + .03, -.25, .28 * k), (x + .04, .1, .32 * k)], .045, d) for x, k in ((-.4, .86), (-.16, .97), (.08, 1))]
        for x, y, s in ((-.52, -.24, 1), (-.52, .24, .72), (.48, -.24, -1), (.48, .24, -.72)):
            a = (math.sin(ph) * .85 * s + (.12 if y > 0 else 0)) if not saut else {1: (-.9 if x < 0 else .95), 2: (.35 if x < 0 else .7), 3: s * .9}[saut]; m = o if y < 0 else d; k = Vector((x + math.sin(a) * .3, y, -.3 - .3 * math.cos(a))); b = a - (.5 if x < 0 else -.1) * abs(math.sin(ph + (0 if s > 0 else 1))) * (0 if saut else 1); p = k + Vector((math.sin(b) * .3, 0, -.3 * math.cos(b)))
            barre5((x, y, -.2), k, .17, .125, m); barre5(k, p, .125, .1, m); bille(p.x + .05, p.y, p.z - .02, 1, c, (.15, .12, .1))
        w = math.sin(ph) * .15 + (.35 if saut == 1 else 0); fil([(-.72, 0, .0), (-1.02, 0, .12 - w * .3), (-1.12, 0, .5 - w), (-1.02 - w * .5, 0, .85 - w)], .1, o); bille(-1.02 - w * .5, 0, .87 - w, .125, c)
    tourne(corps, 0, 0, (0, 0, .05 * abs(math.sin(ph))), 1, {1: -.32, 2: .2, 3: .1}.get(saut, math.sin(ph) * .07))
    def tete():
        bille(0, 0, 0, .56, o, (1.08, .95, .95)); [cone((s * .33, .0, .36), (s * .46, -.02, .86), .22, o, .55) for s in (-1, 1)]; [cone((s * .335, -.09, .4), (s * .445, -.08, .74), .13, mat('#ff9aa8', .6), .3) for s in (-1, 1)]; [fil([(x, -.3, .46), (x * .9, -.44, .33)], .035, d) for x in (-.13, 0, .13)]
        yeux(.55, .23, .04, .17, h, iris='#3a9a4a'); [bille(s * .1, -.5, -.18, 1, c, (.15, .12, .12)) for s in (-1, 1)]; bille(0, -.62, -.1, .055, mat('#ff6f8c', .3, coat=.8), (1.2, .7, .9)); joues(.4, -.14, -.4, r=.09)
        if h in ('peur', 'sonne'): bille(0, -.56, -.31, 1, mat('#5a1a1c', .5), (.07, .05, .08))
        elif h == 'joie' or saut == 1: bille(0, -.56, -.3, 1, mat('#5a1a1c', .5), (.1, .05, .08)); bille(0, -.6, -.34, 1, mat('#f07a86', .4), (.06, .03, .035))
        [fil([(s * .2, -.56, -.17 + i * .03), (s * .62, -.5, -.18 + i * .1)], .009, mat('#ffffff', .5)) for s in (-1, 1) for i in (-1, 0, 1)]
        tore(0, .06, -.44, .33, .055, mat('#e83a5a', .5, coat=.4), (-.35, 0, 0)); bille(0, -.33, -.56, .085, mat('#ffd24a', .25, .7, coat=.6))
    tourne(tete, math.radians(40), math.radians(5), (.76, -.16, .42 + (.12 if saut == 1 else 0) + .04 * math.sin(ph + 1)), 1.08)
def barre5(a, b, r1, r2, m): a, b = Vector(a), Vector(b); v = b - a; pose(objet(lambda q: bmesh.ops.create_cone(q, cap_ends=True, segments=20, radius1=r1, radius2=r2, depth=v.length), (a + b) / 2, v.to_track_quat('Z', 'Y').to_euler()), m); bille(*b, r2, m); bille(*a, r1, m)
# ---- obstacles du chaton
def corbeau(a):
    def f():
        n = poil('#2c2c3c', r=.5); bille(0, 0, 0, 1, n, (.42, .8, .4)); bille(0, -.72, .22, .36, n); yeux2 = lambda: [oeil(s * .15, .05, .12, 'colere', -.32, iris='#e8a02a', s=s) for s in (-1, 1)]; tourne(yeux2, 0, 0, (0, -.72, .22)); cone((0, -1.02, .18), (0, -1.45, .08), .13, mat('#f6a02a', .35, coat=.5)); [meche([(x * .4, .7, 0), (x, 1.1, .02), (x * 1.5, 1.4, .0)], .17, n) for x in (-.2, 0, .2)]
        for s in (-1, 1): [meche([(s * .3, -.2 + i * .22, .1), (s * (.3 + .55 * math.cos(a)), -.12 + i * .3, .1 + .6 * math.sin(a)), (s * (.3 + 1.0 * math.cos(a)), i * .36, .1 + 1.1 * math.sin(a))], .2, n) for i in range(4)]
    tourne(f, math.radians(-68), math.radians(5))
def rocher():
    m = mat('#8f92a0', .85, bump=.35); t = bpy.data.textures.new('r', 'VORONOI'); t.noise_scale = .9
    def bloc2(x, y, z, r, e): o = objet(lambda b: bmesh.ops.create_icosphere(b, subdivisions=5, radius=r), (x, y, z)); o.scale = e; d = o.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = -.45; d.mid_level = .4; d.texture_coords = 'GLOBAL'; pose(o, m)
    bloc2(-.1, 0, -.72, 1.0, (1.1, .8, .85)); bloc2(.72, -.35, -1.1, .42, (1, .9, .8)); [bille(x, -.55, z, 1, mat('#6ab84a', .9, bump=.6), (.3, .16, .09), (0, a, 0)) for x, z, a in ((-.4, -.12, -.3), (.35, -.3, .5))]; [bille(x, -.5, -1.36, .13, mat('#5aa83e', .9, bump=.6), (1.3, 1, .9)) for x in (-1.1, -.85, 1.15)]
def panier():
    m, k = mat('#c98a45', .7, bump=.2), mat('#a8692c', .7, bump=.2)
    for j in range(8): [bille((.72 + j * .045) * math.cos(a), (.72 + j * .045) * math.sin(a), -1.25 + j * .19, 1, m if (i + j) % 2 else k, (.17, .17, .11)) for i, a in enumerate([i * math.tau / 20 for i in range(20)])]
    tore(0, 0, .2, 1.06, .1, k); fil([(-1.0, 0, .2), (-.7, 0, .95), (0, 0, 1.2), (.7, 0, .95), (1.0, 0, .2)], .08, k); [bille(x, y, z, .3, mat(c, .3, coat=.7)) for x, y, z, c in ((-.45, -.3, .28, '#e8483a'), (.2, -.45, .3, '#ffb02a'), (.6, 0, .28, '#e8483a'), (-.05, .2, .38, '#8ac83a'))]
# ---- petit bonhomme jaune des nuages
def bonhomme(h, v):
    def f():
        j = mat('#ffd02e', .4, sub=.15, coat=.4); bille(0, 0, .1, .85, j, (1, .95, 1.0)); yeux(.85, .3, .2, .23, h if h != 'joie' else '', iris='#3a2a18', gz={1: .2, -1: -.25, 0: 0}[v]); sourire(.24, -.18, -.83, h); joues(.56, -.08, -.6); s0 = mat('#e8403a', .4, coat=.5)
        for s in (-1, 1):
            a = {1: .2, -1: 1.0, 0: -.6}[v]; barre5((s * .8, 0, .05), (s * (.8 + .32 * math.cos(a)), -.05, .05 + (.42 if v < 0 else -.36 if v > 0 else -.1)), .1, .09, j); bille(s * (.8 + .34 * math.cos(a)), -.05, .05 + (.5 if v < 0 else -.44 if v > 0 else -.14), .14, mat('#ffffff', .5)); lz = {1: -1.2, 0: -1.0, -1: -1.05}[v]; w = {1: .22, 0: .3, -1: .42}[v]; barre5((s * .28, 0, -.65), (s * w, 0, lz + .1), .1, .09, j); bille(s * w, -.12, lz, 1, s0, (.18, .27, .14))
        fil([(0, 0, .92), (.03, 0, 1.12), (0, 0, 1.22)], .035, mat('#4aa83a', .5)); [bille(s * .17, 0, 1.27, 1, mat('#6ad04a', .5, coat=.3), (.2, .06, .1), (0, s * -.5, 0)) for s in (-1, 1)]
    tourne(f, math.radians(24), math.radians(5))
# ---- poule qui traverse la route
def poule(d, h=''):
    def f():
        b = poil('#fdfaf2', bump=.12); r = mat('#ea3a34', .4, coat=.4); o = mat('#ff9a2a', .4, coat=.4); bille(0, .1, -.35, 1, b, (.74, .8, .68)); bille(0, -.22, .42, .52, b); [bille(0, -.35 + i * .2, .98 - abs(i - 1) * .06, .15, r, (.6, 1, 1.15)) for i in range(3)]; cone((0, -.68, .34), (0, -1.02, .27), .15, o); [bille(s * .06, -.74, .12, .09, r, (.8, .7, 1.4)) for s in (-1, 1)]
        tourne(lambda: yeux(.52, .24, .06, .15, h, iris='#2a1a10', gx=0), 0, 0, (0, -.22, .42)); [meche([(x * .5, .7, -.15), (x, 1.05, .2), (x * 1.3, 1.15, .1 if d == 'b' else .7)], .2, b) for x in (-.3, 0, .3)]
        for s in (-1, 1): bille(s * .66, -.12, -.2, .27, b); z = .5 if h == 'peur' else -.45; meche([(s * .68, -.2, -.2), (s * (.95 if h == 'peur' else .84), .15, (z - .2) / 2), (s * (1.25 if h == 'peur' else .7), .6, z)], .27, b); fil([(s * .25, 0, -.9), (s * .25, -.02, -1.2)], .05, o); [fil([(s * .25, 0, -1.2), (s * .25 + a * .16, -.24, -1.24)], .045, o) for a in (-1, 0, 1)]
    tourne(f, math.radians({'g': -62, 'h': 180, 'd': 62, 'b': 0}[d]), math.radians(16))
# ---- extraterrestres (t : espèce, k : pose)
def alien(t, k):
    c = ['#5ad848', '#3fb4ff', '#ff5aa8'][t]; m = mat(c, .35, sub=.2, coat=.6); f2 = mat(c, .5, sub=.2)
    if t == 0:
        bille(0, 0, .05, 1, m, (.98, .75, .72)); yeux(.8, .34, .12, .24, '', iris='#1a2a10', gz=-.2); sourire(.26, -.2, -.72, 'joie' if k else ''); [(fil([(s * .3, 0, .65), (s * .45, 0, .95), (s * (.6 if k else .4), 0, 1.15)], .05, m), bille(s * (.6 if k else .4), 0, 1.2, .13, mat('#ffe14a', .3, emi=1.5))) for s in (-1, 1)]; [barre5((s * .45, 0, -.5), (s * (.75 if k else .4), 0, -1.0), .16, .13, m) for s in (-1, 1)]; [barre5((s * .9, 0, 0), (s * 1.2, 0, .35 if k else -.35), .13, .11, m) for s in (-1, 1)]
    elif t == 1:
        bille(0, 0, .35, 1, m, (.85, .75, .8)); yeux(.78, .3, .3, .23, 'colere', iris='#12304a', gz=-.15); sourire(.2, 0, -.72, ''); [fil([(x, 0, -.2), (x * 1.3, -.05, -.6), (x * 1.3 + (.22 if (i + k) % 2 else -.22), 0, -1.05)], .15, m) for i, x in enumerate((-.65, -.22, .22, .65))]; [bille(s * .5, -.3, .95, .13, mat('#c8f0ff', .4)) for s in (-1, 1)]
    else:
        bille(0, 0, .1, 1, m, (.8, .72, .9)); oeil(0, .28, .36, '', -.62, iris='#7a2ad0', gx=0, gz=-.12); sourire(.24, -.3, -.68, 'joie'); [cone((s * .4, 0, .75), (s * (.75 if k else .6), 0, 1.25), .16, mat('#ffd0e8', .4)) for s in (-1, 1)]; [barre5((s * .75, 0, .05), (s * 1.15, 0, -.35 if k else .45), .12, .1, m) for s in (-1, 1)]; [barre5((s * .3, 0, -.7), (s * (.3 if k else .5), 0, -1.1), .15, .13, m) for s in (-1, 1)]
def vaisseau():
    b, g = mat('#5cc4ff', .25, .3, coat=.9), mat('#e9f2ff', .25, .2, coat=.8); tour(0, 0, -.9, [(0, 0), (.42, .02), (.5, .5), (.42, 1.3), (.2, 1.85), (0, 2.0)], g); [bloc(s * .72, 0, -.6, .75, .22, .42, b, .1) for s in (-1, 1)]; [cyl(s * 1.05, 0, -.35, .11, .8, b) for s in (-1, 1)]; [bille(s * 1.05, 0, .08, .12, mat('#ffe14a', .3, emi=3)) for s in (-1, 1)]; bille(0, -.3, .1, 1, mat('#1a3a6a', .08, coat=1), (.3, .22, .38)); bille(-.08, -.5, .24, .05, mat('#ffffff', .1, emi=2)); [cone((s * .25, 0, -.95), (s * .25, 0, -1.35), .15, mat('#ff9a2a', .3, emi=5)) for s in (-1, 1)]
def soucoupe():
    bille(0, 0, -.2, 1, mat('#e8504a', .25, .4, coat=.9), (1.35, 1.0, .34)); bille(0, 0, -.05, 1, mat('#ffc0b8', .3, .3), (.95, .75, .26)); [bille(1.15 * math.cos(a), -.95 * math.sin(a), -.22, .1, mat('#ffe14a', .3, emi=3)) for a in [.35 + i * .61 for i in range(5)]]; m = mat('#8af05a', .4, sub=.2); tourne(lambda: (bille(0, 0, 0, .42, m), yeux(.42, .17, .05, .14, '', iris='#1a2a10'), sourire(.12, -.14, -.38, '')), 0, 0, (0, -.05, .32)); bille(0, 0, .25, .66, mat('#cfeaff', .03, alpha=.18, coat=1))
# ---- serpent (tête seule) et pomme
def serpent(d, h=''):
    def f():
        v = mat('#6fd040', .4, sub=.12, coat=.4); bille(0, .1, 0, 1, v, (.95, 1.1, .78)); bille(0, -.62, -.18, 1, mat('#a6e874', .4, sub=.12, coat=.4), (.72, .55, .46)); [oeil(s * .42, .5, .29, h, -.45, iris='#8a4a10', gx=0, gz=.3, s=s) for s in (-1, 1)]; [bille(s * .16, -1.14, -.05, .045, NOIR()) for s in (-1, 1)]; [bille(x, .35 + abs(x) * .3, .7 - abs(x) * .3, 1, mat('#3a9a2a', .5), (.17, .2, .06)) for x in (-.4, 0, .4)]
        if h == 'sonne': fil([(-.25, -1.1, -.42), (0, -1.18, -.34), (.25, -1.1, -.42)], .035, NOIR())
        else: fil([(-.42, -.98, -.22), (0, -1.16, -.32), (.42, -.98, -.22)], .03, NOIR()); r = mat('#ea3a4a', .4, coat=.4); fil([(0, -1.1, -.3), (0, -1.35, -.36)], .045, r); [fil([(0, -1.35, -.36), (s * .12, -1.52, -.36)], .035, r) for s in (-1, 1)]
    tourne(f, math.radians({'d': 75, 'h': 180, 'g': -75, 'b': 0}[d]), math.radians(34))
def pomme(): m = mat('#ea2f2c', .22, coat=1); tour(0, 0, -1.0, [(0, .1), (.35, .0), (.8, .3), (1.05, .95), (.95, 1.55), (.55, 1.85), (.2, 1.75), (0, 1.62)], m); fil([(0, 0, .65), (.04, 0, .95), (.16, 0, 1.15)], .06, mat('#6a4020', .8)); bille(.42, 0, 1.0, 1, mat('#5ac03a', .4, coat=.4), (.34, .1, .16), (0, -.4, 0))
# ---- pingouin déménageur
def pingouin(d, h=''):
    def f():
        n, b, o = poil('#27304a', r=.45, coat=.3), poil('#ffffff'), mat('#ff9a2a', .4, coat=.4); bille(0, .05, -.35, 1, n, (.82, .72, .92)); bille(0, -.2, -.42, 1, b, (.64, .58, .78)); bille(0, 0, .6, .64, n, (1.05, .98, .95)); [bille(s * .23, -.24, .54, 1, b, (.33, .42, .4)) for s in (-1, 1)]
        tourne(lambda: yeux(.66, .24, .02, .16, h, iris='#2a1a10', gx=0), 0, 0, (0, 0, .6)); cone((0, -.6, .42), (0, -.95, .36), .14, o); joues(.42, .38, -.52, r=.09); r = mat('#ea3a4a', .75, bump=.25); tore(0, -.02, .12, .55, .13, r); bloc(.32, -.62, -.18, .2, .1, .5, r, .04, .3)
        for s in (-1, 1): u = 1 if h == 'joie' else 0; bille(s * (.98 if u else .84), -.12, .25 if u else -.35, 1, n, (.14, .28, .52), (.25, s * (2.3 if u else -.3), 0)); bille(s * .34, -.42, -1.2, 1, o, (.27, .36, .11))
    tourne(f, math.radians({'g': -60, 'h': 180, 'd': 60, 'b': 0}[d]), math.radians(12))

P2 = math.pi / 2
BETES = {
 'oiseau': [lambda: oiseau('h', ''), lambda: oiseau('m', ''), lambda: oiseau('b', ''), lambda: oiseau('m', 'joie'), lambda: oiseau('h', 'peur'), lambda: oiseau('b', 'sonne')],
 'taupe': [lambda: taupe(''), lambda: taupe('colere', True), lambda: taupe('sonne'), bombe],
 'chat': [lambda: chat(0), lambda: chat(P2), lambda: chat(math.pi), lambda: chat(-P2), lambda: chat(0, '', 1), lambda: chat(0, '', 2), lambda: chat(0, 'sonne', 3), lambda: chat(0, 'joie')],
 'obstacles': [lambda: corbeau(.8), lambda: corbeau(-.5), rocher, panier],
 'bonhomme': [lambda: bonhomme('joie', 1), lambda: bonhomme('', 0), lambda: bonhomme('', -1), lambda: bonhomme('peur', -1)],
 'poule': [lambda: poule('g'), lambda: poule('h'), lambda: poule('d'), lambda: poule('b'), lambda: poule('b', 'peur')],
 'aliens': [lambda: alien(0, 0), lambda: alien(0, 1), lambda: alien(1, 0), lambda: alien(1, 1), lambda: alien(2, 0), lambda: alien(2, 1), vaisseau, soucoupe],
 'serpent': [lambda: serpent('g'), lambda: serpent('h'), lambda: serpent('d'), lambda: serpent('b'), lambda: serpent('b', 'sonne'), pomme],
 'pingouin': [lambda: pingouin('g'), lambda: pingouin('h'), lambda: pingouin('d'), lambda: pingouin('b'), lambda: pingouin('b', 'joie')],
}
os.makedirs(OUT, exist_ok=True)
for job in JOBS:
    t0 = time.time(); raz(); cam = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', cam); COL.objects.link(o); cam.type = 'ORTHO'; o.rotation_euler = (math.pi / 2, 0, 0); S.camera = o; L = BETES[job]; n = len(L)
    for i, f in enumerate(L): tourne(f, 0, 0, (i * 3.0, 0, 0), .86)          # marge autour de chaque pose ; même facteur dans ames.js
    soleil((.55, .75, -.8), 2.6, '#fff0dc', .5); soleil((-.9, .35, -.15), .9, '#b8ccff', .8); soleil((.1, .9, -.35), 1.5, '#ffe0c0', .4); w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = rgb('#dfe6ff'); w.node_tree.nodes['Background'].inputs[1].default_value = .55
    r = S.render; r.engine = 'CYCLES'; c = S.cycles; c.device = 'CPU'; c.samples = SPP; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 4; c.transparent_max_bounces = 8; c.caustics_reflective = c.caustics_refractive = False
    o.location = ((n - 1) * 1.5, -20, 0); cam.ortho_scale = n * 3.0; r.resolution_x, r.resolution_y = n * PX, PX; r.resolution_percentage = 100; r.film_transparent = True; S.view_settings.view_transform = 'Khronos PBR Neutral'; S.view_settings.look = 'None'; S.view_settings.exposure = -.25
    r.image_settings.file_format = 'WEBP'; r.image_settings.color_mode = 'RGBA'; r.image_settings.quality = 90; r.threads_mode = 'FIXED'; r.threads = 4; r.filepath = os.path.join(OUT, job + '.webp'); bpy.ops.render.render(write_still=True); print('FAIT', job, round(time.time() - t0), 's', flush=True)
