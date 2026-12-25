# Suite de plats3d.py : ingrédients et plats des neuf autres restaurants. Chargé par plats3d.py juste avant le rendu.
def tube(P, R, m, k=20, rid=0, amp=.0, tors=0, plat=1):      # tuyau de rayon variable, avec ou sans cannelures
    V, F, n = [], [], len(P); P = [Vector(p) for p in P]
    for i, p in enumerate(P):
        d = (P[min(n - 1, i + 1)] - P[max(0, i - 1)]).normalized(); u = d.cross(Vector((0, 0, 1))); u = u.normalized() if u.length > .02 else Vector((1, 0, 0)); w = u.cross(d); r = R(i / (n - 1)) if callable(R) else R
        for j in range(k): a = j * math.tau / k; q = r * (1 + amp * cos(rid * a + tors * i)); V.append(tuple(p + u * q * cos(a) + w * q * sin(a) * plat))
    F = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(n - 1) for j in range(k)] + [tuple(range(k))[::-1], tuple((n - 1) * k + j for j in range(k))]; return maillage(V, F, m)
def arc(r, a0, a1, n=20, z=0, ry=1): return [(r * cos(a0 + (a1 - a0) * i / n), r * ry * sin(a0 + (a1 - a0) * i / n), z) for i in range(n + 1)]
def feuille(L, larg, m, m2, lobes=0, creux=.3, tom=.25):      # feuille posée à plat, nervure et bords ondulés
    V, F, n, w = [], [], 34, 6
    for i in range(n + 1):
        f = i / n; q = larg * sin(pi * min(1, f * .95 + .04)) ** .75 * (1 - (lobes * .5 * (1 + cos(f * 22)) if lobes else 0)); x = L * (f - .5); z = tom * (1 - (2 * f - 1) ** 2)
        for j in range(-w, w + 1): u = j / w; V.append((x, u * q, z + abs(u) * q * creux + .03 * sin(f * 24 + j) * abs(u)))
    k = 2 * w + 1; o = maillage(V, [(i * k + j, (i + 1) * k + j, (i + 1) * k + j + 1, i * k + j + 1) for i in range(n) for j in range(k - 1)], m); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .03; fil([V[i * k + w] for i in range(0, n + 1, 4)], .02, m2)
def AGR(ec, bl, ch, inc, a):
    def f():
        cyl(0, 0, 0, 1, .34, mat(ec, .35, coat=.6, bump=.15), bev=.06); cyl(0, 0, .02, .93, .33, mat(bl, .4, coat=.4, sub=.2), bev=.03); m = mat(ch, .1, coat=1, sub=.3)
        for i in range(9):
            t = i * math.tau / 9; e = math.tau / 9; o = maillage([(.1 * cos(t + e / 2), .1 * sin(t + e / 2), .2)] + [(q * cos(t + e * w), q * sin(t + e * w), .2) for q, w in ((.5, .1), (.82, .07), (.86, .3), (.87, .5), (.86, .7), (.82, .93), (.5, .9))], [tuple(range(8))], m, False); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .06; b = o.modifiers.new('b', 'BEVEL'); b.width = .025; b.segments = 3
    INC(f, 0, 0, 0, a, 1, 0, inc)
VE, VC = lambda: mat('#2f9a3c', .4, coat=.4, sub=.12), lambda: mat('#8ad86a', .5)
def b_rau(v): m, m2, c = VE(), mat('#4cb84a', .4, coat=.4, sub=.12), VC(); INC(lambda: (fil([(-.95, 0, 0), (-.2, .06, .1), (.4, 0, .16)], .035, c), [INC(lambda: feuille(e, e * .3, (m, m2)[i % 2], c), x, y, .12, 0, 1, a) for i, (x, y, a, e) in enumerate(((.65, 0, .1, .95), (.2, .34, .9, .85), (.12, -.36, -.9, .85), (-.32, .3, 1.3, .7), (-.38, -.28, -1.3, .7)))]), 0, 0, 0, 0, 1, (.3, -.5, 1.2)[v], .25)
def b_ngo(v): m, m2 = mat('#3fa53a', .5, coat=.3, sub=.12), mat('#5cc04c', .5, coat=.3, sub=.12); INC(lambda: (fil([(0, -1, 0), (.03, -.3, .05), (0, .2, .1)], .045, VC()), [(fil([(0, -.35 + .1 * i, .05), (.5 * s, .1 + .3 * i, .1)], .03, VC()) if s else None, [bille(.55 * s + .2 * cos(t), .3 + .25 * i + .2 * sin(t), .1 + .02 * j, 1, (m, m2)[j % 2], (.2, .15, .05), (0, 0, t)) for j, t in enumerate([k * 1.05 for k in range(6)])]) for s, i in ((-1, 0), (1, 0), (0, 1))]), 0, 0, 0, 0, 1, (.2, -.7, 1.6)[v], .3)
def b_gia(v): m = mat('#fbf8ec', .3, coat=.6, sub=.3); P0 = ([(-.95, -.1, 0), (-.4, .18, .05), (.2, .15, .08), (.7, -.1, .05)], [(-.9, .1, 0), (-.3, -.2, .05), (.2, .1, .08), (.7, .15, .05)], [(-.8, -.3, 0), (-.5, .2, .1), (.1, .3, .05), (.7, 0, .05)])[v]; o = lisse_c(P0); tube(o, lambda f: .03 + .1 * min(1, f * 6), m, 12); bille(P0[3][0] + .1, P0[3][1], .08, 1, mat('#e4dc72', .4, coat=.5), (.2, .14, .13)); bille(P0[3][0] + .1, P0[3][1] - .09, .1, 1, mat('#b8c858', .4), (.18, .07, .1))
def lisse_c(P, n=8):                                         # courbe adoucie passant par les points
    P = [Vector(p) for p in P]; Q = [P[0]] + P + [P[-1]]; r = []
    for i in range(1, len(Q) - 2):
        for j in range(n): t = j / n; a, b, c, d = Q[i - 1:i + 3]; r.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return r + [tuple(P[-1])]
def b_hanh(v): INC(lambda: (tour(0, 0, -.14, [(.84, 0), (.98, .02), (1, .14), (.98, .27), (.84, .28), (.82, .14), (.84, 0)], mat('#9a4cae', .2, coat=.9, sub=.15)), tour(0, 0, -.12, [(.68, 0), (.84, 0), (.84, .26), (.68, .26), (.68, 0)], mat('#f8ecfa', .2, coat=.9, sub=.4)), v and INC(lambda: tour(0, 0, -.1, [(.42, 0), (.56, 0), (.56, .24), (.42, .24), (.42, 0)], mat('#f3dcf6', .2, coat=.9, sub=.4)), .06, .04, 0)), 0, 0, 0, (.3, -.4)[v], 1, 0, (.3, .6)[v])
def b_hanhphi(v): tube(lisse_c(([(-.85, -.1, 0), (-.4, .35, .2), (.2, .3, 0), (.8, -.2, .15)], [(-.6, .4, 0), (-.7, -.3, .15), (.1, -.4, .1), (.6, .2, 0), (.3, .5, .2)])[v]), lambda f: .2 * (1 - .5 * abs(2 * f - 1) ** 2), mat(('#b8702a', '#a05a20')[v], .55, coat=.4, bump=.6), 10, 3, .12, .1, .5)
def b_trungq(v):
    def f(): tour(0, 0, -.62, [(0, 0), (.4, .06), (.74, .28), (.84, .56), (.83, .62), (.8, .64), (.5, .63), (0, .63)], mat('#fffdf6', .25, coat=.7, sub=.4)); bille(0, 0, .0, 1, mat('#f28a10', .1, coat=1, sub=.35), (.47, .47, .16)); bille(-.02, -.02, .05, 1, mat('#ffae2c', .08, coat=1, sub=.35), (.36, .36, .13))
    INC(lambda: tourne(f, 0, 0, (0, 0, 0), 1), 0, 0, 0, (.2, -.3)[v], 1.15, 0, (.55, .8)[v])
def b_carot(v): INC(lambda: (PO([((.72 + .26 * abs(cos(2.5 * t)) ** .6) * cos(t), (.72 + .26 * abs(cos(2.5 * t)) ** .6) * sin(t)) for t in [i * math.tau / 80 for i in range(80)]], mat('#ff8420', .25, coat=.8, sub=.25), .02, .24, .05), cyl(0, -.11, 0, .32, .04, mat('#ffb45a', .25, coat=.8, sub=.3), bev=.015, rot=(pi / 2, 0, 0)), [BA((.36 * cos(t), .36 * sin(t)), (.8 * cos(t), .8 * sin(t)), .014, '#d8620e', -.11) for t in [pi / 5 + i * math.tau / 5 for i in range(5)]]), 0, 0, 0, (.2, -.4)[v], 1, 0, (-.55, -.8)[v])
def b_trung(v): m = mat('#fffdf6', .22, coat=.7, sub=.35, bump=.05); bille(0, 0, 0, 1, m, (.95, .85, .12)); [bille(.62 * cos(a), .55 * sin(a), -.02, 1, m, (e, e * .85, .1)) for a, e in ((.2, .4), (1.3, .36), (2.5, .42), (3.6, .38), (4.6, .42), (5.6, .36))]; bille(.05, -.05, .1, 1, mat('#ffa616', .06, coat=1, sub=.3), (.37, .37, .24))
def b_vien(v): CROUTE([(0, 0, 0, .92), (.12, .1, .05, .86)], 1, ('#8a5a36', '#7c4e2e')[v])
def b_quay(v): INC(lambda: [CROUTE(chaine([(-.95, y, 0, .24), (-.3, y + .03, .05, .3), (.35, y - .02, .02, .28), (.95, y, 0, .22)], 6), 0, c) for y, c in ((-.24, '#e0a04a'), (.24, '#d8943e'))], 0, 0, 0, (.1, -.12)[v], 1, (.3, -.35)[v], .1)
def b_tom(v):
    a, b, c = mat('#ff7a48', .18, coat=1, sub=.3), mat('#ffb594', .18, coat=1, sub=.35), mat('#f0532c', .2, coat=1, sub=.2)
    def f():
        for i in range(9): t = .1 + i * .46; r = .62; e = .4 - i * .026; bille(r * cos(t), r * sin(t), 0, 1, (a, b)[i % 2], (e * .72, e, e * .85), (0, 0, t + pi / 2))
        t = .1 + 9 * .46; [bille(.66 * cos(t + d * .1) + .16 * cos(t + pi / 2 + d), .66 * sin(t + d * .1) + .16 * sin(t + pi / 2 + d), .02, 1, c, (.3, .11, .05), (0, 0, t + pi / 2 + d)) for d in (-.55, 0, .55)]
    INC(f, 0, 0, 0, 0, 1, (.4, 2.2, 3.6)[v], .45)
def b_thit(v):
    c = ['#c86a4a', '#fff0e2', '#d8806a', '#fff0e2', '#b85a3a']; w = [.3, .2, .34, .22, .2]; y0 = [-.63]; [y0.append(y0[-1] + q) for q in w]; ph = (0, 1.3)[v]; N = 26
    def bande(a, b, m): V = [(x, y + .05 * sin(3 * x + y), .1 * sin(2.6 * x + ph) + z) for x in [-1 + 2 * i / N for i in range(N + 1)] for y, z in ((a, .06), (b, .06), (b, -.06), (a, -.06))]; maillage(V, [(i * 4 + j, i * 4 + (j + 1) % 4, i * 4 + 4 + (j + 1) % 4, i * 4 + 4 + j) for i in range(N) for j in range(4)] + [(0, 1, 2, 3), (N * 4 + 3, N * 4 + 2, N * 4 + 1, N * 4)], m, False)
    INC(lambda: [bande(y0[i], y0[i + 1], mat(c[i], .3, coat=.7, sub=.25, bump=.1)) for i in range(5)], 0, 0, 0, (.1, -.1)[v], 1, (.2, -.3)[v], (.5, .3)[v])
