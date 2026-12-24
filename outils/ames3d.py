# La troupe des jeux hors ligne (Blender 4.5) : têtes de trois quarts à 7 expressions, et pièces de corps en argile blanche teintées par le jeu (ames.js).
# blender -b --factory-startup -t 4 -P ames3d.py -- <dossier absolu> <taille d'une case> <échantillons> <travaux séparés par des virgules>
import bpy, bmesh, sys, math, os, random, time
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index('--') + 1:]; OUT, PX, SPP, JOBS = os.path.abspath(A[0]), int(A[1]), int(A[2]), A[3].split(',')
ICI = os.path.dirname(os.path.abspath(__file__)); _s = open(os.path.join(ICI, 'restaurant3d.py'), encoding='utf8').read()
exec(_s[_s.index('def rgb('):_s.index('JEUX = {')])
HUMEURS = ['neutre', 'joie', 'effort', 'surprise', 'triste', 'concentre', 'clin']

# ---- tête : regarde vers -y, puis tournée de trois quarts vers la droite
def larg(z): return 1 + .05 * math.exp(-((z + .3) / .3) ** 2) + .13 * math.exp(-((z + .78) / .24) ** 2)
def prof(z): return .96 + .09 * math.exp(-((z + .75) / .25) ** 2)
def forme(v):                                             # crâne rond, joues pleines, menton plus fin
    x, y, z = v; q = max(0, -z); x *= larg(z); y *= prof(z); return x, y, z * (1.04 if z > 0 else 1.0)
def surf(x, z):                                           # profondeur de la peau du visage en (x, z)
    a, b = 0.0, 1.2
    for _ in range(26):
        m = (a + b) / 2; q = max(0, -z); r = (x / larg(z)) ** 2 + (m / prof(z)) ** 2 + (z / (1.04 if z > 0 else 1)) ** 2
        if r < 1: a = m
        else: b = m
    return -a
def crane(m, k=1.0, garde=None, ep=0):
    b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=200 if garde else 64, v_segments=120 if garde else 40, radius=1)
    for v in b.verts: v.co = Vector(forme(v.co)) * k
    if garde: bmesh.ops.delete(b, geom=[v for v in b.verts if not garde(*(v.co / k))], context='VERTS')
    if garde:
        for _ in range(8): bmesh.ops.smooth_vert(b, verts=[v for v in b.verts if v.is_boundary], factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    me = bpy.data.meshes.new('c'); b.to_mesh(me); b.free(); o = bpy.data.objects.new('c', me); COL.objects.link(o)
    if ep: s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = ep; s.offset = 1; s = o.modifiers.new('b', 'BEVEL'); s.width = ep * .4; s.segments = 3
    return pose(o, m)
def plaque(haut, bas, x0, x1, m, av=.012, n=28, k=8):       # surface posée sur la peau, entre deux courbes z = haut(u) et z = bas(u)
    vs = []
    for j in range(k + 1):
        for i in range(n + 1): u = i / n; x = x0 + (x1 - x0) * u; z = haut(u) + (bas(u) - haut(u)) * j / k; vs.append((x, surf(x, z) - av, z))
    me = bpy.data.meshes.new('p'); me.from_pydata(vs, [], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(k) for i in range(n)]); o = bpy.data.objects.new('p', me); COL.objects.link(o); return pose(o, m)
