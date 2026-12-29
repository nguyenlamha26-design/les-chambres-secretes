# Đại tiệm giặt / Le grand lavage (Blender 4.5) : tapis à poils, vêtements, boue, mousse, gouttes, taches, outils et cour de lavage.
# blender -b --factory-startup -t 4 -P lavage3d.py -- <dossier absolu> <taille> <échantillons> <travaux séparés par des virgules>
# travaux : a:<article>  t:<texture boue|mousse|gouttes>  o:<objet>  f:<fond>  (« outils » : tous les objets)
import os
_IMPORT = True; _p = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'menage3d.py'), encoding='utf8').read(); exec(_p[:_p.index('\nos.makedirs(OUT, exist_ok')])
import numpy as np
O.clear()

# ---------- dessins à plat : chaque motif est une distance signée (négative à l'intérieur) sur une grille carrée [-1, 1]
class Carte:
    def __init__(s, n=900): s.n = n; g = (np.arange(n) + .5) / n * 2 - 1; s.X, s.Y = np.meshgrid(g, g); s.c = np.ones((n, n, 3), np.float32); s.f = np.full((n, n), 9., np.float32); s.h = np.zeros((n, n), np.float32)
    def p(s, d, c, doux=.004): k = np.clip(.5 - d / doux, 0, 1)[..., None]; s.c = s.c * (1 - k) + np.array(rgb(c)[:3], np.float32) * k; return s
    def pli(s, d, prof=.02, larg=.012): s.h -= prof * np.exp(-(d / larg) ** 2)
    def bosse(s, d, haut=.02, r=.02): s.h += haut * np.clip(-d / r, 0, 1)
def cer(k, x, y, r): return np.hypot(k.X - x, k.Y - y) - r
def ell(k, x, y, a, b, t=0): c, s = math.cos(t), math.sin(t); u, v = (k.X - x) * c + (k.Y - y) * s, -(k.X - x) * s + (k.Y - y) * c; return (np.hypot(u / a, v / b) - 1) * min(a, b)
def boi(k, x, y, w, h, r=0, t=0): c, s = math.cos(t), math.sin(t); u, v = np.abs((k.X - x) * c + (k.Y - y) * s) - w + r, np.abs(-(k.X - x) * s + (k.Y - y) * c) - h + r; return np.hypot(np.maximum(u, 0), np.maximum(v, 0)) + np.minimum(np.maximum(u, v), 0) - r
def losange(k, x, y, a, b): return (np.abs(k.X - x) / a + np.abs(k.Y - y) / b - 1) * min(a, b) * .7
def ros(k, x, y, r, n, amp, t=0): a = np.arctan2(k.Y - y, k.X - x); return np.hypot(k.X - x, k.Y - y) - r * (1 + amp * np.cos(n * a + t))
def pol(k, P):
    X, Y = k.X, k.Y; d = np.full_like(X, 1e9); s = np.ones_like(X); n = len(P)
    for i in range(n):
        (ax, ay), (bx, by) = P[i], P[i - 1]; ex, ey = bx - ax, by - ay; wx, wy = X - ax, Y - ay; t = np.clip((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1); d = np.minimum(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2)
        c1, c2, c3 = Y >= ay, Y < by, ex * wy > ey * wx; s = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -s, s)
    return s * np.sqrt(d)
def lis(P, n=8):                                             # courbe fermée passant par les points
    R = []
    for i in range(len(P)):
        a, b, c, d = P[i - 1], P[i], P[(i + 1) % len(P)], P[(i + 2) % len(P)]
        for j in range(n): t = j / n; R.append(tuple(.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3) for q in (0, 1)))
    return R
def trait2(k, P): d = None; [d := (e if d is None else np.minimum(d, e)) for e in (seg2(k, P[i], P[i + 1]) for i in range(len(P) - 1))]; return d
def seg2(k, a, b): ex, ey = b[0] - a[0], b[1] - a[1]; wx, wy = k.X - a[0], k.Y - a[1]; t = np.clip((wx * ex + wy * ey) / (ex * ex + ey * ey + 1e-9), 0, 1); return np.hypot(wx - ex * t, wy - ey * t)
def plis(k, graine, force=.03, ech=2.2, sens=(1, 1)):          # froissures de tissu : bruit étiré et déformé
    r = np.random.RandomState(graine); h = np.zeros_like(k.X); X, Y = k.X * sens[0], k.Y * sens[1]; wx = X + .25 * np.sin(2.1 * Y + r.rand() * 6) ; wy = Y + .25 * np.sin(1.7 * X + r.rand() * 6)
    for o in range(5):
        f = ech * 1.75 ** o
        for _ in range(3): a = r.rand() * 6.28; h += np.abs(np.sin(f * (wx * math.cos(a) + wy * math.sin(a)) + r.rand() * 6.28)) ** .7 / (3 * 1.9 ** o)
    k.h += force * (h - h.mean()) / (h.std() + 1e-6) * .5
def carte_mat(k, r=.85, sub=.05, coat=0, bump=0, nom='carte', lueur=0):
    i = bpy.data.images.new(nom, k.n, k.n, alpha=False, float_buffer=True); i.colorspace_settings.name = 'Non-Color'; a = np.ones((k.n, k.n, 4), np.float32); a[..., :3] = k.c; i.pixels.foreach_set(a.ravel()); i.update(); m = mat('#ffffff', r, sub=sub, coat=coat, bump=bump).copy(); nt = m.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); t = nt.nodes.new('ShaderNodeTexImage'); t.image = i; nt.links.new(t.outputs[0], b.inputs['Base Color']); lueur and (nt.links.new(t.outputs[0], b.inputs['Emission Color']), setattr(b.inputs['Emission Strength'], 'default_value', lueur)); return m
