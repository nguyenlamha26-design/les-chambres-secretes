# Suite de mets3d.py : riz brisé grillé (comtam) et donuts (donut). Chargé par plats3d.py juste avant le rendu.
# ---- contour des donuts : 0 anneau, 1 cœur, 2 fleur. Même calcul que « contour » dans cuisine.js ; l'angle 0 est à droite, +90° vers le haut.
def contour(k):
    if k == 0: return [1.0] * 180
    if k == 2: return [.89 + .11 * cos(6 * i * math.tau / 180) for i in range(180)]
    l = []
    for i in range(1441):
        t = i * math.tau / 1440; x, y = 16 * sin(t) ** 3 / 16, (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t) + 2.5) / 16; l.append((math.atan2(y, x) % math.tau, math.hypot(x, y)))
    return [.7 * min(l, key=lambda q: min(abs(q[0] - a), math.tau - abs(q[0] - a)))[1] + .3 for a in [i * math.tau / 180 for i in range(180)]]
DR, DH, DE_ = 1.6, .3, .44                                   # rayon, trou, demi-épaisseur
def ronde(k, f0, f1, M, m, gros=0, vague=0, bande=None):    # portion de pâte entre deux angles de la section (0 : bord extérieur, pi/2 : dessus)
    F_ = contour(k); N = 180; V, F = [], []
    for i in range(N):
        a = i * math.tau / N; R = DR * F_[i]; h = DR * DH; mi, de = (R + h) / 2, (R - h) / 2; w = vague * (.5 * sin(a * 9 + 1) + .3 * sin(a * 14) + .25 * sin(a * 5 + 2))
        for j in range(M + 1):
            p = (f0 - w) + (f1 - f0 + 1.3 * w) * j / M; e = gros * min(1, 5 * min(j, M - j) / M + .25) if gros else 0; q = mi + (de + e) * cos(p); V.append((q * cos(a), q * sin(a), (DE_ + e) * sin(p) + .012 * noise.noise(Vector((q * cos(a) * 3, q * sin(a) * 3, p)))))
    k1 = M + 1; F = [(i * k1 + j, ((i + 1) % N) * k1 + j, ((i + 1) % N) * k1 + j + 1, i * k1 + j + 1) for i in range(N) for j in range(M)]; o = maillage(V, F, m)
    if bande:
        o.data.materials.append(bande)
        for q, p in enumerate(o.data.polygons):
            f = f0 + (f1 - f0) * ((q % M) + .5) / M
            if abs(f) < .2 or abs(f - math.tau) < .2 or abs(f - pi) < .2: p.material_index = 1
    return o
def BEIGNET(k): ronde(k, 0, math.tau, 48, mat('#dadada', .55, coat=.25, sub=.15, bump=.25), bande=mat('#ffffff', .6, sub=.2, bump=.2))
def GLACAGE(k): o = ronde(k, .34, pi - .3, 30, CL(.12, 1), gros=.07, vague=.2)
def ASSIETTED():
    tour(0, 0, -.72, [(0, 0), (1.5, 0), (1.9, .1), (2.14, .24), (2.16, .28), (2.12, .3), (1.86, .18), (1.7, .1), (0, .08)], ar('#fff6f9', r=.18, coat=1), 96); tore(0, 0, -.44, 2.05, .03, ar('#ff8fb8', r=.2)); [bille(1.9 * cos(a), 1.9 * sin(a), -.5, 1, ar('#ffb6d0', r=.3), (.07, .07, .02)) for a in [i * math.tau / 28 for i in range(28)]]
# ---- garnitures des donuts
def b_mats(v): bille(0, 0, 0, 1, mat('#ffffff', .1, coat=1, sub=.1), (1, 1, .42)); bille((.22, -.22)[v], -.18, .3, 1, mat('#1c1420', .06, coat=1), (.52, .52, .22)); bille((.4, -.02)[v], .06, .5, .15, mat('#ffffff', .1, emi=.6))
def b_oreil(v):
    def f(): PO([(-.78, -.9), (-.86, -.1), (-.62, .75), (-.3, 1.0), (.1, .78), (.55, .2), (.82, -.5), (.78, -.9)], mat('#c8813c', .55, coat=.3, bump=.15), 0, .34, .1); PO([(-.46, -.62), (-.52, -.05), (-.36, .5), (-.2, .62), (.04, .42), (.36, -.1), (.48, -.62)], mat('#ffa6bf', .35, coat=.6, sub=.2), -.16, .12, .05)
    INC(f, 0, 0, 0, (.1, -.1)[v], 1)