def trait(pts, r, m, av=.0): return fil([(x, surf(x, z) - av, z) for x, z in pts], r, m)
def visage(p, h):
    peau = mat(p['peau'], .5, sub=.12, coat=.08); crane(peau); lev = mat(p.get('levre', '#c4685a'), .45, sub=.1); ENC = mat(p.get('sourcil', p['cheveux']), .7); bl = mat('#fbfbf8', .18, coat=.9); fille = p.get('fille')
    for s in (-1, 1): bille(s * .97, .1, -.08, 1, peau, (.13, .2, .25), (0, 0, s * -.35)); bille(s * 1.02, .0, -.08, 1, mat(p['ombre'], .6), (.06, .1, .14), (0, 0, s * -.35))
    bille(0, surf(0, -.14) - .03, -.14, 1, peau, (.15, .15, .125)); [bille(s * .085, surf(.08, -.17) - .015, -.165, 1, peau, (.07, .08, .065)) for s in (-1, 1)]
    rose = mat(p.get('joue', '#f08a80'), .7, alpha=.34); [plaque(lambda u, s=s: -.29 + .13 * math.sqrt(max(0, 1 - (2 * u - 1) ** 2)), lambda u, s=s: -.29 - .1 * math.sqrt(max(0, 1 - (2 * u - 1) ** 2)), s * .56 - .17, s * .56 + .17, rose, .006) for s in (-1, 1)]
    ouv = {'neutre': .97, 'joie': .95, 'effort': .5, 'surprise': 1.12, 'triste': .74, 'concentre': .74, 'clin': 0}[h]; ex, ez = .36, .12
    for s in (-1, 1):
        y = surf(ex, ez) + .1
        if ouv == 0 or (h == 'effort' and False):
            trait([(s * (ex - .2), ez - .02), (s * ex, ez - .09), (s * (ex + .2), ez)], .026, mat('#2a1a16', .6), .01)
            continue
        ry, rz = .22, .29; bille(s * ex, y, ez, 1, bl, (.235, ry, rz)); gx = .025 + (.0 if h != 'triste' else .02); gz = {'triste': -.07, 'effort': .0}.get(h, .0); ri = .15 * 1.13 if h != 'surprise' else .135
        def pt(dx, dz, r, c, av, em=0): yy = y - ry * math.sqrt(max(.02, 1 - (dx / .235) ** 2 - (dz / rz) ** 2)); bille(s * ex + dx, yy - av, ez + dz, 1, mat(c, .15, coat=1, emi=em), (r, .03, r * 1.08), (dz * 2.2, 0, dx * 3.4))
        pt(gx, gz, ri, p['iris'], .0); pt(gx, gz, ri * .6, '#120c0a', .016); pt(gx - .05, gz + .065, .042, '#ffffff', .042, 1.5); pt(gx + .055, gz - .055, .02, '#ffffff', .04, 1)
        lim = ez + rz * (ouv * 2 - 1) * (1 if ouv < 1 else 1); pench = {'effort': -.35, 'concentre': -.28, 'triste': .3}.get(h, 0)      # paupière : calotte de peau au-dessus de la limite
        b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=40, v_segments=30, radius=1)
        for v in b.verts: v.co = Vector((v.co.x * .256, v.co.y * (ry + .024), v.co.z * (rz + .024)))
        if ouv < 1: bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=(0, 0, lim - ez), plane_no=(s * math.sin(pench), .25, math.cos(pench)), clear_inner=True); me = bpy.data.meshes.new('l'); b.to_mesh(me); o = bpy.data.objects.new('l', me); o.location = (s * ex, y, ez); COL.objects.link(o); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .02; pose(o, peau)
        b.free(); zl = min(lim, ez + rz + .01); w = .235 * math.sqrt(max(.1, 1 - min(.95, abs(zl - ez) / rz) ** 2)) if ouv < 1 else .12
        zz = lambda dx: (ez + (rz + .012) * math.sqrt(max(0, 1 - (dx / .25) ** 2))) if ouv > .95 else min(lim - math.tan(pench) * s * dx, ez + (rz + .012) * math.sqrt(max(0, 1 - (dx / .25) ** 2)))
        def yy(dx, z0): return y - (ry + .034) * math.sqrt(max(.0, 1 - (dx / .27) ** 2 - ((z0 - ez) / (rz + .05)) ** 2))
        cil = [(s * ex + dx, yy(dx, zz(dx)), zz(dx)) for dx in [-.21 + i * .042 for i in range(11)]]; fil(cil, .024 if fille else .015, mat('#1c1210', .6))
        if fille: [barre3(cil[i if s > 0 else 10 - i], (cil[i if s > 0 else 10 - i][0] + s * .075, cil[i if s > 0 else 10 - i][1] - .035, cil[i if s > 0 else 10 - i][2] + .05 + .02 * (9 - i)), .012, mat('#1c1210', .6)) for i in (8, 9, 10)]
        zi, zm, ze = {'neutre': (.57, .64, .56), 'joie': (.62, .72, .62), 'effort': (.36, .47, .53), 'surprise': (.66, .76, .66), 'triste': (.63, .57, .46), 'concentre': (.41, .5, .53)}.get(h, (.5, .56, .5)); trait([(s * .17, zi), (s * .38, zm), (s * .6, ze)], .034 if fille else .052, ENC, .035)
    if ouv == 0: [trait([(s * .17, .48), (s * .38, .55), (s * .6, .49)], .034 if fille else .052, ENC, .035) for s in (-1, 1)]
    N, D = mat('#4a1416', .6), mat('#fffdf6', .25, coat=.6); arc = lambda u: math.sin(math.pi * u)
    if h == 'joie':
        H = lambda u: -.4 - .07 * arc(u); B = lambda u: -.4 - .36 * arc(u) ** .8; plaque(H, B, -.33, .33, N, .01); plaque(lambda u: H(u * .86 + .07) - .004, lambda u: H(u * .86 + .07) - .1 * arc(u) ** .5, -.28, .28, D, .022); plaque(lambda u: -.62 - .02 * (1 - arc(u)) , lambda u: -.62 - .118 * arc(u) ** .7, -.17, .17, mat('#e8707a', .4, coat=.4), .02)
        trait([(-.33 + .066 * i, H(i / 10)) for i in range(11)], .022, lev, .006); trait([(-.33 + .033 * i, B(i / 20)) for i in range(21)], .024, lev, .006); [trait([(s * .36, -.34), (s * .39, -.39), (s * .36, -.44)], .012, mat(p['ombre'], .6), .004) for s in (-1, 1)]
    elif h == 'effort':
        H = lambda u: -.42 + .035 * arc(u); B = lambda u: -.42 - .15 * arc(u) ** .35; plaque(H, B, -.27, .27, D, .012); trait([(-.27 + .054 * i, -.49 if 0 < i < 10 else -.46) for i in range(11)], .007, mat('#8a6a60', .6), .02); [trait([(x, -.4), (x, -.56)], .005, mat('#a88a80', .6), .02) for x in (-.18, -.09, 0, .09, .18)]
        trait([(-.27 + .054 * i, H(i / 10)) for i in range(11)], .024, lev, .008); trait([(-.27 + .027 * i, B(i / 20)) for i in range(21)], .024, lev, .008)
        g = mat('#9adcff', .05, alpha=.85, coat=1); [bille(x, surf(min(.8, abs(x)) * (1 if x > 0 else -1), z) - .03, z, 1, g, (.05, .04, .075)) for x, z in ((.62, .66), (-.5, .72))]
    elif h == 'surprise':
        c = lambda u: math.sqrt(max(0, 1 - (2 * u - 1) ** 2)); plaque(lambda u: -.53 + .15 * c(u), lambda u: -.53 - .17 * c(u), -.13, .13, N, .012); trait([(.13 * math.cos(a), -.54 + .16 * math.sin(a)) for a in [i * math.tau / 20 for i in range(21)]], .026, lev, .01); plaque(lambda u: -.62 + .03 * c(u), lambda u: -.62 - .06 * c(u), -.08, .08, mat('#e8707a', .4), .018)
    elif h == 'triste':
        trait([(-.2, -.56), (-.1, -.5), (0, -.48), (.1, -.5), (.2, -.56)], .028, lev, .008); trait([(-.08, -.6), (0, -.585), (.08, -.6)], .012, mat(p['ombre'], .6), .004)
        bille(.6, surf(.6, -.1) - .035, -.12, 1, mat('#9adcff', .05, alpha=.85, coat=1), (.055, .045, .085))
    elif h == 'concentre': trait([(-.17, -.49), (-.05, -.52), (.08, -.505), (.19, -.45)], .026, lev, .008); trait([(.2, -.41), (.235, -.45), (.22, -.49)], .011, mat(p['ombre'], .6), .004)
    else: trait([(-.2, -.45), (-.1, -.5), (0, -.515), (.1, -.5), (.2, -.45)], .026, lev, .008)
    if p.get('taches'): [bille(s * a, surf(a, z) - .0, z, 1, mat('#c87a50', .7), (.018, .008, .018)) for s in (-1, 1) for a, z in ((.42, -.2), (.52, -.16), (.6, -.22), (.5, -.27))]