def relief2(k, m, ep=.06, rond=.05, y=0, e=1, pas=1):          # nappe en relief : l'épaisseur s'annule au bord
    f, h = k.f[::pas, ::pas], k.h[::pas, ::pas]; n = f.shape[0]; b = np.clip(-f / rond, 0, 1); H = ep * np.sqrt(1 - (1 - b) ** 2) + h * b; on = f < 0; idx = -np.ones((n, n), int); idx[on] = np.arange(on.sum()); X, Y = k.X[::pas, ::pas], k.Y[::pas, ::pas]; V = np.stack([X[on] * e, y - H[on] * e, Y[on] * e], 1)
    q = on[:-1, :-1] & on[1:, :-1] & on[1:, 1:] & on[:-1, 1:]; F = np.stack([idx[:-1, :-1][q], idx[:-1, 1:][q], idx[1:, 1:][q], idx[1:, :-1][q]], 1); me = bpy.data.meshes.new('nappe'); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype(np.float32).ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.astype(np.int32).ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, 4, dtype=np.int32)); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
    uv = me.uv_layers.new(name='uv'); w = F.ravel(); uv.data.foreach_set('uv', np.stack([(X[on][w] + 1) / 2, (Y[on][w] + 1) / 2], 1).astype(np.float32).ravel()); me.validate(); o = bpy.data.objects.new('nappe', me); COL.objects.link(o); me.materials.append(m); CUR.append(o); return o
def poils(o, n, long=.05, fin=.0035, frise=.0, desord=.012, graine=1):
    md = o.modifiers.new('p', 'PARTICLE_SYSTEM'); p = md.particle_system.settings; p.type = 'HAIR'; p.count = n; p.hair_length = long * 4; p.hair_step = 3; p.render_type = 'PATH'; p.use_advanced_hair = True; p.normal_factor = long / 4 * 1.0; p.factor_random = desord; p.brownian_factor = desord * .6; p.root_radius = fin * 100; p.tip_radius = fin * 55; p.radius_scale = .01; p.render_step = 3; p.display_step = 2; p.material = 1; md.particle_system.seed = graine; p.use_modifier_stack = True

# ---------- articles à laver
AR = {}
def art(f): AR[f.__name__[2:]] = f; return f
def tapis2(k, n=60000, long=.05, **o): r = relief2(k, carte_mat(k, .9, .05, lueur=.24), .04, .03, pas=3); poils(r, n, long, **o)
@art
def a_tim():                                                 # tapis cœur à longs poils
    k = Carte(); f = pol(k, [(.93 * 16 * sin(t) ** 3 / 16.6, .93 * (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) / 15.2 + .1) for t in [(i + .5) * math.tau / 90 for i in range(90)]]); k.f = f; k.p(f - 1, '#ff6fa6'); k.p(f + .13, '#ffd0e2'); k.p(f + .25, '#ff8ab8'); k.p(f + .42, '#fff2f8'); tapis2(k, 80000, .075, desord=.02)
@art
def a_tron():                                                # tapis rond à fleur
    k = Carte(); k.f = cer(k, 0, 0, .95); k.p(k.f - 1, '#3aa89c'); k.p(cer(k, 0, 0, .87), '#fff4dc'); k.p(cer(k, 0, 0, .8), '#ffd45a'); k.p(ros(k, 0, 0, .66, 12, .1), '#ff7a5a'); k.p(ros(k, 0, 0, .52, 8, .28), '#fff4dc'); k.p(ros(k, 0, 0, .42, 8, .3), '#4a8ae0'); k.p(ros(k, 0, 0, .24, 8, .2, pi), '#ff9ac0'); k.p(cer(k, 0, 0, .11), '#ffd45a'); [k.p(cer(k, .735 * cos(a), .735 * sin(a), .03), '#3aa89c') for a in [i * math.tau / 24 for i in range(24)]]; tapis2(k, 85000, .035)
@art
def a_batu():                                                # grand tapis à médaillon
    k = Carte(); W_, H_ = .74, .96; k.f = boi(k, 0, 0, W_, H_, .01); R, B, C, J, V = '#b3262e', '#1f3a78', '#f6e6c4', '#e0a03a', '#2f7a6a'; k.p(k.f - 1, C); k.p(boi(k, 0, 0, W_ - .03, H_ - .03), B); k.p(boi(k, 0, 0, W_ - .17, H_ - .17), J); k.p(boi(k, 0, 0, W_ - .19, H_ - .19), R)
    for i in range(-7, 8):
        for s in (-1, 1): y = i * .118; k.p(losange(k, s * (W_ - .1), y, .05, .052), J if i % 2 else R); k.p(losange(k, s * (W_ - .1), y, .022, .024), C)
    for i in range(-5, 6):
        for s in (-1, 1): x = i * .118; k.p(losange(k, x, s * (H_ - .1), .052, .05), J if i % 2 else R); k.p(losange(k, x, s * (H_ - .1), .024, .022), C)
    k.p(losange(k, 0, 0, .56, .74), B); k.p(losange(k, 0, 0, .5, .66), C); k.p(losange(k, 0, 0, .47, .62), V); k.p(ros(k, 0, 0, .3, 8, .14), J); k.p(ros(k, 0, 0, .25, 8, .16), R); k.p(ros(k, 0, 0, .16, 8, .2, pi), C); k.p(ros(k, 0, 0, .1, 8, .2), B); k.p(cer(k, 0, 0, .035), J)
    for sx in (-1, 1):
        for sy in (-1, 1): k.p(ros(k, sx * .4, sy * .6, .1, 6, .25), J); k.p(ros(k, sx * .4, sy * .6, .06, 6, .25, pi), C); k.p(ell(k, sx * .4, sy * .42, .025, .07), V); k.p(ell(k, sx * .26, sy * .68, .07, .025), V)
    for s in (-1, 1): k.p(ros(k, 0, s * .42, .07, 6, .3), J); k.p(cer(k, 0, s * .42, .025), R)
    tapis2(k, 110000, .018, desord=.006); m = tissu('#f0e0c0'); [fil([(-W_ + .02 + i * .0365, 0, s * (H_ - .01)), (-W_ + .02 + i * .0365 + random.uniform(-.01, .01), -.01, s * (H_ + .045))], .006, m) for i in range(41) for s in (-1, 1)]