def b_muc(v): INC(lambda: (tour(0, 0, -.24, [(.58, 0), (.9, .02), (.98, .24), (.9, .46), (.58, .48), (.52, .24), (.58, 0)], mat('#fff4ec', .2, coat=1, sub=.4)), tour(0, 0, -.2, [(.93, .04), (.995, .2), (.93, .36), (.9, .2), (.93, .04)], mat('#d8a8b4', .25, coat=.8, sub=.2))), 0, 0, 0, (.3, -.4)[v], 1, 0, (.3, .65)[v])
def b_dx(v): bille(0, 0, 0, 1, mat(('#f2cc4e', '#eac03c')[v], .4, coat=.4, sub=.2, bump=.05), (1, .72, .5), (0, .1, (.4, -.8)[v])); fil([(-.6, -.68, .1), (0, -.74, .14), (.6, -.68, .1)], .03, mat('#fff0a8', .4))
def b_carotr(v): m = mat(('#ff8a24', '#f4761a', '#ff9a3c')[v], .25, coat=.7, sub=.25); tube(lisse_c(([(-1, .1, 0), (-.3, -.18, .2), (.4, .15, .1), (1, -.1, 0)], [(-1, -.2, 0), (-.2, .2, .15), (.9, .15, .05)], [(-.9, .3, 0), (0, .1, .25), (.9, -.3, 0)])[v]), lambda f: .11 * (1 - .4 * abs(2 * f - 1) ** 4), m, 8, 4, .1)
def b_dua(v):
    def f(): cyl(0, 0, 0, 1, .2, mat('#2c7a2c', .3, coat=.8, bump=.2), bev=.04); cyl(0, 0, .015, .92, .2, mat('#dff2b4', .15, coat=1, sub=.4), bev=.03); cyl(0, 0, .022, .56, .2, mat('#c6e494', .12, coat=1, sub=.45), bev=.02); [bille(.37 * cos(a), .37 * sin(a), .125, 1, mat('#f8fbe0', .2, coat=1), (.13, .055, .02), (0, 0, a)) for a in [i * math.tau / 9 for i in range(9)]]
    INC(f, 0, 0, 0, (.3, -.35, .05)[v], 1, 0, (.45, .8, .25)[v])
def b_chua(v): INC(lambda: TIGE(1.08, .12, mat(('#ff8c26', '#fbfaf0')[v % 2], .15, coat=1, sub=.35), (.2, -.16, .3, .12)[v], .5), 0, 0, 0, (.08, -.1, .1, 0)[v], 1, (.2, -.3, .5, -.1)[v], 0)
def b_cha(v):
    def f(): cyl(0, 0, 0, 1, .2, mat('#e2b49c', .4, coat=.4, sub=.2), bev=.05); cyl(0, 0, .012, .93, .2, mat('#f8e0d2', .3, coat=.6, sub=.35, bump=.1), bev=.04); [bille(.75 * math.sqrt(H(i)) * cos(i * 2.4), .75 * math.sqrt(H(i)) * sin(i * 2.4), .11, 1, mat(('#8a6a5a', '#e8c4b4')[i % 2], .5), (.035, .03, .008)) for i in range(16)]
    H = lambda i: ((i * 7 + 3) % 16) / 16; INC(f, 0, 0, 0, (.3, -.3, .05)[v], 1, 0, (.4, .7, .25)[v])
def b_pho(v): INC(lambda: (bloc(0, 0, 0, 1.9, 1.5, .16, mat('#ffd040', .25, coat=.6, sub=.3), .05, (.1, -.2)[v]), [bille(x, y, .08, 1, mat('#e2a01c', .35, sub=.2), (r, r * .9, .02)) for x, y, r in ((-.5, .3, .17), (.4, .4, .1), (.15, -.25, .2), (-.55, -.4, .1), (.65, -.35, .12), (-.1, .5, .07))]), 0, 0, 0, (.08, -.1)[v], 1, 0, (.35, .55)[v])
def b_lap(v): INC(lambda: (cyl(0, 0, 0, .9, .26, mat('#8e1a22', .25, coat=.9, bump=.15), bev=.05), cyl(0, 0, .015, .82, .26, mat('#c23440', .2, coat=1, sub=.2), bev=.03), [bille(.7 * math.sqrt((i + .4) / 15) * cos(i * 2.4), .7 * math.sqrt((i + .4) / 15) * sin(i * 2.4), .14, 1, mat('#ffe6dc', .2, coat=1, sub=.3), (.07 + .04 * (i % 3), .07, .02), (0, 0, i)) for i in range(15)]), 0, 0, 0, (.35, -.4)[v], 1, (.4, 1.3)[v], (.45, .75)[v])
def b_vermi(v): INC(lambda: tube([(-.8 + .16 * i, 0, 0) for i in range(11)], lambda f: .3 * math.sqrt(max(.02, 1 - abs(2 * f - 1) ** 6)), mat(('#ff4f86', '#3ab4f6', '#ffd028', '#5ed060', '#a262ea', '#ffffff')[v], .15, coat=1), 14), 0, 0, 0, 0, 1, (.4, -.6, 1.2, .1, -1.1, .8)[v], 0)
def b_cherry(v): tour(0, 0, -.9, [(0, 0), (.4, .05), (.78, .4), (.88, .85), (.72, 1.3), (.35, 1.46), (.1, 1.36), (0, 1.32)], mat('#d2122e', .06, coat=1, sub=.08), 64); tube(lisse_c([(0, 0, .42), (.06, 0, .85), (.34, 0, 1.4)]), .035, mat('#5a8a34', .5), 10); bille(.35, 0, 1.4, .07, mat('#7a5a2a', .6))
def b_sao(v): INC(lambda: PO([((1, .5)[i % 2] * sin(i * pi / 5), (1, .5)[i % 2] * cos(i * pi / 5)) for i in range(10)], mat('#ffcf2e', .2, coat=1, sub=.2), 0, .34, .12), 0, 0, 0, (.15, -.2)[v], 1, 0, (-.35, -.15)[v])
def b_nen(v): c = ('#ff7a9e', '#5ab8f0', '#8ad45a')[v]; cyl(0, 0, 0, .17, 1.5, mat('#fffaf0', .3, coat=.6, sub=.2), bev=.04); tube([(.165 * cos(a), .165 * sin(a), -.7 + 1.4 * i / 60) for i, a in enumerate([k * .32 for k in range(61)])], .05, mat(c, .25, coat=.8), 8); fil([(0, 0, .75), (0, 0, .92)], .02, mat('#3a2a20', .9)); tour(0, 0, .84, [(0, 0), (.12, .1), (.14, .22), (.07, .42), (0, .58)], mat('#ffb01e', .5, emi=1.6)); tour(0, -.05, .88, [(0, 0), (.06, .08), (.06, .16), (0, .32)], mat('#fff4b0', .5, emi=2.5))
def b_quyt(v): AGR('#f08210', '#ffe8c0', '#ff9a1e', (.5, .9, .25)[v], (.3, -.4, .1)[v])
def b_buoi(v): AGR('#f0c040', '#fff0dc', '#ff8a7c', (.5, .9)[v], (.3, -.4)[v])
def b_banhnuong(v): m, m2 = mat('#b8661e', .3, coat=.7, bump=.1), mat('#d88a34', .3, coat=.7); INC(lambda: (cyl(0, 0, 0, .9, .6, m, bev=.1), [cyl(.86 * cos(a), .86 * sin(a), 0, .16, .58, m, bev=.06) for a in [i * math.tau / 16 for i in range(16)]], tore(0, 0, .3, .74, .04, m2), [bille(.4 * cos(a), .4 * sin(a), .3, 1, m2, (.26, .12, .05), (0, 0, a)) for a in [i * math.tau / 8 for i in range(8)]], bille(0, 0, .3, .13, m2, (1, 1, .5))), 0, 0, 0, 0, 1, 0, .35)
def b_chuoi(v): INC(lambda: (cyl(0, 0, 0, .95, .34, mat('#f2dc98', .5, sub=.4, bump=.1), bev=.07), cyl(0, 0, .01, .84, .34, mat('#fff4cc', .4, coat=.3, sub=.45), bev=.05), [bille(.2 * cos(a), .2 * sin(a), .175, 1, mat('#f0d488', .4, coat=.5, sub=.3), (.24, .13, .02), (0, 0, a)) for a in (.4, 2.5, 4.6)], [bille(.22 * cos(a), .22 * sin(a), .19, 1, mat('#6a5230', .5), (.05, .02, .015), (0, 0, a)) for a in (.2, .7, 2.3, 2.8, 4.4, 4.9)]), 0, 0, 0, (.3, -.35, .1)[v], 1, 0, (.55, .85, .3)[v])
def b_granola(v): CROUTE([(-.3, 0, 0, .5), (.3, .1, .05, .46), (0, -.3, .1, .4)], 0, ('#c88a3e', '#a86a2a', '#e4bc74')[v]); [bille(.55 * cos(a), .5 * sin(a) - .1, .35, 1, mat('#f4dca4', .6), (.22, .13, .06), (.3, .2, a)) for a in (v + .5, v + 2.4, v + 4.6)]
def b_chia(v): bille(0, 0, 0, 1, mat(('#2a2420', '#6a5e50')[v], .2, coat=.8), (1, .7, .5))
def CREME(tours, m, R=.9, H=1.5):                            # crème pochée à la douille cannelée
    n = 34 * tours; P, r0 = [], .4
    for i in range(n + 1): f = i / n; a = f * tours * math.tau; q = R * (1 - f) ** .85 * .68; P.append((q * cos(a), q * sin(a), -.45 + H * f))
    tube(P, lambda f: r0 * R * (1 - f) ** .55 * min(1, .12 + f * 7) + .015, m, 48, 8, .13, .06); cyl(0, 0, -.45, R * .6, .5, m, bev=.1); tour(0, 0, -.45, [(0, 0), (R * .72, 0), (R * .66, H * .3), (R * .46, H * .62), (R * .2, H * .92), (0, H * 1.02)], m)
def b_kvani(v): CREME(3, mat('#fffaf0', .45, coat=.25, sub=.4), 1.0, 1.7)
def b_mozza(v): INC(lambda: TIGE(1.0, .17, mat(('#fffbec', '#fff4d4', '#fffdf4')[v], .4, coat=.4, sub=.45), (.28, -.2, .1)[v], .4), 0, 0, 0, (.1, -.1, .05)[v], 1, (.3, -.5, 1.1)[v], 0)
def b_fondu(v): m = mat('#f4f4f4', .25, coat=.7, sub=.3); [bille(x, y, z, 1, m, (r, r * .9, .16)) for x, y, z, r in ((0, 0, .03, .66), (.45, .2, 0, .42), (-.45, .15, 0, .45), (.15, -.42, 0, .4), (-.3, -.35, 0, .36), (.1, .48, 0, .38))]
def b_tomate(v):
    def f():
        cyl(0, 0, 0, 1, .24, mat('#c81e12', .12, coat=1), bev=.06); cyl(0, 0, .014, .93, .24, mat('#ee5038', .15, coat=1, sub=.3), bev=.03)
        for i in range(6): a = i * math.tau / 6; bille(.56 * cos(a), .56 * sin(a), .13, 1, mat('#ff9a56', .06, coat=1, sub=.35), (.25, .19, .025), (0, 0, a)); [bille((.5 + .1 * j) * cos(a + s), (.5 + .1 * j) * sin(a + s), .15, 1, mat('#ffe9a6', .3, coat=.6), (.05, .03, .02), (0, 0, a)) for j, s in ((0, .12), (1, -.12), (2, .1))]
    INC(f, 0, 0, 0, (.15, -.2, 0)[v], 1, (0, .5, .9)[v], (.2, .4, .1)[v])