def barre3(a, b, r, m):
    a, b = Vector(a), Vector(b); v = b - a; return pose(objet(lambda q: bmesh.ops.create_cone(q, cap_ends=True, segments=10, radius1=r, radius2=r * .35, depth=v.length), (a + b) / 2, v.to_track_quat('Z', 'Y').to_euler()), m)
def meche(pts, r0, m, n=16):                              # mèche effilée : tube dont le rayon diminue vers la pointe
    c = bpy.data.curves.new('m', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = 5; s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1)
    for i, (p, q) in enumerate(zip(s.bezier_points, pts)): p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'; u = i / (len(pts) - 1); p.radius = r0 * (.75 + .55 * math.sin(math.pi * min(1, u * 1.15))) * (1 - .93 * u ** 2.4)
    o = bpy.data.objects.new('m', c); COL.objects.link(o); o.data.materials.append(m); CUR.append(o); return o
def coiffure(p):
    st = p['coupe']; m = mat(p['cheveux'], .52, coat=.12, bois='z' if st not in ('boucles', 'macarons') else None, bump=.0 if st not in ('boucles', 'macarons') else .3); r = random.Random(4)
    front = lambda x, y, z: z > .55 - .35 * abs(x) ** 1.5 if y < -.15 else z > (.62 - (y + .15) * 1.15 if y < .35 else -.35 - .1 * y)
    if st != 'bonnet' and st != 'casque': crane(m, 1.05, front, .05)
    if st == 'queue':
        for i in range(9): a = -1.15 + i * .29; meche([(math.sin(a) * .15, -.2, 1.14), (math.sin(a) * .62, -.72, .98), (math.sin(a) * .9, -.84 + abs(a) * .42, .66 - .12 * abs(a))], .17, m)
        [meche([(s * .8, -.45, .72), (s * .98, -.34, .3), (s * .93, -.4, -.12)], .11, m) for s in (-1, 1)]; tore(0, .86, .74, .16, .06, mat(p.get('ruban', '#e84a6a'), .5, coat=.3), (.9, 0, 0)); [meche([(0, .84, .76), (x * .4 - .1, 1.25, .86), (x - .3, 1.45, .3), (x * .8 - .35, 1.38, -.45)], .24, m) for x in (-.16, .0, .16)]
    elif st == 'court':
        for i in range(12): a = -1.35 + i * .245; meche([(math.sin(a) * .2, .15, 1.12), (math.sin(a) * .66, -.55, 1.12 + r.random() * .1), (math.sin(a + .22) * .86, -.86 + abs(a) * .4, .74 - r.random() * .1)], .2, m)
        [meche([(s * .9, -.2, .55), (s * 1.0, -.26, .2), (s * .95, -.33, -.05)], .1, m) for s in (-1, 1)]
    elif st == 'epis':
        for i in range(34): a = r.random() * math.tau; b = r.random() ** .6 * 1.25; n = Vector((math.sin(b) * math.cos(a), math.sin(b) * math.sin(a) * .95 + .08, math.cos(b) * 1.04)); n.z > .1 and meche([tuple(n * .95), tuple(n * 1.16 + Vector((.08, -.08, .03))), tuple(n * 1.33 + Vector((.2, -.2, .02 - .1 * r.random())))], .2, m)
        for i in range(8): a = -1.0 + i * .28; meche([(math.sin(a) * .5, -.55, 1.0), (math.sin(a) * .75, -.86, .86), (math.sin(a + .25) * .84, -.94 + abs(a) * .34, .6)], .16, m)
    elif st == 'boucles':
        for i in range(210): a = r.random() * math.tau; b = r.random() ** .55 * 1.75; n = Vector((math.sin(b) * math.cos(a), math.sin(b) * math.sin(a), math.cos(b))); front(*n) and bille(*(n * 1.1), .13 + r.random() * .06, m)
    elif st == 'chignon':
        for i in range(9): a = -1.25 + i * .31; meche([(math.sin(a) * .9, -.86 + abs(a) * .42, .66 - .14 * abs(a)), (math.sin(a) * .75, -.4, 1.02), (math.sin(a) * .2, .4, 1.1)], .16, m)
        bille(0, .42, 1.22, .36, m, (1, .95, .85)); [tore(0, .42, 1.2 + i * .1, .26 - i * .05, .07, m, (.2, .1 * i, 0)) for i in range(3)]; tore(0, .4, 1.02, .27, .05, mat(p.get('ruban', '#c86ae8'), .4, coat=.5), (-.2, 0, 0)); [meche([(s * .88, -.34, .5), (s * 1.0, -.42, .1), (s * .9, -.48, -.2)], .05, m) for s in (-1, 1)]
    elif st == 'macarons':
        for i in range(420): a = r.random() * math.tau; b = r.random() ** .55 * 1.65; n = Vector((math.sin(b) * math.cos(a), math.sin(b) * math.sin(a), math.cos(b))); front(*n) and bille(*(n * 1.05), .09, m)
        for s in (-1, 1): [bille(s * .74 + r.gauss(0, .15), .15 + r.gauss(0, .13), 1.12 + r.gauss(0, .13), .16, m) for _ in range(34)]; tore(s * .62, .12, .9, .17, .06, mat(p.get('ruban', '#ffd24a'), .4, coat=.4), (0, s * .6, 0))
    elif st == 'bonnet':
        c = mat(p['ruban'], .3, coat=.8); crane(c, 1.06, lambda x, y, z: z > (.4 if y < 0 else .4 - y * .5), .05); f = mat('#23262e', .5); crane(f, 1.085, lambda x, y, z: abs(z - .52 + y * .1) < .045, .03)
        for s in (-1, 1): bille(s * .3, surf(.3, .62) - .1, .64, 1, mat('#5ad0f0', .08, .3, coat=1), (.2, .1, .13)); fil([(s * .3 + .22 * math.cos(a), surf(.3, .62) - .12, .64 + .15 * math.sin(a)) for a in [i * math.tau / 12 for i in range(12)]], .03, f, True)
    elif st == 'casque':
        c = mat(p['ruban'], .2, coat=1); crane(c, 1.16, lambda x, y, z: z > (.42 if y < -.1 else .42 - (y + .1) * 1.6 if y < .3 else -.3), .07); crane(mat('#ffffff', .3, coat=.6), 1.245, lambda x, y, z: abs(x) < .11 and z > .45, .01); f = mat('#22252c', .4)
        crane(f, 1.2, lambda x, y, z: abs(z - .7) < .19 and y < -.3, .06); crane(mat('#ff9a3a', .08, .55, coat=1), 1.27, lambda x, y, z: abs(z - .7) < .135 and y < -.42, .02); [meche([(s * .9, -.3, .4), (s * .98, -.35, 0), (s * .9, -.42, -.35)], .08, mat(p['cheveux'], .5)) for s in (-1, 1)]
    if p.get('bandeau'): crane(mat(p['bandeau'], .7, bump=.1), 1.1, lambda x, y, z: abs(z - .66 + .18 * (y + .5)) < .07, .05)