@art
def a_cauvong():                                             # tapis arc-en-ciel et nuages
    k = Carte(); base = np.minimum(np.maximum(cer(k, 0, -.42, .93), -.42 - k.Y), 9); nu = [cer(k, x, y, r) for x, y, r in ((-.72, -.48, .2), (-.5, -.42, .22), (-.3, -.52, .17), (.72, -.48, .2), (.5, -.42, .22), (.3, -.52, .17), (-.52, -.58, .18), (.52, -.58, .18))]; nn = np.minimum.reduce(nu); k.f = np.minimum(np.maximum(base, -cer(k, 0, -.42, .27)), nn)
    [k.p(cer(k, 0, -.42, .95 - i * .1), c) for i, c in enumerate(('#ff5a5a', '#ff9a3a', '#ffd83a', '#5ac85a', '#4aa8f0', '#5a6ae0', '#a86ae8'))]; k.p(nn, '#ffffff'); [k.p(np.minimum(cer(k, s * .52 - .07, -.5, .022), cer(k, s * .52 + .07, -.5, .022)), '#3a3048') or k.p(np.maximum(np.abs(cer(k, s * .52, -.52, .035)) - .008, k.Y + .52), '#3a3048') for s in (-1, 1)]; [k.p(cer(k, s * .52 + d, -.55, .025), '#ffb0c8') for s in (-1, 1) for d in (-.12, .12)]; tapis2(k, 85000, .045, desord=.014)
@art
def a_long():                                                # peau de laine toute blanche
    k = Carte(); k.f = pol(k, lis([(0, .95), (.28, .8), (.62, .86), (.6, .5), (.68, 0), (.62, -.4), (.72, -.82), (.36, -.74), (0, -.96), (-.36, -.74), (-.72, -.82), (-.62, -.4), (-.68, 0), (-.6, .5), (-.62, .86), (-.28, .8)])); k.p(k.f - 1, '#fffaf0'); k.p(k.f + .3, '#ffffff', .3); r = relief2(k, carte_mat(k, .9, .2, lueur=.06), .08, .1, pas=3); poils(r, 70000, .13, .0035, desord=.05)
def koi(k, x, y, e, t, c1, c2, mir=1):
    ct, st = math.cos(t), math.sin(t); q = lambda u, v: (x + e * (u * mir * ct - v * st), y + e * (u * mir * st + v * ct)); P_ = lambda L: pol(k, [q(*a) for a in L])
    corps = P_(lis([(0, .62), (.17, .45), (.2, .15), (.13, -.18), (.12, -.45), (.05, -.6), (-.05, -.42), (-.08, -.15), (-.18, .15), (-.17, .45)])); qu = P_(lis([(.0, -.5), (.16, -.72), (.3, -1.0), (.08, -.86), (-.08, -1.02), (-.1, -.75)])); ng = np.minimum(P_(lis([(.16, .3), (.42, .2), (.4, .02), (.17, .12)])), P_(lis([(-.16, .3), (-.42, .2), (-.4, .02), (-.17, .12)])))
    [k.p(d - .012, '#c8882a') for d in (qu, ng, corps)]; k.p(qu, '#fff0dc'); k.p(ng, '#fff0dc'); k.p(corps, c1); [k.p(np.maximum(corps + .012, cer(k, *q(a, b), r * e)), c2) for a, b, r in ((.03, .42, .13), (-.05, .08, .13), (.08, -.25, .1))]; [k.p(cer(k, *q(s * .1, .47), .022 * e * 1.4), '#2a2030') for s in (-1, 1)]
@art
def a_ca():                                                  # tapis de fête aux deux carpes
    k = Carte(); W_, H_ = .82, .95; k.f = boi(k, 0, 0, W_, H_, .12); k.p(k.f - 1, '#d8242a'); k.p(k.f + .035, '#f2b83a'); k.p(k.f + .06, '#d8242a'); k.p(k.f + .13, '#f2b83a'); k.p(k.f + .145, '#17807e')
    dedans = k.f + .16; [k.p(np.maximum(dedans, np.abs(cer(k, x, y, r)) - .007), '#5ac0b0') for x, y in ((-.5, .55), (.5, -.55), (.45, .62), (-.45, -.6)) for r in (.1, .17, .24)]
    koi(k, -.2, .16, .62, -.45, '#fff6ea', '#f0502a'); koi(k, .2, -.16, .62, pi - .45, '#ff9a2a', '#fff2dc')
    for x, y, r in ((.42, .55, .16), (-.42, -.55, .16)): k.p(ros(k, x, y, r * 1.1, 8, .16), '#fff0f4'); k.p(ros(k, x, y, r * .85, 8, .2, pi), '#ff8ab0'); k.p(ros(k, x, y, r * .5, 8, .2), '#ffd0e0'); k.p(cer(k, x, y, r * .25), '#ffd23a')
    [k.p(cer(k, sx * (W_ - .1), i * .16, .022), '#f2b83a') for i in range(-4, 5) for sx in (-1, 1)]; tapis2(k, 100000, .024, desord=.008)