def b_basilic(v): m, m2 = mat('#2f9a34', .28, coat=.8, sub=.12), mat('#7cc85a', .5); INC(lambda: (feuille(1.9, .52, m, m2, 0, .35, .35), v == 0 and INC(lambda: feuille(1.2, .36, mat('#48b244', .28, coat=.8, sub=.12), m2, 0, .35, .3), .1, .5, .05, 0, 1, .8)), 0, 0, 0, 0, 1, (.2, -.4)[v], .3)
def b_peperoni(v): INC(lambda: (tour(0, 0, -.1, [(0, 0), (.9, .0), (1.0, .1), (.97, .2), (.9, .18), (.6, .1), (0, .08)], mat('#b82a22', .22, coat=.9, sub=.12, bump=.15), 64), [bille(.8 * math.sqrt((i + .3) / 22) * cos(i * 2.4), .8 * math.sqrt((i + .3) / 22) * sin(i * 2.4), .02 + .06 * (i / 22) ** 2, 1, mat(('#e8705a', '#8e1a18')[i % 3 == 0], .25, coat=.8), (.06, .05, .02), (0, 0, i)) for i in range(22)]), 0, 0, 0, (.1, -.15, 0)[v], 1, (0, 1, 2)[v], (.15, .3, .05)[v])
def b_olive(v): INC(lambda: (tour(0, 0, -.24, [(.5, 0), (.86, .03), (.97, .24), (.86, .45), (.5, .48), (.44, .24), (.5, 0)], mat('#221c20', .12, coat=1)), tour(0, 0, -.25, [(.44, .02), (.58, .0), (.58, .5), (.44, .48), (.44, .02)], mat('#5a4a44', .3, coat=.6))), 0, 0, 0, (.25, -.35)[v], 1, 0, (.2, .5)[v])
def b_poivron(v): c, d = (('#38a83c', '#c8ecb0'), ('#e2301e', '#ffc4b0'), ('#ffbe1e', '#fff0b4'))[v]; P0 = arc(.8, .35, 2.8, 26); INC(lambda: (tube(P0, lambda f: .2 * (1 - .4 * abs(2 * f - 1) ** 5), mat(c, .1, coat=1, sub=.1), 14), tube(arc(.7, .4, 2.75, 26), .13, mat(d, .25, coat=.7, sub=.3), 12)), 0, 0, 0, 0, 1, (0, 1.4, 3.3)[v], .15)
def b_ananas(v): INC(lambda: (PO([(-.9, .55), (-.4, .72), (.4, .72), (.9, .55), (.42, -.62), (-.42, -.62)], mat('#ffd030', .2, coat=.9, sub=.35, bump=.1), .1, .34, .08), [BA((x * 1.6, .5), (x * .8, -.5), .02, '#f0a81a', -.08) for x in (-.36, -.18, 0, .18, .36)], [bille(x, -.05, .6, .06, mat('#c8861a', .6)) for x in (-.5, 0, .5)]), 0, 0, 0, (.2, 2.6)[v], 1, 0, (-.7, -.9)[v])
def b_jambon(v):
    N, M = 72, 14; on = lambda r, t: .22 * r * r * sin(t * 4 + v * 2) + .1 * r * sin(t * 7 + v); V = [((.02 + r) * cos(t) * (1 + .06 * sin(3 * t)), (.02 + r) * sin(t), on(r, t)) for r in [i / M for i in range(M + 1)] for t in [j * math.tau / N for j in range(N)]]; F = lambda a, b: [(i * N + j, (i + 1) * N + j, (i + 1) * N + (j + 1) % N, i * N + (j + 1) % N) for i in range(a, b) for j in range(N)]
    INC(lambda: [setattr(maillage(V, F(a, b), mat(c, .25, coat=.7, sub=.35)).modifiers.new('s', 'SOLIDIFY'), 'thickness', .07) for a, b, c in ((0, M - 1, '#f49aa2'), (M - 1, M, '#fff0ea'))], 0, 0, 0, 0, 1, v, .15)
def b_gorgo(v): CROUTE([(-.25, 0, 0, .56), (.34, .06, 0, .46), (0, -.2, .12, .44)], 0, '#fbf6e4'); [bille(.5 * cos(a), -.35 + .4 * sin(a) * .5, .42 + .05 * sin(a), 1, mat('#4e7296', .7), (.14, .1, .07), (.5, 0, a)) for a in (v, v + 1.7, v + 3.3, v + 4.6)]
def b_roquette(v): INC(lambda: feuille(2.0, .5, mat(('#3a9a30', '#4aae3a')[v], .4, coat=.5, sub=.12), mat('#a4d880', .5), .62, .3, .4), 0, 0, 0, 0, 1, (.3, -.5)[v], .3)
def b_chaca(v):
    N, M = 40, 10; V = [(-1 + 2 * i / N, (-.42 + .84 * j / M) * (1 + .1 * sin(i * .6)), .3 * sin(i / N * 3 * pi + v) + .03 * sin(j)) for i in range(N + 1) for j in range(M + 1)]; k = M + 1; F = [(i * k + j, (i + 1) * k + j, (i + 1) * k + j + 1, i * k + j + 1) for i in range(N) for j in range(M)]
    def f(): o = maillage(V, F, mat(('#d8994a', '#e2a95a')[v], .4, coat=.5, sub=.2, bump=.25)); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .15; b = o.modifiers.new('b', 'BEVEL'); b.width = .04; b.segments = 3
    INC(f, 0, 0, 0, (.1, -.12)[v], 1, (.2, -.3)[v], .25)
def b_xucxich(v): m = mat('#e2492e', .18, coat=1, sub=.1); tour(0, 0, -.35, [(.0, 0), (.45, .02), (.5, .3), (.48, .8), (.34, 1.08), (0, 1.18)], m, 48); [tube(lisse_c([(.32 * cos(a), .32 * sin(a), -.3), (.55 * cos(a), .55 * sin(a), -.55), (.95 * cos(a), .95 * sin(a), -.52), (1.05 * cos(a), 1.05 * sin(a), -.3)]), lambda f: .17 - .06 * f, m, 12) for a in [i * math.tau / 7 + .22 * v - pi / 2 for i in range(7)]]; [bille(x, -.46, .22, .06, mat('#2a1410', .3, coat=1)) for x in (-.16, .16)]; bille(0, -.48, .06, 1, mat('#8e1c10', .3), (.07, .03, .04))
def b_hacao(v):
    m = mat('#f2cd82', .3, coat=.7, sub=.25, bump=.12); N, M = 40, 12; V = []
    for i in range(N + 1):
        t = -1 + 2 * i / N; e = math.sqrt(max(.002, 1 - t * t))
        for j in range(M): a = j * math.tau / M; V.append((t * 1.05, .52 * e * cos(a) + .28 * t * t, .66 * e ** .8 * sin(a) * (1 if sin(a) > 0 else .5)))
    maillage(V, [(i * M + j, i * M + (j + 1) % M, (i + 1) * M + (j + 1) % M, (i + 1) * M + j) for i in range(N) for j in range(M)], m); tube([(t, .28 * t * t + .02 + .08 * sin(t * 26), .64 * math.sqrt(max(.01, 1 - t * t)) + .05) for t in [-1 + i / 45 for i in range(91)]], .09, mat('#d89a3c', .35, coat=.6, sub=.2), 10)
def b_rong(v): INC(lambda: (cyl(0, 0, 0, .52, 1.7, mat('#1e3024', .4, coat=.5, bump=.6), bev=.07, rot=(0, pi / 2, 0)), [(cyl(s * .84, 0, 0, .45, .06, mat('#fff2d8', .3, coat=.4, sub=.4, bump=.4), bev=.02, rot=(0, pi / 2, 0)), [bille(s * .87, .26 * cos(a), .26 * sin(a), .07, mat('#fffaf0', .3, sub=.4)) for a in range(6)]) for s in (-1, 1)]), 0, 0, 0, (.08, -.1)[v], 1, (.55, -.6)[v], 0)
def b_mi(v):
    rnd = random.Random(3); m = [mat(c, .3, coat=.7, sub=.3) for c in ('#f8cc62', '#f2bc48', '#ffdc84')]
    for i in range(64): r = .98 * math.sqrt(rnd.random()); a = rnd.random() * 6.28; x, y = r * cos(a), .85 * r * sin(a); d = rnd.random() * pi; L = rnd.uniform(.35, .6); tube([(max(-1.1, min(1.1, x + L * (q / 9 - 1) * cos(d) - .06 * sin(q * 1.4) * sin(d))), y + L * (q / 9 - 1) * sin(d) * .8 + .06 * sin(q * 1.4) * cos(d), .32 * (1 - r * r) + .05 * cos(q * 1.4 + i)) for q in range(19)], .042, m[i % 3], 8)