TROUPE = {
 'linh': dict(peau='#f6c39c', ombre='#d98f70', iris='#5a3420', cheveux='#1d1a22', coupe='queue', fille=1, ruban='#f0506a'),
 'omar': dict(peau='#a0683f', ombre='#744630', iris='#3a2014', cheveux='#17120f', coupe='boucles', joue='#c0604a', levre='#8a4a40', bandeau='#f04a3a'),
 'tom': dict(peau='#fbd0b0', ombre='#e09a7c', iris='#3a8a5a', cheveux='#c8622a', coupe='epis', taches=1),
 'aya': dict(peau='#8a563a', ombre='#64382a', iris='#2e1a12', cheveux='#141013', coupe='macarons', fille=1, joue='#b0503f', levre='#9a4a48', ruban='#ffd24a'),
 'minh': dict(peau='#f0b88c', ombre='#cf8a64', iris='#4a2a18', cheveux='#201b20', coupe='court'),
 'lea': dict(peau='#fbd3b8', ombre='#e2a088', iris='#4a7ab8', cheveux='#6a3a1e', coupe='chignon', fille=1, ruban='#c86ae8'),
}
TROUPE['linh-bain'] = dict(TROUPE['linh'], coupe='bonnet', ruban='#ffcf3a', sourcil='#1d1a22'); TROUPE['tom-bain'] = dict(TROUPE['tom'], coupe='bonnet', ruban='#e8483a', sourcil='#a8501e'); TROUPE['aya-bain'] = dict(TROUPE['aya'], coupe='bonnet', ruban='#3ac878', sourcil='#141013'); TROUPE['omar-bain'] = dict(TROUPE['omar'], coupe='bonnet', ruban='#a05ae8', sourcil='#17120f', bandeau=None)
TROUPE['minh-ski'] = dict(TROUPE['minh'], coupe='casque', ruban='#e8483a')
TROUPE['minh-ninja'] = dict(TROUPE['minh'], bandeau='#e8403a')
for _k in TROUPE: TROUPE[_k].setdefault('sourcil', TROUPE[_k]['cheveux'])