def coutures(k, L, c, prof=.012): [k.pli(d, prof, .008) for d in L]; [k.p(np.maximum(np.abs(np.abs(d) - .014) - .0025, (np.sin((k.X + k.Y * 1.01) * 130) - .3) * .01), c) for d in L]
@art
def a_ao():                                                  # t-shirt
    k = Carte(); P_ = [(-.3, .84), (-.17, .86), (-.08, .78), (0, .755), (.08, .78), (.17, .86), (.3, .84), (.6, .7), (.95, .36), (.7, .1), (.54, .24), (.52, -.3), (.55, -.9), (0, -.93), (-.55, -.9), (-.52, -.3), (-.54, .24), (-.7, .1), (-.95, .36), (-.6, .7)]; k.f = pol(k, lis(P_, 5)); k.p(k.f - 1, '#58b8f0'); col = np.maximum(ell(k, 0, .9, .21, .17), -ell(k, 0, .92, .165, .13)); k.p(col, '#ffffff'); plis(k, 5, .02, 1.9, (1.2, .6)); [coutures(k, [seg2(k, (s * .33, .8), (s * .545, .26)), seg2(k, (s * .92, .33), (s * .69, .13)), seg2(k, (-.53, -.85), (.53, -.85))], '#e4f6ff') for s in (-1, 1)]
    k.p(cer(k, 0, .06, .33), '#ffffff'); k.p(cer(k, 0, .06, .3), '#ffe27a'); [k.p(ros(k, 0, .04, .2, 12, .13), '#ffa62a')]; k.p(cer(k, 0, .04, .145), '#ffd23a'); [k.p(cer(k, s * .05, .07, .016), '#4a2a18') for s in (-1, 1)]; k.p(np.maximum(np.abs(cer(k, 0, .045, .06)) - .008, k.Y - .03), '#4a2a18'); relief2(k, carte_mat(k, .85, .05, bump=.0), .08, .06)
@art
def a_quan():                                                # jean
    k = Carte(); P_ = [(-.42, .93), (0, .95), (.42, .93), (.5, .4), (.6, -.9), (.14, -.93), (.02, .28), (-.02, .28), (-.14, -.93), (-.6, -.9), (-.5, .4)]; k.f = pol(k, P_) - .01; k.p(k.f - 1, '#3a66b0'); [k.p(ell(k, s * .32, .0, .13, .5), '#6a96d8', .3) for s in (-1, 1)]; plis(k, 9, .022, 2.2, (1.5, .55)); k.p(boi(k, 0, .87, .6, .07), '#2f5698'); c = '#f0a83a'; coutures(k, [seg2(k, (-.45, .8), (.45, .8)), seg2(k, (0, .8), (0, .3)), trait2(k, [(.1, .8), (.1, .52), (0, .42)]), trait2(k, [(-.42, .62), (-.27, .58), (-.2, .79)]), trait2(k, [(.42, .62), (.27, .58), (.2, .79)]), seg2(k, (-.6, -.83), (-.13, -.86)), seg2(k, (.6, -.83), (.13, -.86))], c); [k.p(boi(k, x, .87, .022, .075), '#3a66b0') or k.bosse(boi(k, x, .87, .022, .075), .015, .01) for x in (-.3, .3, -.12, .14)]; k.p(cer(k, 0, .87, .035), '#d8a03a'); k.bosse(cer(k, 0, .87, .035), .03, .02); relief2(k, carte_mat(k, .9, .0), .09, .07)
@art
def a_aodai():                                               # áo dài de soie
    k = Carte(); P_ = [(-.13, .95), (0, .93), (.13, .95), (.16, .84), (.34, .76), (.62, .3), (.93, -.12), (.78, -.24), (.45, .12), (.31, .38), (.26, .16), (.3, -.1), (.4, -.5), (.5, -.93), (0, -.96), (-.5, -.93), (-.4, -.5), (-.3, -.1), (-.26, .16), (-.31, .38), (-.45, .12), (-.78, -.24), (-.93, -.12), (-.62, .3), (-.34, .76), (-.16, .84)]; k.f = pol(k, lis(P_, 5)); k.p(k.f - 1, '#e83a5a'); plis(k, 4, .016, 1.6, (2.2, .4)); k.p(np.maximum(boi(k, 0, .9, .16, .055), k.f), '#c8203f'); k.pli(trait2(k, [(0, .86), (.16, .7), (.3, .5)]), .014, .008); [k.p(cer(k, x, y, .016), '#ffd86a') for x, y in ((.02, .85), (.1, .77), (.18, .67), (.25, .57))]; k.p(np.maximum(k.f + .03, -(k.f + .042)) if 0 else np.abs(k.Y + .88 + .02 * np.cos(k.X * 3)) - .012, '#ffd86a')
    for x, y, r in ((-.16, -.62, .12), (.14, -.42, .09), (.2, -.72, .1), (-.2, -.3, .07), (0, .25, .07), (.02, -.82, .06), (-.08, .5, .05), (-.34, -.8, .06)): k.p(ros(k, x, y, r, 5, .24, 1), '#fff0e0'); k.p(ros(k, x, y, r * .55, 5, .24, 1), '#ffb0c0'); k.p(cer(k, x, y, r * .2), '#ffd23a')
    [k.p(ell(k, x, y, .012, .05, t), '#ffd86a') for x, y, t in ((-.02, -.55, .7), (.05, -.62, -.6), (-.28, -.48, .4), (.29, -.56, -.5), (-.05, -.4, .9), (.08, .1, .6))]; relief2(k, carte_mat(k, .32, .08, coat=.35), .06, .05)