def b_sontra(v): bille(0, 0, 0, .95, mat('#cc1a22', .14, coat=1, sub=.08), (1, 1, .95)); [bille(.95 * sin(b) * cos(a), .95 * sin(b) * sin(a), .9 * cos(b), .02, mat('#ffcf9c', .5)) for a, b in [(i * 2.4, math.acos(1 - 2 * (i + .5) / 90)) for i in range(90)]]; [INC(lambda: tour(0, 0, 0, [(0, 0), (.09, .0), (0, .3)], mat('#5a2a18', .7)), .13 * cos(a), .13 * sin(a), .86, 0, 1, a, .5) for a in range(6)]
def b_nho(v): bille(0, 0, 0, 1, mat(('#7a2a96', '#8cc43a')[v], .1, coat=1, sub=.3), (.92, .92, 1.02)); fil([(0, 0, .95), (.05, 0, 1.2)], .06, mat('#8a6a3a', .7))
def b_cachua(v): bille(0, 0, 0, 1, mat('#e62a18', .06, coat=1, sub=.12), (1, 1, .92)); INC(lambda: [FEUILLE(i * math.tau / 6, .6, .15, VE(), VC()) for i in range(6)], 0, 0, .86); fil([(0, 0, .85), (.06, 0, 1.12)], .05, VE())
def b_dauxanh(v): CROUTE([(-.3, 0, 0, .5), (.35, .05, 0, .45), (0, -.3, .1, .42), (0, .3, 0, .42)], 0, ('#f0cc50', '#e8c040')[v])
def b_thach(v): INC(lambda: bloc(0, 0, 0, 1.3, 1.3, 1.1, mat(('#3fc05a', '#58d070')[v], .28, coat=.35, sub=.5), .12, 0, seg=5), 0, 0, 0, 0, 1, (.5, -.3)[v], (.0, .2)[v])
def b_da(v): INC(lambda: (bloc(0, 0, 0, 1.35, 1.2, 1.1, mat('#cfe8fb', .12, coat=.6, sub=.6, bump=.05), .2, 0, seg=4), bloc(.05, 0, .02, .9, .7, .6, mat('#ffffff', .4), .2, .3, seg=4)), 0, 0, 0, (.2, -.3)[v], 1, (.5, -.4)[v], (.2, -.2)[v])
def b_cuidua(v): INC(lambda: TIGE(1.05, .13, mat('#fffcf2', .25, coat=.8, sub=.45), (.2, -.12)[v], .3), 0, 0, 0, (.08, -.1)[v], 1, (.2, -.3)[v], 0)
def b_mit(v): INC(lambda: tube([(-1 + i / 10, .1 * sin(i * .3 + v), .14 * cos(i * .2)) for i in range(21)], lambda f: .3 * (1 - .5 * abs(2 * f - 1) ** 3), mat(('#ffc02a', '#ffb01a')[v], .15, coat=1, sub=.35), 14, 3, .08), 0, 0, 0, (.05, -.1)[v], 1, (.2, -.35)[v], 0)
# chair claire que le jeu teinte : tranches de viande, gâteaux de riz, grains du chè, coulis
CL = lambda r=.4, k=.5, b=.0: mat('#f0f0f0', r, coat=k, sub=.12, bump=b)
def b_tranche(v):
    N, M = 60, 12; bd = lambda t: 1 + .07 * sin(3 * t + v) + .05 * sin(7 * t + 2 * v); V = [(r * cos(t) * bd(t), .66 * r * sin(t) * bd(t), .12 * sin(2.4 * r * cos(t) + v * 1.7) + .045 * sin(16 * r * cos(t) + 4 * r * sin(t)) * (1 - r * .5)) for r in [.01 + i / M for i in range(M + 1)] for t in [j * math.tau / N for j in range(N)]]
    def f(): o = maillage(V, [(i * N + j, (i + 1) * N + j, (i + 1) * N + (j + 1) % N, i * N + (j + 1) % N) for i in range(M) for j in range(N)], CL(.4, .5, .3)); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .16; b = o.modifiers.new('b', 'BEVEL'); b.width = .04; b.segments = 3
    INC(f, 0, 0, 0, (.12, -.15, 0)[v], 1, (.2, -.3, .1)[v], (.35, .5, .2)[v])
def b_gao(v): INC(lambda: tube([(-1 + i / 10, 0, (.1, -.08, .16)[v] * (1 - (i / 10 - 1) ** 2)) for i in range(21)], lambda f: .3 * max(.62, 1 - abs(2 * f - 1) ** 14 * .4), CL(.16, 1), 24), 0, 0, 0, (.06, -.08, .1)[v], 1, (.25, -.4, .8)[v], 0)
def b_haricot(v): bille(0, 0, 0, 1, CL(.12, 1), (1, .7, .66)); bille(0, -.68, .1, 1, mat('#ffffff', .5), (.24, .06, .07))
def b_taro(v): INC(lambda: bloc(0, 0, 0, 1.25, 1.2, 1.0, CL(.5, .3, .12), .16, 0, seg=5), 0, 0, 0, 0, 1, (.5, -.35)[v], .1)
def b_lotus(v): bille(0, 0, 0, 1, CL(.4, .4), (.95, .85, .8)); fil([(-.6, -.58, .3), (0, -.82, .22), (.6, -.58, .3)], .03, mat('#c8c0b0', .6))
def b_rosace(v): CREME(2, CL(.4, .3), 1.0, 1.25)
VAR.update(rau=3, ngo=3, gia=3, hanh=2, hanhphi=2, trungq=2, carot=2, trung=1, vien=2, quay=2, tom=3, thit=2, muc=2, dx=2, carotr=3, dua=3, chua=4, cha=3, pho=2, lap=2, vermi=6, cherry=1, sao=2, nen=3, quyt=3, buoi=2, banhnuong=1, chuoi=3, granola=3, chia=2, kvani=1, mozza=3, tomate=3, basilic=2, peperoni=3, olive=2, poivron=3, ananas=2, jambon=2, gorgo=2, roquette=2, chaca=2, xucxich=2, hacao=1, rong=2, mi=1, sontra=1, nho=2, cachua=1, dauxanh=2, thach=2, da=2, cuidua=2, mit=2)
CLAIR = dict(fondu=1, tranche=3, gao=3, haricot=1, taro=2, lotus=1, rosace=1)
P.update({f'{n}{i}': (lambda n=n, i=i: globals()['b_' + n](i)) for q in (VAR, CLAIR) for n, k in q.items() for i in range(k)})
NB.update(rau=(8, .6), ngo=(9, .52), gia=(22, .5), hanh=(11, .46), hanhphi=(34, .3), trungq=(4, .58), carot=(8, .46), trung=(3, .68), vien=(8, .4), quay=(7, .66), tom=(8, .5), thit=(7, .58), muc=(10, .44), dx=(80, .13), carotr=(34, .46), dua=(9, .48), chua=(22, .5), cha=(7, .55), pho=(5, .62), lap=(13, .4), vermi=(70, .16), cherry=(9, .4), sao=(9, .42), nen=(5, .62), quyt=(6, .54), buoi=(5, .58), banhnuong=(4, .58), chuoi=(9, .46), granola=(34, .24), chia=(130, .09), kvani=(1, 1.0), mozza=(34, .36), tomate=(6, .54), basilic=(9, .52), peperoni=(8, .5), olive=(20, .3), poivron=(12, .46), ananas=(11, .42), jambon=(6, .6), gorgo=(14, .34), roquette=(12, .56), chaca=(7, .58), xucxich=(6, .5), hacao=(5, .58), rong=(6, .52), mi=(1, 1.0), sontra=(8, .4), nho=(13, .34), cachua=(9, .4), dauxanh=(30, .26), thach=(16, .32), da=(11, .4), cuidua=(26, .42), mit=(16, .46))
FD = dict(dx='#eac03c', granola='#b87a34', chia='#2a2420', vermi='#f8e8f0', hanhphi='#a8642a', dauxanh='#e8c040', mozza='#fff4d8', gia='#e8e4cc', cuidua='#f4ecd8', olive='#2a2224', carotr='#f08020', chua='#ffb060', thach='#3fb058')
LISERE = dict(quanpho='#2f62b8', banhxeo='#4a9a6a', banhmi='#d86a3a', gateau='#e88ab0', sinhto='#ff9a5a', pizza='#c8402c', tanghulu='#d83a4a', che='#5ab87a', tokbokki='#4a4248')
# riz, compotes et viandes en coupelle pour « l'ingrédient cuit »
def bacs_en_plus(n):
    q = {'cbo': ('tranche', 6, .56, '#8a5a40'), 'cga': ('tranche', 6, .56, '#e8bc80'), 'cthit': ('tranche', 6, .56, '#a8603a'), 'cdodo': ('haricot', 40, .19, '#8e2c2c'), 'ckhoai': ('taro', 15, .33, '#b48ccd'), 'csen': ('lotus', 24, .26, '#f4e6bc')}[n]; anc = globals()['CL']; globals()['CL'] = lambda r=.4, k=.5, b=.0: mat(q[3], r, coat=k, sub=.12, bump=b)
    VAR[q[0]] = CLAIR[q[0]]; NB[q[0]] = q[1:3]; FD[q[0]] = q[3]; bac(q[0]); globals()['CL'] = anc
P.update({'bac-' + n: (lambda n=n: bac(n)) for n in VAR}); P.update({'bac-' + n: (lambda n=n: bacs_en_plus(n)) for n in ('cbo', 'cga', 'cthit', 'cdodo', 'ckhoai', 'csen')})

# ---- vaisselle et plats entiers : l'origine du jeu est l'origine de la scène, 1 unité = 100 px
def BOLPHO():
    b = ar('#2f62b8', r=.2, coat=1); tour(0, 0, -1.35, [(0, 0), (.72, 0), (.78, .08), (.8, .2), (1.3, .45), (1.66, .86), (1.88, 1.3), (1.9, 1.36), (1.85, 1.37), (1.76, 1.28), (1.5, .85), (1.1, .56), (0, .48)], ar('#fbfcff', r=.18, coat=1), 96); tore(0, 0, .015, 1.85, .03, b); tore(0, 0, -.1, 1.83, .018, b); tore(0, 0, -1.1, .86, .03, b)
    for i in range(15): t = i * math.tau / 15; r, z = 1.7, -.42; [bille(r * sin(t + d), -r * cos(t + d), z + e, 1, b, (.14, .03, .05), (0, k, t + d)) for d, e, k in ((-.07, .02, -.6), (.07, .02, .6), (0, .09, pi / 2))]; bille(1.79 * sin(t + .21), -1.79 * cos(t + .21), -.28, .035, b)
def NOUILLES(k):
    rnd = random.Random(7 + k); C = (('#fffaf0', '#f8f0dc', '#fffdf8'), ('#fbf2de', '#f4e8ca', '#fffaec'), ('#f8cf5e', '#f0c048', '#ffdf86'))[k]; m = [mat(c, .25, coat=.8, sub=.35) for c in C]; e, pl = ((.036, 1), (.12, .22), (.05, 1))[k]
    for i in range((190, 92, 150)[k]):
        r = 1.36 * math.sqrt(rnd.random()); a = rnd.random() * 6.28; x, y = r * cos(a), r * sin(a); w, h, d, s = rnd.uniform(.3, .62), rnd.uniform(.16, .4), rnd.random() * 3.14, rnd.random() * 6.28; z = .22 * (1 - (r / 1.5) ** 2) - .3 + .16 * i / 150; P0 = []
        for q in range(27): t = s + q / 26 * 4.4; u, v = w * cos(t), h * sin(t); X, Y = x + u * cos(d) - v * sin(d), y + u * sin(d) + v * cos(d); l = math.hypot(X, Y); g = min(1, 1.56 / max(l, .01)); P0.append((X * g, Y * g, z + .05 * sin(t * 2 + i)))
        tube(P0, e, m[i % 3], 10, plat=pl)
def ASSIETTEX(): tour(0, 0, -.2, [(0, 0), (1.5, 0), (1.9, .1), (2.12, .2), (2.14, .24), (2.1, .26), (1.86, .16), (1.7, .09), (0, .07)], ar('#fdfefd', r=.18, coat=1), 96); tore(0, 0, .035, 2.04, .025, ar('#4a9a6a', r=.2)); tore(0, 0, -.04, 1.82, .012, ar('#7ac09a', r=.3))
def CREPE():                                                 # disque croustillant, bord dentelé et petits trous
    rnd = random.Random(4); T_ = [(rnd.uniform(-1.6, 1.6), rnd.uniform(-1.6, 1.6), rnd.uniform(.02, .06)) for _ in range(150)]; N, M = 240, 70; bd = lambda t: 1.72 * (1 + .012 * sin(9 * t) + .012 * sin(23 * t + 1) + .008 * sin(41 * t)); V = []
    for i in range(M + 1):
        for j in range(N):
            t = j * math.tau / N; r = bd(t) * (i / M) ** .8 + .001; x, y = r * cos(t), r * sin(t); f = i / M; z = .03 * noise.noise(Vector((x * 2, y * 2, 0))) + .015 * noise.noise(Vector((x * 9, y * 9, 2))) + .12 * max(0, f - .86) / .14 * (1 + .16 * sin(17 * t)); z -= sum(.05 * max(0, 1 - ((x - a) ** 2 + (y - b) ** 2) / (c * c)) for a, b, c in T_ if abs(x - a) < c and abs(y - b) < c); V.append((x, y, z))
    o = maillage(V, [(i * N + j, (i + 1) * N + j, (i + 1) * N + (j + 1) % N, i * N + (j + 1) % N) for i in range(M) for j in range(N)], CL(.32, .6, .12)); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .035