def tete(q, h, dx):
    def f(): visage(TROUPE[q], h); coiffure(TROUPE[q])
    bpy.context.view_layer.update(); g = groupe(f); bpy.context.view_layer.update(); M = Matrix.Translation((dx, 0, 0)) @ Matrix.Rotation(math.radians(5), 4, 'X') @ Matrix.Rotation(math.radians(34), 4, 'Z')
    for o in g: o.matrix_world = M @ o.matrix_world

# ---- pièces de corps : articulation A en haut (z = 1), B en bas (z = 0), argile blanche
C = lambda: mat('#f2f2f2', .55, coat=.12)
def tube(x, prof, m, ep=1): return setattr(tour(x, 0, 0, prof, m, 40), 'scale', (1, ep, 1))
def boule(r, z, n=5, haut=True): return [(r * math.sin(a), z + r * math.cos(a) * (1 if haut else -1)) for a in [i * math.pi / 2 / n for i in range(n + 1)]]
def membre(x, ra, rm, rb, m, tm=.35): tube(x, boule(ra, 1)[:-1] + [(ra, 1), (rm, 1 - tm), ((rm + rb) / 2 * .97, .32), (rb, 0)] + boule(rb, 0, haut=False)[::-1][1:], m)
def p_bras(x): membre(x, .145, .15, .115, C())
def p_avant(x): membre(x, .12, .135, .085, C(), .28); bille(x, -.0, -.1, 1, C(), (.125, .1, .14)); [bille(x + .055, -.07 + i * .045, -.16 + abs(i - 1.5) * .012, 1, C(), (.06, .032, .055)) for i in range(4)]; bille(x + .1, -.05, -.04, 1, C(), (.045, .045, .08), (0, .5, 0))
def p_ouverte(x): membre(x, .12, .135, .085, C(), .28); bille(x, 0, -.1, 1, C(), (.12, .06, .13)); [barre4(x + a * .07, -.14, x + a * .13, -.3 + abs(a) * .03, .032) for a in (-1.2, -.4, .4, 1.2)]; barre4(x + .09, -.06, x + .2, -.14, .035)
def barre4(x0, z0, x1, z1, r): a, b = Vector((x0, 0, z0)), Vector((x1, 0, z1)); v = b - a; pose(objet(lambda q: bmesh.ops.create_cone(q, cap_ends=True, segments=14, radius1=r, radius2=r * .9, depth=v.length), (a + b) / 2, v.to_track_quat('Z', 'Y').to_euler()), C()); bille(x1, 0, z1, r * .92, C()); bille(x0, 0, z0, r, C())
def p_manche(x): tube(x, boule(.19, .98)[:-1] + [(.19, .95), (.2, .7), (.215, .46), (.2, .445), (.13, .46)], C())
def p_cuisse(x): membre(x, .2, .195, .135, C(), .3)
def p_jambe(x): membre(x, .135, .155, .085, C(), .28)
def p_short(x): tube(x, boule(.235, .98)[:-1] + [(.235, .95), (.25, .65), (.275, .3), (.262, .28), (.15, .3)], C())
def p_pied(x):                                            # chaussure de profil, pointe à droite ; cheville en (x, .62)
    m = C(); s = mat('#ffffff', .5); bille(x + .02, 0, .5, 1, m, (.2, .17, .22)); bille(x + .26, 0, .4, 1, m, (.3, .16, .16)); bille(x + .43, 0, .37, 1, m, (.17, .15, .12)); bloc(x + .19, 0, .27, .78, .3, .1, s, .05); tube(x, [(.13, .66), (.15, .7), (.14, .56)], m); [barre4b(x + .12 + i * .09, .57 - i * .03) for i in range(3)]