@art
def a_chan():                                                # couette en patchwork
    k = Carte(); k.f = boi(k, 0, 0, .9, .93, .08); CS = ('#ff9ab4', '#8ad0f0', '#ffe08a', '#a8e0a0', '#c8a8f0', '#ffb88a')
    for i in range(5):
        for j in range(5):
            x, y = (i - 2) * .36, (j - 2) * .372; n = (i * 2 + j * 3) % 6; k.p(boi(k, x, y, .18, .186), CS[n]); m = (i + j) % 4
            if m == 0: k.p(ros(k, x, y, .09, 5, .2, 1), '#ffffff'); k.p(cer(k, x, y, .03), '#ffd23a')
            elif m == 1: [k.p(cer(k, x + a, y + b, .02), '#ffffff') for a in (-.09, 0, .09) for b in (-.09, 0, .09)]
            elif m == 2: k.p(pol(k, [(x + (.09 if q % 2 == 0 else .042) * sin(q * pi / 5), y + (.09 if q % 2 == 0 else .042) * cos(q * pi / 5)) for q in range(10)]), '#ffffff')
            else: [k.p(np.maximum(np.abs(k.Y - y - a) - .012, boi(k, x, y, .13, .16)), '#ffffff') for a in (-.09, -.03, .03, .09)]
            k.bosse(boi(k, x, y, .175, .18, .05), .07, .1)
    k.p(-(k.f + .035), '#ffffff'); plis(k, 3, .012, 2.6); relief2(k, carte_mat(k, .85, .08), .08, .06)
@art
def a_giay():                                                # paire de baskets, de profil
    k = Carte()
    for s, dy in ((1, .47), (-1, -.47)):
        q = lambda L: [(s * a, dy + b) for a, b in L]; sem = boi(k, 0, dy - .25, .89, .1, .09); ti = pol(k, lis(q([(-.8, -.17), (-.84, .1), (-.74, .36), (-.5, .37), (-.3, .31), (-.16, .37), (.02, .34), (.24, .16), (.58, .09), (.82, .0), (.86, -.16), (.8, -.24), (0, -.24), (-.76, -.24)]), 6)); f = np.minimum(sem, ti); k.f = np.minimum(k.f, f); k.p(ti, '#ffffff'); k.p(np.maximum(ti, pol(k, lis(q([(.5, .16), (.56, -.24), (.95, -.3), (.95, .16)]), 6))), '#ff5a6a'); k.p(np.maximum(ti, pol(k, lis(q([(-.95, .45), (-.95, -.25), (-.6, -.2), (-.55, .1), (-.66, .45)]), 6))), '#ff5a6a'); k.p(np.maximum(ti, pol(k, lis(q([(-.42, -.2), (-.2, .1), (.05, -.2)]), 6))) , '#4aa8f0'); st = pol(k, [(s * -.27 + .13 * (1 if i % 2 == 0 else .5) * sin(i * pi / 5), dy - .0 + .13 * (1 if i % 2 == 0 else .5) * cos(i * pi / 5)) for i in range(10)]); k.p(st, '#ffd23a'); k.p(sem, '#fff4e0'); k.p(np.maximum(np.abs(k.Y - dy + .27) - .012, sem + .01), '#ff5a6a'); [k.p(d, '#ffffff') or k.bosse(d, .05, .02) or k.p(np.abs(d) - .004, '#c0c8d8') for d in (seg2(k, *q([(-.06 + i * .085, .33 - i * .075), (.02 + i * .085, .38 - i * .075 - .1)])) - .022 for i in range(4))]; k.p(ell(k, s * -.5, dy + .35, .22, .035), '#3a4668'); k.bosse(sem, .06, .05)
    plis(k, 6, .006, 3); relief2(k, carte_mat(k, .6, .05, coat=.15), .16, .16)
@art
def a_gau():                                                 # ours en peluche
    m, c = poil('#d8965a'), poil('#ffe4c0'); L = [bille(0, 0, -.28, 1, m, (.5, .36, .5)), bille(0, -.02, .42, 1, m, (.5, .38, .44))] + [bille(s * .38, .0, .8, 1, m, (.17, .1, .17)) for s in (-1, 1)] + [bille(s * .58, -.06, -.08, 1, m, (.17, .17, .36), (0, s * -.75, 0)) for s in (-1, 1)] + [bille(s * .36, -.12, -.74, 1, m, (.22, .22, .24)) for s in (-1, 1)]; [poils(o, int(9000 * (2.5 if i < 2 else 1)), .045, .003, desord=.02) for i, o in enumerate(L)]
    M_ = [bille(0, -.24, -.3, 1, c, (.32, .16, .34)), bille(0, -.28, .3, 1, c, (.23, .17, .17))] + [bille(s * .38, -.07, .8, 1, c, (.1, .06, .1)) for s in (-1, 1)] + [bille(s * .36, -.31, -.76, 1, c, (.13, .05, .14)) for s in (-1, 1)]; [poils(o, 6000, .025, .003, desord=.012) for o in M_]; [bille(s * .18, -.4, .48, .055, NOIR()) for s in (-1, 1)]; bille(0, -.47, .37, 1, NOIR(), (.065, .04, .045)); [bille(s * .13, -.42, .02, 1, tissu('#e8344a'), (.15, .07, .11), (0, s * .2, 0)) for s in (-1, 1)]; bille(0, -.46, .02, .06, tissu('#c8203a'))