def b_guimau(v): c = ('#ffb3cf', '#fff6ee', '#bfe3ff')[v]; INC(lambda: (cyl(0, 0, 0, .72, 1.15, mat(c, .75, sub=.35), bev=.2), cyl(0, 0, .5, .5, .12, mat('#ffffff', .8, sub=.3), bev=.04)), 0, 0, 0, (.35, -.3, 1.1)[v], 1, 0, (.2, .3, -.2)[v])
# ---- riz brisé : dôme de grains
RIZ = (('#fffdf6', '#f6f0e0', '#ffffff'), ('#b98a62', '#a3744e', '#d0a67c'), ('#ffd86a', '#f6c648', '#ffe9a0'))
def COM(k):
    c = RIZ[k]; rnd = random.Random(11 + k); m = [mat(q, .5, coat=.25, sub=.35) for q in c]; h = lambda r: .62 * max(0, 1 - (r / 1.42) ** 2.6); N, M = 90, 24
    maillage([((1.4 * f + .001) * cos(t), (1.4 * f + .001) * sin(t), h(1.4 * f + .001) - .05) for f in [i / M for i in range(M + 1)] for t in [j * math.tau / N for j in range(N)]], [(i * N + j, (i + 1) * N + j, (i + 1) * N + (j + 1) % N, i * N + (j + 1) % N) for i in range(M) for j in range(N)], m[1])
    for z in range(3):
        V, F = [], []
        for _ in range(1500):
            r = 1.5 * math.sqrt(rnd.random()); a = rnd.random() * math.tau; p = Vector((r * cos(a), r * sin(a), h(r) + rnd.uniform(-.01, .035))); d = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, .35))).normalized(); u = d.cross(Vector((.1, .2, 1))).normalized(); w = u.cross(d); L, e = rnd.uniform(.035, .075), .024; b = len(V)
            for s, q in ((-1, .35), (-.6, 1), (.6, 1), (1, .35)): V += [tuple(p + d * L * s + (u * cos(t) + w * sin(t)) * e * q) for t in [i * math.tau / 6 for i in range(6)]]
            F += [(b + i * 6 + j, b + i * 6 + (j + 1) % 6, b + i * 6 + 6 + (j + 1) % 6, b + i * 6 + 6 + j) for i in range(3) for j in range(6)] + [tuple(b + 5 - j for j in range(6)), tuple(b + 18 + j for j in range(6))]
        maillage(V, F, m[z])
    if k == 2: [bille(r * cos(a), r * sin(a), h(r) + .05, 1, mat(q, .4, coat=.5), (.07, .06, .04)) for r, a, q in [(1.25 * math.sqrt((i + .5) / 34), i * 2.4, ('#fff2b8', '#5ab83c', '#ff8a2a')[i % 3]) for i in range(34)]]
# ---- viandes grillées : chair claire que le jeu teinte, os à part
COTEL = [(-.95, .1), (-.78, .62), (-.3, .82), (.25, .68), (.62, .42), (.82, .1), (.78, -.28), (.45, -.6), (0, -.78), (-.5, -.72), (-.84, -.38)]
def lisse_p(P, n=6):
    k = len(P); r = []
    for i in range(k):
        a, b, c, d = [Vector(P[(i + q) % k]) for q in (-1, 0, 1, 2)]
        for j in range(n): t = j / n; r.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return r
def COTELETTE(os_):
    def f():
        if os_: tube(lisse_c([(-.98, 0, .0), (-.72, .32, .1), (-.2, .46, .14), (.3, .36, .14)]), lambda q: .1 - .04 * q, mat('#fbf0d8', .35, coat=.6, sub=.2), 12); tube([(.74, 0, .28), (.98, 0, .4), (1.12, 0, .46)], lambda q: .1 + .05 * q, mat('#fbf0d8', .35, coat=.6, sub=.2), 12)
        else:
            o = None; C = lisse_p(COTEL); N, M = len(C), 12; cx, cy = 0, 0; V = [(x * q, y * q, .17 * (1 - q ** 6) ** .5 * (1 + .25 * noise.noise(Vector((x * q * 2.5, y * q * 2.5, 1)))) + .05 * sin(3 * x * q)) for q in [max(.01, i / M) for i in range(M + 1)] for x, y in C]; maillage(V, [(i * N + j, (i + 1) * N + j, (i + 1) * N + (j + 1) % N, i * N + (j + 1) % N) for i in range(M) for j in range(N)], CL(.3, .7, .35))
            maillage([(x, y, .0 + .05 * sin(3 * x)) for x, y in C] + [(x * .97, y * .97, -.16) for x, y in C], [(j, (j + 1) % N, N + (j + 1) % N, N + j) for j in range(N)], CL(.35, .6, .3)); [tube([(x0 + .5 * t, -.62 + 1.2 * t, .2 - .11 * abs(2 * t - 1) ** 2 + .05 * sin(3 * (x0 + .5 * t))) for t in [i / 10 for i in range(11)]], lambda q: .05 * (1 - abs(2 * q - 1) ** 3) + .004, mat('#6e6e6e', .6), 8, plat=.5) for x0 in (-.72, -.34, .04)]
    INC(f, 0, 0, 0, 0, 1, .15, .12)