def COTE(k):
    for j in range(6):
        x, y = -1.9 + j * .17, 1.1 + j * .22
        if k == 2: INC(lambda: (cyl(0, 0, 0, .56, .03, mat('#fdfaee', .4, coat=.5, sub=.4, bump=.3), bev=.01), [BA((-.4 + .1 * q, -.4), (-.4 + .1 * q, .4), .003, '#e2dcc4', 0) for q in ()]), x, y, .1 + j * .05, .1 * (j % 2), 1, 0, .25)
        else: m, m2 = ((mat('#7ccc4a', .35, coat=.6, sub=.2), mat('#d8f4b0', .5)), (mat('#3a8a34', .4, coat=.5, sub=.12), mat('#a8d890', .5)))[k]; [INC(lambda: feuille((1.1, 1.3)[k], (.38, .24)[k], m, m2, 0, .5, .3), x + .15 * s, y, .15 + .04 * j, 0, 1, 1.9 - j * .22 + s * .45, .35) for s in (-1, 1)]
def stade(L, W, n=22): return [(L / 2 - W / 2 + W / 2 * cos(t), W / 2 * sin(t)) for t in [-pi / 2 + i * pi / n for i in range(n + 1)]] + [(-L / 2 + W / 2 + W / 2 * cos(t), W / 2 * sin(t)) for t in [pi / 2 + i * pi / n for i in range(n + 1)]]
CROU = ('#d9912f', '#d9912f', '#96602e'); MIE = ('#fff2d6', '#fff2d6', '#e6cba2')
def PLANCHEMI():
    bloc(0, .7, -.3, 4.28, 3.8, .2, bs('#c08a52'), .09); bloc(0, .65, -.185, 4.0, 3.3, .02, mat('#fdfaf2', .7, bump=.1), .005); [bloc(-1.85 + j * .46, .65, -.172, .07, 3.28, .004, mat('#f4b8a4', .8), .001) for j in range(9)]
def DEMI(L, W, k, y, H0=.24):
    c = mat(CROU[k], .35, coat=.45, sub=.1, bump=.12); C = stade(L + .16, W + .16); C2 = stade(L, W); n = len(C); nv = 9; V, F = [], []
    for i in range(nv + 1): f = i / nv; g = math.sqrt(1 - (1 - f) ** 2 * .75) ; V += [(x * (1 - (1 - f) ** 2 * .1), yy * (.5 + .5 * g), -.2 + (H0 + .2) * f) for x, yy in C]
    V += [(x, yy, H0) for x, yy in C2]; F = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(nv + 1) for j in range(n)]; INC(lambda: maillage(V, F, c), 0, y, 0)
    N = 90; K = 30; rnd = random.Random(k); T_ = [(rnd.uniform(-L / 2, L / 2), rnd.uniform(-W / 2, W / 2), rnd.uniform(.02, .07)) for _ in range(170)]; V, F, ix = [], [], {}
    def ded(x, y): d = max(0, abs(x) - (L - W) / 2); return math.hypot(d, y) < W / 2 + .01
    def s(i, j):
        if (i, j) not in ix: x, yy = (i / N - .5) * L, (j / K - .5) * W; ix[i, j] = len(V); V.append((x, yy, H0 - .01 + .02 * noise.noise(Vector((x * 5, yy * 5, k))) - sum(.045 * max(0, 1 - ((x - a) ** 2 + (yy - b) ** 2) / (r * r)) for a, b, r in T_ if abs(x - a) < r)))
        return ix[i, j]
    for i in range(N):
        for j in range(K):
            if ded((i + .5) / N * L - L / 2, (j + .5) / K * W - W / 2): F.append((s(i, j), s(i + 1, j), s(i + 1, j + 1), s(i, j + 1)))
    INC(lambda: (maillage(V, F, mat(MIE[k], .7, sub=.35, bump=.12)), maillage([(x * 1.005, yy * 1.01, H0 - .015) for x, yy in C2], [tuple(range(n))], mat(MIE[k], .7, sub=.35, bump=.12), False)), 0, y, 0)
def MIES(k): DEMI(3.62, 1.33, k, 0); DEMI(3.52, .92, k, 1.45)
def PAIN(k):                                                 # demi-baguette bombée, trois grignes ouvertes
    N, M = 160, 48; L, W, H0 = 3.92, 1.3, .62; V = []; c = mat(CROU[k], .32, coat=.5, sub=.08, bump=.1)
    G = [(-1.3 + .65 * i) for i in range(5)]
    def h(x, y):
        e = max(0, 1 - abs(2 * x / L) ** 3.2) ** .5; q = max(0, 1 - (2 * y / W / max(e, .02)) ** 2) ** .5; z = H0 * e ** .8 * q ** .8
        for g in G: u = (x - g) - y * .75; d = abs(u) / (.13 * max(0, 1 - (y / (W * .4)) ** 2) ** .5 + .001); z += (-.05 * (1 - d * d) if d < 1 else .05 * math.exp(-(d - 1) * 2.2)) * (abs(y) < W * .4) * q
        return z
    V = [(L * (i / N - .5), W * (j / M - .5) * max(.02, 1 - abs(2 * (i / N - .5)) ** 3.2) ** .5, 0) for i in range(N + 1) for j in range(M + 1)]; V = [(x, y, h(x, y)) for x, y, _ in V]; k2 = M + 1; maillage(V, [(i * k2 + j, (i + 1) * k2 + j, (i + 1) * k2 + j + 1, i * k2 + j + 1) for i in range(N) for j in range(M)], c)
    for g in G: [bille(g + y * .75, y, h(g + y * .75, y) + .004, 1, mat(('#f8d89a', '#f8d89a', '#c89a64')[k], .6, bump=.4, sub=.15), (.1, .1, .02), (-y * .8, 0, 0)) for y in [-.42 + .07 * i for i in range(13)]]
    rnd = random.Random(9)
    if k: [(lambda x, y: bille(x, y, h(x, y) + .01, 1, mat(('#fff2cc', '#5a361a')[k - 1], .5, coat=.3), (.045, .026, .016), (0, 0, rnd.random() * 3)))(rnd.uniform(-1.7, 1.7), rnd.uniform(-.55, .4)) for _ in range(190)]
def PLANCHEPIZ(): cyl(0, 0, -.28, 2.18, .2, bs('#b98248'), bev=.07); tore(0, 0, -.175, 2.02, .012, mat('#7e5228', .7))
def PATE():
    N, M = 200, 60; bd = lambda t: 1.86 * (1 + .012 * sin(5 * t) + .01 * sin(11 * t + 1)); V = []
    for i in range(M + 1):
        for j in range(N):
            t = j * math.tau / N; f = i / M; r = bd(t) * f + .001; x, y = r * cos(t), r * sin(t); q = max(0, 1 - ((f - .915) / .088) ** 2) ** .5; z = .02 + .02 * noise.noise(Vector((x * 4, y * 4, 0))) + (.24 + .07 * noise.noise(Vector((cos(t) * 5, sin(t) * 5, 3)))) * q; V.append((x, y, z - (.06 if f > .99 else 0)))
    maillage(V, [(i * N + j, (i + 1) * N + j, (i + 1) * N + (j + 1) % N, i * N + (j + 1) % N) for i in range(M) for j in range(N)], CL(.55, .2, .2)); rnd = random.Random(2); [bille(bd(t) * .915 * cos(t), bd(t) * .915 * sin(t), .22, 1, CL(.5, .3), (rnd.uniform(.07, .15), .1, .07), (0, 0, t + pi / 2)) for t in [rnd.random() * 6.28 for _ in range(26)]]
def BORD(k):
    if k == 1: rnd = random.Random(3); [(bille(1.72 * cos(t), 1.72 * sin(t), .22, 1, mat(('#ffcf48', '#ffc030')[i % 2], .18, coat=1, sub=.35), (.19, .14, .11), (0, 0, t + pi / 2)), i % 4 == 0 and bille(1.6 * cos(t), 1.6 * sin(t), .12, 1, mat('#ffd860', .15, coat=1, sub=.35), (.09, .16, .06), (0, 0, t + pi / 2))) for i, t in enumerate([i * math.tau / 34 for i in range(34)])]
    else: [INC(lambda: (cyl(0, 0, 0, .14, .42, mat('#c24632', .22, coat=.9, sub=.1), bev=.06, rot=(0, pi / 2, 0)), [bille(d, 0, .135, 1, mat('#7e2418', .4), (.02, .08, .012)) for d in (-.1, .05)]), 1.72 * cos(t), 1.72 * sin(t), .24, 0, 1, t + pi / 2) for t in [i * math.tau / 22 for i in range(22)]]
def SAUCET():
    N, M = 160, 50; V = []
    for i in range(M + 1):
        for j in range(N): t = j * math.tau / N; f = i / M; r = 1.54 * f * (1 + .015 * sin(7 * t) + .012 * sin(13 * t)) + .001; sp = .014 * cos((r * 3.4 - t / math.tau) * math.tau); V.append((r * cos(t), r * sin(t), .06 + sp * (1 - f ** 6) * min(1, f * 5) - .05 * max(0, f - .93) / .07))
    maillage(V, [(i * N + j, (i + 1) * N + j, (i + 1) * N + (j + 1) % N, i * N + (j + 1) % N) for i in range(M) for j in range(N)], mat('#d4351c', .48, coat=.18, sub=.15, bump=.1)); rnd = random.Random(8); [bille(r * cos(a), r * sin(a), .09, 1, mat('#3f7a2c', .6), (.035, .018, .008), (0, 0, a * 3)) for a, r in [(rnd.random() * 6.28, 1.4 * math.sqrt(rnd.random())) for _ in range(46)]]
def PRESENTOIR(): tour(0, 0, -.62, [(0, 0), (.62, 0), (.66, .05), (.3, .16), (.2, .34), (.28, .46), (1.7, .5), (1.94, .56), (1.96, .6), (1.9, .62), (0, .56)], ar('#fdfcff', r=.18, coat=1), 96); tore(0, 0, -.015, 1.92, .025, mat('#e8b04a', .25, metal=1))
RG, HG = 1.56, 1.77
def GENOISE():
    b = bmesh.new(); b.free(); rnd = random.Random(1); N, M = 260, 90; V = []; tr = lambda x, y, z: .05 * abs(noise.noise(Vector((x * 7, y * 7, z * 7)))) + .035 * max(0, noise.noise(Vector((x * 17, y * 17, z * 17))) - .1) * 3
    for i in range(M + 1):
        for j in range(N): t = j * math.tau / N; z = HG * i / M; a = .06 * (max(0, 1 - z / .08) ** 2 + max(0, 1 - (HG - z) / .1) ** 2); x, y = cos(t), sin(t); r = RG - a - tr(x * RG, y * RG, z); V.append((r * x, r * y, z))
    K = 50; b0 = len(V); V += [((RG - .06) * f * cos(j * math.tau / N) + .0001, (RG - .06) * f * sin(j * math.tau / N), HG - .4 * tr((RG * f) * cos(j * math.tau / N), RG * f * sin(j * math.tau / N), 9)) for f in [1 - i / K for i in range(K + 1)] for j in range(N)]; g = lambda s, n: [(s + i * N + j, s + i * N + (j + 1) % N, s + (i + 1) * N + (j + 1) % N, s + (i + 1) * N + j) for i in range(n) for j in range(N)]
    maillage(V, g(0, M) + g(b0, K), CL(.85, 0, .5))