# ---------- objets et outils (face au joueur)
def BIDON(c, c2, dessin, forme=0):                           # flacons des produits
    if forme == 0: bloc(0, 0, -.3, 1.05, .62, 1.35, ar(c, r=.18, coat=.9), .22, seg=5); cyl(0, 0, .5, .2, .24, ar(BL)); bloc(-.12, 0, .78, .78, .34, .3, ar(c2, r=.2), .1); bloc(-.56, 0, .8, .16, .16, .14, ar(BL), .04); fil([(-.14, 0, .64), (-.32, 0, .42), (-.26, 0, .3)], .06, ar(c2))
    elif forme == 1: bloc(0, 0, -.18, 1.2, .72, 1.55, ar(c, r=.18, coat=.9), .24, seg=5); cyl(.18, 0, .72, .26, .28, ar(c2)); AN(-.42, .52, .24, .09, ar(c, r=.18), 0)
    else: cyl(0, 0, -.2, .56, 1.5, mat(c, .2, coat=.9), bev=.08); cyl(0, 0, .58, .58, .16, ar(c2), bev=.05); cyl(0, 0, .74, .24, .2, ar(c2))
    PL(0, -.28, .8, .74, ar('#fffaf0'), -.37 if forme == 1 else -.33 if forme == 0 else -.53, .07, .1); INC(dessin, 0, (-.42 if forme == 1 else -.38 if forme == 0 else -.6), -.28, 0, .3)
def GOUTTE(c): return lambda: tour(0, 0, -.9, [(0, 0), (.5, .12), (.72, .55), (.55, 1.05), (.18, 1.6), (0, 1.95)], mat(c, .1, coat=1))
def o_shampoing(): BIDON('#ff7ab8', '#ffffff', lambda: [bille(x, 0, z, r, mat('#8ad8ff', .06, coat=1)) for x, z, r in ((-.4, -.2, .5), (.45, .1, .4), (-.05, .6, .3))], 1)
def o_degraissant(): BIDON('#ffb82a', '#ff6a2a', GOUTTE('#8a6a1a'))
def o_enzyme(): BIDON('#4ac06a', '#ffffff', lambda: tour(0, 0, -.8, [(0, 0), (.45, .05), (.5, .9), (.22, 1.2), (.2, 1.6), (0, 1.62)], ar(R_)))
def o_oxygene(): BIDON('#4a90f0', '#ffd23a', lambda: (TX('O', -.28, 0, 1.2, B_, 0), TX('2', .52, -.45, .7, B_, 0)), 2)
def o_alcool(): BIDON('#9a6af0', '#ffffff', lambda: (BOUTS((-.6, -.6), (.3, .3), .2, ar(N_), 0), cone((.25, 0, .25), (.85, 0, .85), .26, ar(J_))))
def o_froid(): BIDON('#7ad8f0', '#ffffff', lambda: [BOUTS((-.8 * cos(a), -.8 * sin(a)), (.8 * cos(a), .8 * sin(a)), .11, ar('#4aa8f0'), 0) for a in (0, 1.047, 2.094)], 2)
def LANCE(buse, c, f):
    def g(): BOUTS((-.15, 0), (1.0, 0), .11, met('#8a94a8'), 0); PO([(-.95, .28), (-.1, .28), (-.02, .02), (-.1, -.2), (-.5, -.2), (-.66, -.85), (-1.02, -.8), (-.9, -.15)], ar(J_), 0, .42, .09); PO([(-.5, -.25), (-.36, -.25), (-.44, -.62), (-.56, -.62)], ar(N_), 0, .16, .04); fil([(-.85, 0, -.8), (-.8, 0, -1.15), (-.3, 0, -1.25), (.3, 0, -1.1)], .09, ar(N_)); INC(f, 1.05, 0, 0, 0, 1)
    INC(g, a=0)