def b_nemn(v):
    INC(lambda: (tube([(-.95 + i * .095, .04 * sin(i * .5 + v), 0) for i in range(21)], lambda f: .34 * max(.25, 1 - abs(2 * f - 1) ** 7), CL(.3, .8, .3), 24), [tube([(x + .1 * cos(t), .36 * sin(t) * -1, .36 * cos(t)) for t in [-.6 + i * .2 for i in range(9)]], .035, mat('#707070', .6), 6) for x in (-.5, -.1, .3)]), 0, 0, 0, (.1, -.12)[v], 1, (.2, -.25)[v], 0)
def b_bi(v): INC(lambda: (TIGE(1.05, .085, mat(('#f2dcae', '#e2c088')[v], .5, coat=.4, sub=.35, bump=.2), (.26, -.2)[v], .3), [bille(-.8 + .2 * i, -.1 + .05 * sin(i * 5), .1 * sin(i * 3) + (.26, -.2)[v] * (1 - (-.8 + .2 * i) ** 2) * .6, .045, mat('#c8934e', .8)) for i in range(9)]), 0, 0, 0, (.08, -.1)[v], 1, (.3, -.4)[v], 0)
def b_chatr(v):
    def f(): bloc(0, 0, -.1, 1.9, 1.0, .62, mat('#c98f54', .5, coat=.35, sub=.2, bump=.25), .07); bloc(0, 0, .26, 1.92, 1.02, .2, mat('#ffb41e', .18, coat=1, sub=.3), .07); [bille(-.85 + 1.7 * ((i * 7) % 19) / 19, -.5, -.34 + .42 * ((i * 5) % 11) / 11, 1, mat(('#f2dcae', '#5a3a2a', '#ffcf6a')[i % 3], .6), (.09, .02, .045), (0, i, 0)) for i in range(19)]
    INC(f, 0, 0, 0, (.06, -.06)[v], 1, (.3, -.35)[v], .1)
NV = dict(mats=2, oreil=2, guimau=3, bi=2, chatr=2); VAR.update(NV); CLAIR.update(nemn=2)
P.update({f'{n}{i}': (lambda n=n, i=i: globals()['b_' + n](i)) for q in (NV, dict(nemn=2)) for n, k in q.items() for i in range(k)})
NB.update(mats=(9, .42), oreil=(7, .52), guimau=(9, .44), bi=(44, .46), chatr=(7, .56)); FD.update(mats='#f0e8f0', oreil='#b8763a', guimau='#ffd8e6', bi='#d8b888', chatr='#b8803e')
P.update({'bac-' + n: (lambda n=n: bac(n)) for n in NV})
def bac_viande(n):
    c = {'csuon': '#b4602a', 'cnem': '#b85a34'}[n]; anc = globals()['CL']; globals()['CL'] = lambda r=.4, k=.5, b=.0: mat(c, r, coat=k, sub=.12, bump=b); VAR['dx0'] = 1; tour(0, 0, -.72, [(0, 0), (.62, 0), (.66, .08), (1.05, .42), (1.22, .78), (1.2, .82), (1.13, .78), (.95, .44), (0, .3)], ar('#fffaf0', r=.2, coat=1)); tore(0, 0, .07, 1.2, .035, ar('#e0702a', r=.2)); bille(0, 0, -.2, 1, mat(c, .8), (.95, .95, .3))
    if n == 'csuon': [INC(lambda: (COTELETTE(0), COTELETTE(1)), x, y, z, a, .68, b) for x, y, z, a, b in ((-.25, .2, .2, .1, .3), (.25, -.15, .42, -.15, -.5))]
    else: [INC(lambda: b_nemn(i % 2), x, y, z, 0, .62, b) for i, (x, y, z, b) in enumerate(((-.3, .35, .15, .2), (.3, .1, .2, .1), (-.2, -.25, .3, -.15), (.15, 0, .55, .5)))]
    globals()['CL'] = anc
P.update({'bac-' + n: (lambda n=n: bac_viande(n)) for n in ('csuon', 'cnem')})
P['bac-gviet'] = lambda: POT('#9a86e0')
for k in range(3): CADRE['beig%d' % k] = ((lambda k=k: BEIGNET(k)), 3.6, 2.8, 0, EL); CADRE['glac%d' % k] = ((lambda k=k: GLACAGE(k)), 3.6, 2.8, 0, EL); CADRE['rizc%d' % k] = ((lambda k=k: COM(k)), 3.2, 2.4, .1, EL)
CADRE['assietted'] = (ASSIETTED, 4.6, 2.8, -.3, EL); CADRE['cotel'] = ((lambda: COTELETTE(0)), 2.5, 2.0, 0, .95); CADRE['cotelos'] = ((lambda: COTELETTE(1)), 2.5, 2.0, 0, .95)
P.update({k: v[0] for k, v in CADRE.items()})