def NAPPAGE():                                               # crème lissée à la spatule : stries sur les côtés, spirale dessus
    N, M = 220, 110; V = []; R = RG + .05
    for i in range(M + 1):
        for j in range(N): t = j * math.tau / N; z = HG * 1.03 * i / M; a = .12 * max(0, 1 - (HG * 1.03 - z) / .16) ** 2; r = R - a + .005 * sin(z * 26 + .5 * sin(t * 3)) + .012 * noise.noise(Vector((cos(t) * 3, sin(t) * 3, z * 3))); V.append((r * cos(t), r * sin(t), z))
    K = 90; b0 = len(V); V += [((R - .12) * f * cos(t) + .0001, (R - .12) * f * sin(t), HG * 1.03 + .012 * sin((f * 7 - t / math.tau) * math.tau) * min(1, f * 6)) for f in [1 - i / K for i in range(K + 1)] for t in [j * math.tau / N for j in range(N)]]; g = lambda s, n: [(s + i * N + j, s + i * N + (j + 1) % N, s + (i + 1) * N + (j + 1) % N, s + (i + 1) * N + j) for i in range(n) for j in range(N)]
    maillage(V, g(0, M) + g(b0, K), CL(.35, .5))
def FOURRAGE():
    N, M = 200, 14; rnd = random.Random(3); V = [((RG + .05 * math.sin(pi * i / M) ** .5 + .03 * noise.noise(Vector((cos(t) * 4, sin(t) * 4, 5)))) * cos(t), (RG + .05 * math.sin(pi * i / M) ** .5 + .03 * noise.noise(Vector((cos(t) * 4, sin(t) * 4, 5)))) * sin(t), -.09 + .18 * i / M + .02 * noise.noise(Vector((cos(t) * 7, sin(t) * 7, 1)))) for i in range(M + 1) for t in [-pi + j * pi / N for j in range(N + 1)]]; k = N + 1
    maillage(V, [(i * k + j, i * k + j + 1, (i + 1) * k + j + 1, (i + 1) * k + j) for i in range(M) for j in range(N)], CL(.15, 1))
def VERRE(L, larg):                                          # paroi de verre : transparente de face, claire sur les bords
    m = bpy.data.materials.new('verre'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); s = n.new('ShaderNodeOutputMaterial'); x = n.new('ShaderNodeMixShader'); t = n.new('ShaderNodeBsdfTransparent'); p = n.new('ShaderNodeBsdfPrincipled'); w = n.new('ShaderNodeLayerWeight'); c = n.new('ShaderNodeMath'); c.operation = 'MULTIPLY_ADD'; w.inputs[0].default_value = .22; l.new(w.outputs['Facing'], c.inputs[0]); c.inputs[1].default_value = .75; c.inputs[2].default_value = .035
    p.inputs['Base Color'].default_value = rgb('#eaf6ff'); p.inputs['Roughness'].default_value = .04; p.inputs['Coat Weight'].default_value = 1; l.new(c.outputs[0], x.inputs[0]); l.new(t.outputs[0], x.inputs[1]); l.new(p.outputs[0], x.inputs[2]); l.new(x.outputs[0], s.inputs[0]); tour(0, 0, 0, L, m, 96); tore(0, 0, L[-1][1], larg, .028, m)
def SHAKER(): VERRE([(0, .0), (.55, .0), (.66, .05), (.7, .16), (.985, 3.0)], .985)
def VERREC(): VERRE([(0, .0), (.55, .0), (.65, .04), (.69, .14), (.69, 3.0)], .69)
def MARMITE():                                               # cocotte en fonte
    m = mat('#3a3438', .42, coat=.45, bump=.12); tour(0, 0, -1.3, [(0, 0), (1.15, 0), (1.3, .1), (1.6, .5), (1.8, 1.1), (1.9, 1.3), (1.9, 1.36), (1.8, 1.37), (1.7, 1.1), (1.5, .75), (0, .66)], m, 96); [INC(lambda: tube(lisse_c([(0, -.3, 0), (.26, -.26, .05), (.32, 0, .06), (.26, .26, .05), (0, .3, 0)]), .085, m, 14), s * 1.8, 0, -.16, 0, 1, 0 if s > 0 else pi) for s in (-1, 1)]; tore(0, 0, .04, 1.85, .025, mat('#6a6066', .3, coat=.8))
PZ = math.asin(.585); GT_ = math.asin(.32); VR = math.asin(.2)
CADRE = {'bolpho': (BOLPHO, 4.0, 2.6, -.2, EL), 'nouilles0': (lambda: NOUILLES(0), 3.4, 2.4, -.1, EL), 'nouilles1': (lambda: NOUILLES(1), 3.4, 2.4, -.1, EL), 'nouilles2': (lambda: NOUILLES(2), 3.4, 2.4, -.1, EL), 'assiettex': (ASSIETTEX, 4.6, 2.6, 0, EL), 'crepe': (CREPE, 3.8, 2.2, 0, EL), 'cote0': (lambda: COTE(0), 2.6, 2.2, 0, EL), 'cote1': (lambda: COTE(1), 2.6, 2.2, 0, EL), 'cote2': (lambda: COTE(2), 2.6, 2.2, 0, EL),
    'planchemi': (PLANCHEMI, 4.6, 2.5, .3, EL), **{f'mie{k}': ((lambda k=k: MIES(k)), 4.0, 2.2, .4, EL) for k in range(3)}, **{f'pain{k}': ((lambda k=k: PAIN(k)), 4.2, 1.6, .2, EL) for k in range(3)}, 'planchepiz': (PLANCHEPIZ, 4.6, 3.2, -.12, PZ), 'pate': (PATE, 4.0, 2.6, 0, PZ), 'bord1': (lambda: BORD(1), 4.0, 2.8, 0, PZ), 'bord2': (lambda: BORD(2), 4.0, 2.8, 0, PZ), 'saucet': (SAUCET, 3.3, 2.1, 0, PZ),
    'presentoir': (PRESENTOIR, 4.2, 1.8, -.25, GT_), 'genoise': (GENOISE, 3.4, 3.0, .8, GT_), 'nappage': (NAPPAGE, 3.4, 3.0, .8, GT_), 'fourrage': (FOURRAGE, 3.4, 1.0, -.2, GT_), 'shaker': (SHAKER, 2.2, 3.6, 1.5, VR), 'verrec': (VERREC, 1.6, 3.6, 1.5, VR), 'marmite': (MARMITE, 4.6, 3.2, -.35, EL)}
CADRE['cote0'] = (CADRE['cote0'][0], 3.4, 2.8, .95, EL, -1.45); CADRE['cote1'] = (CADRE['cote1'][0], 3.4, 2.8, .95, EL, -1.45); CADRE['cote2'] = (CADRE['cote2'][0], 3.4, 2.8, .95, EL, -1.45)
P.update({k: v[0] for k, v in CADRE.items()})
# pots de crème, sauces et pailles, ustensiles tenus par le joueur
def POT(c, haut=1):
    tour(0, 0, -.72, [(0, 0), (.62, 0), (.66, .08), (1.05, .42), (1.22, .78), (1.2, .82), (1.13, .78), (.95, .44), (0, .3)], ar('#fffaf0', r=.2, coat=1)); [tore(0, 0, z, q, e, ar('#ff9a5a', r=.2)) for z, q, e in ((.07, 1.2, .035), (-.3, 1.035, .03))]; m = mat(c, .22, coat=.8, sub=.3)
    if haut: N, M = 120, 50; V = [((1.1 * f + .001) * cos(t), (1.1 * f + .001) * sin(t), -.08 + .34 * (1 - f * f) + .05 * sin((f * 3 - t / math.tau) * math.tau) * min(1, f * 5) * (1 - f ** 4)) for f in [i / M for i in range(M + 1)] for t in [j * math.tau / N for j in range(N)]]; maillage(V, [(i * N + j, (i + 1) * N + j, (i + 1) * N + (j + 1) % N, i * N + (j + 1) % N) for i in range(M) for j in range(N)], m)
    else: maillage(*[(lambda N, M: ([((1.09 * f + .001) * cos(t), (1.09 * f + .001) * sin(t), -.04 + .035 * sin(f * 9 + t * 2) * (1 - f)) for f in [i / M for i in range(M + 1)] for t in [j * math.tau / N for j in range(N)]], [(i * N + j, (i + 1) * N + j, (i + 1) * N + (j + 1) % N, i * N + (j + 1) % N) for i in range(M) for j in range(N)]))(90, 24)][0], mat(c, .42, coat=.25)); INC(lambda: tour(0, 0, 0, [(0, 0), (.1, 0), (.09, 1.3), (.13, 1.5), (0, 1.55)], bs('#b9824a')), .35, .1, -.05, .45, 1, 0, -.15)
POTS = dict(bo='#ffe07a', pate='#a5673c', mayo='#fff2bc', avo='#a4ca58', kvani_='#fff6e2', kdau='#ffa9c4', kcho='#6e3d24', kxoai='#ffc84e', ktra='#aecb70'); SAUCES = dict(dcho='#46210f', dcara='#c4761c'); PCH = dict(pvani='#fffaf0', pdau='#ff9fbe', pcho='#7a4428')
P.update({'bac-' + k.strip('_') + ('g' if k[-1] == '_' else ''): (lambda c=c: POT(c)) for k, c in POTS.items()}); P.update({'bac-' + k: (lambda c=c: POT(c, 0)) for k, c in SAUCES.items()})
def bacroses(c):
    anc = globals()['CL']; globals()['CL'] = lambda r=.4, k=.5, b=.0: mat(c, r, coat=k, sub=.2, bump=b); tour(0, 0, -.72, [(0, 0), (.62, 0), (.66, .08), (1.05, .42), (1.22, .78), (1.2, .82), (1.13, .78), (.95, .44), (0, .3)], ar('#fffaf0', r=.2, coat=1)); bille(0, 0, -.2, 1, mat(c, .6), (.95, .95, .25))
    [INC(lambda: b_rosace(0), .62 * cos(a), .62 * sin(a), .22, 0, .46, 0) for a in [i * math.tau / 6 + .3 for i in range(6)]]; INC(lambda: b_rosace(0), 0, 0, .34, 0, .5); globals()['CL'] = anc