def o_jet0(): LANCE(0, R_, lambda: cyl(.1, 0, 0, .16, .34, ar(R_), rot=(0, pi / 2, 0), r2=.09))
def o_jet1(): LANCE(1, V_, lambda: (PO([(-.08, .12), (.3, .42), (.3, -.42), (-.08, -.12)], ar(V_), 0, .26, .05)))
def o_jet2(): LANCE(2, B_, lambda: (cyl(.14, 0, 0, .3, .36, ar(B_), rot=(0, pi / 2, 0)), [bille(.34, .17 * cos(a), .17 * sin(a), .06, ar(BL)) for a in (0, 2.1, 4.2)]))
def o_brosse(): bloc(0, 0, .28, 1.9, .8, .4, bs('#e8a860', 'x'), .18); bloc(0, 0, .62, .9, .34, .34, bs('#e8a860', 'x'), .14); [cyl(-.8 + i * .145, y, -.2, .05, .62, tissu(('#58b8f0', '#ffffff')[i % 2]), v=8) for i in range(12) for y in (-.28, -.1, .1, .28)]
def o_rotative(): cyl(0, 0, .2, .85, .34, ar(R_), bev=.1); cyl(0, 0, -.18, .8, .4, tissu('#fff4d8'), v=40); [cyl(.72 * cos(a), .72 * sin(a), -.3, .06, .42, tissu('#f0d890'), v=8) for a in [i * math.tau / 26 for i in range(26)]]; bloc(0, 0, .55, .7, .6, .45, ar('#3a4050'), .12); fil([(0, 0, .7), (.2, 0, 1.1), (.75, 0, 1.3), (1.05, 0, 1.15)], .1, ar(N_)); BO(0, .62, .1, V_, -.32)
def o_racloir(): PL(0, -.55, 2.1, .16, met(), 0, .22, .05); PL(0, -.72, 2.1, .2, ar(N_), 0, .1, .02); BOUTS((0, -.5), (0, .95), .11, ar(B_), 0); PL(0, -.38, .5, .24, ar(B_), 0, .28, .07)
def o_fer(): PO([(-.95, -.45), (1.05, -.45), (.7, -.05), (.2, .2), (-.85, .25)], ar('#5a8af0', r=.18), 0, .8, .14); PL(.05, -.52, 2.05, .13, met(), 0, .86, .04); fil([(-.75, 0, .2), (-.7, 0, .68), (0, 0, .75), (.35, 0, .55), (.4, 0, .1)], .13, ar(BL)); DI(-.2, 0, .16, ar(J_), -.42, .06); fil([(-.8, 0, .6), (-1.1, 0, .9), (-1.0, 0, 1.2)], .06, ar(N_))
def o_chiffon(): bille(0, 0, -.2, 1, tissu('#ffd23a'), (1.0, .5, .5)); bille(-.35, -.15, .15, 1, tissu('#ffe27a'), (.5, .4, .42)); bille(.4, -.1, .1, 1, tissu('#ffc82a'), (.5, .4, .38)); [PL(x, z, .9, .05, ar(R_), -.5, .03, .01, a) for x, z, a in ((-.1, -.2, .1), (.1, -.4, -.05))]
def o_s_gras(): TACHE('#a87c1a', 11, .05, .82)
def o_s_sauce(): TACHE('#d8301c', 12, .15); [BO(x, z, .07, '#ff7a4a', -.1, (1, .5, .8)) for x, z in ((-.3, .1), (.35, -.12), (.1, .22))]
def o_s_encre(): TACHE('#2a2f9a', 13, .1)
def o_s_cafe(): TACHE('#6a3414', 14, .2, .9); o = CUR[-1]
def o_s_gum(): m = mat('#ff86b8', .3, coat=.6, sub=.3); bille(0, 0, 0, 1, m, (.8, .3, .55)); [bille(x, 0, z, 1, m, (a, .22, b)) for x, z, a, b in ((-.6, .2, .35, .25), (.6, -.2, .4, .22), (.3, .4, .3, .25), (-.3, -.4, .32, .2))]
for _n, _f in list(globals().items()):
    if _n.startswith('o_') and callable(_f) and _n[2:] in ('shampoing', 'degraissant', 'enzyme', 'oxygene', 'alcool', 'froid', 'jet0', 'jet1', 'jet2', 'brosse', 'rotative', 'racloir', 'fer', 'chiffon', 's_gras', 's_sauce', 's_encre', 's_cafe', 's_gum'): O[_n[2:]] = _f
PENTE.update({n: 0 for n in O if n.startswith('s_')}); PENTE.update(rotative=24, brosse=20)
def g_giatdo():                                              # logo : tapis enroulé, jet et bulles
    INC(lambda: (cyl(0, 0, 0, .42, 1.7, tissu('#ff7ab0'), rot=(0, pi / 2, 0)), [cyl(x, 0, 0, .43, .12, tissu('#fff4dc'), rot=(0, pi / 2, 0)) for x in (-.55, 0, .55)], bloc(0, -.55, -.38, 1.7, 1.1, .1, tissu('#ff7ab0'), .04)), 0, .1, -.42); INC(lambda: O['jet1'](), -.1, -.2, .55, .5, .62); [bille(x, -.6, z, r, mat('#d8f4ff', .03, alpha=.6, coat=1)) for x, z, r in ((-.75, -.5, .24), (-.45, -.75, .17), (.6, -.7, .22), (.85, -.35, .15), (.2, -.82, .13))]; [bille(.62 + i * .07, -.4, .0 - i * .13, .07, mat('#6ac8ff', .05, coat=1)) for i in range(3)]

# ---------- textures plein cadre
def tex_boue():
    k = Carte(1000); k.f = np.full_like(k.X, -9); r = np.random.RandomState(4); h = np.zeros_like(k.X)
    for o in range(7):
        f = 2.2 * 1.9 ** o
        for _ in range(4): a = r.rand() * 6.28; h += np.sin(f * (k.X * cos(a) + k.Y * sin(a)) + 1.4 * np.sin(f * .6 * (k.Y * cos(a) - k.X * sin(a)) + r.rand() * 6) + r.rand() * 6) / 1.75 ** o
    h = (h - h.mean()) / h.std(); k.h = h * .022; k.p(k.f, '#6a4526'); k.c *= (1 + .16 * h)[..., None]; k.c = np.clip(k.c, 0, 1); relief2(k, carte_mat(k, .32, .05, coat=.7, bump=.25), .01, .01, e=1.02, pas=2); random.seed(3); m = [mat(c, .75, bump=.5) for c in ('#7a5a3a', '#8a7a68', '#5a3a20')]; [bille(random.uniform(-1, 1), -.03, random.uniform(-1, 1), random.uniform(.008, .026), random.choice(m), (1.2, .8, 1)) for _ in range(140)]; [fil([(x, -.045, z), (x + .04 * cos(a), -.06, z + .04 * sin(a)), (x + .09 * cos(a + .3), -.045, z + .09 * sin(a + .3))], .004, mat('#8a9a3a', .8)) for x, z, a in [(random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(0, 6)) for _ in range(26)]]
