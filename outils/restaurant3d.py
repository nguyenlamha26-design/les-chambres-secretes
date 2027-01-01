# Décors 3D des restaurants (Blender 4.5) : une salle commune, une ambiance par restaurant, des calques découpés.
# blender -b --factory-startup -t 3 -P restaurant3d.py -- <dossier> <echelle> <echantillons> <travaux séparés par des virgules>
# travaux : bg:<jeu>  masque:<jeu>  comptoir:<jeu>  table1  table2  porte0..porte4  d:<meuble>  cuisine:acier  cuisine:bois  mcuisine
import bpy, bmesh, sys, math, json, os, random
from mathutils import Vector
A = sys.argv[sys.argv.index('--') + 1:]; OUT, ECH, SPP, JOBS = A[0], float(A[1]), int(A[2]), A[3].split(',')
F, HOR, OEIL, MUR = 1256.0, 197.0, 2.16, 9.95   # focale en pixels, horizon, hauteur de l'œil, distance du mur
X = lambda px, d: (px - 640) * d / F
Z = lambda py, d: OEIL - (py - HOR) * d / F
def rgb(h, k=1):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) * k for x in c) + (1,)
S = None; COL = None
def raz():
    global S, COL
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; COL = S.collection; MATS.clear()
MATS = {}
def mat(c, r=.5, metal=0, emi=0, trans=0, bump=0, sub=0, coat=0, bois=None, ech=1, alpha=1):
    k = (c, r, metal, emi, trans, bump, sub, coat, bois, ech, alpha)
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new('m'); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = rgb(c); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = metal
    b.inputs['Transmission Weight'].default_value = trans; b.inputs['Coat Weight'].default_value = coat; b.inputs['Alpha'].default_value = alpha
    if sub: b.inputs['Subsurface Weight'].default_value = sub; b.inputs['Subsurface Scale'].default_value = .05
    if emi: b.inputs['Emission Color'].default_value = rgb(c); b.inputs['Emission Strength'].default_value = emi
    if bois or bump:
        tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); l.new(tc.outputs['Object'], mp.inputs[0]); ns = n.new('ShaderNodeTexNoise')
        mp.inputs['Scale'].default_value = {'x': (1.2, 14, 14), 'z': (14, 14, 1.2), 'y': (14, 1.2, 14), None: (1, 1, 1)}[bois]
        ns.inputs['Scale'].default_value = (1.6 if bois else 22) * ech; ns.inputs['Detail'].default_value = 5; l.new(mp.outputs[0], ns.inputs['Vector'])
        if bois:
            cr = n.new('ShaderNodeValToRGB'); a = rgb(c, .62); z = rgb(c, 1.22); cr.color_ramp.elements[0].color = a; cr.color_ramp.elements[0].position = .3; cr.color_ramp.elements[1].color = z; cr.color_ramp.elements[1].position = .72
            l.new(ns.outputs['Fac'], cr.inputs[0]); l.new(cr.outputs[0], b.inputs['Base Color'])
        bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump or .12; bp.inputs['Distance'].default_value = .02; l.new(ns.outputs['Fac'], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    MATS[k] = m; return m
CUR = []     # objets du groupe en cours
def pose(o, m, lisse=True):
    if m: o.data.materials.clear(); o.data.materials.append(m)
    if lisse and o.type == 'MESH':
        for p in o.data.polygons: p.use_smooth = True
    CUR.append(o); return o
def objet(faire, loc, rot=(0, 0, 0)):   # création directe, sans opérateur (beaucoup plus rapide)
    b = bmesh.new(); faire(b); me = bpy.data.meshes.new('o'); b.to_mesh(me); b.free(); o = bpy.data.objects.new('o', me); o.location = loc; o.rotation_euler = rot; COL.objects.link(o); return o
def bloc(x, y, z, sx, sy, sz, m, bev=.03, rot=0, seg=3):   # centre, tailles ; arêtes arrondies
    def f(b): bmesh.ops.create_cube(b, size=1); bmesh.ops.scale(b, vec=(sx, sy, sz), verts=b.verts)
    o = objet(f, (x, y, z), (0, 0, rot))
    if bev:
        b = o.modifiers.new('b', 'BEVEL'); b.width = min(bev, .49 * min(sx, sy, sz)); b.segments = seg; b.limit_method = 'NONE'; b.harden_normals = True
    return pose(o, m, bool(bev))
def cyl(x, y, z, r, h, m, r2=None, bev=.01, rot=(0, 0, 0), v=40):
    o = objet(lambda b: bmesh.ops.create_cone(b, cap_ends=True, segments=v, radius1=r, radius2=r if r2 is None else r2, depth=h), (x, y, z), rot)
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = min(bev, h * .45, r * .45); b.segments = 3; b.angle_limit = .6; b.harden_normals = True
    return pose(o, m)
def bille(x, y, z, r, m, e=(1, 1, 1), rot=(0, 0, 0)):
    o = objet(lambda b: bmesh.ops.create_uvsphere(b, u_segments=32, v_segments=18, radius=r), (x, y, z), rot); o.scale = e; return pose(o, m)
def tore(x, y, z, R, r, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=48, minor_segments=12, location=(x, y, z), rotation=rot); return pose(bpy.context.object, m)
def tour(x, y, z, prof, m, v=48):   # objet tourné : profil [(rayon, hauteur)…]
    vs, fs = [], []
    for r, h in prof:
        for i in range(v): a = i * math.tau / v; vs.append((r * math.cos(a), r * math.sin(a), h))
    for j in range(len(prof) - 1):
        for i in range(v): fs.append((j * v + i, j * v + (i + 1) % v, (j + 1) * v + (i + 1) % v, (j + 1) * v + i))
    me = bpy.data.meshes.new('t'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('t', me); o.location = (x, y, z); COL.objects.link(o); s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 1; return pose(o, m)
def fil(pts, r, m, cyc=False):
    c = bpy.data.curves.new('f', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 4; s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1)
    for p, q in zip(s.bezier_points, pts): p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'
    s.use_cyclic_u = cyc; o = bpy.data.objects.new('f', c); COL.objects.link(o); o.data.materials.append(m); CUR.append(o); return o
def texte(t, x, y, z, h, m, larg=None, ep=.02):
    c = bpy.data.curves.new('tx', 'FONT'); c.body = t; c.size = h; c.extrude = ep; c.bevel_depth = .006; c.bevel_resolution = 2; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.font = bpy.data.fonts.load('C:/Windows/Fonts/seguibl.ttf', check_existing=True)
    o = bpy.data.objects.new('tx', c); o.location = (x, y, z); o.rotation_euler = (math.pi / 2, 0, 0); COL.objects.link(o); o.data.materials.append(m); bpy.context.view_layer.update()
    if larg and o.dimensions.x > larg: o.scale = [larg / o.dimensions.x] * 3
    CUR.append(o); return o
def feuille(x, y, z, L, la, az, pli, m, montee=1.0):   # feuille courbée qui part de (x, y, z)
    vs, fs = [], []; n = 10; dx, dy = math.cos(az), math.sin(az)
    for i in range(n + 1):
        f = i / n; w = la * math.sin(math.pi * min(1, f * .92 + .06)) ** .8; d = L * f * (.45 + pli * f * .6); h = L * (f * montee - pli * f * f * .9)
        for s, k in ((-1, .18), (0, 0), (1, .18)): vs.append((d * dx - s * w * dy, d * dy + s * w * dx, h + k * w))
    for i in range(n):
        for s in (0, 1): a = i * 3 + s; fs.append((a, a + 1, a + 4, a + 3))
    me = bpy.data.meshes.new('fe'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('fe', me); o.location = (x, y, z); COL.objects.link(o)
    s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .006; s = o.modifiers.new('u', 'SUBSURF'); s.levels = s.render_levels = 1; return pose(o, m)
def groupe(f, *a):   # construit et renvoie la liste des objets créés
    global CUR
    g, CUR = CUR, []; f(*a); r, CUR = CUR, g; return r

JEUX = {
 'quanpho':  dict(t='QUÁN PHỞ', lam='#6b3a1f', sol='carreau', s=('#c9764f', '#b5623f'), c='#8a4a26', plan='#d9a866'),
 'banhxeo':  dict(t='BÁNH XÈO', lam='#5b7a3a', sol='plancher', s=('#c08a50', '#c08a50'), c='#6f8f45', plan='#e0b475'),
 'banhmi':   dict(t='BÁNH MÌ', lam='#f0e6d2', sol='carreau', s=('#f1e9da', '#4d8fa8'), c='#3f86a3', plan='#e2b97c'),
 'gateau':   dict(t='TIỆM BÁNH KEM', lam='#fdf1f3', sol='carreau', s=('#fff4f0', '#f2b6c6'), c='#f3a7bf', plan='#fff3ea'),
 'sinhto':   dict(t='SINH TỐ', lam='#e9d3a6', sol='plancher', s=('#d9b27c', '#d9b27c'), c='#57b592', plan='#f3dcae'),
 'pizza':    dict(t='PIZZERIA', lam='#7b3f24', sol='carreau', s=('#d98b5f', '#c97448'), c='#a5422c', plan='#e3bd85'),
 'tanghulu': dict(t='KẸO HỒ LÔ', lam='#7a2320', sol='plancher', s=('#a8683c', '#a8683c'), c='#b8302c', plan='#d6a05c'),
 'bingsu':   dict(t='BINGSU', lam='#e3f1fa', sol='carreau', s=('#f2f8fc', '#9acce4'), c='#5fa8d6', plan='#eed9b6'),
 'tokbokki': dict(t='TOKBOKKI', lam='#7a2a1c', sol='plancher', s=('#b5733f', '#b5733f'), c='#c23a22', plan='#dba968'),
 'canhga':   dict(t='CÁNH GÀ', lam='#6b3f1e', sol='carreau', s=('#e2a552', '#c97f33'), c='#d1822b', plan='#e0b678'),
 'comtam':   dict(t='CƠM TẤM', lam='#4f6b4a', sol='carreau', s=('#e8dcc0', '#6f9a7c'), c='#3f7d5c', plan='#d9a866'),
 'donut':    dict(t='DONUT', lam='#ffe3ee', sol='carreau', s=('#fff4f8', '#a9dfe0'), c='#ff9ec4', plan='#fff0f4'),
 'che':      dict(t='QUÁN CHÈ', lam='#e7d8f2', sol='carreau', s=('#f4ecf8', '#b99ad6'), c='#9a77c4', plan='#ecd3ae'),
}
OR = lambda: mat('#e0aa48', .28, 1)
VERRE = lambda: mat('#eef8ff', .06, alpha=.17, coat=1)   # verre simplifié : clair, sans assombrir le contenu

def salle(j):
    J = JEUX[j]; W = MUR; global MURO, SOLO
    MURO = groupe(lambda: bloc(0, W + .1, 2.2, 14, .2, 4.8, mat('#f2ede4', .82, bump=.05), 0))
    if True:   # ouvertures réelles : porte et fenêtre
        for (a, b, c, d) in ((X(44, W), X(186, W), -.02, Z(210, W)), (X(972, W), X(1224, W), Z(292, W), Z(84, W))):
            bpy.ops.mesh.primitive_cube_add(size=1, location=((a + b) / 2, W + .1, (c + d) / 2)); k = bpy.context.object; k.scale = (b - a, 1, d - c); k.hide_render = True; k.hide_viewport = True
            m = MURO[0].modifiers.new('t', 'BOOLEAN'); m.object = k; m.operation = 'DIFFERENCE'; m.solver = 'EXACT'
    def sol():
        base = J['s']
        if J['sol'] == 'plancher':
            random.seed(4); y = 3.0
            for r in range(26):
                x = -6.5 + random.random() * -1.5
                while x < 6.5:
                    L = 1.5 + random.random() * .9; q = random.choice([.86, .95, 1.03, 1.12]); h = base[0].lstrip('#'); c = '#' + ''.join('%02x' % min(255, int(int(h[i:i+2], 16) * q)) for i in (0, 2, 4))
                    bloc(x + L / 2, y + .14, -.02, L - .008, .272, .04, mat(c, .38, bois='x', coat=.15), .006, seg=1); x += L
                y += .28
        else:
            t = .62; bloc(0, 6.5, -.045, 14, 8, .04, mat('#d8ccba', .8), 0)
            for i in range(-10, 11):
                for k in range(13): bloc(i * t, 2.9 + k * t, -.02, t - .014, t - .014, .04, mat(base[(i + k) % 2], .3, coat=.2), .008, seg=2)
    SOLO = groupe(sol)
    def boiserie():
        lam = J['lam']; clair = lam in ('#ffe3ee', '#e3f1fa', '#f0e6d2', '#fdf1f3', '#e7d8f2', '#e9d3a6'); b = None if clair else 'z'; h = Z(378, W)
        for (a, z) in ((-6.4, X(30, W)), (X(200, W), 6.4)):
            n = int((z - a) / .3); p = (z - a) / n; [bloc(a + (i + .5) * p, W - .02, h / 2, p - .01, .05, h, mat(lam, .45, bois=b, coat=.1), .018) for i in range(n)]
            bloc((a + z) / 2, W - .05, h, z - a, .12, .07, mat(lam, .4, bois='x' if b else None, coat=.2), .02); bloc((a + z) / 2, W - .05, .06, z - a, .09, .13, mat(lam, .4, bois='x' if b else None), .02)
        bx = lam if not clair else '#fbf6ee'; tb = 'z' if not clair else None
        for px in (37, 193): bloc(X(px, W), W - .02, Z(200, W) / 2, .13, .2, Z(200, W), mat(bx, .4, bois=tb, coat=.15), .025)
        bloc(X(115, W), W - .03, Z(203, W), X(204, W) - X(26, W), .24, .15, mat(bx, .4, bois='x' if tb else None, coat=.15), .03)
        f = mat(bx, .4, bois='x' if tb else None, coat=.15); fz = mat(bx, .4, bois=tb, coat=.15); x0, x1, z0, z1 = X(965, W), X(1231, W), Z(299, W), Z(77, W)
        for x in (x0, x1): bloc(x, W - .03, (z0 + z1) / 2, .13, .2, z1 - z0 + .13, fz, .025)
        bloc((x0 + x1) / 2, W - .045, z1 + .012, x1 - x0 + .2, .23, .15, f, .025); bloc((x0 + x1) / 2, W - .09, z0 - .02, x1 - x0 + .34, .34, .08, f, .025)
        bloc((x0 + x1) / 2, W + .02, (z0 + z1) / 2, .06, .07, z1 - z0, fz, .015); bloc((x0 + x1) / 2, W + .02, (z0 + z1) / 2 + .1, x1 - x0, .07, .06, f, .015)
        # rideau roulé en tissu et petites plantes sur l'appui
        toile = mat({'gateau': '#f7c3d0', 'che': '#cdb2e4', 'sinhto': '#8fd6b8', 'bingsu': '#a9d6f0', 'tokbokki': '#f2a48a', 'canhga': '#ffd27a', 'comtam': '#bfe0b4', 'donut': '#b6e8e8'}.get(j, '#f0dcb8'), .9, bump=.1)
        for i in range(9): cyl(x0 + .1 + (i + .5) * (x1 - x0 - .2) / 9, W - .16, z1 - .2, .125, .42, toile, .14, .03)
        for px, c in ((985, '#4f9d4c'), (1010, '#6cb35c')):
            x = X(px, W) - .0; cyl(x, W - .17, z0 + .09, .06, .13, mat('#d8784a', .7), .08, .012)
            for q in range(9): feuille(x, W - .17, z0 + .15, .2, .03, q * .7, .5, mat(c, .5, sub=.1), .9)
        # grande plante près de la porte
        x, y = X(238, W - .45), W - .45; tour(x, y, 0, [(.13, 0), (.17, .02), (.21, .3), (.23, .34), (.2, .35), (.18, .31), (0, .31)], mat('#c86a40', .6, coat=.1))
        for q in range(22): random.seed(q); feuille(x, y, .3, .75 + random.random() * .35, .075, q * 2.4, .35 + random.random() * .45, mat(['#3f8f45', '#57a852', '#2f7a3d'][q % 3], .42, sub=.08, coat=.1), .95)
    BOI = groupe(boiserie)
    def enseigne():
        cx, cz = X(415, W - .1), Z(248, W - .1); w, h = X(580, W) - X(250, W), Z(196, W) - Z(300, W)
        bloc(cx, W - .08, cz, w, .1, h, mat('#4a2c1a', .45, bois='x', coat=.2), .06, seg=5); tx = OR(); bloc(cx, W - .125, cz, w - .13, .03, h - .13, mat('#2e1d14', .6, bump=.04), .05, seg=5)
        texte(J['t'], cx, W - .15, cz - .02, .52, mat('#ffae1c', .35, 0, .5, coat=.5), w - .4)
        for i in range(13):
            for s in (-1, 1): bille(cx - w / 2 + .11 + i * (w - .22) / 12, W - .15, cz + s * (h / 2 - .035), .026, mat('#ffe2a0', .3, 0, 7))
    ENS = groupe(enseigne)
    def buffet():   # meuble bas sous l'enseigne, garni selon le restaurant
        d = W - .33; x0, x1 = X(268, d), X(560, d); h = .78; m = mat({'gateau': '#fbe3e8', 'che': '#d9c5ec', 'sinhto': '#a8dcc4', 'banhmi': '#7fb4c6', 'bingsu': '#a5d0ea', 'donut': '#bfe9ea'}.get(j, '#8a5530'), .42, bois=None if j in ('donut', 'bingsu', 'gateau', 'che', 'sinhto', 'banhmi') else 'x', coat=.2)
        bloc((x0 + x1) / 2, d, h / 2 + .05, x1 - x0, .5, h - .06, m, .03); bloc((x0 + x1) / 2, d - .01, h, x1 - x0 + .1, .58, .06, mat('#d6a468', .35, bois='x', coat=.3), .025)
        for i in range(3):
            c = x0 + (i + .5) * (x1 - x0) / 3; bloc(c, d - .255, h / 2 + .04, (x1 - x0) / 3 - .07, .03, h - .2, m, .02); bille(c + .22, d - .29, h / 2 + .12, .03, OR())
        y = d; z = h + .03; px = lambda f: x0 + f * (x1 - x0); r = random.Random(3)
        blanc = mat('#fbf7f0', .2, coat=.6)
        if j == 'quanpho':
            tour(px(.2), y, z, [(0, 0), (.24, 0), (.25, .03), (.25, .36), (.265, .38), (.24, .38), (.23, .3), (0, .3)], mat('#c9ced4', .22, 1)); [tore(px(.2) + s * .27, y, z + .24, .05, .014, mat('#c9ced4', .25, 1), (math.pi / 2, 0, 0)) for s in (-1, 1)]; cyl(px(.2) + .1, y, z + .5, .013, .5, mat('#c9ced4', .25, 1), rot=(.0, .35, 0))
            for k in range(6): tour(px(.52), y, z + k * .055, [(.08, 0), (.09, .012), (.17, .09), (.18, .1), (.165, .095), (.07, .03), (0, .03)], blanc if k % 2 else mat('#3f6fa8', .2, coat=.6))
            tour(px(.76), y, z, [(0, 0), (.07, 0), (.08, .16), (.07, .17), (0, .16)], mat('#a4502c', .6)); [cyl(px(.76) + (k - 3) * .012, y, z + .2, .006, .32, mat('#e2b57a', .6), rot=(0, (k - 3) * .06, 0), v=10) for k in range(7)]
            [bille(px(.9) + a, y + b, z + .055, .058, mat('#8dc63f', .35, coat=.4)) for a, b in ((0, 0), (.1, .05), (-.08, .08))]
        if j == 'banhxeo':
            tour(px(.22), y, z + .02, [(0, 0), (.12, .01), (.25, .1), (.29, .17), (.28, .175), (.23, .1), (0, .02)], mat('#33343a', .35, .7)); cyl(px(.22) + .4, y, z + .17, .022, .3, mat('#8a5530', .5, bois='x'), rot=(0, 1.4, 0)); cyl(px(.22), y, z + .1, .24, .02, mat('#f2c14a', .55, bump=.2))
            tour(px(.62), y, z, [(0, 0), (.2, 0), (.27, .14), (.28, .15), (.25, .14), (0, .03)], mat('#c99a5a', .75, bump=.35)); [feuille(px(.62) + r.uniform(-.13, .13), y + r.uniform(-.1, .1), z + .08, .26, .06, r.uniform(0, 6), .5, mat(['#5cb04a', '#7ac85a'][k % 2], .5, sub=.1), .9) for k in range(20)]
            [bille(px(.88) + a, y + b, z + .05, .05, mat('#f0503c', .3, coat=.5)) for a, b in ((0, 0), (.1, .04), (.03, .1))]
        if j == 'banhmi':
            tour(px(.3), y, z, [(0, 0), (.27, 0), (.34, .24), (.36, .26), (.32, .25), (0, .05)], mat('#b98246', .75, bump=.4))
            for k in range(9): bille(px(.3) + (k - 4) * .06, y + (k % 3 - 1) * .08, z + .42, .3, mat('#d9913f', .55, bump=.12), (.23, .23, 1), (r.uniform(-.2, .2), (k - 4) * .1, 0))
            [bille(px(.74), y + a, z + .06 + b, .28, mat(['#e0a050', '#cf8838'][k % 2], .55, bump=.12), (1, .24, .22), (0, 0, c)) for k, (a, b, c) in enumerate(((-.12, 0, .05), (.06, 0, -.06), (-.03, .1, .02)))]
        if j == 'gateau':
            for f, (c1, c2) in ((.2, ('#f7a8bf', '#fff4ee')), (.52, ('#fff6ea', '#8a4a2a')), (.83, ('#b9dca0', '#fff7ee'))):
                tour(px(f), y, z, [(0, 0), (.1, 0), (.03, .03), (.025, .12), (.24, .15), (.25, .165), (0, .165)], blanc); cyl(px(f), y, z + .26, .18, .19, mat(c1, .45, sub=.2), bev=.03); cyl(px(f), y, z + .355, .185, .035, mat(c2, .4, sub=.2), bev=.016)
                for k in range(8): a = k * math.tau / 8; tour(px(f) + .13 * math.cos(a), y + .13 * math.sin(a), z + .37, [(0, 0), (.035, 0), (.036, .015), (.018, .04), (0, .06)], mat('#fffaf4', .45, sub=.2), 14)
                bille(px(f), y, z + .41, .045, mat('#d8283a', .25, coat=.6))
        if j == 'sinhto':
            cyl(px(.18), y, z + .08, .13, .16, mat('#f4f4f0', .3, coat=.4), .11); cyl(px(.18), y, z + .36, .1, .38, VERRE(), .14, .01); cyl(px(.18), y, z + .32, .095, .28, mat('#ff9f45', .4, sub=.2), .12); cyl(px(.18), y, z + .57, .14, .05, mat('#3a3f48', .4))
            bloc(px(.62), y, z + .1, .8, .4, .2, mat('#c99a5a', .6, bois='x'), .02)
            [bille(px(.62) + (k % 6 - 2.5) * .125, y - .1 + (k // 6) * .13, z + .22 + (k % 2) * .02, .078, mat(['#ff9a2e', '#e8433a', '#8cc63f', '#ffd23f', '#e85a9a', '#ff7a3a'][(k * 5 + k // 6) % 6], .35, coat=.3, sub=.08), (1, 1, .95)) for k in range(18)]
        if j == 'pizza':
            for k in range(6): bloc(px(.2) + r.uniform(-.012, .012), y, z + .035 + k * .062, .46, .46, .056, mat('#e9d5b0', .75, bump=.05) if k % 2 else mat('#f5ead2', .75, bump=.05), .008, r.uniform(-.08, .08))
            for f, c in ((.5, '#a8b43a'), (.6, '#b8422a')): tour(px(f), y, z, [(0, 0), (.06, 0), (.065, .02), (.065, .22), (.022, .3), (.022, .38), (.028, .4), (0, .4)], mat(c, .08, 0, 0, .55, coat=.5))
            tour(px(.82), y, z, [(0, 0), (.16, 0), (.22, .12), (.23, .13), (.2, .12), (0, .03)], mat('#c99a5a', .75, bump=.35)); [bille(px(.82) + a, y + b, z + .14 + c, .085, mat('#e0402e', .28, coat=.5), (1, 1, .85)) for a, b, c in ((-.1, -.04, 0), (.09, -.05, 0), (0, .08, 0), (0, 0, .09))]
        if j == 'tanghulu':
            for f in (.24, .7):
                cyl(px(f), y, z + .08, .2, .16, mat('#d9b27c', .8, bump=.3), .17, .03)
                for k in range(7):
                    a = (k - 3) * .24; bx, bz = px(f) + math.sin(a) * .2, z + .1; cyl(bx + math.sin(a) * .22, y + (k % 2) * .06, bz + .2 * math.cos(a), .008, .46, mat('#e8c890', .6), rot=(0, a, 0), v=10)
                    [bille(bx + math.sin(a) * (.14 + q * .1), y + (k % 2) * .06, bz + math.cos(a) * (.14 + q * .1), .05, mat(['#d8202e', '#e8602e', '#d8202e', '#8a2a7a'][(k + q) % 4] if k % 3 == 0 else '#d8202e', .1, coat=1)) for q in range(4)]
        if j == 'bingsu':   # machine à glace pilée et trois bols
            bloc(px(.17), y, z + .06, .42, .36, .12, mat('#f4f8fb', .25, coat=.6), .04); bloc(px(.17), y + .12, z + .26, .3, .12, .4, mat('#6fb4de', .3, coat=.6), .04); bloc(px(.17), y, z + .47, .42, .36, .12, mat('#6fb4de', .3, coat=.6), .05); cyl(px(.17), y - .03, z + .38, .1, .09, VERRE(), .13); tore(px(.17), y, z + .54, .08, .018, mat('#c9ced4', .25, 1)); tour(px(.17), y - .03, z + .12, [(.05, 0), (.13, .08), (.14, .1), (0, .09)], blanc); bille(px(.17), y - .03, z + .21, .1, mat('#ffffff', .8, sub=.3, bump=.6), (1, 1, .7))
            for f, c1, c2 in ((.47, '#ffffff', '#8e2c30'), (.7, '#ffd68a', '#ff9f1e'), (.92, '#bfdc92', '#e8c890')):
                tour(px(f), y, z, [(0, 0), (.09, 0), (.1, .02), (.2, .13), (.21, .15), (0, .14)], mat('#8cc4e8', .2, coat=.6)); bille(px(f), y, z + .15, .19, mat(c1, .85, sub=.25, bump=.8), (1, 1, .95)); [bille(px(f) + .1 * math.cos(k * 1.26), y - .03 + .1 * math.sin(k * 1.26), z + .3, .042, mat(c2, .35, coat=.4)) for k in range(5)]; bille(px(f), y, z + .36, .06, mat('#fff3cf', .5, sub=.2))
        if j == 'tokbokki':   # grande poêle de rue, brochettes et pots de piment
            tour(px(.27), y, z, [(0, 0), (.3, 0), (.36, .1), (.37, .13), (.34, .12), (0, .06)], mat('#3a3c42', .35, .8)); cyl(px(.27), y, z + .1, .335, .02, mat('#d4361c', .15, coat=1, sub=.1)); r = random.Random(8)
            for k in range(17): a = k * 2.4; q = .27 * math.sqrt((k + .5) / 17); cyl(px(.27) + q * math.cos(a), y + q * math.sin(a), z + .135, .034, .17, mat('#ffb089', .22, coat=.8, sub=.15), bev=.03, rot=(math.pi / 2, 0, r.uniform(0, 3.1)))
            cyl(px(.62), y, z + .09, .12, .18, mat('#c9ced4', .3, .8), .12, .02)
            for k in range(6): a = (k - 2.5) * .16; cyl(px(.62) + math.sin(a) * .3, y + (k % 2) * .05, z + .27, .007, .36, mat('#e8c890', .6), rot=(0, a, 0), v=10); [bloc(px(.62) + math.sin(a) * (.26 + q * .08), y + (k % 2) * .05, z + .06 + math.cos(a) * (.24 + q * .08), .1, .035, .075, mat('#edbd70', .5, sub=.1), .02) for q in range(3)]
            for f, c in ((.8, '#c8281a'), (.94, '#e85a28')): cyl(px(f), y, z + .13, .1, .24, VERRE(), .1, .02); cyl(px(f), y, z + .11, .09, .18, mat(c, .4, bump=.5), bev=.02); cyl(px(f), y, z + .27, .105, .05, mat('#f0c040', .35), bev=.012)
        if j == 'canhga':   # seau de poulet, assiette de pilons, sauces
            def pilon(x, yy, zz, a, b=.6): bille(x, yy, zz, .11, mat('#c9792c', .5, bump=.9, coat=.3), (1.15, .85, .85), (0, a, b)); cyl(x + .15 * math.cos(a) * math.cos(b), yy + .15 * math.sin(b), zz - .15 * math.sin(a), .02, .16, mat('#f8eedc', .4), rot=(0, math.pi / 2 + a, b)); bille(x + .23 * math.cos(a) * math.cos(b), yy + .23 * math.sin(b), zz - .23 * math.sin(a), .034, mat('#f8eedc', .4))
            tour(px(.2), y, z, [(0, 0), (.17, 0), (.215, .25), (.23, .26), (.21, .24), (0, .2)], mat('#e23a28', .4, coat=.4)); [tour(px(.2), y, z + zz, [(r0, 0), (r0 + .008, .02), (r0 + .012, .07), (r0 + .006, .08)], mat('#fff4e0', .4)) for zz, r0 in ((.05, .18), (.14, .196))]
            [pilon(px(.2) + q[0], y + q[1], z + .27 + q[2], q[3], q[4]) for q in ((-.08, -.05, 0, -.9, 2.6), (.08, -.06, .02, -.8, .5), (0, .08, .03, -1.1, 1.4), (0, -.02, .1, -.6, .2))]
            tour(px(.6), y, z, [(0, 0), (.2, 0), (.32, .04), (.33, .05), (0, .03)], blanc); [pilon(px(.6) + (k - 2) * .11, y + (k % 2) * .1 - .05, z + .12 + (k == 2) * .07, .1, k * .9) for k in range(5)]
            for f, c in ((.84, '#d8301a'), (.95, '#f0b428')): tour(px(f), y, z, [(0, 0), (.055, 0), (.06, .02), (.06, .2), (.02, .28), (.012, .34), (0, .34)], mat(c, .3, coat=.5))
        if j == 'comtam':   # gril et côtelettes, marmite de riz, bouteilles de sauce
            bloc(px(.2), y, z + .08, .66, .4, .16, mat('#3a3c42', .4, .7), .03); [cyl(px(.2) - .28 + k * .08, y, z + .175, .008, .38, mat('#c9ced4', .25, 1), rot=(math.pi / 2, 0, 0), v=10) for k in range(8)]; bloc(px(.2), y, z + .15, .58, .34, .02, mat('#ff6a2a', .5, emi=2), 0)
            [(bille(px(.2) + a, y + b, z + .2, .13, mat('#a8582a', .3, coat=.7, bump=.4), (1, .75, .22), (0, 0, c)), cyl(px(.2) + a + .12, y + b, z + .21, .018, .12, mat('#fbf0d8', .4), rot=(0, math.pi / 2, c))) for a, b, c in ((-.15, -.05, .3), (.14, .03, -.3))]
            tour(px(.6), y, z, [(0, 0), (.2, 0), (.23, .04), (.23, .24), (.245, .26), (.22, .26), (0, .22)], mat('#c9ced4', .22, 1)); bille(px(.6), y, z + .22, .21, mat('#fffaf0', .7, sub=.3, bump=1), (1, 1, .55)); cyl(px(.6) + .16, y - .05, z + .4, .012, .34, mat('#c98f54', .5), rot=(0, .6, 0))
            for f, c in ((.83, '#c8742a'), (.93, '#d8301a')): tour(px(f), y, z, [(0, 0), (.055, 0), (.06, .02), (.06, .2), (.02, .28), (.012, .34), (0, .34)], mat(c, .15, coat=.8))
        if j == 'donut':   # présentoir à étages, boîte et pot de vermicelles
            def don(x, yy, zz, c, r=.1, rot=(0, 0, 0)): tore(x, yy, zz, r, r * .46, mat('#d8964a', .5, coat=.3), rot); tore(x, yy - (.02 if rot[0] else 0), zz + (0 if rot[0] else .02), r, r * .44, mat(c, .2, coat=.9), rot); [bille(x + r * math.cos(k * 1.05), yy + (-.06 if rot[0] else r * math.sin(k * 1.05)), zz + (r * math.sin(k * 1.05) if rot[0] else .065), .012, mat(['#ffffff', '#ffd23f', '#5ab8f0'][k % 3] if k % 3 else '#ffffff', .4)) for k in range(6)]
            C = ['#ff9ec4', '#6e3d24', '#b5d878', '#a890ea', '#ffcf62', '#fff6ee']
            for e, (zz, rr, n) in enumerate(((.05, .34, 6), (.28, .25, 4), (.5, .1, 1))):
                cyl(px(.22), y, z + zz, rr, .025, blanc); [don(px(.22) + (rr - .1) * math.cos(k * math.tau / n + e) * (n > 1), y + (rr - .1) * math.sin(k * math.tau / n + e) * (n > 1), z + zz + .05, C[(k + e * 2) % 6], .085) for k in range(n)]
            cyl(px(.22), y, z + .26, .018, .5, mat('#e0aa48', .28, 1))
            bloc(px(.62), y, z + .07, .62, .38, .14, mat('#fff0f5', .6), .015); [don(px(.62) + (k % 3 - 1) * .19, y - .08 + (k // 3) * .17, z + .16, C[(k * 5 + 1) % 6], .078) for k in range(6)]
            cyl(px(.9), y, z + .15, .1, .28, VERRE(), .1, .02); [bille(px(.9) + .075 * math.cos(k * 2.4) * math.sqrt(k % 9 / 9), y - .02 + .075 * math.sin(k * 2.4) * math.sqrt(k % 9 / 9), z + .04 + .2 * k / 90, .018, mat(['#ff4f86', '#3ab4f6', '#ffd028', '#5ed060'][k % 4], .3)) for k in range(90)]; cyl(px(.9), y, z + .31, .105, .05, mat('#ff8fb8', .35), bev=.012)
        if j == 'che':
            for k in range(6):
                f = .09 + k * .165; cyl(px(f), y, z + .17, .13, .32, VERRE(), .13, .03); cyl(px(f), y, z + .13, .118, .22, mat(['#7cc05a', '#8a2a3a', '#f6e6c8', '#f2b63a', '#6a4a9a', '#e87aa0'][k], .4, sub=.15, bump=.5), bev=.03); cyl(px(f), y, z + .35, .125, .05, mat('#c99a5a', .5, bois='x'), bev=.015); bille(px(f), y, z + .39, .025, mat('#c99a5a', .5))
    BUF = groupe(buffet)
    def dehors():
        ciel = bpy.data.materials.new('ciel'); ciel.use_nodes = True; n = ciel.node_tree.nodes; l = ciel.node_tree.links; n.clear(); o = n.new('ShaderNodeOutputMaterial'); e = n.new('ShaderNodeEmission'); g = n.new('ShaderNodeTexCoord'); s = n.new('ShaderNodeSeparateXYZ'); r = n.new('ShaderNodeValToRGB')
        l.new(g.outputs['Generated'], s.inputs[0]); l.new(s.outputs['Z'], r.inputs[0]); l.new(r.outputs[0], e.inputs[0]); l.new(e.outputs[0], o.inputs[0]); r.color_ramp.elements[0].color = rgb('#fff0d2'); r.color_ramp.elements[1].color = rgb('#7fc0ea'); r.color_ramp.elements[0].position = .25; r.color_ramp.elements[1].position = .8; e.inputs[1].default_value = 1.15
        bloc(0, W + 9, 3, 40, .1, 10, ciel, 0); bloc(0, W + 5, -.1, 40, 9, .1, mat('#d9cbb2', .9), 0)
        r = random.Random(9)
        for k in range(16): h = r.uniform(1.5, 2.7); bloc(-11 + k * 1.65, W + 6.4 + r.uniform(0, 1), h / 2, 1.45, 1.2, h, mat(r.choice(['#f3c9a0', '#f0a98a', '#a9d0d0', '#f6e2b4', '#d9a8b8']), .8, emi=.45), .1)
        for k in range(12): x = -10 + k * 2.1 + r.uniform(-.5, .5); cyl(x, W + 3.6, .6, .07, 1.2, mat('#7a5230', .8)); [bille(x + r.uniform(-.34, .34), W + 3.6 + r.uniform(-.2, .2), 1.45 + r.uniform(-.2, .5), r.uniform(.2, .34), mat(r.choice(['#4c9a4a', '#6cb35c', '#86c46a']), .8, emi=.08)) for _ in range(9)]
    DEH = groupe(dehors)
    return dict(mur=MURO, sol=SOLO, boiserie=BOI, enseigne=ENS, buffet=BUF, dehors=DEH)

def porte(k):   # battant qui s'ouvre vers l'intérieur, charnière à gauche
    W = MUR; w, h = X(185.5, W) - X(44.5, W), Z(210, W); m = mat('#a4683a', .42, bois='z', coat=.25); g = []
    def f():
        for px in (.07, w - .07): bloc(px, 0, h / 2, .15, .07, h - .02, m, .015)
        for z, t in ((h - .1, .2), (h * .47, .18), (.13, .26)): bloc(w / 2, 0, z, w - .2, .066, t, m, .015)
        bloc(w / 2, .005, h * .27, w - .3, .04, h * .33, mat('#8f5730', .45, bois='z', coat=.2), .03); bloc(w / 2, 0, h * .74, .05, .05, h * .4, m, .01); bloc(w / 2, .01, h * .74, w - .26, .012, h * .42, mat('#eaf6ff', .08, alpha=.16), 0)
        bille(w - .09, -.08, h * .45, .045, OR()); cyl(w - .09, -.045, h * .45, .035, .02, OR(), rot=(math.pi / 2, 0, 0))
    g = groupe(f); a = -k * math.radians(19); c, s = math.cos(a), math.sin(a)
    for o in g: o.location = Vector((X(44.5, W) + o.location.x * c - o.location.y * s, W - .05 + o.location.x * s + o.location.y * c, o.location.z)); o.rotation_euler.z += a if abs(o.rotation_euler.x) < .1 else 0
    return g

def comptoir(j):
    J = JEUX[j]; clair = j in ('donut', 'bingsu', 'gateau', 'che', 'sinhto', 'banhmi'); d0, d1 = 5.0, 5.66; h = .56; x0, x1 = X(250, d0), X(912, d0); cx = (x0 + x1) / 2; m = mat(J['c'], .42, bois=None if clair else 'z', coat=.25)
    bloc(cx, (d0 + d1) / 2 + .06, h / 2 - .02, x1 - x0, d1 - d0 - .1, h, m, .03); bloc(cx, (d0 + d1) / 2, h, x1 - x0 + .12, d1 - d0 + .06, .075, mat(J['plan'], .3, bois='x' if j not in ('gateau', 'donut') else None, coat=.4), .035, seg=5)
    n = 7
    for i in range(n): c = x0 + (i + .5) * (x1 - x0) / n; bloc(c, d0 + .095, h / 2 - .03, (x1 - x0) / n - .05, .05, h - .13, m, .022)
    # caisse
    x, y, z = X(808, 5.4), 5.42, h + .037; g = mat('#4b5563', .4, coat=.3); bloc(x, y, z + .05, .42, .3, .1, g, .03); bloc(x, y + .06, z + .19, .4, .1, .17, g, .03); bloc(x, y + .005, z + .195, .345, .02, .105, mat('#a4e6b2', .3, emi=.5), .008)
    for a in range(5): bloc(x - .13 + a * .065, y - .09, z + .105, .045, .1, .02, mat('#e8ecf0', .4), .008)
    # sonnette
    x, y = X(470, 5.4), 5.4; cyl(x, y, z + .012, .125, .024, mat('#5a3a20', .4, coat=.3), bev=.008); tour(x, y, z + .024, [(.112, 0), (.112, .012), (.1, .05), (.06, .09), (0, .1)], OR()); cyl(x, y, z + .135, .012, .03, OR()); bille(x, y, z + .155, .021, OR())

GR = {1: (9.2, .42), 2: (7.55, .1)}   # rangées de clients : distance, hauteur de l'estrade
def table(r):
    d, e = GR[r]; dt = d - .52; m = mat('#c98f54', .38, bois='x', coat=.3); p = mat('#a86e42', .45, bois='z', coat=.1); x0, x1 = X(868, dt), X(1330, dt); cx = (x0 + x1) / 2
    bloc(cx + .2, d - .1, e / 2, x1 - x0 + .5, 1.5 if r == 1 else 1.3, e, mat('#9a6338', .42, bois='x', coat=.2), .025); h = e + .72
    bloc(cx, dt, h, x1 - x0, .5, .06, m, .028, seg=4); bloc(cx, dt - .16, h - .13, x1 - x0 - .12, .04, .2, p, .015)
    bloc(cx, dt - .07, e + .3, x1 - x0 - .2, .03, .56, p, 0)
    n = 14; [bloc(x0 + .1 + (i + .5) * (x1 - x0 - .2) / n, dt - .1, e + .3, (x1 - x0 - .2) / n - .02, .035, .56, p, .012) for i in range(n)]
    blanc = mat('#fbf7f0', .2, coat=.6)
    for px, c in ((915, '#d8453a'), (1160, '#4f9d6a')):   # petits bols et pots sur la table, entre les convives
        x = X(px, dt); tour(x, dt - .05, h + .03, [(0, 0), (.05, 0), (.06, .09), (.05, .1), (0, .09)], mat(c, .3, coat=.4), 24)

# ---- meubles à acheter
def meuble(k):
    W = MUR; rr = random.Random(5)
    if k == 'plante':
        d = W - .9; x = X(848, d); tour(x, d, 0, [(.17, 0), (.2, .02), (.27, .42), (.3, .47), (.26, .48), (.24, .42), (0, .42)], mat('#e9e2d6', .35, coat=.3)); [bloc(x + a, d + b, .02, .04, .04, .06, mat('#8a5530', .5), .01) for a, b in ((-.12, -.1), (.12, -.1))]
        for q in range(30): feuille(x, d, .42, 1.0 + rr.random() * .55, .12, q * 2.4, .25 + rr.random() * .45, mat(['#2f8040', '#46994b', '#62b257'][q % 3], .4, sub=.08, coat=.15), 1.0)
    if k == 'tapis':
        d = 8.35; x = X(655, d); 
        for r, c, z in ((1.0, '#7d2329', .008), (.93, '#c0403f', .014), (.8, '#ecc67a', .018), (.75, '#96303a', .022), (.32, '#ecc67a', .026), (.26, '#c0403f', .03)): o = cyl(x, d, z, r, .012, mat(c, .95, bump=.35, ech=3), bev=.004, v=72); o.scale = (1.2, .62, 1)
        for i in range(14): a = i * math.tau / 14; bille(x + .54 * 1.2 * math.cos(a), d + .54 * .62 * math.sin(a), .028, .06, mat('#ecc67a', .95, bump=.3), (1.3, .8, .12))
    if k == 'tableau':
        x, z = X(688, W), Z(196, W); w, h = 1.05, .8; o = OR(); [bloc(x, W - .046, z + s * h / 2, w + .13, .092, .11, o, .03) for s in (-1, 1)]; [bloc(x + s * w / 2, W - .04, z, .1, .08, h + .1, o, .03) for s in (-1, 1)]
        y = W - .02; bloc(x, y, z, w, .02, h, mat('#ffd6a0', .8, emi=.12), 0); bille(x + .2, y - .01, z + .2, .08, mat('#fff3cf', .8, emi=.6), (1, .1, 1))
        for i, c in enumerate(('#7a9aa8', '#8fb0b0')): [bille(x + q, y - .012 - i * .006, z - .06 - i * .06, .26, mat(c, .9), (1.1, .03, .8 - i * .2)) for q in ((-.22, .02, .23) if i == 0 else (-.15, .2))]
        for i in range(5): bloc(x, y - .03 - i * .005, z - .14 - i * .052, w - .06, .01, .09, mat(['#a9cf62', '#7db84f', '#5fa046'][i % 3], .9), .004); fil([(x - w / 2 + .05, y - .04 - i * .005, z - .11 - i * .052), (x, y - .04 - i * .005, z - .09 - i * .052 + .02 * (i % 2)), (x + w / 2 - .05, y - .04 - i * .005, z - .11 - i * .052)], .012, mat('#d9ec9a', .9))
    if k == 'horloge':
        x, z = X(800, W), Z(214, W); m = mat('#7a4526', .4, bois='z', coat=.3); bloc(x, W - .08, z - .04, .42, .16, .84, m, .05, seg=4); bloc(x, W - .09, z + .42, .5, .2, .07, m, .025); bloc(x, W - .09, z - .48, .48, .2, .06, m, .025)
        cyl(x, W - .165, z + .13, .175, .03, OR(), rot=(math.pi / 2, 0, 0)); cyl(x, W - .18, z + .13, .15, .02, mat('#fffaf0', .3), rot=(math.pi / 2, 0, 0))
        n = mat('#2c1a10', .4); [bille(x + .12 * math.sin(i * math.tau / 12), W - .192, z + .13 + .12 * math.cos(i * math.tau / 12), .01 if i % 3 else .015, n) for i in range(12)]; bloc(x + .028, W - .197, z + .155, .014, .008, .085, n, .003).rotation_euler = (0, .9, 0); bloc(x - .02, W - .2, z + .175, .011, .008, .11, n, .003).rotation_euler = (0, -.4, 0)
        bloc(x, W - .165, z - .24, .24, .02, .3, mat('#2e1a10', .5), .01); cyl(x, W - .18, z - .2, .006, .24, OR()); cyl(x, W - .185, z - .31, .045, .015, OR(), rot=(math.pi / 2, 0, 0))
    if k in ('chat', 'patte'):
        x, y, z = X(655, 5.42), 5.42, .597; b = mat('#fffdf8', .22, coat=.7, sub=.05); r_ = mat('#d8302c', .35, coat=.4); n = mat('#2c2020', .3)
        if k == 'patte': bille(x + .115, y - .03, z + .27, .042, b, (1, 1, 2.0)); bille(x + .115, y - .035, z + .345, .046, b); return
        bille(x, y, z + .12, .13, b, (1, .9, .95)); bille(x, y - .01, z + .3, .115, b, (1.08, .95, .92))
        for s in (-1, 1): cyl(x + s * .07, y, z + .405, .045, .08, b, .004, .012, (0, s * .25, 0)); cyl(x + s * .07, y - .022, z + .4, .026, .05, mat('#f2a0a0', .5), .003, .004, (0, s * .25, 0)); fil([(x + s * .068, y - .108, z + .305), (x + s * .045, y - .118, z + .322), (x + s * .022, y - .121, z + .305)], .0055, n); bille(x + s * .08, y - .1, z + .02, .05, b, (.9, 1.2, .7)); [fil([(x + s * .06, y - .115, z + .28 - q * .015), (x + s * .13, y - .09, z + .285 - q * .022)], .002, n) for q in (0, 1)]
        bille(x, y - .122, z + .287, .011, mat('#ef8f8f', .4)); tore(x, y, z + .212, .092, .016, r_); bille(x, y - .1, z + .195, .026, OR()); bille(x - .02, y - .115, z + .1, .06, OR(), (.8, .3, 1.15)); bille(x - .1, y - .07, z + .13, .04, b, (1, 1, 1.4))
    if k == 'lampes':
        for px in (340, 640, 900):
            d = 8.6; x, z = X(px, d), Z(118, d); cyl(x, d, z + 1.0, .009, 2.0, mat('#3a2a1e', .5), v=10); m = mat('#d9a35a', .6, bump=.3, ech=2, sub=.1)
            for i in range(20): a = i * math.tau / 20; fil([(x + .05 * math.cos(a), d + .05 * math.sin(a), z + .16), (x + .2 * math.cos(a), d + .2 * math.sin(a), z + .08), (x + .29 * math.cos(a), d + .29 * math.sin(a), z - .14)], .014, m)
            for r, h in ((.055, .16), (.165, .11), (.25, .01), (.292, -.14)): tore(x, d, z + h, r, .016, m)
            tour(x, d, z, [(.04, .15), (.19, .075), (.275, -.13)], mat('#ffe2a4', .8, emi=1.6)); bille(x, d, z - .05, .075, mat('#fff0c4', .4, emi=14))
    if k == 'boisson':
        x, y, z = X(325, 5.42), 5.42, .597; bo = mat('#a86d3c', .4, bois='x', coat=.3); bloc(x, y, z + .035, .34, .3, .07, bo, .02); cyl(x, y, z + .27, .125, .4, VERRE(), .125, .03); cyl(x, y, z + .225, .114, .3, mat('#d9822e', .15, 0, 0, .5, sub=.1), bev=.03); cyl(x, y, z + .49, .135, .05, bo, bev=.02); bille(x, y, z + .53, .028, bo)
        cyl(x, y - .14, z + .11, .013, .06, OR(), rot=(math.pi / 2, 0, 0)); bloc(x, y - .16, z + .13, .018, .018, .05, OR(), .005); [cyl(x + a, y - .1, z + .16 + b, .045, .012, mat('#ffe04a', .4, sub=.1), rot=(1.4, 0, c)) for a, b, c in ((-.05, .02, .2), (.045, .1, -.2), (-.02, .17, .1))]
        cyl(x + .24, y - .02, z + .06, .05, .12, VERRE(), .058, .008); cyl(x + .24, y - .02, z + .05, .044, .08, mat('#d9822e', .2, 0, 0, .4), .048, .006)
    if k in ('etagere', 'etagere2'):
        x, z = (X(690, W), Z(330, W)) if k == 'etagere' else (X(838, W), Z(322, W)); q = 1 if k == 'etagere' else .74; b = mat('#8a5530', .42, bois='x', coat=.2); cs = ['#c83a2a', '#e8b83a', '#5aa83a', '#8a5ac0', '#f0e0c0', '#8a4a1a', '#ff8a4a', '#3a8ac8']
        for r in (0, 1):
            zz = z + (.2 - r * .47) * q; bloc(x, W - .13 * q, zz, 1.22 * q, .26 * q, .05 * q, b, .015); [bloc(x + s * .45 * q, W - .05, zz - .07 * q, .04 * q, .1, .1 * q, b, .01) for s in (-1, 1)]
            for i in range(4): u = x + (i - 1.5) * .29 * q; y = W - .14 * q; cyl(u, y, zz + .15 * q, .095 * q, .25 * q, VERRE(), .095 * q, .02 * q); cyl(u, y, zz + .125 * q, .086 * q, .185 * q, mat(cs[r * 4 + i], .5, bump=.6, ech=2), bev=.02 * q); cyl(u, y, zz + .295 * q, .098 * q, .05 * q, mat('#c99a5a', .5, bois='x'), bev=.012 * q)
    if k == 'neon':
        x, z, y = X(115, W), Z(158, W), W - .09; ro = mat('#ff5fae', .3, emi=9); cy = mat('#6fe6ff', .3, emi=9); w, h, r = .56, .2, .16; bloc(x, W - .02, z, 1.3, .03, .56, mat('#241a22', .5), .1, seg=5)
        pts = [(x + sx * (w - r) + r * math.cos(a), y, z + sz * (h - r + .06) + r * math.sin(a)) for sx, sz, a0 in ((1, 1, 0), (-1, 1, math.pi / 2), (-1, -1, math.pi), (1, -1, math.pi * 1.5)) for a in (a0, a0 + math.pi / 4, a0 + math.pi / 2)]; fil(pts, .017, ro, True)
        c = x - .27; fil([(c - .13, y, z + .0), (c - .09, y, z - .1), (c, y, z - .13), (c + .09, y, z - .1), (c + .13, y, z)], .014, cy); fil([(c - .15, y, z), (c + .15, y, z)], .014, cy); [fil([(c + a, y, z + .05), (c + a + .02, y, z + .09), (c + a, y, z + .13)], .011, cy) for a in (-.05, .05)]; texte('MỞ', x + .2, y, z - .01, .25, mat('#ffd23a', .3, emi=1.7), ep=.008)
    if k == 'aquarium':
        d = W - .42; x = X(700, d); m = mat('#8a5530', .42, bois='x', coat=.25); h = .5; w = 1.36; bloc(x, d, h / 2, w, .5, h, m, .03); [bloc(x + s * .33, d - .26, h / 2, .56, .03, h - .14, m, .02) for s in (-1, 1)]; [bille(x + s * .1, d - .29, h / 2 + .03, .025, OR()) for s in (-1, 1)]
        nz = .72; bloc(x, d + .2, h + nz / 2, w - .1, .02, nz - .04, mat('#3fa6cf', .5, emi=.55), 0); bloc(x, d, h + .05, w - .1, .4, .09, mat('#ecd3a0', .9, bump=.8), .02); [bille(x + rr.uniform(-.55, .55), d + rr.uniform(-.1, .1), h + .11, rr.uniform(.03, .07), mat(rr.choice(['#9aa3a8', '#c8b49a', '#7a8a90']), .6)) for _ in range(8)]
        for q in range(7):
            a = x - .55 + q * .18 + rr.uniform(-.03, .03); hh = rr.uniform(.3, .52); [feuille(a, d + .08, h + .08, hh, .03, rr.uniform(0, 6), .12, mat(['#3fae5a', '#69c46a', '#2f9a62'][q % 3], .5, sub=.1), 1.0) for _ in range(5)]
        for a, b in ((-1, 0), (1, 0)): bloc(x + a * (w / 2 - .035), d, h + nz / 2, .02, .44, nz, VERRE(), .004)
        bloc(x, d - .215, h + nz / 2, w - .06, .012, nz, mat('#dff6ff', .03, alpha=.12, coat=1), 0); [bloc(x, d, h + z, w, .5, .05, mat('#3a2a20', .4, coat=.3), .015) for z in (.0, nz)]
    if k[:7] == 'poisson':
        c = ['#ff8a2a', '#ffd23a', '#f0506a'][int(k[7])]; d = W - .5; x, z = X(700, d), .9; m = mat(c, .3, coat=.5, sub=.1); bille(x, d, z, .07, m, (1.25, .5, .8)); bille(x + .05, d - .03, z + .015, .012, mat('#1a1a1a', .2, coat=1)); feuille(x - .06, d, z, .09, .045, math.pi, .0, m, .5); feuille(x - .06, d, z, .09, .045, math.pi, .0, m, -.5); feuille(x, d, z + .04, .06, .025, math.pi, .2, m, .8)

def lumieres(cuisine=False):
    S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True; b = S.world.node_tree.nodes['Background']; b.inputs[0].default_value = rgb('#fff0dc'); b.inputs[1].default_value = .55
    def aire(p, vers, t, e, c):
        l = bpy.data.lights.new('l', 'AREA'); l.size = t; l.energy = e; l.color = rgb(c)[:3]; o = bpy.data.objects.new('l', l); o.location = p; o.rotation_euler = (Vector(vers) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); COL.objects.link(o)
    aire((-3.6, 1.6, 5.2), (0, 8, .8), 2.6, 520, '#fff0d8'); aire((4.5, 1.2, 3.6), (1, 8, 1), 3.2, 170, '#dcebff'); aire((0, 7.2, 4.9), (0, 8.4, 0), 3.5, 130, '#ffd9a0')
    if not cuisine: aire((X(1098, MUR), MUR + .9, 3.2), (2, 6.5, 0), 1.7, 120, '#dff0ff')
def camera(fst=2.0):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); COL.objects.link(o); o.location = (0, 0, OEIL); o.rotation_euler = (math.pi / 2, 0, 0); c.sensor_width = 36; c.lens = 36 * F / 1280; c.shift_y = -(360 - HOR) / 1280; c.clip_end = 100
    c.dof.use_dof = fst > 0; c.dof.focus_distance = 6.6; c.dof.aperture_fstop = fst or 8; S.camera = o; return o
def reglages(fond):
    r = S.render; r.engine = 'CYCLES'; c = S.cycles; c.device = 'CPU'; c.samples = SPP; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 6; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.transmission_bounces = 6; c.transparent_max_bounces = 8; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4
    r.resolution_x, r.resolution_y, r.resolution_percentage = 1280, 720, int(100 * ECH); r.film_transparent = not fond; c.film_transparent_glass = True; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Punchy'; S.view_settings.exposure = .62
    r.image_settings.file_format = 'WEBP'; r.image_settings.color_mode = 'RGB' if fond else 'RGBA'; r.image_settings.quality = 88 if fond else 90
def cadre(objs, pad=26):   # rectangle utile à l'écran (repère 1280 × 720)
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); xs, ys = [], []
    for o in objs:
        e = o.evaluated_get(dg)
        for c in e.bound_box: p = e.matrix_world @ Vector(c); xs.append(640 + p.x * F / p.y); ys.append(HOR + (OEIL - p.z) * F / p.y)
    x0, x1, y0, y1 = max(0, min(xs) - pad), min(1280, max(xs) + pad), max(0, min(ys) - pad), min(720, max(ys) + pad); x0, y0, x1, y1 = [int(v) for v in (x0, y0, math.ceil(x1), math.ceil(y1))]
    r = S.render; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x = x0 / 1280, x1 / 1280; r.border_min_y, r.border_max_y = 1 - y1 / 720, 1 - y0 / 720; return [x0, y0, x1 - x0, y1 - y0]
def cuisine(bois):
    d = 6.3; h = Z(470, d)
    def f():
        t = .48; 
        for i in range(-9, 10):
            for k in range(9): z = h + .19 + k * .3; bloc(i * t + (.24 if k % 2 else 0), d + .05, z, t - .012, .05, .288, mat(['#fbf6ec', '#f7efe1', '#fdf9f1'][(i * 3 + k * 5) % 3], .22, coat=.5), .012, seg=2)
        bloc(0, d + .09, 2, 14, .05, 5, mat('#ece3d2', .9), 0)
    global MURO; MURO = groupe(f)
    LIS = groupe(lambda: [bloc((i + .5) * .32 - 5.12, d + .02, Z(301, d), .31, .06, .065, mat('#ffffff', .2, coat=.6), .015) for i in range(32)])
    def plan():
        if bois: [bloc((i - 7) * .9 + (.3 if i % 2 else 0), 3.85, h - .06, 5, 0, .1, None, 0) for i in ()]; [bloc(0, 1.6 + i * .3 + .15, h - .05, 14, .296, .1, mat(['#bd8048', '#b0733d', '#c88d53'][i % 3], .34, bois='x', coat=.35), .008, seg=2) for i in range(16)]
        else: bloc(0, 3.9, h - .05, 14, 4.8, .1, mat('#98a1ab', .34, .85, bump=.015), .03)
        bloc(0, d - .02, h + .04, 14, .05, .08, mat('#c9ced4', .3, .8) if not bois else mat('#b98246', .4, bois='x'), .015)
    groupe(plan)
    if not bois:
        def hotte():
            m = mat('#d3d8de', .28, .95); y = d - .35; x0, x1 = X(92, y), X(932, y); z = Z(152, y); bloc((x0 + x1) / 2, y, z, x1 - x0, .75, .1, m, .02); bloc((x0 + x1) / 2, y + .1, z + .55, (x1 - x0) * .9, .5, 1.0, m, .05); bloc((x0 + x1) / 2, y - .385, z, x1 - x0 - .1, .012, .02, mat('#a8adb4', .3, 1), .004)
        groupe(hotte)
    return LIS

META = {}; os.makedirs(OUT, exist_ok=True); fm = os.path.join(OUT, 'places-%d.json' % os.getpid())
import time
for job in JOBS:
    t0 = time.time(); raz(); k, _, a = job.partition(':'); nom = job.replace(':', '-').replace('bg-', 'salle-').replace('d-', 'm-', 1) if k != 'bg' else 'salle-' + a
    if k in ('cuisine', 'mcuisine'):
        lis = cuisine(a != 'acier'); lumieres(True); camera(0); reglages(True)
        if k == 'mcuisine':
            S.world.node_tree.nodes['Background'].inputs[1].default_value = 0; n = mat('#000000', 1, emi=0); w = mat('#ffffff', 1, emi=1); [setattr(l, 'energy', 0) for l in bpy.data.lights]
            for o in COL.objects:
                if o.type in ('MESH', 'CURVE'): o.data.materials.clear(); o.data.materials.append(w if o in lis else n)
            S.view_settings.view_transform = 'Standard'; S.view_settings.look = 'None'; S.view_settings.exposure = 0; S.cycles.samples = 12; S.cycles.use_denoising = False
    else:
        j = a if a in JEUX else 'pizza'; G = salle(j); lumieres(); camera(1.8); fond = k in ('bg', 'masque')
        if k != 'comptoir': G['comptoir'] = groupe(comptoir, j)
        for i in (1, 2):
            if k != 'table%d' % i: G['table%d' % i] = groupe(table, i)   # présents dans la salle : vraies ombres et reflets
        if fond:
            reglages(True)
            if k == 'masque':   # blanc là où le mur se teinte
                S.world.node_tree.nodes['Background'].inputs[1].default_value = 0; [setattr(l, 'energy', 0) for l in bpy.data.lights]; n = mat('#000000', 1); w = mat('#ffffff', 1, emi=1)
                for o in COL.objects:
                    if o.type in ('MESH', 'CURVE', 'FONT') and o.data: o.data.materials.clear(); o.data.materials.append(w if o in G['mur'] else n)
                S.view_settings.view_transform = 'Standard'; S.view_settings.look = 'None'; S.view_settings.exposure = 0; S.cycles.samples = 8; S.cycles.max_bounces = 0; S.cycles.use_denoising = False
        else:
            if k[:5] == 'porte': objs = porte(int(k[5]))
            elif k == 'comptoir': objs = groupe(comptoir, j)
            elif k[:5] == 'table': objs = groupe(table, int(k[5]))
            else: objs = groupe(meuble, a)
            reglages(False)
            for n, l in G.items():
                for o in l:
                    o.visible_camera = False
            META[nom] = cadre(objs, 12)
    S.render.threads_mode = 'FIXED'; S.render.threads = 5; S.render.filepath = os.path.join(OUT, nom + '.webp'); bpy.ops.render.render(write_still=True); print('FAIT', nom, round(time.time() - t0), 's', META.get(nom), flush=True); json.dump(META, open(fm, 'w'))