P.update({'bac-' + k: (lambda c=c: bacroses(c)) for k, c in PCH.items()})
def PAILLE(): cyl(0, 0, 0, .11, 3.2, mat('#fffdfa', .25, coat=.8), bev=.01); tube([(.075 * cos(a), .075 * sin(a), -1.6 + 3.2 * i / 150) for i, a in enumerate([k * .3 for k in range(151)])], .06, mat('#ff4f72', .25, coat=.8), 8)
def bacpaille(): tour(0, 0, -1.0, [(0, 0), (.6, 0), (.66, .05), (.78, 1.2), (.74, 1.2), (.6, .1), (0, .08)], ar('#ff9a5a', r=.2, coat=1)); [INC(PAILLE, .3 * cos(a), .3 * sin(a), .55, .22 * cos(a), .62, 0, -.18 * sin(a)) for a in [i * 1.05 for i in range(6)]]
P['bac-straw'] = bacpaille
def SPATULE(): bloc(0, 0, .5, .3, .05, 1.0, mat('#d8dee8', .18, metal=1), .06, 0, seg=6); bloc(0, 0, 1.15, .1, .06, .5, mat('#c4ccd8', .2, metal=1), .02); cyl(0, 0, 1.8, .11, .95, bs('#9a5e30'), bev=.05); [cyl(0, -.1, z, .025, .04, mat('#e0b45a', .3, metal=1), bev=.005, rot=(pi / 2, 0, 0)) for z in (1.55, 1.95)]
def POCHE(): tour(0, 0, 0, [(0, .0), (.05, 0), (.09, .3), (.14, .42), (.5, 1.35), (.54, 1.6), (.34, 1.78), (.16, 1.86), (.24, 2.2), (.0, 2.1)], CL(.45, .3, .05), 64); tour(0, 0, -.06, [(.03, 0), (.07, 0), (.13, .4), (.15, .42), (.11, .44)], mat('#c8d0da', .2, metal=1), 24)
def FLACON(): tour(0, 0, 0, [(0, 0), (.04, 0), (.09, .4), (.12, .5), (.36, .56), (.4, .64), (.4, 1.75), (.34, 1.86), (0, 1.88)], CL(.2, 1), 64)
def LOUCHE(): tour(0, 0, -.3, [(0, 0), (.24, .04), (.42, .2), (.46, .36), (.43, .36), (.36, .18), (0, .06)], mat('#d0d8e2', .16, metal=1), 64); tube(lisse_c([(.42, 0, .02), (.6, .05, .4), (1.05, .15, 1.15), (1.3, .2, 1.45)]), .06, bs('#9a5e30'), 12)
for k, f, w, h, cy, cx in (('paille', PAILLE, .4, 3.4, 0, 0), ('spatule', SPATULE, .8, 2.6, 1.1, 0), ('poche', POCHE, 1.3, 2.6, 1.0, 0), ('flacon', FLACON, 1.1, 2.2, .9, 0), ('louche', LOUCHE, 2.2, 2.2, .5, .4)): CADRE[k] = (f, w, h, cy, .3, cx); P[k] = f
# accessoires d'autres jeux, rangés dans decors3d/fonds : parois du vase (poterie), sapin enneigé et fanions du ski
def PAROI(m):
    N, M = 160, 160; V = [((1 + .008 * sin(z * 17) + .012 * noise.noise(Vector((cos(t) * 2, sin(t) * 2, z * 5)))) * cos(t), (1 + .008 * sin(z * 17) + .012 * noise.noise(Vector((cos(t) * 2, sin(t) * 2, z * 5)))) * sin(t), z) for z in [-1.7 + 3.4 * i / M for i in range(M + 1)] for t in [j * math.tau / N for j in range(N)]]
    maillage(V, [(i * N + j, i * N + (j + 1) % N, (i + 1) * N + (j + 1) % N, (i + 1) * N + j) for i in range(M) for j in range(N)], m)
def SAPIN():
    cyl(0, 0, .15, .13, .4, bs('#7a5030')); g, n = mat('#2f8a4a', .6, sub=.1, bump=.2), mat('#f6fbff', .6, sub=.4)
    for i, (z, r, h) in enumerate(((.3, .95, .95), (.85, .76, .85), (1.35, .55, .8), (1.8, .34, .62))):
        V = []; N = 72
        for q in range(9): f = q / 8; V += [((r * (1 - f) ** .9 * (1 + .1 * sin(9 * t + i) * (1 - f)) + .01) * cos(t), (r * (1 - f) ** .9 * (1 + .1 * sin(9 * t + i) * (1 - f)) + .01) * sin(t), z + h * f - .06 * abs(sin(4.5 * t + i / 2)) * (1 - f)) for t in [j * math.tau / N for j in range(N)]]
        F = lambda a, b: [(p * N + j, p * N + (j + 1) % N, (p + 1) * N + (j + 1) % N, (p + 1) * N + j) for p in range(a, b) for j in range(N)]; maillage(V, F(0, 8), g); c = maillage([(x * 1.03, y * 1.03, w + .03) for x, y, w in V], F(3, 8), n); s = c.modifiers.new('s', 'SOLIDIFY'); s.thickness = .05
def FANION(c): cyl(0, 0, .8, .05, 1.7, mat('#f2f4f8', .3, coat=.6), bev=.02); bille(0, 0, 1.68, .08, mat(c, .3)); V = [(.04 + .9 * i / 16, .07 * sin(i * .5), z + (1 if e else -1) * .3 * (1 - .75 * i / 16)) for z in (1.28,) for i in range(17) for e in (0, 1)]; o = maillage(V, [(i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1) for i in range(16)], mat(c, .4, coat=.4, sub=.1)); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .04
for k, f, w, h, cy, el in (('paroi', lambda: PAROI(CL(.75, .1, .15)), 2.02, 3.0, 0, 0), ('paroi-email', lambda: PAROI(CL(.12, 1)), 2.02, 3.0, 0, 0), ('sapin', SAPIN, 2.2, 2.7, 1.15, .35), ('fanion-r', lambda: FANION('#ec4038'), 2.2, 2.0, .85, .2), ('fanion-b', lambda: FANION('#2f78ec'), 2.2, 2.0, .85, .2)): CADRE[k] = (f, w, h, cy, el); P[k] = f
def PAUME(ferme):                                            # main de « chi chi chành chành », ouverte puis refermée
    m, o_ = mat('#f3bd92', .42, coat=.25, sub=.25), mat('#d8906a', .6)
    L = [chaine([(-.34, 0, -.5, .3), (.36, 0, -.5, .3)], 8), chaine([(-.4, .02, -.12, .26), (.42, .02, -.12, .26)], 8)]
    b = [q for l in L for q in l]
    for x, h, a in ((-.45, .78, .17), (-.15, .95, .05), (.16, .97, -.05), (.44, .8, -.17)):
        if not ferme: b += chaine([(x, 0, -.1, .15), (x - a * .55, -.02, .35, .145), (x - a, -.07, h - .12, .12)], 12)
        else: b += chaine([(x, 0, -.02, .16), (x - a * .2, -.14, .2, .165), (x, -.38, .12, .16), (x, -.44, -.2, .15), (x, -.34, -.34, .13)], 9)
    b += chaine([(.42, -.02, -.55, .2), (.72, -.12, -.3, .155), (.9, -.16, -.02, .13)], 10) if not ferme else chaine([(.42, -.05, -.6, .2), (.5, -.4, -.52, .16), (.08, -.6, -.42, .14)], 10)
    k = bmesh.new(); [bmesh.ops.create_icosphere(k, subdivisions=3, radius=q, matrix=Matrix.Translation((x, y, z))) for x, y, z, q in b]; me = bpy.data.meshes.new('p'); k.to_mesh(me); k.free(); o = bpy.data.objects.new('p', me); COL.objects.link(o); r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = .022; r.use_smooth_shade = True; s = o.modifiers.new('s', 'SMOOTH'); s.factor = .5; s.iterations = 12; pose(o, m)
    if not ferme: [fil(lisse_c([(-.42, -.3, -.3), (-.1, -.33, -.36), (.4, -.3, -.24)]), .012, o_), fil(lisse_c([(-.4, -.31, -.55), (0, -.34, -.52), (.36, -.31, -.36)]), .012, o_)]
    cyl(0, .02, -1.02, .36, .4, mat('#e8503a', .5, coat=.3), bev=.06); tore(0, .02, -.84, .36, .05, mat('#ffd05a', .3, coat=.6))
for k, z in (('paume', 0), ('paume-fermee', 1)): CADRE[k] = ((lambda z=z: PAUME(z)), 2.2, 2.2, 0, .12); P[k] = CADRE[k][0]
# appareils de cuisson : origine = centre du feu, 1 unité = rayon du feu ; même plongée que l'aliment dessiné dessus
INOX, NOIR_ = lambda: mat('#cfd6e0', .26, metal=1), lambda: mat('#24242a', .45, coat=.4)
def FAITOUT():
    tour(0, 0, -.58, [(0, 0), (.86, 0), (.96, .03), (1, .14), (1, 1.1), (1.05, 1.14), (1.03, 1.17), (.95, 1.15), (.94, 1.05), (.94, .3), (0, .26)], INOX(), 96); tore(0, 0, .3, 1.002, .016, INOX()); tore(0, 0, -.38, 1.002, .016, INOX()); m = ar('#d8503a', r=.25, coat=1)
    [INC(lambda: tube(lisse_c([(0, -.2, 0), (.2, -.19, .02), (.27, 0, .03), (.2, .19, .02), (0, .2, 0)]), .06, m, 14), s * 1.0, -.05, .36, 0, 1, 0 if s > 0 else pi) for s in (-1, 1)]; cyl(0, 0, -.72, 1.12, .07, NOIR_(), bev=.03, v=80); [INC(lambda: bloc(1.0, 0, -.64, .3, .09, .1, NOIR_(), .03), rz=i * pi / 4) for i in range(8)]
def POELE():
    m = mat('#2c2c33', .38, coat=.5); tour(0, 0, -.2, [(0, 0), (.8, 0), (.96, .1), (1.03, .2), (1.01, .225), (.97, .2), (.86, .08), (0, .06)], m, 96); tore(0, 0, .015, 1.02, .022, mat('#8a8c96', .25, metal=1)); [tore(0, 0, -.137, q, .006, mat('#3c3c44', .4)) for q in (.25, .45, .65)]
    tube([(1.0 + .12 * i, 0, .0 + .05 * sin(i * .4)) for i in range(9)], lambda f: .07 + .045 * f, bs('#a5642e'), 20, plat=.6); bille(1.08, 0, .03, .1, mat('#8a8c96', .25, metal=1), (1.4, .8, .5))
def GRILOIR(on):
    c, q = ar('#c8402e', r=.3, coat=1), random.Random(4); [bloc(x, y, -.17, w, d, .34, c, .05) for x, y, w, d in ((0, .72, 2.3, .1), (0, -.72, 2.3, .1), (1.1, 0, .1, 1.5), (-1.1, 0, .1, 1.5))]; bloc(0, 0, -.32, 2.2, 1.4, .04, mat('#d82a08', .6, emi=.35) if on else mat('#2a1c18', .8), .01)
    for i in range(190): x, y, e = q.uniform(-1, 1), q.uniform(-.62, .62), q.uniform(.07, .12); bille(x, y, -.24, e, mat(('#ff7a1a', '#ff4a10')[i % 2], .7, emi=.5) if on and i % 5 < 2 else mat('#3a2620' if on else '#3a3436', .85, bump=.8), (1, 1.2, .8), (q.random(), 0, q.random() * 3))
    [cyl(-1 + .2 * i, 0, 0, .026, 1.42, INOX(), bev=0, rot=(pi / 2, 0, 0)) for i in range(11)]; [cyl(0, s * .69, 0, .03, 2.2, INOX(), bev=0, rot=(0, pi / 2, 0)) for s in (-1, 1)]; [cyl(s * 1.19, 0, -.08, .055, .7, bs('#a5642e'), bev=.02, rot=(pi / 2, 0, 0)) for s in (-1, 1)]