def tex_mousse():
    random.seed(7); PL(0, 0, 2.2, 2.2, mat('#f4fbff', .6, sub=.2), .1, .05, 0); m = mat('#ffffff', .12, coat=1, sub=.25); b = bpy.data.meshes.new('b'); V, F_, base = [], [], None
    bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=9); q = bpy.context.object; P0 = np.array([v.co[:] for v in q.data.vertices]); T0 = [tuple(p.vertices) for p in q.data.polygons]; bpy.data.objects.remove(q)
    for i in range(2600): r = random.choice((.018, .026, .034, .05, .07)) * random.uniform(.8, 1.2); c = np.array((random.uniform(-1.05, 1.05), -random.uniform(0, .06), random.uniform(-1.05, 1.05))); n = len(V) * len(P0); V.append(P0 * r + c); F_.extend([tuple(j + n for j in f) for f in T0])
    b.from_pydata(np.concatenate(V).tolist(), [], F_); b.polygons.foreach_set('use_smooth', np.ones(len(F_), bool)); o = bpy.data.objects.new('b', b); COL.objects.link(o); b.materials.append(m)
def tex_gouttes():
    random.seed(9); m = mat('#e8f8ff', .02, alpha=.5, coat=1); [bille(random.uniform(-1, 1), 0, random.uniform(-1, 1), random.choice((.008, .012, .018, .028)), m, (1, .5, random.uniform(1, 1.35))) for _ in range(420)]
TEX = dict(boue=tex_boue, mousse=tex_mousse, gouttes=tex_gouttes)

# ---------- aire de lavage vue du dessus
def fond_cour(c1='#8fa8b8', c2='#9fb6c4', joint='#5a707e'):
    random.seed(2); PL(0, 0, 14, 14, mat(joint, .5), .3, .1, 0); M_ = [mat(c, .16, coat=.8, bump=.05) for c in (c1, c2, c2)]; [PL(-5.4 + i * 1.2, -6.6 + j * 1.2, 1.15, 1.15, random.choice(M_), .1, .2, .03) for i in range(10) for j in range(12)]
    PL(0, -5.15, 8.2, .62, met('#5a6472'), -.02, .12, .05); [PL(-3.9 + i * .3, -5.15, .14, .44, mat('#1a2028', .5), -.1, .05, .03) for i in range(27)]
    random.seed(5); [bille(x, 0, z, 1, mat('#cfe6f2', .02, alpha=.35, coat=1), (r * 1.5, .02, r)) for x, z, r in [(random.uniform(-5, 5), random.uniform(-5, 5.4), random.uniform(.15, .5)) for _ in range(16)]]
    INC(lambda: (cyl(0, 0, 0, .62, 1.0, ar(R_), rot=(pi / 2, 0, 0), r2=.72), cyl(0, -.42, 0, .62, .06, mat('#8ad8ff', .04, coat=1), rot=(pi / 2, 0, 0)), [bille(x, -.5, z, r, mat('#fafeff', .1, coat=1)) for x, z, r in ((-.2, .1, .2), (.15, -.1, .24), (.1, .3, .15), (-.3, -.25, .14), (.4, .15, .12))]), -4.15, -.2, 4.75, 0, 1.0); INC(lambda: (cyl(0, 0, 0, .75, .5, ar(J_), rot=(pi / 2, 0, 0)), [AN(0, 0, .95 + i * .2, .1, ar('#2fa85a'), -.05 - i * .02) for i in range(3)], cyl(0, -.3, 0, .28, .3, met(), rot=(pi / 2, 0, 0))), 4.05, -.2, 4.75, 0, .8); fil([(4.0, -.3, 3.7), (4.6, -.1, 2.6), (4.95, -.1, 1.2), (4.75, -.1, -.4), (5.3, -.1, -2)], .1, ar('#2fa85a'))
def fond_jardin(): fond_cour('#b8a890', '#c8b8a0', '#7a8a4a')
def fond_salon(): fond_cour('#f0c8d4', '#fbe4ea', '#c890a4')
FO = dict(cour=fond_cour, terrasse=fond_jardin, rose=fond_salon)

# ---------- rendu
def rendre(nom, w, h, larg, alpha, expo=-.15, lum_=1.0, ciel_=.6):
    cam, o = camera_monde('#e8ecff', ciel_); cam.type = 'ORTHO'; o.rotation_euler = (pi / 2, 0, 0); o.location = (0, -20, 0); cam.ortho_scale = larg; cam.sensor_fit = 'HORIZONTAL'; soleil((.75, .75, -.95), 2.8 * lum_, '#fff2e2', .2); soleil((-.9, .5, .2), .7 * lum_, '#ccd8ff', .8); regle(alpha); S.view_settings.exposure = expo; r = S.render; r.resolution_x, r.resolution_y = w, h; r.hair_type = 'STRAND'; r.image_settings.quality = 88; r.filepath = os.path.join(OUT, nom + '.webp'); bpy.ops.render.render(write_still=True)
os.makedirs(OUT, exist_ok=True); bpy.context.preferences.edit.use_global_undo = False
if JOBS == ['outils']: JOBS = ['o:' + n for n in O]
for job in JOBS:
    t0 = time.time(); raz(); t, n = job.split(':')
    try:
        if t == 'a': AR[n](); rendre(n, PX, PX, 2.2, True, .06 if n in ('tim', 'tron', 'batu', 'cauvong', 'long', 'ca', 'gau') else -.1)
        elif t == 't': TEX[n](); rendre(n, PX, PX, 2.0, n == 'gouttes')
        elif t == 'o': objet3d(n)
        elif t == 'f': FO[n](); rendre('f-' + n, PX, round(PX * 1.1), 11, False, -.2)
        elif t == 'logo':
            INC(g_giatdo, 0, 0, 0, 0, 1, rad(-20), rad(13)); rendre('giatdo', PX, PX, 2.6, True)
        print('FAIT', job, round(time.time() - t0, 1), 's', flush=True)
    except Exception as e: import traceback; print('Error', job, e, traceback.format_exc()[-500:], flush=True)