def barre4b(x, z): fil([(x - .05, -.17, z - .03), (x, -.15, z + .03), (x + .02, 0, z + .06)], .017, mat('#ffffff', .5))
def p_patin(x): m = C(); bille(x + .02, 0, .52, 1, m, (.19, .16, .24)); bille(x + .24, 0, .42, 1, m, (.27, .15, .15)); tube(x, [(.14, .78), (.16, .82), (.15, .6)], m); bloc(x + .14, 0, .27, .6, .2, .07, mat('#3a2a28', .5), .02); [bloc(x + a, 0, .19, .06, .04, .12, mat('#c8d0dc', .2, .9), .01) for a in (-.06, .32)]; bloc(x + .16, 0, .11, .82, .035, .06, mat('#dfe6f0', .15, 1), .015)
def p_torse(x): tube(x, [(0, 1.16), (.11, 1.15), (.13, 1.08), (.24, 1.05), (.335, .95), (.345, .8), (.31, .5), (.27, .25), (.28, .05), (.27, -.06), (.15, -.12), (0, -.13)], C(), .7); tore(x, 0, 1.115, .125, .028, C())
def p_torsef(x): tube(x, [(0, 1.16), (.1, 1.15), (.12, 1.08), (.2, 1.05), (.285, .95), (.3, .8), (.235, .42), (.25, .15), (.28, 0), (.24, -.08), (0, -.13)], C(), .7); tore(x, 0, 1.115, .115, .024, C())
def p_bassin(x): tube(x, [(0, .72), (.27, .7), (.285, .62), (.3, .45), (.31, .3), (.24, .18), (0, .12)], C(), .75)
def p_jupe(x):                                            # jupe évasée à plis
    vs, n = [], 96
    for j in range(9):
        for i in range(n): u = j / 8; a = i * math.tau / n; r = .24 + .36 * u ** 1.2 + .045 * u * math.sin(a * 12); vs.append((x + r * math.cos(a), r * .7 * math.sin(a), .95 - .55 * u))
    me = bpy.data.meshes.new('j'); me.from_pydata(vs, [], [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(8) for i in range(n)]); o = bpy.data.objects.new('j', me); COL.objects.link(o); o.modifiers.new('s', 'SOLIDIFY').thickness = .02; pose(o, C())
