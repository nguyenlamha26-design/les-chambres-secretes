# Salon de manucure en 3D (Blender 4.5) : main vue de dessus, ongles exactement elliptiques, reflets du vernis à part.
# blender -b --factory-startup -t 4 -P ongles3d.py -- <dossier absolu> <echelle> <echantillons> <travaux séparés par des virgules>
# travaux : main:0..3 (teints)  mat (ombres du vernis)  brillant (reflets du vernis)  flacons  pinceaux  outils
import os, sys
_ici = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(_ici, 'restaurant3d.py'), encoding='utf8').read().split('\nJEUX = {')[0])
H = .95
OR = lambda: mat('#e0aa48', .28, 1)
P = lambda u, v, z=0: Vector(((u - .5) * 10, (H / 2 - v) * 10, z))     # u, v : fractions de la largeur du jeu
TEINTS = ['#f3c3a4', '#8a4f34', '#d99a70', '#f7cfb8']
# doigt : base (u,v), bout, rayons base/bout ; mêmes valeurs dans arcade8.js (DOIGTS)
DOIGTS = [((.212, .712), (.098, .500), .56, .53), ((.338, .605), (.252, .232), .535, .485), ((.458, .570), (.446, .135), .55, .495), ((.578, .592), (.640, .190), .535, .48), ((.688, .655), (.808, .352), .485, .435)]
def ongle(i):   # centre, demi-axes, direction (unités Blender)
    a, b, r0, r1 = DOIGTS[i]; A, B = P(*a), P(*b); d = (B - A).normalized(); return B - d * r1 * .82, r1 * .80, r1 * 1.26, d, r1