def FOUR(on):
    c, d = ar('#fff1dc', r=.25, coat=1), ar('#d8503a', r=.25, coat=1); hb, ht = -.745, .669; F0 = mat('#c8500f', .6, emi=.22) if on else mat('#3c3438', .6)
    corps, vide = bloc(0, 0, 0, 2.4, .9, 1.995, c, .09, seg=6), bloc(0, -.06, (hb + ht) / 2, 2.0, .92, ht - hb, c, 0); vide.hide_render = True; q = corps.modifiers.new('q', 'BOOLEAN'); q.operation = 'DIFFERENCE'; q.object = vide; q.solver = 'EXACT'; bloc(0, .42, 0, 2.1, .06, 1.6, F0, .01); [bloc(s * .995, 0, 0, .02, .84, 1.5, F0, 0) for s in (-1, 1)]; bloc(0, 0, hb + .005, 2, .84, .02, F0, 0); bloc(0, 0, ht - .005, 2, .84, .02, F0, 0)
    if on: point_ = mat('#ffb84a', .3, emi=5); [cyl(0, y, ht - .06, .022, 1.7, point_, bev=0, rot=(0, pi / 2, 0)) for y in (-.1, .2)]
    [cyl(0, -.47, z, .022, 2.04, d, bev=0, rot=(0, pi / 2, 0)) for z in (hb, ht)]; [cyl(s * 1.01, -.47, (hb + ht) / 2, .022, ht - hb, d, bev=0) for s in (-1, 1)]; [cyl(0, y, -.29, .014, 1.96, INOX(), bev=0, rot=(0, pi / 2, 0)) for y in (-.36, .3)]; [cyl(-.9 + .15 * i, -.03, -.29, .01, .68, INOX(), bev=0, rot=(pi / 2, 0, 0)) for i in range(13)]
    [(cyl(x, -.5, .9, .075, .1, d, bev=.02, rot=(pi / 2, 0, 0)), bloc(x, -.56, .92, .02, .02, .07, mat('#ffffff', .4), .005)) for x in (-.62, -.38, .38, .62)]; bloc(0, -.46, .9, .4, .03, .1, mat('#1e2a24', .2, coat=1), .02); [bille(-.1 + .1 * i, -.48, .9, .022, mat('#7affa0', .4, emi=2) if on else mat('#3a5a48', .5)) for i in range(3)]; cyl(0, -.58, .755, .035, 1.4, INOX(), bev=.02, rot=(0, pi / 2, 0)); [cyl(s * .6, -.52, .755, .025, .14, INOX(), bev=0, rot=(pi / 2, 0, 0)) for s in (-1, 1)]
def FRITEUSE():
    y0 = .11; [bloc(x, y0 + y, -.18, w, d, .37, INOX(), .06) for x, y, w, d in ((0, .755, 2.3, .13), (0, -.755, 2.3, .13), (1.085, 0, .13, 1.63), (-1.085, 0, .13, 1.63))]; bloc(0, y0, -.12, 2.1, 1.45, .06, mat('#efb232', .14, coat=1, sub=.3, bump=.12), 0)
    g = mat('#e6ecf4', .3, metal=1); [cyl(-.94 + 1.88 * i / 14, y0, -.075, .009, 1.36, g, bev=0, rot=(pi / 2, 0, 0)) for i in range(15)]; [cyl(0, y0 - .66 + 1.32 * i / 10, -.075, .009, 1.9, g, bev=0, rot=(0, pi / 2, 0)) for i in range(11)]; tube([(-.96, y0 - .67, 0), (.96, y0 - .67, 0), (.96, y0 + .67, 0), (-.96, y0 + .67, 0), (-.96, y0 - .67, 0)], .024, INOX(), 10)
    tube([(0, y0 - .7, .02), (0, y0 - .95, .08), (0, y0 - 1.25, .06)], .07, NOIR_(), 16)
def MIXEUR():
    c = ar('#ff7a5c', r=.25, coat=1); tour(0, 0, -.86, [(0, 0), (.7, 0), (.74, .06), (.7, .26), (.52, .52), (.46, .58), (0, .58)], c, 80); cyl(0, -.66, -.62, .11, .07, ar('#fffaf0', r=.25, coat=1), bev=.02, rot=(pi / 2 - .3, 0, 0)); bloc(0, -.71, -.6, .025, .03, .1, NOIR_(), .008); [cyl(s * .3, -.6, -.64, .045, .05, ar('#ffd24a', r=.3), bev=.015, rot=(pi / 2 - .3, 0, 0)) for s in (-1, 1)]
    INC(lambda: VERRE([(.43, 0), (.45, .04), (.62, 1.73)], .62), 0, 0, -.28); tube([(.53 + .46 * cos(h) + .06 * sin(h), 0, .6 + .5 * sin(h)) for h in [pi / 2 - pi * i / 28 for i in range(29)]], .06, c, 16); tour(0, 0, 1.42, [(0, .0), (.6, 0), (.68, .03), (.68, .13), (.6, .18), (.25, .2), (.22, .32), (.12, .36), (0, .36)], c, 80); [cyl(0, -.36 + .0 * i, .0 + .22 * i, .012, .0 + .16, mat('#ffffff', .4, alpha=.8), bev=0, rot=(0, pi / 2, 0)) for i in range(0)]
def MOULE(): tour(0, 0, 0, [(0, 0), (.9, 0), (.93, .03), (1.0, .76), (1.05, .78), (1.05, .81), (.98, .8)], INOX(), 96); [tore(0, 0, z, r, .009, INOX()) for z, r in ((.2, .945), (.55, .98))]
D_ = math.radians
for k, f, w, h, cy, el, cx in (('faitout', FAITOUT, 2.8, 2.0, -.15, 15, 0), ('poele', POELE, 3.4, 2.0, 0, 46, .5), ('griloir0', lambda: GRILOIR(0), 2.8, 1.8, -.1, 53, 0), ('griloir1', lambda: GRILOIR(1), 2.8, 1.8, -.1, 53, 0), ('four0', lambda: FOUR(0), 2.6, 2.3, 0, 8, 0), ('four1', lambda: FOUR(1), 2.6, 2.3, 0, 8, 0), ('friteuse', FRITEUSE, 2.5, 2.3, -.2, 51, 0), ('mixeur', MIXEUR, 2.2, 3.0, .4, 12, 0), ('moule', MOULE, 2.3, 1.2, .4, 3, 0)): CADRE[k] = (f, w, h, cy, D_(el), cx); P[k] = f
# poste « verser » : mêmes repères que ustensile(), tasse() et moule() dans arcade10.js
def LOUCHEP(): tour(.14, 0, -.42, [(0, 0), (.2, .02), (.34, .16), (.4, .4), (.415, .43), (.385, .42), (.32, .18), (0, .07)], INOX(), 80); tube(lisse_c([(-.24, 0, 0), (-.4, .02, .14), (-.8, .03, .36), (-1.28, .03, .6)]), lambda f: .04 + .025 * f, bs('#a5642e'), 16)
def SAUCEP(): m = mat('#dc3a22', .28, coat=1, sub=.1); tour(0, 0, -.9, [(0, 0), (.2, 0), (.25, .05), (.255, .5), (.25, .82), (.17, .94), (0, .95)], m, 64); tour(0, 0, -.62, [(.257, 0), (.262, .01), (.262, .33), (.257, .34)], ar('#fff4e0', r=.4), 64); tour(0, 0, .02, [(0, 0), (.17, 0), (.175, .08), (.12, .12), (.035, .33), (0, .335)], ar('#fffaf0', r=.25, coat=1), 48); bille(0, -.25, -.45, 1, ar('#dc3a22'), (.07, .03, .1))
def THEIERE():
    c, b = ar('#fbf2e0', r=.18, coat=1), bs('#a5642e'); tour(0, 0, -.3, [(0, 0), (.26, 0), (.3, .03), (.46, .2), (.5, .4), (.42, .66), (.24, .8), (.2, .82), (0, .82)], c, 96); tour(0, 0, .5, [(.24, 0), (.25, .03), (.16, .1), (0, .13)], c, 64); bille(0, 0, .68, .07, b); tore(0, 0, .5, .24, .018, ar('#4a9a6a'))
    tube(lisse_c([(.38, 0, 0), (.56, 0, .06), (.66, 0, .24), (.8, 0, .42)]), lambda f: .12 - .065 * f, c, 24); tube([(-.46 - .27 * sin(h), 0, .12 + .27 * cos(h)) for h in [pi * i / 24 for i in range(25)]], .05, b, 14); [bille(x, -.475, z, 1, ar('#4a9a6a'), (.13, .03, .05), (0, q, 0)) for x, z, q in ((-.1, .1, .55), (.1, .06, -.45))]
def PICHET(): c = ar('#ff7a5c', r=.25, coat=1); INC(lambda: VERRE([(.34, 0), (.35, .02), (.46, 1.24)], .46), 0, 0, -.24); cyl(0, 0, -.33, .4, .2, c, bev=.05, v=64); tube([(-.38 - .3 * sin(h) - .05 * cos(h), 0, .43 + .38 * cos(h)) for h in [pi * i / 28 for i in range(29)]], .045, c, 14); tour(0, 0, .97, [(.455, 0), (.49, .01), (.49, .06), (.455, .07)], c, 80); bille(.5, 0, 1.0, 1, c, (.16, .1, .035), (0, -.35, 0))
def SALADIER(): c = ar('#fbf2e4', r=.2, coat=1); tour(0, 0, -.52, [(0, 0), (.24, 0), (.26, .03), (.48, .22), (.6, .48), (.63, .62), (.645, .635), (.6, .62), (.5, .3), (0, .12)], c, 96); tore(0, 0, .02, .623, .014, ar('#ff8ab0')); tore(0, 0, -.06, .608, .01, ar('#ff8ab0'))
def TASSE():
    c, b = ar('#fdfefd', r=.16, coat=1), ar('#2f62b8', r=.25); tour(0, 0, 0, [(0, .04), (.56, .04), (.58, 0), (.66, 0), (.66, .1), (1.1, .34), (1.5, .78), (1.72, 1.26), (1.78, 1.5), (1.76, 1.53), (1.7, 1.5), (1.4, .85), (.7, .4), (0, .36)], c, 128); tore(0, 0, 1.51, 1.765, .022, b); tore(0, 0, 1.2, 1.705, .018, b); tore(0, 0, .12, .69, .018, b)
    for i in range(20): h = i * math.tau / 20; INC(lambda: bille(0, 0, 0, 1, b, (.17, .02, .055), (0, (.6, -.6)[i % 2], 0)), 1.53 * sin(h), -1.53 * cos(h), .84, 0, 1, h, .72)
def MOULEV(): VERRE([(1.45, 0), (1.53, .05), (1.78, 2.0)], 1.78); tour(0, 0, 1.98, [(1.76, 0), (1.86, 0), (1.87, .04), (1.84, .07), (1.76, .06)], INOX(), 128); [bloc(s * 1.95, 0, 1.99, .24, .5, .07, INOX(), .03) for s in (-1, 1)]
for k, f, w, h, cy, el, cx in (('louchep', LOUCHEP, 2.2, 1.4, .1, 13, -.4), ('saucep', SAUCEP, .8, 1.5, -.28, 12, 0), ('theiere', THEIERE, 1.9, 1.3, .2, 10, .05), ('pichet', PICHET, 1.7, 1.8, .3, 8, 0), ('saladier', SALADIER, 1.5, 1.0, -.2, 12, 0), ('tasse', TASSE, 3.9, 2.2, .75, 8.4, 0), ('moulev', MOULEV, 4.4, 2.6, 1.0, 4, 0)): CADRE[k] = (f, w, h, cy, D_(el), cx); P[k] = f