def p_masque(x):                                          # masque d'escrime : grille translucide et bavette
    bille(x, 0, .55, 1, mat('#1a1d26', .4, .5, alpha=.42), (.4, .36, .43)); [fil([(x + .41 * math.sin(a) * math.cos(b), -.37 * math.cos(a) * math.cos(b), .55 + .44 * math.sin(b)) for b in [i * .3 - 1.35 for i in range(10)]], .006, mat('#aab2c0', .3, .9)) for a in [i * .3 - 1.2 for i in range(9)]]; [fil([(x + .41 * math.sin(a) * math.cos(b), -.37 * math.cos(a) * math.cos(b), .55 + .44 * math.sin(b)) for a in [i * .3 - 1.35 for i in range(10)]], .006, mat('#aab2c0', .3, .9)) for b in [i * .26 - .9 for i in range(8)]]; tore(x, .02, .55, .42, .05, C(), (math.pi / 2, 0, 0)); bille(x, -.05, .14, 1, C(), (.27, .26, .13))
CORPS = [p_bras, p_avant, p_ouverte, p_manche, p_cuisse, p_jambe, p_short, p_pied, p_patin, p_torse, p_torsef, p_bassin, p_jupe, p_masque]

def lum(p, vers, t, w, c): l = bpy.data.lights.new('a', 'AREA'); l.energy = w; l.color = rgb(c)[:3]; l.size = t; o = bpy.data.objects.new('a', l); o.location = p; o.rotation_euler = (Vector(vers) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); COL.objects.link(o)
def soleil(d, w, c, a): l = bpy.data.lights.new('s', 'SUN'); l.energy = w; l.color = rgb(c)[:3]; l.angle = a; o = bpy.data.objects.new('s', l); o.rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler(); COL.objects.link(o)
os.makedirs(OUT, exist_ok=True)
for job in JOBS:
    t0 = time.time(); raz(); cam = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', cam); COL.objects.link(o); cam.type = 'ORTHO'; o.rotation_euler = (math.pi / 2, 0, 0); S.camera = o
    soleil((.55, .75, -.8), 2.6, '#fff0dc', .5); soleil((-.9, .35, -.15), .9, '#b8ccff', .8); soleil((.1, .9, -.35), 1.5, '#ffe0c0', .4); w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = rgb('#dfe6ff'); w.node_tree.nodes['Background'].inputs[1].default_value = .55
    r = S.render; r.engine = 'CYCLES'; c = S.cycles; c.device = 'CPU'; c.samples = SPP; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 4; c.transparent_max_bounces = 8; c.caustics_reflective = c.caustics_refractive = False
    if job == 'corps': n = len(CORPS); P = 1.6; [f(i * P) for i, f in enumerate(CORPS)]; o.location = ((n - 1) * P / 2, -20, .45); L, HT = n * P, 1.6 * 1.25; r.resolution_x, r.resolution_y = n * PX, int(PX * 1.25)      # case 1,6 x 2,0 ; centre z = .45
    else: noms = HUMEURS; P = 3.4; [tete(job, h, i * P) for i, h in enumerate(noms)]; o.location = ((len(noms) - 1) * P / 2, -20, .18); L = len(noms) * P; r.resolution_x, r.resolution_y = len(noms) * PX, PX
    cam.ortho_scale = L; r.resolution_percentage = 100; r.film_transparent = True; S.view_settings.view_transform = 'Khronos PBR Neutral'; S.view_settings.look = 'None'; S.view_settings.exposure = -.6 if job == 'corps' else -.25
    r.image_settings.file_format = 'WEBP'; r.image_settings.color_mode = 'RGBA'; r.image_settings.quality = 90; r.threads_mode = 'FIXED'; r.threads = 4; r.filepath = os.path.join(OUT, job + '.webp'); bpy.ops.render.render(write_still=True); print('FAIT', job, round(time.time() - t0), 's', flush=True)