LEVE = .16
def main(teinte):
    b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=2, radius=1); b.verts.index_update(); ico = [v.co.copy() for v in b.verts]; faces = [[v.index for v in f.verts] for f in b.faces]; b.free(); vs, fs = [], []
    def boule(p, r): n = len(vs); vs.extend((p.x + v.x * r, p.y + v.y * r, p.z + v.z * r) for v in ico); fs.extend([a + n for a in f] for f in faces)
    def suite(p, q, r0, r1, bosses=()):
        n = max(3, int((q - p).length / (min(r0, r1) * .22)))
        for i in range(n + 1):
            f = i / n; r = r0 + (r1 - r0) * f
            for c, h in bosses: r *= 1 + h * math.exp(-((f - c) / .07) ** 2)
            boule(p.lerp(q, f), r)
    poignet = [(.395, 1.02), (.455, 1.02), (.515, 1.02), (.565, 1.02)]
    for i, (a, bt, r0, r1) in enumerate(DOIGTS):
        A, B = P(*a), P(*bt); d = (B - A).normalized(); fin = B - d * r1
        A.z = LEVE + (.80 if i else .72); fin.z = LEVE + r1
        suite(A, fin, r0, r1, ((.40, .045), (.72, .03)) if i else ((.45, .05),))
        if i:
            w = P(*poignet[i - 1], LEVE + .80); boule(A + Vector((0, 0, .03)), r0 * 1.10); suite(A, w, r0 * 1.10, .74); suite(w, w + Vector((0, -2, 0)), .74, .74)
        else: suite(A, P(.385, .945, LEVE + .74), .60, .80)
        # bourrelet de peau autour de l'ongle
        c, rx, ry, d, r = ongle(i); s = Vector((d.y, -d.x, 0))
        for k in range(41):
            t = math.pi * (1.0 + (k - 20) / 40 * .72) + math.pi / 2; lx, ly = math.cos(t) * rx * 1.02, math.sin(t) * ry * 1.07
            p = c + s * lx + d * ly; p.z = LEVE + r + math.sqrt(max(.02, (r * 1.0) ** 2 - lx * lx)) - .05; boule(p, .07)
    for i in range(1, 4):   # comble le dos de la main entre les os
        (a, _, r0, _), (c, _, r1, _) = DOIGTS[i], DOIGTS[i + 1]; A = P((a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + .045, LEVE + .80); w = P((poignet[i - 1][0] + poignet[i][0]) / 2, 1.02, LEVE + .80); suite(A.lerp(w, .10), w, .56, .74)
    suite(P(.30, .80, LEVE + .62), P(.36, .72, LEVE + .66), .50, .50)
    me = bpy.data.meshes.new('main'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('main', me); COL.objects.link(o)
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .045; m = o.modifiers.new('s', 'SMOOTH'); m.factor = .5; m.iterations = 24
    bpy.context.view_layer.update(); g = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); fig = bpy.data.meshes.new_from_object(g); bpy.data.objects.remove(o); o = bpy.data.objects.new('main', fig); COL.objects.link(o)
    pe = mat(teinte, .42, sub=.22, coat=.12); pe.node_tree.nodes['Principled BSDF'].inputs['Subsurface Radius'].default_value = (1.0, .32, .18); pe.node_tree.nodes['Principled BSDF'].inputs['Subsurface Scale'].default_value = .16
    return pose(o, pe)
def ongles(m):   # contour elliptique exact vu de dessus, bombé dans la largeur
    r = []
    for i in range(5):
        c, rx, ry, d, R = ongle(i); s = Vector((d.y, -d.x, 0)); vs, fs, co = [], [], []; NR, NA = 14, 64
        for j in range(NR + 1):
            q = j / NR
            for k in range(NA if j else 1):
                a = k * math.tau / NA; lx, ly = q * math.cos(a), q * math.sin(a); p = c + s * lx * rx + d * ly * ry
                p.z = LEVE + R + math.sqrt((R * 1.06) ** 2 - (lx * rx) ** 2) + .035 - .10 * max(0, ly) ** 2 - .035 * max(0, q - .85) / .15; vs.append(p); co.append((lx, ly))
        for k in range(NA): fs.append((0, 1 + k, 1 + (k + 1) % NA))
        for j in range(1, NR):
            for k in range(NA): x0, x1 = 1 + (j - 1) * NA + k, 1 + (j - 1) * NA + (k + 1) % NA; fs.append((x0, x0 + NA, x1 + NA, x1))
        me = bpy.data.meshes.new('ongle'); me.from_pydata(vs, [], fs); ca = me.color_attributes.new('c', 'FLOAT_COLOR', 'POINT')
        for k, (lx, ly) in enumerate(co):
            blanc = max(0, min(1, (ly + .10 * lx * lx - .66) / .07)); lune = max(0, min(1, (-.62 - ly + .25 * lx * lx) / .12)) * .55; f = max(blanc, lune); A1, B1 = rgb('#eeb0ae'), rgb('#fff4ef'); ca.data[k].color = [A1[z] + (B1[z] - A1[z]) * f for z in range(4)]
        o = bpy.data.objects.new('ongle', me); COL.objects.link(o); r.append(pose(o, m))
    return r
def nu():
    m = mat('#f0b8b6', .16, coat=.8); n = m.node_tree; a = n.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'c'; n.links.new(a.outputs[0], n.nodes['Principled BSDF'].inputs['Base Color']); return m
def flacon(x, y, z, c, e=1, couche=None):   # flacon arrondi, bouchon noir ; couche : angle s'il est posé à plat
    V = bpy.data.objects.new('f', None); COL.objects.link(V); g = groupe(lambda: (
        tour(0, 0, 0, [(0, 0), (.40, 0), (.50, .05), (.53, .2), (.52, .62), (.42, .80), (.22, .88), (.20, .96), (0, .96)], mat(c, .08, coat=1)),
        tour(0, 0, 0, [(.21, .93), (.25, .95), (.24, 1.05), (.20, 1.85), (.17, 1.92), (0, 1.93)], mat('#1d1822', .22, coat=.8)), tore(0, 0, .97, .225, .035, OR())))
    for o in g: o.parent = V
    V.location = (x, y, z); V.scale = (e, e, e)
    if couche is not None: V.rotation_euler = (math.pi / 2, 0, couche); V.location.z = z + .53 * e
def fleur(x, y, z, c, e=1, coeur='#ffd257'):
    for k in range(5): a = k * math.tau / 5 + x; bille(x + math.cos(a) * .3 * e, y + math.sin(a) * .3 * e, z + .06 * e, .27 * e, mat(c, .45, sub=.15), (1, .78, .28), (0, -.25, a))
    bille(x, y, z + .13 * e, .14 * e, mat(coeur, .4), (1, 1, .7))
def etoile(x, y, z, r, m, ep=.14, n=5):
    vs = []; [vs.append((math.sin(k * math.pi / n) * (r if k % 2 == 0 else r * .52), math.cos(k * math.pi / n) * (r if k % 2 == 0 else r * .52), 0)) for k in range(2 * n)]
    return plaque(x, y, z, vs, m, ep)
def coeur(x, y, z, r, m, ep=.14): return plaque(x, y, z, [(r * .062 * 16 * math.sin(t) ** 3, r * .062 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t) + 2), 0) for t in [(k + .5) * math.tau / 44 for k in range(44)]], m, ep)
def plaque(x, y, z, vs, m, ep):   # forme plate gonflée
    c = bpy.data.curves.new('p', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = ep * .35; c.bevel_depth = ep * .6; c.bevel_resolution = 5; s = c.splines.new('POLY'); s.points.add(len(vs) - 1); s.use_cyclic_u = True
    for p, q in zip(s.points, vs): p.co = (*q, 1)
    o = bpy.data.objects.new('p', c); o.location = (x, y, z); COL.objects.link(o); o.data.materials.append(m); CUR.append(o); return o
def decor():
    # satin lilas à plis souples
    n = 150; vs = []; fs = []
    for j in range(n + 1):
        for i in range(n + 1):
            x, y = (i / n - .5) * 13, (j / n - .5) * 13; q = x * .8 + y * .45 + math.sin(y * .7) * .5; creux = min(1, max(0, (math.hypot(x * .75, y + 1.2) - 2.2) / 3)); vs.append((x, y, -.22 + creux * (.20 * math.sin(q * 1.9 + math.sin(x * .6 + 1) * 1.3) + .06 * math.sin(q * 4.3 + y)) - .02))
    for j in range(n):
        for i in range(n): a = j * (n + 1) + i; fs.append((a, a + 1, a + n + 2, a + n + 1))
    me = bpy.data.meshes.new('satin'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('satin', me); COL.objects.link(o); m = mat('#9a5fd0', .34, coat=.15); m.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value = .5; pose(o, m)
    # serviette éponge rose sous le poignet
    bloc(*P(.49, .97, -.02), 6.4, 2.9, .30, mat('#ffd3e2', .95, bump=.6, ech=1.4), .13, 0, 5); bloc(*P(.49, .845, .02), 6.42, .16, .30, mat('#ff9cc2', .9, bump=.5), .06)
    flacon(*P(.085, .235, -.02), '#ff3a6a', .92, .35); flacon(*P(.155, .085, -.02), '#b07ae8', .82, 1.25)
    p = P(.895, .125); tour(p.x, p.y, -.05, [(0, .05), (.62, .05), (.95, .22), (1.02, .42), (.97, .43), (.88, .26), (.58, .12), (0, .10)], mat('#fff6f2', .2, coat=.8))
    random.seed(8); cs = ['#ff8ac0', '#ffe07a', '#9ad8ff', '#ffffff', '#c9a0ff']
    for k in range(46): a = random.random() * math.tau; q = random.random() ** .5 * .70; bille(p.x + math.cos(a) * q, p.y + math.sin(a) * q, .14 + random.random() * .16 + q * .1, .085 + random.random() * .05, mat(cs[k % 5], .08, .35, coat=1))
    fleur(*P(.915, .60, .02), '#ff8fbe', 1.25); fleur(*P(.965, .715, .0), '#fff1f6', .95); fleur(*P(.045, .80, .0), '#ffb3d4', 1.1); fleur(*P(.63, .035, .0), '#fff1f6', .7)
    for u, v in ((.33, .06), (.55, .05), (.75, .10), (.04, .42), (.955, .33), (.93, .86), (.055, .64), (.16, .40)): q = P(u, v); bille(q.x, q.y, .03, .10, mat('#fff3ea', .12, coat=1))
    for u, v, c in ((.36, .115, '#ffd257'), (.755, .045, '#ff8ac0'), (.87, .44, '#ffd257'), (.10, .905, '#ffd257')): etoile(*P(u, v, .08), .17, mat(c, .22, .7), .09)
def bijoux(ma):
    a, b, r0, r1 = DOIGTS[3]; A, B = P(*a), P(*b); d = (B - A).normalized(); f = .25; c = A.lerp(B, f); r = r0 * 1.03; c.z = LEVE + .80 + (r1 - .80) * f * 1.05
    t = tore(c.x, c.y, c.z, r + .02, .055, OR(), (math.pi / 2, 0, math.atan2(d.y, d.x) + math.pi / 2)); bille(c.x, c.y, c.z + r + .07, .15, mat('#ff5fb0', .04, .1, coat=1), (1, 1, .7))
    for k in range(10): q = k * math.tau / 10; bille(c.x + math.cos(q) * .18, c.y + math.sin(q) * .18, c.z + r + .05, .042, mat('#ffffff', .05, .3, coat=1))
    bpy.context.view_layer.update(); 
    for k in range(27):
        f = (k - 13) / 13; u = .48 + f * .175; v = .905 - .022 * (1 - f * f); p = P(u, v, 5); ok, loc, *_ = ma.ray_cast(p, Vector((0, 0, -1)))
        if ok and loc.z > .5: bille(loc.x, loc.y, loc.z + .05, .10 if k % 3 else .125, mat('#fff3ea', .12, coat=1) if k % 3 else OR())
def lumiere(x, y, z, t, p, c, vers=(0, 0, 0), t2=None):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = p; l.color = rgb(c)[:3]; l.size = t
    if t2: l.shape = 'RECTANGLE'; l.size_y = t2
    o = bpy.data.objects.new('l', l); o.location = (x, y, z); o.rotation_euler = (Vector(vers) - Vector((x, y, z))).to_track_quat('-Z', 'Y').to_euler(); COL.objects.link(o); return o
def rendu(nom, w, h, larg, alpha=False, haut=True):
    S.render.engine = 'CYCLES'; c = S.cycles; c.samples = SPP; c.use_denoising = True; c.max_bounces = 6; c.use_adaptive_sampling = True; S.render.film_transparent = alpha
    S.view_settings.view_transform = 'Standard'; S.view_settings.look = 'None'
    k = bpy.data.cameras.new('c'); k.type = 'ORTHO'; k.ortho_scale = larg; o = bpy.data.objects.new('c', k); COL.objects.link(o); S.camera = o
    if haut: o.location = (0, 0, 20)
    else: o.location = (0, -20, 0); o.rotation_euler = (math.pi / 2, 0, 0)
    S.render.resolution_x, S.render.resolution_y = int(w * ECH), int(h * ECH); S.render.resolution_percentage = 100; i = S.render.image_settings; i.file_format = 'WEBP'; i.quality = 90; i.color_mode = 'RGBA' if alpha else 'RGB'
    S.render.filepath = os.path.join(OUT, nom + '.webp'); bpy.ops.render.render(write_still=True); print('FAIT', nom, flush=True)
def monde(c, f):
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = rgb(c); b.inputs[1].default_value = f
def eclairer():
    monde('#e9d8ff', .42); lumiere(-5, 5, 8, 3.2, 520, '#fff1e2', t2=6); lumiere(6, 2, 7, 3, 210, '#ffc4e6', t2=5); lumiere(0, -7, 7, 5, 130, '#ffffff')
CT = ['#ff3a6a', '#ff8ac0', '#b07ae8', '#4a9ae8', '#3ac08a', '#ffb02a', '#e8e8f0', '#2a2030']   # NCOL dans arcade8.js
for j in JOBS:
    raz(); q = j.split(':')
    if q[0] == 'main': decor(); ma = main(TEINTS[int(q[1])]); ongles(nu()); bijoux(ma); eclairer(); rendu('main' + q[1], 1100, 1045, 10)
    elif q[0] in ('mat', 'brillant'):
        ma = main(TEINTS[0]); ma.is_holdout = True; m = mat('#ffffff', .9) if q[0] == 'mat' else mat('#000000', .10, coat=1)
        if q[0] == 'mat': m.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0
        ongles(m); eclairer(); rendu('vernis-' + q[0], 1100, 1045, 10, True)
    elif q[0] == 'flacons':   # 8 flacons côte à côte
        for k, c in enumerate(CT): flacon((k - 3.5) * 1.3, 0, -.98, c)
        monde('#f4e8ff', .6); lumiere(-7, -7, 6, 4, 700, '#ffffff'); lumiere(8, -6, 3, 3, 260, '#ffd0ea'); rendu('flacons', 8 * 104, 168, 10.4, True, False)
    elif q[0] == 'pinceaux':  # 8 pinceaux, pointe en bas
        for k, c in enumerate(CT):
            x = (k - 3.5) * 1.3; tour(x, 0, 0, [(0, 2.05), (.21, 2.03), (.25, 1.95), (.29, .62), (.27, .50), (.10, .48), (0, .48)], mat('#1d1822', .22, coat=.8)); tore(x, 0, .55, .27, .035, OR()); cyl(x, 0, .10, .07, .8, mat('#d9d4e0', .3, .6)); o = tour(x, 0, 0, [(.08, -.12), (.17, -.35), (.24, -.75), (.23, -1.05), (.13, -1.32), (0, -1.40)], mat(c, .10, coat=1)); o.scale = (1, .55, 1)
        monde('#f4e8ff', .6); lumiere(-7, -7, 6, 4, 700, '#ffffff'); lumiere(8, -6, 3, 3, 260, '#ffd0ea'); rendu('pinceaux', 8 * 104, 304, 10.4, True, False)
    elif q[0] == 'outils':    # étoile, cœur, fleur, papillon, coton, dissolvant couché
        e = lambda k: (k - 2.5) * 2.0
        etoile(e(0), 0, 0, .62, mat('#ffc62e', .16, .25, coat=1), .22); coeur(e(1), 0, 0, .66, mat('#ff2f5e', .12, coat=1), .24)
        for k in range(5): a = k * math.tau / 5 + math.pi / 2; bille(e(2) + math.cos(a) * .42, math.sin(a) * .42, 0, .36, mat('#ff9cc8', .3, coat=.6), (1, .86, .45), (0, -.2, a))
        bille(e(2), 0, .16, .20, mat('#ffd84a', .25, coat=.6), (1, 1, .7))
        for s in (-1, 1): bille(e(3) + s * .38, .24, .08, .42, mat('#5a8cff', .16, .15, coat=1), (1, .82, .25), (0, -s * .3, s * .55)); bille(e(3) + s * .30, -.36, .06, .30, mat('#a56bff', .16, .15, coat=1), (1, .9, .28), (0, -s * .3, -s * .5)); bille(e(3) + s * .42, .28, .20, .13, mat('#ffe27a', .3), (1, 1, .3)); fil([(e(3) + s * .03, .42, .2), (e(3) + s * .12, .66, .25), (e(3) + s * .24, .76, .2)], .025, mat('#3a2450', .4))
        bille(e(3), 0, .16, .11, mat('#3a2450', .3, coat=.6), (.9, 4.2, 1))
        bille(e(4), 0, 0, .72, mat('#ffffff', .95, bump=.9, sub=.3), (1, 1, .6))
        V = bpy.data.objects.new('d', None); COL.objects.link(V); g = groupe(lambda: (tour(0, 0, 0, [(0, -.85), (.42, -.85), (.48, -.78), (.48, .25), (.38, .42), (.20, .50), (0, .50)], mat('#ffd9ea', .12, coat=1)), cyl(0, 0, .66, .22, .32, mat('#ff6aa8', .3, coat=.6)), cyl(0, 0, -.28, .487, .55, mat('#ffffff', .4), bev=0)))
        for o in g: o.parent = V
        V.rotation_euler = (-math.pi / 2, 0, 0); V.location = (e(5), 0, 0); coeur(e(5), -.28, .47, .2, mat('#ff4a8a', .3), .05)
        monde('#f4e8ff', .6); lumiere(-5, 5, 8, 4, 700, '#ffffff'); lumiere(7, 1, 6, 3, 240, '#ffd0ea'); rendu('outils', 6 * 160, 160, 12, True)
