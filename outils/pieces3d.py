# Pièces des jeux hors ligne (Blender 4.5) : tuiles et plateaux d'argile blanche que le jeu teinte, billes, pions, fruits, objets, animaux (pieces.js les affiche).
# blender -b --factory-startup -t 4 -P pieces3d.py -- <dossier absolu> <taille> <échantillons> <pièces séparées par des virgules, ou « liste »>
import os
_IMPORT = True; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'logos3d.py'), encoding='utf8').read())
ARG = lambda r=.42: mat('#f0f0f0', r, coat=.35)             # argile blanche à teinter

# (fonction, largeur cadrée ou None pour un cadrage automatique, taille relative, options) — « plein » : la pièce remplit toute l'image
def dalle(m, prof=.0, bev=.12, creux=False):
    if not creux: PL(0, 0, 1, 1, m, 0, .3, bev); return
    PL(0, 0, 1.2, 1.2, m, .1, .1, .01); [PL(s * .52, 0, .1, 1.2, m, -.05, .22, .045) for s in (-1, 1)]; [PL(0, s * .52, 1.2, .1, m, -.05, .22, .045) for s in (-1, 1)]
def plateau(m, bord=.05):
    PL(0, 0, 1.0, 1.0, m, .1, .1, .02); [PL(s * (.5 - bord / 2), 0, bord, 1.0, m, 0, .16, .018) for s in (-1, 1)]; [PL(0, s * (.5 - bord / 2), 1.0, bord, m, 0, .16, .018) for s in (-1, 1)]
def disque(m, gorge=True):
    DI(0, 0, .47, m, 0, .2, .07); gorge and [AN(0, 0, r, .022, m, -.1) for r in (.36, .24)]
def face(R, dz=0, **k): INC(lambda: yeux(R, k.get('ex', .3) * R, k.get('ez', .12) * R, k.get('r', .2) * R, '', iris=k.get('iris', '#2a1a10'), gx=0), 0, 0, dz)
def truffe(x, y, z, r, c='#2a1a1a'): bille(x, y, z, 1, mat(c, .2, coat=1), (r * 1.25, r * .8, r))
def tetean(c, museau='#fff4e8', oreilles='rond', oc=None, extra=None):
    m = poil(c); bille(0, 0, 0, .95, m, (1.06, .95, .95)); bille(0, -.62, -.3, 1, poil(museau), (.46, .4, .34)); truffe(0, -1.02, -.14, .1); fil([(-.2, -.98, -.36), (-.08, -1.02, -.44), (0, -1.03, -.34), (.08, -1.02, -.44), (.2, -.98, -.36)], .028, NOIR()); joues(.62, -.18, -.74); oc = poil(oc or c)
    for s in (-1, 1):
        if oreilles == 'rond': bille(s * .7, .05, .74, .32, oc, (1, .55, 1)); bille(s * .7, -.1, .72, .19, mat('#ffb0b8' if oc.name != 'x' else '#fff', .6), (1, .4, 1))
        else: cone((s * .6, .05, .55), (s * .82, -.02, 1.3), .36, oc, .6); cone((s * .6, -.1, .6), (s * .78, -.14, 1.12), .22, mat('#ffc0c8', .6), .5)
    extra and extra(); face(.95, ez=.16, r=.2)
def rayures(c): [meche([(x, -.78 + abs(x) * .1, .62), (x * .9, -.62, .8), (x * .8, -.3, .98)], .09, mat(c, .6)) for x in (-.24, 0, .24)]; [meche([(s * .98, -.25, z), (s * .8, -.62, z - .02), (s * .66, -.72, z - .04)], .08, mat(c, .6)) for s in (-1, 1) for z in (.05, -.2)]
def e_panda(): tetean('#ffffff', '#ffffff', 'rond', '#26222c', lambda: [bille(s * .32, -.74, .1, 1, poil('#26222c'), (.28, .2, .32), (0, s * -.4, 0)) for s in (-1, 1)])
def e_renard(): tetean('#ff8a3a', '#fff8f0', 'pointe', '#ff8a3a')
def e_tigre(): tetean('#ffa83a', '#fff8f0', 'rond', '#ffa83a', lambda: rayures('#3a2418'))
def e_chat(): tetean('#ffb65a', '#fff8f0', 'pointe', '#ffb65a', lambda: rayures('#d87a2a'))
def e_chien(): m = '#c88a5a'; bille(0, 0, 0, .95, poil(m), (1.04, .95, .96)); bille(0, -.6, -.3, 1, poil('#fff4e8'), (.48, .42, .36)); truffe(0, -1.0, -.12, .14); fil([(-.2, -.98, -.36), (0, -1.03, -.46), (.2, -.98, -.36)], .03, NOIR()); bille(0, -.98, -.54, 1, mat('#ff6a80', .4, coat=.5), (.12, .06, .16)); [bille(s * .98, .0, .08, 1, poil('#7a4a2a'), (.24, .3, .62), (0, s * -.3, 0)) for s in (-1, 1)]; face(.95, ez=.18, r=.2)
def e_grenouille(): m = mat('#6ad04a', .3, coat=.8, sub=.1); bille(0, 0, -.15, .9, m, (1.12, .92, .85)); [bille(s * .5, -.2, .62, .36, m) for s in (-1, 1)]; [oeil(s * .5, .66, .25, '', -.52, gx=0, s=s) for s in (-1, 1)]; fil([(-.55, -.62, -.25), (0, -.84, -.42), (.55, -.62, -.25)], .035, NOIR()); joues(.68, -.2, -.62)
def e_licorne(): m = poil('#ffffff'); bille(0, 0, .1, .85, m, (1, .95, 1)); bille(0, -.5, -.4, 1, m, (.52, .5, .46)); cone((0, -.4, .8), (0, -.62, 1.55), .16, mat('#ffd24a', .2, .4, coat=1)); [cone((s * .5, .05, .7), (s * .62, 0, 1.2), .2, m, .6) for s in (-1, 1)]; [meche([(a * .2, .1, .95), (.7 + a * .1, .1, .7 - a * .2), (1.0 + a * .05, .15, .0 - a * .25)], .2, mat(c, .5)) for a, c in ((0, '#ff8ac4'), (1, '#9a7af0'), (2, '#5ac8f0'))]; [bille(s * .15, -.98, -.38, .05, mat('#e8a0b8', .5)) for s in (-1, 1)]; fil([(-.2, -.93, -.6), (0, -.98, -.66), (.2, -.93, -.6)], .025, NOIR()); face(.85, .1, ez=.16, r=.2); joues(.5, -.1, -.68)
def e_pieuvre(): m = mat('#ff6a8a', .3, coat=.8, sub=.1); bille(0, 0, .25, .85, m, (1, .95, 1)); [meche([(.35 * cos(a), .35 * sin(a), -.3), (.75 * cos(a), .75 * sin(a), -.75), (1.1 * cos(a), 1.1 * sin(a), -.7), (1.15 * cos(a), 1.15 * sin(a), -.4)], .26, m) for a in [-pi / 2 + .39 + i * pi / 4 for i in range(8)]]; face(.85, .25, ez=.0, r=.22); sourire(.22, .02, -.88, 'doux'); joues(.56, .02, -.62, '#ffb8c8')
def e_tortue(): c = mat('#4aa85a', .4, coat=.5); p = mat('#a8d86a', .4, sub=.1, coat=.4); INC(lambda: (bille(0, .1, .1, .92, c, (1.1, .95, .8)), tore(0, .1, -.12, .98, .13, mat('#e8d08a', .5)), [bille(x, y, z, 1, mat('#2f7a42', .4, coat=.5), (.24, .12, .22), (rx, 0, rz)) for x, y, z, rx, rz in ((0, -.75, .25, -.3, 0), (-.55, -.55, .3, -.3, -.6), (.55, -.55, .3, -.3, .6), (0, -.35, .7, -1.0, 0))], [bille(x, -.35, -.62, 1, p, (.22, .25, .28)) for x in (-.65, .5)])); INC(lambda: (bille(0, 0, 0, .46, p), yeux(.46, .19, .08, .12, '', gx=0), sourire(.12, -.12, -.44, 'doux', .02)), .92, -.45, .25, 0, 1, .5)
def e_papillon(): [(bille(s * .58, .05, .38, 1, ar(F_), (.58, .1, .5), (0, s * -.5, 0)), bille(s * .45, .05, -.42, 1, ar(P_), (.44, .1, .42), (0, s * .5, 0)), bille(s * .62, -.06, .42, 1, ar(J_), (.24, .06, .22)), bille(s * .48, -.06, -.42, 1, ar('#ffd0e8'), (.17, .06, .17)), fil([(s * .05, -.1, .62), (s * .18, -.1, .95), (s * .38, -.1, 1.02)], .03, NOIR())) for s in (-1, 1)]; bille(0, -.05, -.08, 1, ar('#4a3a5a'), (.13, .16, .62)); bille(0, -.12, .55, .21, ar('#4a3a5a')); INC(lambda: yeux(.21, .08, .03, .06, '', gx=0), 0, -.12, .55)
def e_abeille(): INC(lambda: (bille(0, 0, 0, .8, ar(J_), (1.15, .9, .9)), [tore(x, 0, 0, r, .1, NOIR(), (0, pi / 2, 0)) for x, r in ((.05, .68), (.45, .62))], [bille(.1 + s * .1, .1 * s, .85, 1, mat('#e8f8ff', .1, alpha=.7, coat=1), (.3, .1, .5), (0, s * .5, 0)) for s in (-1, 1)], cone((.85, 0, 0), (1.2, 0, 0), .12, NOIR())), 0, 0, -.1); [oeil(x, .12, .15, '', -.66, gx=0) for x in (-.62, -.25)]; fil([(-.55, -.72, -.22), (-.42, -.74, -.3), (-.28, -.74, -.22)], .025, NOIR()); [fil([(x, -.2, .6), (x - .1, -.25, .9), (x - .25, -.25, 1.0)], .03, NOIR()) for x in (-.6, -.35)]
def e_dragon(): v = ar('#3ac05a'); bille(0, 0, .05, .85, v, (1, .95, .9)); bille(0, -.62, -.3, 1, ar('#8ae07a'), (.55, .4, .34)); [fil([(s * .38, 0, .7), (s * .52, 0, 1.05), (s * .78, 0, 1.2)], .09, ar(J_)) for s in (-1, 1)]; [bille(s * .17, -1.0, -.2, .055, NOIR()) for s in (-1, 1)]; fil([(-.3, -.95, -.4), (0, -1.03, -.5), (.3, -.95, -.4)], .03, NOIR()); [cone((0, -.35 + i * .35, .8), (0, -.3 + i * .35, 1.15), .16, ar(R_)) for i in range(3)]; [meche([(s * .8, 0, .1), (s * 1.1, .1, .3), (s * 1.2, .1, .6)], .2, ar(R_)) for s in (-1, 1)]; face(.85, .05, ez=.2, r=.21)
def e_poisson(c='#4aa8f0', q=O_): bille(-.05, 0, 0, 1, ar(c, r=.25), (.9, .5, .68)); [meche([(.7, 0, 0), (.95, 0, s * .28), (1.3, 0, s * .6)], .3, ar(q)) for s in (-1, 1)]; meche([(-.1, 0, .55), (.15, 0, .85), (.5, 0, .9)], .25, ar(q)); bille(.15, -.46, -.1, 1, ar(q), (.24, .1, .15), (0, .5, 0)); oeil(-.5, .12, .18, '', -.36, gx=-.1); fil([(-.86, -.2, -.12), (-.72, -.3, -.2), (-.6, -.36, -.14)], .03, NOIR()); [tore(.12 + i * .22, -.0, 0, .56 - i * .08, .02, mat('#ffffff', .4, alpha=.5), (0, pi / 2, 0)) for i in range(2)]
def e_crabe(): m = ar(R_); bille(0, 0, -.1, 1, m, (.85, .6, .56)); [bille(s * 1.0, -.2, .5, .3, m, (1, .7, 1.1)) for s in (-1, 1)]; [cone((s * 1.0 + q * .12, -.2, .65), (s * 1.0 + q * .2, -.2, 1.05), .14, m) for s in (-1, 1) for q in (-1, 1)]; [fil([(s * .7, -.1, .0), (s * .95, -.15, .1), (s * 1.0, -.2, .35)], .1, m) for s in (-1, 1)]; [fil([(s * .55, 0, -.4), (s * (.9 + i * .1), -.05, -.4 - i * .12), (s * (.95 + i * .1), -.05, -.75 - i * .05)], .06, m) for s in (-1, 1) for i in range(3)]; [(fil([(s * .24, -.3, .35), (s * .26, -.35, .6)], .05, m), oeil(s * .26, .68, .17, '', -.32, gx=0, s=s)) for s in (-1, 1)]; fil([(-.2, -.58, -.12), (0, -.62, -.22), (.2, -.58, -.12)], .03, NOIR())
def e_crevette():
    m = ar('#ff8a6a'); [bille(.75 * cos(a), 0, .1 + .7 * sin(a), .36 - i * .028, m if i % 2 else ar('#ffb09a')) for i, a in enumerate([2.3 - i * .52 for i in range(8)])]; [bille(-.35 + s * .15, 0, -.95 + s * .02, 1, ar(R_), (.3, .08, .15), (0, s * .5 + .3, 0)) for s in (-1, 1)]; [fil([(-.7, -.1, .75), (-1.05, -.15, 1.0), (-1.2, -.2, .6 - i * .3)], .02, ar(R_)) for i in range(2)]; oeil(-.6, .72, .15, '', -.28, gx=0); [fil([(.3 * cos(a) + .1, -.1, .1 + .3 * sin(a)), (.05, -.12, .1)], .035, ar(R_)) for a in (.4, 0, -.5, -1)]
def e_cerf(): tetean('#c88a50', '#f8e4c8', 'pointe', '#c88a50', lambda: [(fil([(s * .3, 0, .85), (s * .5, 0, 1.25), (s * .45, 0, 1.6)], .07, ar(BOISF)), fil([(s * .46, 0, 1.15), (s * .75, 0, 1.35), (s * .8, 0, 1.55)], .06, ar(BOISF))) for s in (-1, 1)])
def e_coq(): INC(lambda: poule('b'), 0, 0, 0, 0, .95)
def e_gourde(): tour(0, 0, -1.0, [(0, 0), (.4, .02), (.78, .4), (.72, .85), (.4, 1.15), (.46, 1.45), (.34, 1.75), (0, 1.82)], ar('#8ac84a')); queue(.8, .35, '#4a7a2a'); feu(.35, .98, .2, .45); [fil([(.74 * sin(a) * .98, -.74 * cos(a) * .98, -.35), (.76 * sin(a), -.76 * cos(a), -.55)], .02, ar('#d8f0a0')) for a in (-.6, 0, .6)]
def e_buffle(): tetean('#5a6070', '#8a90a0', 'rond', '#5a6070', lambda: [fil([(s * .55, 0, .55), (s * 1.1, 0, .7), (s * 1.25, 0, 1.15)], .13, ar(CREME)) for s in (-1, 1)])
def e_oiseau(): INC(lambda: oiseau('m', ''), 0, 0, 0, 0, .95)
def e_lune(): b = PO([(.9 * cos(t), .9 * sin(t)) for t in [.9 + i * (math.tau - 1.8) / 30 for i in range(31)]] + [(.38 + .7 * cos(t), .7 * sin(t)) for t in [math.tau - 1.32 - i * (math.tau - 2.64) / 24 for i in range(25)]], ar(J_), 0, .34, .14)
def e_soleil(): bille(0, 0, 0, .66, mat('#ffc62e', .3, emi=.25, coat=.8), (1, .6, 1)); [cone((.72 * cos(a), 0, .72 * sin(a)), (1.12 * cos(a), 0, 1.12 * sin(a)), .15, ar(O_)) for a in [i * math.tau / 10 for i in range(10)]]; INC(lambda: (yeux(.66, .22, .06, .13, 'joie'), sourire(.16, -.14, -.42, 'doux')), 0, 0, 0) if 0 else [fil([(s * .3, -.4, .08), (s * .2, -.43, .16), (s * .1, -.42, .08)], .03, NOIR()) for s in (-1, 1)]; fil([(-.18, -.4, -.12), (0, -.43, -.22), (.18, -.4, -.12)], .03, NOIR())
def e_flocon(): m = mat('#bfe8ff', .1, coat=1, sub=.1); [(BOUTS((0, 0), (1.0 * cos(a), 1.0 * sin(a)), .09, m, 0), [BOUTS((.6 * cos(a), .6 * sin(a)), (.6 * cos(a) + .32 * cos(a + s * .8), .6 * sin(a) + .32 * sin(a + s * .8)), .07, m, 0) for s in (-1, 1)]) for a in [pi / 2 + i * pi / 3 for i in range(6)]]
def e_fleur(c='#ff9cc8', n=5, k='#ffd84a', r=.5): [bille(.55 * cos(a), 0, .55 * sin(a), 1, ar(c, r=.5), (r, .16, r * .82), (0, -a, 0)) for a in [pi / 2 + i * math.tau / n for i in range(n)]]; bille(0, -.12, 0, 1, ar(k), (.3, .18, .3))
def e_tournesol(): [bille(.68 * cos(a), .02 * (i % 2), .68 * sin(a), 1, ar(J_), (.36, .08, .17), (0, -a, 0)) for i, a in enumerate([i * math.tau / 14 for i in range(14)])]; bille(0, -.05, 0, 1, mat('#6a3a1a', .9, bump=.8), (.52, .22, .52))
def e_trefle(): [COE(.42 * cos(a), .42 * sin(a), .4, V_, 0, .2) for a in ()]; [INC(lambda: COE(0, .48, .42, V_, 0, .2), a=i * pi / 2 + pi / 4) for i in range(4)]; fil([(0, .05, 0), (.1, .05, -.7), (.3, .05, -1.1)], .06, ar('#2a8a42'))
def e_erable(): P_t = [(0, 1.1), (.18, .72), (.42, .82), (.36, .35), (.62, .52), (.7, .36), (1.02, .3), (.86, .05), (.98, -.05), (.5, -.42), (.55, -.62), (.08, -.55), (.06, -1.0)]; PO(P_t + [(-x, z) for x, z in P_t[::-1] if x > 0], '#f0582a', 0, .16, .04)
def e_cadeau(): bloc(0, 0, -.25, 1.5, 1.3, 1.1, ar(R_), .06); bloc(0, 0, .4, 1.66, 1.46, .28, ar(R_), .06); bloc(0, 0, -.12, .28, 1.36, 1.4, ar(J_), .02); bloc(0, 0, .41, .28, 1.5, .31, ar(J_), .02); [bille(s * .36, -.1, .78, 1, ar(J_), (.36, .16, .22), (0, s * .5, 0)) for s in (-1, 1)]; bille(0, -.12, .68, .15, ar(J_))
def e_cloche(): tour(0, 0, -.7, [(.95, .0), (.98, .08), (.72, .3), (.58, .9), (.35, 1.35), (0, 1.45)], mat('#f2b83a', .15, .6, coat=.8)); bille(0, 0, -.75, .22, ar('#b87a1a')); tore(0, 0, .85, .14, .05, mat('#f2b83a', .15, .6), (pi / 2, 0, 0))
def e_champignon(): tour(0, 0, -.95, [(0, 0), (.38, 0), (.42, .3), (.32, .9)], ar(BL)); bille(0, 0, .05, 1, ar(R_), (1.0, .95, .75)); [bille(x, -y, z, r, ar(BL), (1, .3, 1)) for x, y, z, r in ((0, .93, .22, .2), (-.55, .72, .2, .15), (.58, .7, .18, .16), (-.25, .6, .58, .13), (.3, .6, .58, .12))]; bille(0, 0, -.32, 1, ar(CREME), (.85, .8, .3))
def e_ballon(): BALLON(0, .2, .8, R_); fil([(0, 0, -.78), (.12, 0, -1.0), (-.05, 0, -1.25)], .025, ar(BL))
def e_lanterne(): bille(0, 0, 0, .8, mat('#ff4a3a', .4, emi=.35, coat=.4), (1.1, 1.1, .85)); [tore(0, 0, 0, .8 * abs(cos(a)), .001, ar(J_)) for a in ()]; [cyl(0, 0, z, .36, .16, ar(J_)) for z in (-.68, .68)]; [fil([(.88 * sin(a) * cos(t), -.88 * cos(a) * cos(t), .68 * sin(t)) for t in [-1.2 + i * .3 for i in range(9)]], .02, ar('#c82a20')) for a in (-1.0, -.5, 0, .5, 1.0)]; [fil([(x, 0, -.75), (x, 0, -1.25)], .035, ar(J_)) for x in (-.14, 0, .14)]; fil([(0, 0, .75), (0, 0, 1.05)], .03, ar(J_))
def e_furin(): bille(0, 0, .35, .68, mat('#9ae0f8', .08, alpha=.8, coat=1), (1, 1, .9)); [e2(x, z) for x, z in ((-.25, .35), (.25, .5), (.05, .1))]; fil([(0, 0, .0), (0, 0, -.6)], .02, ar(BL)); PL(0, -.95, .36, .75, ar(F_), 0, .04, .01); tore(0, 0, 1.02, .1, .03, ar(R_), (pi / 2, 0, 0))
def e2(x, z): [bille(x + .08 * cos(a), -.64, z + .08 * sin(a), .055, ar(R_)) for a in [i * math.tau / 5 for i in range(5)]]
def e_cerfvolant(): INC(lambda: (PO([(0, .95), (.66, .15), (0, -.7), (-.66, .15)], R_, 0, .08, .02), PO([(0, .9), (0, .15), (-.62, .15)], J_, -.03, .06, .01), PO([(0, .12), (.6, .15), (0, -.65)], B_, -.03, .06, .01)), .15, 0, .2, .3); fil([(-.1, 0, -.45), (-.4, 0, -.65), (-.15, 0, -.85), (-.5, 0, -1.05)], .03, ar(BL)); [bille(x, 0, z, 1, ar(c), (.15, .05, .08)) for x, z, c in ((-.32, -.62, V_), (-.26, -.84, F_))]
def e_voilier(): PO([(-.95, -.45), (.95, -.45), (.62, -.92), (-.65, -.92)], R_, 0, .5, .08); cyl(0, 0, .3, .04, 1.5, bs(BOISF, 'z')); PO([(.08, 1.0), (.08, -.3), (.85, -.3)], BL, 0, .06, .02); PO([(-.08, .8), (-.08, -.3), (-.65, -.3)], J_, 0, .06, .02); [bille(-.7 + i * .47, -.1, -.95, .24, mat('#3aa0f0', .1, coat=1), (1, 1, .6)) for i in range(4)]
def e_scooter(): [(tore(x, 0, -.65, .28, .1, ar(N_), (pi / 2, 0, 0)), cyl(x, 0, -.65, .14, .14, ar('#c8d0dc'), rot=(pi / 2, 0, 0))) for x in (-.72, .72)]; bille(.5, 0, -.2, 1, ar(R_), (.55, .24, .36)); bloc(-.12, 0, -.52, .9, .34, .12, ar(R_), .05); bloc(-.55, 0, -.05, .16, .4, .85, ar(R_), .07); bille(.45, 0, .18, 1, ar(BOISF), (.48, .22, .12)); fil([(-.5, 0, .3), (-.45, 0, .7), (-.2, -.15, .8)], .05, ar(N_)); bille(-.62, 0, .5, .16, mat('#fff6c0', .1, emi=.8))
def e_velo(): [(tore(x, 0, -.35, .46, .055, ar(N_), (pi / 2, 0, 0)), [BA((x - .45 * cos(a), -.35 - .45 * sin(a)), (x + .45 * cos(a), -.35 + .45 * sin(a)), .012, '#c8d0dc', 0) for a in (0, .8, 1.57, 2.35)]) for x in (-.68, .68)]; [BOUTS(a, b, .05, B_, 0) for a, b in (((-.68, -.35), (-.3, .3)), ((-.3, .3), (.42, .3)), ((-.3, .3), (0, -.35)), ((0, -.35), (.42, .3)), ((-.68, -.35), (0, -.35)), ((.42, .3), (.68, -.35)), ((.42, .3), (.36, .62)))]; bille(-.36, 0, .45, 1, ar(N_), (.24, .12, .08)); fil([(.36, 0, .62), (.6, -.05, .68), (.68, -.1, .5)], .045, ar(N_))
def e_fusee(): INC(FUSEE, .05, 0, .1, .5, .95)
def e_bol(): g_quanpho()
def e_bulles(): tour(0, 0, -1.05, [(0, 0), (.45, 0), (.62, 1.35), (.6, 1.38)], mat('#d8a878', .2, coat=1)); [bille(x, -.42 - z * .08, -.85 + z, .11, ar('#3a2018')) for x, z in ((-.25, 0), (0, -.02), (.25, 0), (-.12, .2), (.14, .2), (-.32, .22), (.33, .24))]; tour(0, 0, .3, [(.66, 0), (.6, .15), (.3, .38), (0, .42)], mat('#f0f8ff', .1, alpha=.6, coat=1)); BOUTS((.05, .3), (.3, 1.25), .08, F_, 0)
def e_croissant(): [bille(.85 * cos(a), -.05, .1 - .75 * sin(a) + .2, .2 + .22 * sin(a), mat('#e09a40' if i % 2 else '#f0b45a', .4, coat=.5, bump=.1)) for i, a in enumerate([.1 + i * (pi - .2) / 8 for i in range(9)])]
def e_bambou(): [([cyl(x, y, -1.0 + i * .52, .11, .5, ar(V_), bev=.04) for i in range(n)], [bille(x + s * .25, y - .05, -.6 + i * .55, 1, ar('#5ad06a'), (.28, .04, .09), (0, s * .5, 0)) for i in range(n - 1) for s in (-1, 1)]) for x, y, n in ((-.45, .1, 4), (0, -.1, 5), (.45, .1, 4))]
def e_riz(): [fil([(0, 0, -1.0), (a * .4, 0, .0), (a * 1.1, 0, .55 - abs(a) * .3)], .035, ar('#c8a83a')) for a in (-.8, -.4, 0, .4, .8)]; [bille(a * (.55 + .12 * k), -.03, .15 + k * .12 - abs(a) * .05 * k, 1, ar(J_), (.06, .05, .1), (0, a, 0)) for a in (-.8, -.4, 0, .4, .8) for k in range(6)]; tore(0, 0, -.55, .12, .06, ar(R_))
def e_jarre(): tour(0, 0, -.95, [(0, 0), (.4, 0), (.82, .55), (.78, 1.05), (.45, 1.4), (.42, 1.6), (.56, 1.75), (.5, 1.78), (.3, 1.6)], mat('#b8683a', .35, coat=.8, bump=.1)); [tore(0, 0, z, r, .03, ar('#e8b87a')) for z, r in ((-.1, .81), (.05, .79))]
def e_hutte(): cyl(0, 0, -.5, .72, .9, mat('#e8c890', .8, bump=.3)); cone((0, 0, -.1), (0, 0, 1.1), 1.15, mat('#c8943a', .9, bump=.7)); PL(0, -.55, .38, .7, bs(BOISF, 'z'), -.72, .1, .03)
def e_panier(): tour(0, 0, -.8, [(0, 0), (.6, 0), (.86, .95), (.92, 1.0), (.84, .98), (.6, .1)], mat('#d89a4a', .8, bump=1)); [tore(0, 0, z, r, .06, mat('#b87a30', .8, bump=.6)) for z, r in ((-.75, .62), (.18, .9), (-.3, .76))]; fil([(-.85, 0, .2), (-.5, 0, .9), (.5, 0, .9), (.85, 0, .2)], .07, mat('#b87a30', .8, bump=.6))
def e_buche(): cyl(0, 0, -.1, .55, 1.9, bs(BOISF), rot=(0, pi / 2, 0), bev=.05); INC(lambda: (cyl(0, 0, 0, .5, .05, bs('#f0cc90'), rot=(0, pi / 2, 0)), [tore(-.03, 0, 0, r, .018, ar(BOIS), (0, pi / 2, 0)) for r in (.15, .3, .42)]), -.96, 0, -.1)
def e_pirogue(): PO([(-1.15, .1), (-.8, -.3), (.8, -.3), (1.15, .1), (.85, -.05), (-.85, -.05)], bs(BOISF), 0, .5, .06); BOUTS((-.3, .8), (.55, -.6), .05, bs(), -.35); bille(.6, -.36, -.68, 1, bs(), (.14, .05, .24), (0, -.5, 0)); [bille(-.8 + i * .4, -.1, -.5, .22, mat('#3aa0f0', .1, coat=1), (1.1, 1, .5)) for i in range(5)]
def e_rocher(): bille(-.1, 0, -.2, 1, mat('#8a8f9c', .85, bump=.7), (.9, .7, .66)); bille(.55, -.2, -.45, 1, mat('#a0a5b0', .85, bump=.7), (.45, .4, .38)); bille(-.5, -.5, .1, 1, ar('#6ab04a', r=.9), (.3, .2, .14))
def e_maison(): MAISON()
def e_palmier(): fil([(-.1, 0, -1.1), (.1, 0, -.3), (0, 0, .45)], .11, mat('#a8743a', .8, bump=.5)); [meche([(0, 0, .45), (.5 * cos(a), .4 * sin(a), .85), (1.05 * cos(a), .8 * sin(a), .25)], .2, ar(V_)) for a in [i * math.tau / 8 for i in range(8)]]; [bille(x, -.15, .35, .13, ar(BOISF)) for x in (-.14, .12)]
def e_hibiscus(): e_fleur('#ff4a6a', 5, '#ffd84a', .55); BA((0, 0), (.3, .4), .05, ar(J_), -.35)
def e_arbre(): ARBRE(0, .1, 1.35)
def e_mangue(): INC(lambda: (bille(0, 0, 0, 1, mat('#ffb02a', .3, coat=.8, sub=.1), (.78, .7, .98)), bille(.25, -.25, .3, 1, mat('#ff6a3a', .4, alpha=.5), (.5, .48, .6))), 0, 0, 0, .4); feu(.35, .98, .3, .5)
def e_coco(): bille(0, .1, 0, .95, mat('#7a4a2a', .9, bump=.9)); DI(0, 0, .82, mat('#fffaf0', .4, coat=.6), -.42, .6, .1); DI(0, 0, .58, mat('#e8f4f8', .15, coat=1), -.72, .06, .03)
def e_etoile(): ETO(0, 0, 1.05, J_, 0, .36)

# ---- pièces de jeu
def p_mine(): bille(0, 0, 0, .72, mat('#2b2f42', .2, .2, coat=1)); [cone((.6 * cos(a), 0, .6 * sin(a)), (1.0 * cos(a), 0, 1.0 * sin(a)), .16, mat('#4a5068', .3, .6)) for a in [i * pi / 4 for i in range(8)]]; INC(lambda: yeux(.72, .25, .1, .17, 'colere', iris='#e83a2a'), 0, 0, 0)
def p_drapeau(): INC(FANION, -.3, 0, -.25, .1, 1); cyl(-.35, 0, -.95, .32, .14, ar(N_))
def p_couronne(): PO([(-.8, -.5), (.8, -.5), (.95, .5), (.45, .05), (0, .75), (-.45, .05), (-.95, .5)], mat('#f2b83a', .15, .7, coat=.8), 0, .3, .05); [bille(x, -.1, z, .13, ar(R_)) for x, z in ((-.95, .58), (0, .85), (.95, .58))]
def p_croix(): croix(0, 0, .62, ARG(.3), 0, .24)
def p_anneau(): AN(0, 0, .62, .25, ARG(.3), 0)
def p_dos(): PL(0, 0, 1.0, 1.42, ar(BL), 0, .04, .02); PL(0, 0, .88, 1.3, ar('#b8242e'), -.015, .04, .02); PO([(0, .52), (.34, 0), (0, -.52), (-.34, 0)], mat('#f2b83a', .25, .4, coat=.8), -.04, .02, .008); e = [bille(.17 * cos(a), -.06, .17 * sin(a), 1, ar(R_), (.11, .03, .08), (0, -a, 0)) for a in [pi / 2 + i * math.tau / 5 for i in range(5)]]; bille(0, -.08, 0, .055, ar(J_)); [BO(x, z, .055, mat('#f2b83a', .25, .4), -.04) for x in (-.33, .33) for z in (-.54, .54)]
def p_caisse(m='#e0a060'): PL(0, 0, .98, .98, bs(m), 0, .3, .05); [PL(s * .4, 0, .16, .98, bs(BOIS if m[1] != '7' else '#58b06a', 'z'), -.13, .1, .02) for s in (-1, 1)]; [PL(0, s * .4, .7, .16, bs(BOIS if m[1] != '7' else '#58b06a'), -.13, .1, .02) for s in (-1, 1)]; BOUTS((-.26, -.26), (.26, .26), .06, bs(BOIS if m[1] != '7' else '#58b06a'), -.16)
def p_mur(): [PL(x, z, w, .3, mat(c, .8, bump=.3), 0, .3, .05) for x, z, w, c in ((-.25, .34, .48, '#b8765a'), (.26, .34, .46, '#a8664a'), (-.4, 0, .18, '#a8664a'), (0, 0, .56, '#c0805f'), (.4, 0, .18, '#b8765a'), (-.25, -.34, .48, '#a8664a'), (.26, -.34, .46, '#c0805f'))]; PL(0, 0, 1, 1, mat('#7a5a4a', .9), .1, .16, .01)
def p_cible(): AN(0, 0, .62, .12, R_, 0); AN(0, 0, .28, .1, R_, 0)
def p_tube(): tour(0, 0, -1.9, [(0, 0), (.25, .02), (.4, .14), (.46, .42), (.46, 3.7), (.52, 3.75), (.5, 3.8), (.44, 3.75)], mat('#ffffff', .03, alpha=.2, coat=1))
def p_meteore(): bille(0, 0, 0, .95, mat('#9a7a66', .85, bump=.7), (1, 1, .92)); [bille(.95 * x, -.8 * (1 - abs(x) * .5), .95 * z, r, mat('#6a5044', .9), (1, .35, 1)) for x, z, r in ((-.3, .3, .24), (.35, -.2, .2), (.1, .6, .13), (-.4, -.4, .15), (.6, .35, .12))]
def p_couteau(): INC(COUTEAU, 0, 0, 0, 0, 1)
def p_billot(): DI(0, 0, 1, bs('#d8a060'), 0, .3, .05); [AN(0, 0, r, .018, '#a86a34', -.15) for r in (.8, .62, .45, .28, .12)]; AN(0, 0, .97, .06, bs(BOISF), -.08)
def p_tranche(): DI(0, 0, 1, '#2a8a3e', .02, .3, .05); DI(0, 0, .9, '#e8f8c8', -.02, .3, .02); DI(0, 0, .82, mat('#ff3a4e', .25, coat=.8), -.05, .3, .05); [bille(r * cos(a), -.2, r * sin(a), 1, NOIR(), (.05, .03, .09), (0, -a + pi / 2, 0)) for r, n in ((.35, 5), (.62, 9)) for a in [i * math.tau / n + r for i in range(n)]]
def p_nuage(): nuage(-.05, 0, 1.2)
def p_colline(): pass
def p_marche(): bloc(0, 0, -.0, 2.0, .5, .34, mat('#a8743a', .9, bump=.3), .12); bloc(0, -.02, .14, 2.06, .56, .16, ar(V_, r=.6), .07); [cone((x, -.3, .06), (x, -.3, -.08), .08, ar(V_, r=.6)) for x in (-.8, -.5, -.15, .2, .55, .82)]
def p_arbre(): INC(lambda: (cyl(0, 0, -.72, .15, .6, bs(BOISF, 'z')), bille(0, 0, .2, .7, ar('#3aa84a', r=.6)), bille(-.42, -.15, -.05, .42, ar('#46b858', r=.6)), bille(.42, -.15, .0, .44, ar('#46b858', r=.6)), bille(0, -.35, .45, .4, ar('#5ac86a', r=.6))))
def p_voiture(): INC(lambda: (bloc(0, 0, -.12, 2.2, 1.0, .46, ARG(.2), .2), bloc(-.12, 0, .3, 1.2, .86, .46, ARG(.2), .2), bloc(-.12, -.42, .3, .96, .06, .28, mat('#3a4a5e', .08, coat=1), .03), bloc(.49, 0, .3, .06, .66, .26, mat('#3a4a5e', .08, coat=1), .03), [(cyl(x, -.46, -.36, .26, .18, mat('#26262c', .6), rot=(pi / 2, 0, 0)), cyl(x, -.56, -.36, .13, .04, mat('#d8dce4', .2, .7), rot=(pi / 2, 0, 0))) for x in (-.66, .66)], [bille(1.06, y, -.08, .1, mat('#fff6b0', .1, emi=1.5)) for y in (-.3,)]), 0, 0, 0, 0, 1, 0, .25)
def p_tronc(): cyl(0, 0, 0, .42, 3.0, bs('#a86a3a'), rot=(0, pi / 2, 0), bev=.08); [cyl(s * 1.5, 0, 0, .34, .06, bs('#f0cc90'), rot=(0, pi / 2, 0)) for s in (-1, 1)]; [bille(x, -.4, z, 1, ar('#6ab04a', r=.9), (.22, .08, .1)) for x, z in ((-.8, .15), (.5, .2))]
def p_immeuble(): PL(0, 0, .9, 1.8, ar('#5a8af8'), 0, .6, .06); [PL(-.22 + c * .22, .62 - r * .3, .13, .18, mat('#ffe27a', .3, emi=1.4) if (r * 3 + c) % 4 else ar('#2f4a9a'), -.3, .03, .01) for r in range(5) for c in range(3)]; PL(0, .95, .5, .14, ar('#3a6ae8'), 0, .4, .04)
def p_ruine(): PO([(-.45, -.9), (.45, -.9), (.4, -.35), (.15, -.55), (-.05, -.2), (-.25, -.5), (-.45, -.3)], ar('#5a5a72', r=.9), 0, .5, .04)
def p_canon(): tour(0, 0, -.75, [(.95, 0), (.9, .35), (.55, .75), (0, .85)], ar(J_)); BOUTS((0, -.1), (0, .65), .2, ar(O_), 0); AN(0, .75, .2, .07, R_, 0); bille(0, -.85, -.45, .13, mat('#5af0ff', .2, emi=1))
def p_basket(): ballon_basket(0, 0, 1)
def p_palet(): cyl(0, 0, 0, .9, .3, ar(N_, r=.2), bev=.1, rot=(pi / 2, 0, 0)); AN(0, 0, .6, .05, '#5a5468', -.16)
def p_maillet(): DI(0, 0, .95, ARG(.18), 0, .3, .12); AN(0, 0, .8, .06, ARG(.18), -.15); INC(lambda: tour(0, 0, 0, [(.42, 0), (.36, .3), (.42, .5), (.25, .62), (0, .64)], ARG(.18)), 0, -.1, 0, 0, 1, 0, pi / 2)
def p_golf(): bille(0, 0, 0, 1, mat('#ffffff', .35, coat=.6)); [bille(cos(b) * sin(a), -cos(b) * cos(a), sin(b), .085, mat('#d8dce4', .6), (1, 1, 1)) for j, b in enumerate([-1.0 + q * .33 for q in range(7)]) for a in [-1.3 + i * .37 + (j % 2) * .18 for i in range(8)]]
def p_plaque(): PL(0, 0, 3.0, .7, ARG(.25), 0, .5, .24, )
def p_goutte(): GOUTTE(0, -.2, .8, '#5ad0ff', 0)
def p_boum(): ETO(0, 0, 1.1, O_, .05, .2, .3); ETO(0, 0, .8, J_, -.1, .2); ETO(0, 0, .42, BL, -.25, .1, .3)
def p_plouf(): AN(0, 0, .7, .1, mat('#d8f4ff', .1, coat=1), 0); bille(0, 0, 0, .3, mat('#d8f4ff', .1, coat=1))
def p_coque(): bille(0, .2, 0, 1, ar('#8a96b0'), (.98, .5, .44)); PL(0, 0, 1.15, .42, ar('#c8d0dc'), -.25, .14, .05); DI(-.2, 0, .13, ar('#4a5a78'), -.36, .1, .03); DI(.25, 0, .1, ar('#4a5a78'), -.36, .1, .03)
def p_bouchon(): pass
def p_pierre(): bille(0, 0, 0, 1, ARG(.25), (1, .5, 1))
def p_bille(): bille(0, 0, 0, 1, mat('#f0f0f0', .06, coat=1))
def p_verre(): bille(0, 0, 0, 1, mat('#ffffff', .03, alpha=.35, coat=1)); bille(0, 0, 0, .86, mat('#f0f0f0', .3, sub=.2))
def p_pion(): PION(0, 0, '#f0f0f0', 1, 0)
def p_cheval(): CHEVAL(0, 0, '#f0f0f0')
def p_de(n): PL(0, 0, 1, 1, ar(BL), 0, .5, .16); PT = {1: [(0, 0)], 2: [(-1, 1), (1, -1)], 3: [(-1, 1), (0, 0), (1, -1)], 4: [(-1, 1), (1, 1), (-1, -1), (1, -1)], 5: [(-1, 1), (1, 1), (0, 0), (-1, -1), (1, -1)], 6: [(-1, 1), (1, 1), (-1, 0), (1, 0), (-1, -1), (1, -1)]}; [bille(u * .27, -.25, v * .27, .16 if n == 1 else .11, ar(R_ if n in (1, 4) else N_), (1, .25, 1)) for u, v in PT[n]]
def p_ampoule(on): bille(0, 0, 0, .92, mat('#ffe27a', .15, emi=.7, coat=1) if on else mat('#6a6488', .2, coat=1), (1, .7, 1)); AN(0, 0, .95, .09, mat('#8a84a8', .25, .6), .1); on and VIS_A()
def VIS_A(): [fil([(s * .42, -.6, .1), (s * .28, -.64, .22), (s * .14, -.66, .1)], .045, NOIR()) for s in (-1, 1)]; fil([(-.24, -.6, -.18), (0, -.66, -.34), (.24, -.6, -.18)], .045, NOIR())
def p_porte(): PL(0, 0, 1.6, .5, ar(R_), 0, .3, .1)
def p_pilier(): bloc(0, 0, 0, 1.0, .5, 2.4, mat('#9a6a8a', .85, bump=.3), .06); bloc(0, -.02, 1.18, 1.08, .56, .16, ar(V_, r=.6), .06); [bloc(x, -.24, z, .4, .06, .2, mat('#85587a', .9, bump=.3), .04) for x, z in ((-.2, .7), (.22, .3), (-.18, -.15), (.2, -.6), (-.2, -.95))]
def p_bombe(): bombe()

def p_foot(): ballon_foot(0, 0, 1)
def p_boule(): bille(0, 0, 0, 1, ar(P_, r=.08)); [bille(a, -.93, b, .13, NOIR(), (1, .4, 1)) for a, b in ((-.2, .36), (.16, .42), (0, .1))]
def p_quille(): QUILLE(0)
def p_galet(): DI(0, 0, 1, mat('#8a94a8', .25, coat=.9, bump=.25), 0, .5, .2); DI(0, 0, .62, ARG(.2), -.25, .12, .05); BOUTS((-.3, 0), (.42, 0), .13, ARG(.2), -.45); bille(-.3, -.42, 0, .2, ARG(.2))
def p_volant(): VOLANT()
def p_cau(): INC(lambda: (tour(0, 0, -.9, [(0, 0), (.42, 0), (.42, .1), (.12, .16), (.1, .3), (0, .3)], ar(R_)), tore(0, 0, -.84, .3, .06, ar(J_)), [plume(a, ar(c)) for a, c in [(i * math.tau / 7, [F_, J_, BL, B_, R_, V_, O_][i]) for i in range(7)]]), 0, 0, 0)
def p_mainbua(): MAIN(poing=True)
def p_mainbao(): MAIN()
def p_mainkeo(): MAIN('#f6c39c', 2)
def p_tir(): CIBLE(1)
# ---- échecs, ponts, gemmes
def EP(L, c='#f0f0f0'): tour(0, 0, -1, L, ar(c, r=.3))
SOCLE = [(0, 0), (.62, 0), (.64, .1), (.56, .2), (.5, .24), (.5, .32), (.4, .4)]
def p_epion(): EP(SOCLE + [(.22, .62), (.18, 1.0), (.34, 1.06), (.34, 1.14), (0, 1.16)]); bille(0, 0, .42, .36, ar('#f0f0f0', r=.3))
def p_etour():
    EP(SOCLE + [(.32, .6), (.3, 1.2), (.46, 1.32), (.48, 1.62), (0, 1.62)]); [bloc(.37 * cos(a), .37 * sin(a), .72, .2, .24, .24, ar('#f0f0f0', r=.3), .05).__setattr__('rotation_euler', (0, 0, a)) for a in [i * math.tau / 6 + .26 for i in range(6)]]
def p_ecav(): EP(SOCLE + [(.44, .46), (0, .5)]); INC(lambda: CHEVAL(0, 0, '#f0f0f0'), -.04, 0, .28, 0, 1.02)
def p_efou(): EP(SOCLE + [(.24, .62), (.18, 1.15), (.36, 1.22), (.36, 1.3), (.22, 1.34), (.36, 1.62), (.3, 1.9), (.08, 2.14), (0, 2.15)]); bille(0, 0, 1.2, .1, ar('#f0f0f0', r=.3)); BA((.02, .72), (.24, 1.0), .035, '#8a8a8a', -.3)
def p_edame(): EP(SOCLE + [(.26, .66), (.2, 1.3), (.38, 1.38), (.38, 1.46), (.26, 1.5), (.48, 2.0), (.36, 2.02), (0, 1.98)]); [bille(.42 * cos(a), .42 * sin(a), 1.06, .1, ar('#f0f0f0', r=.3)) for a in [i * math.tau / 8 for i in range(8)]]; bille(0, 0, 1.12, .17, ar('#f0f0f0', r=.3))
def p_eroi(): EP(SOCLE + [(.28, .66), (.22, 1.35), (.4, 1.43), (.4, 1.51), (.28, 1.55), (.44, 2.0), (.3, 2.14), (0, 2.18)]); PL(0, 1.42, .13, .5, ar('#f0f0f0', r=.3), 0, .13, .03); PL(0, 1.45, .38, .13, ar('#f0f0f0', r=.3), 0, .13, .03)
def p_ile(): DI(0, 0, 1, mat('#f2dca0', .9, bump=.25), .1, .3, .12); DI(0, .01, .84, ar('#6cc45a', r=.7), -.05, .24, .1); [bille(.7 * cos(a), -.2, .7 * sin(a), r, ar(c, r=.7)) for a, r, c in ((.7, .2, '#3f9a4a'), (1.1, .15, '#58b45a'), (2.5, .17, '#3f9a4a'), (3.9, .2, '#4aa850'), (5.5, .16, '#3f9a4a'))]; [bille(.9 * cos(a), -.1, .9 * sin(a), .08, ar('#b8a898', r=.8)) for a in (1.8, 3.1, 4.7, 6.0)]
def p_pont(): [PL(-.86 + i * .344, 0, .3, .66, bs('#d8a060' if i % 2 else '#c88a4a', 'z'), 0, .1, .03) for i in range(6)]; [BA((-1.03, z), (1.03, z), .045, bs(BOISF), -.1) for z in (-.29, .29)]
def GEMME(n, a0, r):                                        # pierre taillée de face, blanche, teintée dans le jeu
    m = mat('#f0f0f0', .1, coat=1); b = bmesh.new(); C = lambda q, y: [b.verts.new((q * cos(a0 + i * math.tau / n), y, q * sin(a0 + i * math.tau / n))) for i in range(n)]; A, B, D = C(r, .1), C(r * .97, -.1), C(r * .62, -.42)
    b.faces.new(A[::-1]); b.faces.new(D); [b.faces.new((P[i], P[(i + 1) % n], Q[(i + 1) % n], Q[i])) for P, Q in ((A, B), (B, D)) for i in range(n)]; bmesh.ops.recalc_face_normals(b, faces=b.faces); me = bpy.data.meshes.new('g'); b.to_mesh(me); b.free(); o = bpy.data.objects.new('g', me); COL.objects.link(o); q = o.modifiers.new('b', 'BEVEL'); q.width = .05; q.segments = 3; pose(o, m)
def p_gemrond(): GEMME(8, pi / 8, 1)
def p_gemcarre(): GEMME(4, 0, 1)
def p_gemtri(): GEMME(3, pi / 2, 1.1)
# nom : (fonction, largeur du cadre ou None, taille relative, options)
# ---- douzième série (arcade12.js) : voitures vues du ciel, bobine, pince, potager
def _auto(L, c=None, taxi=False):                           # vue de dessus, capot à droite
    m = c or ARG(.3); v = mat('#20304a', .08, coat=1); h = L / 2; [cyl(x, .05, z, .13, .14, NOIR(), bev=.03, rot=(0, 0, 0)) for x in (-h + .42, h - .42) for z in (-.44, .44)]
    PL(0, 0, L - .1, .86, m, 0, .34, .15); PL(-.08, 0, L * .56, .7, m, -.24, .26, .12); PL(L * .2, 0, .2, .62, v, -.3, .12, .05); PL(-L * .36, 0, .14, .58, v, -.3, .1, .04); [PL(-.08, s * .345, L * .36, .05, v, -.29, .14, .02) for s in (-1, 1)]
    [bille(h - .09, -.12, s * .29, 1, mat('#fff6d0', .2, emi=.7, coat=1), (.06, .07, .1)) for s in (-1, 1)]; [bille(-h + .08, -.12, s * .3, 1, mat('#ff3a30', .3, emi=.4), (.04, .06, .09)) for s in (-1, 1)]; [bille(L * .24, -.2, s * .46, 1, m, (.07, .06, .06)) for s in (-1, 1)]
def e_autoh(): _auto(1.9)
def e_taxih(): _auto(1.9, ar('#f0443c', r=.25, coat=1)); ETO(-.1, 0, .22, J_, -.42, .06)
def e_camionh():
    m = ARG(.35); v = mat('#20304a', .08, coat=1); [cyl(x, .05, z, .14, .14, NOIR(), bev=.03) for x in (-1.0, -.55, .95) for z in (-.45, .45)]; PL(-.36, 0, 2.05, .9, m, -.08, .5, .06); [PL(-1.2 + i * .28, 0, .05, .78, m, -.35, .06, .02) for i in range(7)]; PL(1.05, 0, .72, .84, m, -.02, .42, .14); PL(1.2, 0, .16, .64, v, -.24, .08, .04); [bille(1.4, -.1, s * .3, 1, mat('#fff6d0', .2, emi=.7, coat=1), (.05, .07, .1)) for s in (-1, 1)]
def e_bobine(): b = mat('#e8c08a', .5, coat=.3); DI(0, 0, .95, ARG(.4), -.0, .3, .06); [AN(0, 0, r, .035, ARG(.5), -.16) for r in (.88, .76, .64)]; DI(0, 0, .52, b, -.14, .22, .06); DI(0, 0, .2, mat('#5a3420', .8), -.24, .06, .02)
def _pince(o):
    M = mat('#d8dee8', .18, .95); R = ar(R_, r=.2, coat=1); cyl(0, 0, .95, .1, .7, M); tour(0, 0, .15, [(0, 0), (.4, 0), (.5, .12), (.5, .36), (.34, .52), (0, .55)], R); tore(0, 0, .34, .5, .05, mat('#f2b83a', .2, .8))
    for t in (0, pi, -pi / 2):
        D = lambda r, z: (r * cos(t), r * sin(t), z); fil([D(.14, .1), D(.5 + o, -.18), D(.62 + o * 1.2, -.62), D(.3 + o, -1.02)], .075, M); bille(*D(.3 + o, -1.02), .1, R); bille(*D(.5 + o, -.18), .1, R)
def e_pinceo(): _pince(.34)
def e_pincef(): _pince(-.12)
def _pattes(L, m, r=.035): [fil([(x, -.3, -.2), (x + dx * .5, -.5, -.42), (x + dx, -.5, -.78)], r, m) for x, dx in L]
def e_fourmi():
    m = mat('#a8402a', .25, coat=1); bille(.72, 0, -.02, 1, m, (.52, .42, .42)); bille(.05, 0, -.12, .3, m); bille(-.62, -.05, .08, .46, m); _pattes(((.3, .3), (.05, .02), (-.2, -.28)), m); [fil([(-.7 + s * .12, -.2, .45), (-.85 + s * .14, -.25, .8), (-1.05 + s * .16, -.25, .9)], .03, m) for s in (-1, 1)]; [oeil(-.72 + s * .16, .14, .13, '', -.46, gx=0) for s in (-1, 1)]; fil([(-.86, -.42, -.1), (-.74, -.5, -.18), (-.6, -.46, -.12)], .025, NOIR())
def e_escargot():
    c = mat('#f0c890', .4, coat=.8, sub=.1); fil([(-.95, -.05, -.45), (-.3, 0, -.72), (.5, 0, -.74), (1.15, 0, -.78)], .2, c); bille(-.92, -.05, -.2, 1, c, (.27, .27, .38)); [(fil([(-.95 + s * .1, -.1, .05), (-1.0 + s * .2, -.15, .45)], .05, c), oeil(-1.0 + s * .2, .52, .13, '', -.2, gx=0)) for s in (-1, 1)]
    q = mat('#c8603a', .3, coat=.9); bille(.28, .1, .05, 1, q, (.78, .5, .76)); fil([(.28 + (.68 - i * .0165) * cos(i * .42), -.36 - i * .007, .05 + (.68 - i * .0165) * sin(i * .42)) for i in range(40)], .075, mat('#ffd8a0', .4, coat=.6)); fil([(-1.08, -.3, -.3), (-.98, -.34, -.36), (-.86, -.3, -.3)], .025, NOIR())
def e_scarabee():
    m = mat('#2f7ad8', .15, .35, coat=1); k = mat('#1c2444', .3, coat=1); bille(.2, .05, -.02, 1, m, (.85, .6, .66)); fil([(-.42, -.42, .42), (.2, -.6, .28), (.95, -.36, .1)], .03, k); [bille(x, -.52, z, .11, mat('#ffd24a', .3, coat=.6), (1, .3, 1)) for x, z in ((.0, .02), (.5, -.1), (.12, -.34))]; bille(-.72, -.02, -.1, .4, k); fil([(-.9, -.1, .2), (-1.15, -.12, .5), (-1.0, -.12, .85)], .07, k); _pattes(((.6, .25), (.15, .02), (-.3, -.22)), k, .05); [oeil(-.82 + s * .15, .02, .13, '', -.38, gx=0) for s in (-1, 1)]
def e_chenille():
    for i in range(5): x = .95 - i * .42; bille(x, 0, -.3 + .1 * (i % 2), .38, mat(('#7ad04a', '#a8e05a')[i % 2], .35, coat=.7, sub=.1)); bille(x, -.12, -.7, .1, mat('#e88a3a', .5))
    m = mat('#8ae05a', .35, coat=.7, sub=.1); bille(-.88, -.05, .12, .52, m); [(fil([(-.88 + s * .2, -.1, .55), (-.9 + s * .32, -.12, .88)], .035, mat('#e85a4a', .5)), bille(-.9 + s * .32, -.12, .92, .08, mat('#e85a4a', .4, coat=.6))) for s in (-1, 1)]; [oeil(-.92 + s * .19, .2, .15, '', -.53, gx=0) for s in (-1, 1)]; fil([(-1.1, -.52, -.06), (-.94, -.58, -.16), (-.76, -.53, -.06)], .03, NOIR()); [bille(-.92 + s * .34, -.46, .0, 1, mat('#ff9a8a', .7), (.09, .04, .06)) for s in (-1, 1)]; PO([(-1.16, .52), (-1.16, .92), (-1.02, .74), (-.88, .98), (-.74, .74), (-.6, .92), (-.6, .52)], mat('#f2b83a', .2, .8), .0, .16, .03)
def e_arrosoir():
    m = ar('#3aa8d8', r=.25, coat=1); tour(0, 0, -.8, [(0, 0), (.58, 0), (.6, .08), (.5, .95), (.52, 1.02), (.44, 1.02), (.42, .9), (0, .85)], m); fil([(.44, 0, -.45), (.85, 0, -.1), (1.12, 0, .5)], .1, m); INC(lambda: tour(0, 0, 0, [(.08, 0), (.26, .2), (.27, .26), (0, .3)], ar(J_)), 1.12, 0, .46, .55); fil([(-.44, 0, .1), (-1.0, 0, .15), (-1.0, 0, -.45), (-.52, 0, -.55)], .07, ar(J_)); [bille(1.3 + a, -.05, .55 - b, .06, mat('#bfeaff', .05, coat=1)) for a, b in ((.12, .0), (.24, .2), (.06, .24))]; COE(0, -.35, .24, BL, -.54, .06)
def e_fronde():
    b = bs('#a8643a', 'z'); fil([(0, 0, -1.0), (0, 0, -.2), (-.42, 0, .3), (-.5, 0, .85)], .15, b); fil([(0, 0, -.2), (.42, 0, .3), (.5, 0, .85)], .15, b); [tore(s * .49, 0, .66, .16, .05, ar(R_)) for s in (-1, 1)]; fil([(-.5, -.15, .66), (-.2, -.5, .42), (.2, -.5, .42), (.5, -.15, .66)], .05, ar('#5a3a2a')); INC(f_pasteque, 0, -.55, .55, 0, .34); tour(0, 0, -1.15, [(0, 0), (.62, 0), (.55, .22), (.2, .3), (0, .3)], mat('#7ac04e', .9, bump=.4))
def e_ruche():
    m = mat('#f2b83a', .5, coat=.4, sub=.1); [tore(0, 0, z, r, .19, m) for z, r in ((-.55, .55), (-.28, .62), (.0, .58), (.26, .46), (.5, .28))]; bille(0, 0, -.1, 1, m, (.62, .62, .75)); bille(0, 0, .72, .16, m); DI(0, -.3, .2, mat('#4a2a14', .9), -.78, .08, .03); tour(0, 0, -1.05, [(0, 0), (.8, 0), (.78, .16), (.6, .3), (0, .3)], bs('#a8643a')); [INC(e_abeille, x, y, z, a, .24) for x, y, z, a in ((-.85, -.4, .35, .1), (.82, -.5, .1, -.2), (.42, -.6, .82, .1))]

# ---- le potager, deuxième saison (potager.js) : épouvantail, gourmands des nouveaux jardins, décor
def e_epouvantail():
    b = bs('#a8643a', 'z'); cyl(0, .1, -.45, .07, 1.3, b); BOUTS((-.98, .12), (.98, .12), .07, bs('#a8643a'), .05); R = mat('#d8483a', .8, bump=.2); bille(0, 0, -.12, 1, R, (.42, .3, .46)); [fil([(s * .3, 0, .1), (s * .86, 0, .13)], .15, R) for s in (-1, 1)]
    P_ = mat('#f2c84a', .8, bump=.3); [fil([(s * .95, 0, .12), (s * (1.1 + .03 * i), -.05, .12 + d)], .03, P_) for s in (-1, 1) for i, d in enumerate((.14, .05, -.06, -.16))]; [fil([(d, -.05, -.5), (d * 1.35, -.08, -.78)], .035, P_) for d in (-.28, -.14, 0, .14, .28)]
    bille(0, -.05, .62, .4, mat('#f0d0a0', .8, bump=.15)); [bille(s * .15, -.41, .68, .06, NOIR()) for s in (-1, 1)]; fil([(-.18, -.41, .5), (0, -.46, .43), (.18, -.41, .5)], .025, NOIR()); [bille(s * .26, -.33, .54, 1, mat('#ff8a6a', .8), (.08, .03, .06)) for s in (-1, 1)]; cyl(0, -.05, .9, .62, .06, P_, bev=.03); tour(0, -.05, .9, [(0, 0), (.4, 0), (.3, .32), (.1, .5), (0, .5)], P_); tore(0, -.05, .97, .37, .05, ar('#3a7ad8')); PL(-.1, -.25, .22, .22, ar(J_), -.32, .04, .02)
def e_taupe():
    m = poil('#8a708e'); bille(.12, 0, -.05, 1, m, (.78, .62, .72)); bille(-.5, -.12, .02, 1, m, (.48, .46, .44)); bille(-.98, -.2, -.02, .15, mat('#ff9aa8', .3, coat=1)); [bille(-.62 + s * .17, -.56, .16, .06, NOIR()) for s in (-1, 1)]; fil([(-.78, -.5, -.16), (-.66, -.57, -.22), (-.52, -.55, -.17)], .022, NOIR())
    r = mat('#ffb0a8', .5, coat=.3); [(bille(x, -.55, -.62, 1, r, (.24, .2, .13)), [fil([(x - .1 - i * .02, -.6, -.62 + i * .07 - .07), (x - .34, -.62, -.64 + i * .08 - .07)], .03, mat('#fff0dc', .4)) for i in range(3)]) for x in (-.3, .45)]; cyl(-.42, -.08, .46, .34, .16, ar(J_)); bille(-.42, -.08, .52, 1, ar(J_), (.34, .34, .2)); bille(-.68, -.3, .5, .1, mat('#fff6c0', .2, emi=2))
def e_monticule(): t = mat('#8a5a34', .95, bump=.5); bille(0, 0, -.5, 1, t, (.9, .6, .82)); [bille(x, -.4, z, r, t) for x, z, r in ((-.6, -.62, .22), (.55, -.6, .26), (.1, -.7, .2), (-.2, -.1, .18), (.25, -.12, .15))]; bille(0, -.3, .2, 1, mat('#3a2214', 1), (.4, .28, .15))
def e_souris():
    m = poil('#b8b4c4'); bille(.25, 0, -.18, 1, m, (.68, .5, .52)); bille(-.45, -.1, .02, 1, m, (.44, .4, .38)); bille(-.88, -.18, -.04, .08, mat('#ff8a9a', .3, coat=1)); [(bille(-.34 + s * .26, .02, .42, 1, m, (.25, .1, .26)), bille(-.34 + s * .26, -.08, .42, 1, mat('#ffb4c0', .7), (.17, .05, .18))) for s in (-1, 1)]; [oeil(-.58 + s * .15, .1, .1, '', -.46, gx=0) for s in (-1, 1)]
    fil([(.85, 0, -.35), (1.2, 0, -.4), (1.35, 0, -.05), (1.2, 0, .2)], .045, mat('#ff9aa8', .5)); [bille(x, -.3, -.66, 1, mat('#ffb0b8', .6), (.15, .13, .08)) for x in (-.1, .5)]; INC(f_fraise, .42, -.45, .32, .3, .32); [fil([(-.8, -.45, -.06 + d), (-1.1, -.5, -.06 + d * 2.2)], .012, mat('#ffffff', .6)) for d in (-.05, .03)]
def e_criquet():
    m = mat('#a8c83a', .35, coat=.8, sub=.1); d = mat('#6a9a2a', .4, coat=.7); fil([(-.35, 0, -.08), (.3, 0, -.1), (1.05, 0, -.3)], .26, m); bille(-.6, -.04, .08, 1, m, (.36, .32, .36)); [fil([(.05, -.3 * 1, -.2), (.55, -.42, .55), (.95, -.42, -.7), (1.2, -.42, -.74)], .085, d)]; fil([(.1, .3, -.2), (.7, .35, .5), (1.1, .35, -.7)], .08, d); [fil([(x, -.25, -.2), (x - .12, -.4, -.5), (x - .2, -.4, -.76)], .045, d) for x in (-.4, -.1)]
    [oeil(-.7 + s * .15, .16, .12, '', -.32, gx=0) for s in (-1, 1)]; [fil([(-.68 + s * .1, -.1, .4), (-.85 + s * .16, -.1, .85), (-1.15 + s * .16, -.1, .98)], .025, d) for s in (-1, 1)]; fil([(-.82, -.3, -.08), (-.7, -.35, -.14), (-.56, -.33, -.09)], .022, NOIR()); PO([(-.2, .12), (.5, .1), (1.15, -.18), (.4, -.12)], mat('#d8e87a', .4, coat=.7, alpha=.9), -.3, .05, .02)
def e_corbeau():
    m = mat('#34304e', .5, coat=.5, bump=.08); a = mat('#4a4570', .5, coat=.5); bille(.1, 0, -.15, 1, m, (.66, .52, .6)); bille(-.42, -.08, .45, .44, m); PO([(-.78, .52), (-1.22, .36), (-.76, .28)], mat('#f2a83a', .35, coat=.7), -.1, .2, .05); [oeil(-.54 + s * .17, .52, .14, '', -.42, gx=0) for s in (-1, 1)]; [fil([(-.54 + s * .3, -.52, .78), (-.54 + s * .1, -.55, .68)], .035, NOIR()) for s in (-1, 1)]
    PO([(-.15, .1), (.35, .72), (.95, 1.0), (.88, .72), (1.15, .62), (.95, .42), (1.12, .2), (.6, -.2)], a, -.3, .12, .05); PO([(.55, -.15), (1.2, -.2), (1.12, -.36), (1.25, -.5), (.5, -.5)], m, 0, .12, .04); [fil([(x, -.2, -.65), (x, -.25, -.92), (x - .16, -.35, -.95)], .04, mat('#f2a83a', .4)) for x in (-.05, .25)]; [bille(-.42 + dx, -.05, .93 + dz, 1, m, (.06, .06, .16)) for dx, dz in ((-.08, 0), (.03, .04), (.13, 0))]
def e_nenuphar(): v = mat('#4ab05a', .4, coat=.6); [DI(x, z, r, v, 0, .06, .02) for x, z, r in ((-.2, -.1, .72), (.62, .42, .32))]; [fil([(-.2, -.06, -.1), (-.2 + .55 * cos(a), -.06, -.1 + .55 * sin(a))], .02, mat('#7ad07a', .5)) for a in (.4, 1.3, 2.2, 3.1, 4.0)]; [bille(-.3 + .24 * cos(a), -.2, .12 + .24 * sin(a), 1, mat('#ffa8d0', .5, sub=.1), (.15, .08, .15)) for a in [i * math.tau / 7 for i in range(7)]]; bille(-.3, -.28, .12, .13, ar(J_))
def e_engrais(): m = mat('#e8c890', .85, bump=.25); bille(0, 0, -.25, 1, m, (.72, .46, .68)); PL(0, -.62, 1.16, .5, m, 0, .6, .2); tour(0, 0, .3, [(.3, 0), (.2, .14), (.42, .42), (.34, .4), (0, .3)], m); tore(0, 0, .44, .22, .055, ar(R_)); [bille(s * .14, -.47, -.14, 1, mat('#4ab04a', .5, coat=.6), (.18, .05, .11), (0, s * .6, 0)) for s in (-1, 1)]; fil([(0, -.48, -.45), (0, -.5, -.18)], .035, mat('#3a8a3a', .6)); [bille(x, -.35, z, .1, mat('#8a5a34', .9)) for x, z in ((-.62, -.86), (.6, -.88), (.78, -.8))]
def e_bonhomme():
    m = mat('#f4f8ff', .7, sub=.2, bump=.05); bille(0, 0, -.5, .55, m); bille(0, -.04, .28, .4, m); [bille(s * .14, -.41, .38, .05, NOIR()) for s in (-1, 1)]; fil([(0, -.4, .27), (-.06, -.75, .22)], .05, ar('#ff8a2a')); [bille(0, -.54, z, .05, NOIR()) for z in (-.3, -.52)]; tore(0, 0, .0, .34, .09, ar(R_)); fil([(.2, -.35, -.02), (.28, -.5, -.4)], .08, ar(R_)); cyl(0, 0, .62, .42, .06, NOIR()); cyl(0, 0, .82, .27, .4, NOIR()); [fil([(s * .48, 0, -.3), (s * .9, -.05, .1), (s * 1.02, -.05, .06)], .035, bs('#8a5a34')) for s in (-1, 1)]

# ---- troisième saison du potager et treizième série (arcade13.js)
def e_vis(): m = ARG(.25); DI(0, 0, .95, m, 0, .3, .09); AN(0, 0, .82, .05, m, -.16); k = mat('#4a4a58', .6); [PL(0, 0, 1.15, .24, k, -.17, .06, .03, a) for a in (.4, .4 + pi / 2)]
def e_pelote():
    m = ARG(.6); bille(0, 0, 0, .92, m)
    for a, n in ((.5, 5), (-.6, 5), (1.7, 4)):
        for i in range(n): d = -.5 + i * .25; r = math.sqrt(.93 ** 2 - d * d); INC(lambda r=r, d=d: tore(d, 0, 0, r, .055, m, (0, pi / 2, 0)), 0, 0, 0, a, 1, .5)
def e_passager(): tour(0, 0, -1.05, [(0, 0), (.56, 0), (.6, .1), (.42, .9), (.2, 1.12), (0, 1.14)], ARG(.35)); bille(0, -.02, .5, .47, mat('#ffd2a4', .5, sub=.1, coat=.3)); [bille(s * .16, -.45, .54, .055, NOIR()) for s in (-1, 1)]; fil([(-.13, -.45, .38), (0, -.48, .33), (.13, -.45, .38)], .022, NOIR()); bille(0, .04, .68, 1, ARG(.35), (.5, .5, .34)); cyl(0, -.3, .66, .36, .06, ARG(.35)); [bille(s * .52, -.1, -.3, 1, ARG(.35), (.14, .16, .34)) for s in (-1, 1)]
def e_minibus():
    m = ARG(.25); PL(0, 0, 2.7, 1.25, m, 0, .9, .3); v = mat('#9adcf8', .08, coat=1); [PL(-.82 + i * .62, .22, .5, .44, v, -.44, .06, .1) for i in range(3)]; PL(1.03, .2, .42, .5, v, -.44, .06, .1); PL(0, -.24, 2.5, .08, BL, -.45, .04, .02)
    [(cyl(x, -.42, -.62, .3, .2, mat('#2a2a34', .7), rot=(pi / 2, 0, 0)), cyl(x, -.54, -.62, .15, .06, mat('#dfe6f0', .2, .6), rot=(pi / 2, 0, 0))) for x in (-.78, .78)]; bille(1.3, -.3, -.2, .1, mat('#fff2b0', .2, emi=1.5))
def e_piment(): m = mat('#f03a22', .18, coat=1, sub=.1); [bille(-.25 + .85 * math.sin(t * 1.5) ** 2 * .8, 0, .5 - t * 1.35, .5 * (1 - t) ** .7 + .05, m) for t in [i / 26 for i in range(27)]]; tour(-.25, 0, .78, [(.42, -.02), (.36, .14), (.12, .22), (0, .24)], ar(V_)); fil([(-.25, 0, .98), (-.2, 0, 1.2), (-.02, 0, 1.36)], .075, ar(V_)); [bille(-.25 + s * .17, -.47, .42, .075, NOIR()) for s in (-1, 1)]; fil([(-.42, -.46, .24), (-.25, -.5, .15), (-.06, -.45, .24)], .028, NOIR()); [fil([(-.25 + s * .3, -.44, .62), (-.25 + s * .1, -.48, .53)], .03, NOIR()) for s in (-1, 1)]
def e_coccinelle(): bille(.1, 0, -.05, 1, mat('#f2352f', .15, coat=1), (.86, .66, .62)); bille(-.66, -.08, -.1, .4, ar(N_)); [bille(x, y, z, r, ar(N_)) for x, y, z, r in ((-.1, -.56, .16, .14), (.36, -.54, .14, .15), (.12, -.58, -.26, .12), (.6, -.38, -.18, .12))]; [bille(-.76 + s * .13, -.42, -.02, .1, mat('#ffffff', .3)) for s in (-1, 1)]; [bille(-.78 + s * .13, -.51, -.02, .05, NOIR()) for s in (-1, 1)]; [fil([(-.7 + s * .1, -.1, .2), (-.8 + s * .2, -.1, .55)], .028, NOIR()) for s in (-1, 1)]; [fil([(x, -.3, -.5), (x - .06, -.45, -.76)], .05, NOIR()) for x in (-.35, .1, .5)]; PL(.18, .72, .42, .13, BL, 0, .12, .04); PL(.18, .72, .13, .42, BL, 0, .12, .04)
def e_enveloppe(): PL(0, 0, 1.35, 2.0, ar('#e8262a', r=.3), 0, .14, .08); PO([(-.66, .98), (.66, .98), (0, .35)], mat('#c81a22', .35, coat=.5), -.09, .05, .02); DI(0, .36, .27, mat('#ffcf3a', .2, .7, coat=.6), -.13, .07, .02); INC(lambda: e_fleur('#ffd84a', 5, '#ff8a2a', .5), 0, -.1, -.42, 0, .34)
# ---- quatorzième série (arcade14.js) : poids de balance (teinté) et pichet
def e_poids(): m = ARG(.3); tour(0, 0, -1.0, [(0, 0), (.74, 0), (.84, .1), (.84, .95), (.74, 1.1), (.36, 1.2), (.28, 1.36), (0, 1.36)], m); tore(0, 0, .62, .32, .11, m, (pi / 2, 0, 0))
def e_pichet():
    m = mat('#f6f0e6', .2, coat=1, sub=.1); b = mat('#3a8ad8', .25, coat=1); tour(0, 0, -1.05, [(0, 0), (.56, 0), (.74, .22), (.8, .7), (.6, 1.3), (.52, 1.62), (.62, 1.95), (.54, 1.95), (.44, 1.62), (.5, 1.3), (0, 1.2)], m); tore(0, 0, -.42, .8, .06, b); tore(0, 0, -.2, .78, .04, b)
    fil([(.55, 0, .7), (1.05, 0, .62), (1.12, 0, .1), (.72, 0, -.3)], .1, m); fil([(-.5, 0, .72), (-.72, 0, .84), (-.86, 0, .98)], .17, m)
# ---- seizième série (arcade16.js) : miroir, projecteur, allumette, loco, wagon, gare. Argile blanche : le jeu les teinte.
def e_miroir(): PL(0, 0, 2.0, .46, mat('#e0a53a', .25, .6, coat=.6), 0, .3, .12); PL(0, .0, 1.74, .22, mat('#e6f6ff', .05, coat=1, emi=.25), -.16, .06, .03); [bille(s * .96, -.06, 0, .2, mat('#f6c95a', .22, .6, coat=.8)) for s in (-1, 1)]; PL(-.3, .03, .5, .06, mat('#ffffff', .1, emi=1), -.2, .03, .01)
def e_projo():
    m = mat('#e6e6e6', .25, coat=.9); cyl(-.25, 0, 0, .62, 1.1, m, bev=.16, rot=(0, pi / 2, 0)); cyl(.5, 0, 0, .5, .5, mat('#4a4a58', .35, coat=.5), .74, .05, rot=(0, pi / 2, 0)); cyl(.78, 0, 0, .58, .06, mat('#ffffff', .1, emi=2.5), bev=.02, rot=(0, pi / 2, 0)); [tore(x, 0, 0, .625, .05, mat('#4a4a58', .35, coat=.5), (0, pi / 2, 0)) for x in (-.6, -.1)]; bille(-.35, -.6, .18, .1, mat('#ffffff', .2, emi=1)); cyl(-.25, -.62, -.14, .16, .1, mat('#fafafa', .3, coat=.6), rot=(pi / 2, 0, 0))
def e_allumette(): bloc(0, 0, -.35, .34, .3, 3.6, mat('#f2cf92', .6, bois='z'), .05); bille(0, 0, 1.55, 1, mat('#e2301c', .45, coat=.5, bump=.15), (.34, .32, .56)); bille(-.1, -.24, 1.72, 1, mat('#ff9a86', .3), (.07, .05, .14))
def e_boite(): bloc(0, 0, 0, 2.5, 1.3, .75, mat('#2f6ad0', .5, coat=.3), .05); bloc(0, 0, 0, 2.52, 1.0, .5, mat('#f6e6c4', .6), .03); bloc(0, -.64, 0, 2.3, .06, .5, mat('#5a3026', .95, bump=.5), .02); PO([(1.0 * cos(t) * .5, .25 * sin(t) + 0) for t in [i * math.tau / 30 for i in range(30)]], mat('#ffcf3a', .4), -.3, .02, .01); [INC(e_allumette, -.95 + i * .34, -.25 - .1 * (i % 2), .62 + .07 * (i % 3), (.2, -.12, .1, -.25, .15, -.05)[i], .42) for i in range(6)]
def _roues(y): [(cyl(x, y, -.82, .24, .2, ar(N_), bev=.05, rot=(0, pi / 2, 0)), cyl(x * 1.14, y, -.82, .12, .2, mat('#c8ccd6', .3, .6), bev=.03, rot=(0, pi / 2, 0))) for x in (-.6, .6)]
def e_loco():
    m = mat('#e6e6e6', .25, coat=.9); cyl(0, 0, .1, .78, 1.0, m, bev=.14, rot=(pi / 2, 0, 0)); cyl(0, -.5, .1, .66, .12, mat('#fff6e6', .35, coat=.6), bev=.05, rot=(pi / 2, 0, 0)); bloc(0, .5, .35, 1.7, .7, 1.7, m, .14); bloc(0, .5, 1.26, 1.95, .95, .18, ar('#4a4a58'), .08); bloc(0, -.1, -.62, 1.66, 1.3, .3, ar('#4a4a58'), .1)
    tour(0, -.1, .8, [(0, 0), (.16, 0), (.17, .3), (.3, .48), (.3, .58), (.2, .58), (0, .5)], ar('#4a4a58')); [(bille(s * .26, -.57, .24, 1, ar(N_, r=.1, coat=1), (.11, .06, .15)), bille(s * .26 - .035, -.63, .3, .04, mat('#ffffff', .2, emi=1)), bille(s * .45, -.56, .0, 1, mat('#ffa6ae', .6), (.11, .03, .07))) for s in (-1, 1)]; fil([(-.15, -.58, .02), (0, -.6, -.07), (.15, -.58, .02)], .03, ar(N_)); PO([(-.8, -.72), (.8, -.72), (.58, -1.06), (-.58, -1.06)], mat('#f6c23a', .35, coat=.6), -.85, .18, .05); [bille(s * .62, -.72, -.5, .13, mat('#fff4c0', .2, emi=1.2)) for s in (-1, 1)]; _roues(.1)
def e_wagon():
    m = mat('#e6e6e6', .25, coat=.9); bloc(0, 0, .1, 1.7, 1.2, 1.35, m, .16); bloc(0, 0, .86, 1.9, 1.35, .2, ar('#4a4a58'), .09); bloc(0, -.6, .2, 1.3, .08, .6, mat('#bfe6ff', .08, coat=1, emi=.2), .06); bloc(0, -.64, .2, .1, .08, .62, m, .02); bloc(0, -.62, -.34, 1.5, .06, .12, mat('#fffaf0', .4), .03); bloc(0, 0, -.66, 1.6, 1.1, .2, ar('#4a4a58'), .07); [(bille(s * .33, -.66, .12, .2, mat('#ffd2a8', .6, sub=.2)), bille(s * .33, -.63, .24, 1, mat(c, .7), (.22, .12, .14))) for s, c in ((-1, '#6a3a1e'), (1, '#f2b83a'))]; _roues(0)
def e_gare():
    m, c = mat('#e8e8e8', .4, coat=.5), mat('#fffaf0', .55); bloc(0, .1, -.3, 1.9, 1.0, 1.5, c, .05); PO([(-1.3, .38), (1.3, .38), (.72, 1.18), (-.72, 1.18)], m, -.0, 1.5, .07); [PL(0, .5 + .17 * i, 2.5 - .36 * i, .035, mat('#c4c4c4', .5), -.77, .03, .01) for i in range(4)]
    bloc(0, -.42, -.55, .78, .1, 1.0, mat('#7a4a28', .5, bois='z'), .05); cyl(0, -.405, -.05, .385, .1, mat('#7a4a28', .5), bev=.04, rot=(pi / 2, 0, 0)); [(bloc(x, -.42, -.35, .44, .08, .5, mat('#9fd8ff', .1, coat=1, emi=.2), .05), bloc(x, -.46, -.66, .54, .18, .1, m, .03)) for x in (-.66, .66)]
    cyl(0, -.86, .76, .3, .1, mat('#fffaf0', .3, coat=.6), bev=.04, rot=(pi / 2, 0, 0)); tore(0, -.9, .76, .3, .05, mat('#f2b83a', .25, .6), (pi / 2, 0, 0)); BA((0, .76), (0, .96), .025, N_, -.95); BA((0, .76), (.13, .7), .025, N_, -.95); bloc(0, -.3, -1.12, 2.5, 1.5, .16, mat('#c8b8a0', .8), .05); [(bille(s * 1.02, -.75, -.9, .17, mat('#4aa84a', .7)), cyl(s * 1.02, -.75, -1.02, .13, .14, m)) for s in (-1, 1)]
CAR = {'tuile': lambda: dalle(ARG(), bev=.11), 'creux': lambda: dalle(ARG(.6), creux=True), 'plateau': lambda: plateau(ARG(.6)), 'plateau-bois': lambda: plateau(bs('#c88a50')), 'bois-clair': lambda: dalle(bs('#f0cc94'), bev=.05), 'bois-fonce': lambda: dalle(bs('#9a5a30'), bev=.05), 'case': lambda: dalle(ARG(.55), bev=.04), 'caisse': p_caisse, 'caisse-ok': lambda: p_caisse('#78d088'), 'mur': p_mur}
P = {n[2:]: f for n, f in list(globals().items()) if n[:2] in ('e_', 'p_') and callable(f) and n not in ('e_erreur', 'p_de', 'p_ampoule', 'p_colline', 'p_bouchon', 'p_caisse', 'p_mur') and n[2:] not in ('bras', 'avant', 'ouverte', 'manche', 'cuisse', 'jambe', 'short', 'pied', 'patin', 'torse', 'torsef', 'bassin', 'jupe', 'masque')}
P.update({n[2:]: f for n, f in list(globals().items()) if n[:2] == 'f_' and callable(f)}); P.pop("agrume"); P['disque'] = lambda: disque(ARG(.3)); P['jeton'] = lambda: disque(ARG(.3), False)
for _n in range(1, 7): P['de' + str(_n)] = lambda n=_n: p_de(n)
P['lampe1'] = lambda: p_ampoule(1); P['lampe0'] = lambda: p_ampoule(0)
PENCHE = {'poids', 'pichet', 'passager', 'epouvantail', 'monticule', 'engrais', 'bonhomme', 'arrosoir', 'fronde', 'ruche', 'escargot', 'cadeau', 'maison', 'hutte', 'panier', 'jarre', 'canon', 'arbre', 'marche', 'pilier', 'bulles', 'bol', 'scooter', 'champignon', 'pion', 'cheval', 'voilier', 'cloche', 'epion', 'ecav', 'efou', 'etour', 'edame', 'eroi'}
LARGE = {'miroir': 4, 'boite': 1.7, 'projo': 1.3, 'minibus': 2, 'autoh': 2, 'taxih': 2, 'camionh': 3, 'pont': 3.0, 'tronc': 3.0, 'marche': 2.1, 'plaque': 3.05, 'voiture': 1.6}
HAUT = {'tube': 3.6, 'allumette': 4, 'loco': 1.2, 'gare': 1.05, 'pilier': 2.2, 'immeuble': 2, 'couteau': 2.2, 'dos': 1.42}

# ---- décors d'ambiance derrière les jeux (16/9, profondeur de champ)
def livre(x, y, z, h, c, w=.16): bloc(x, y, z + h / 2, w, .55, h, ar(c, r=.6), .02); bloc(x, y - .28, z + h * .75, w * .7, .02, h * .1, ar(J_), .005)
def fond_jeux():
    rnd = random.Random(3); bloc(0, 5.2, 3, 34, .2, 14, mat('#9a4a5e', .9, bump=.1), 0); bloc(0, 0, -.2, 34, 11, .3, bs('#8a5230'), 0)
    for z in (1.4, 3.0, 4.6): bloc(0, 4.6, z, 26, .9, .12, bs('#a8683c'), .03)
    for z in (1.46, 3.06):
        x = -11.6
        while x < 11.6:
            k = rnd.random()
            if k < .6: h = .8 + rnd.random() * .45; livre(x, 4.5, z, h, rnd.choice(['#c8403a', '#2f6ad0', '#38a45c', '#e8a02e', '#8a5ac0', '#d85a90', '#f0e0c0']), .14 + rnd.random() * .14); x += .3
            elif k < .72: INC(lambda: DE(0, 0, rnd.randint(1, 6), rnd.choice([BL, R_, B_]), N_ if rnd.random() < .5 else J_), x + .4, 4.3, z + .42, 0, .7, rnd.random()); x += 1.1
            elif k < .84: bille(x + .4, 4.3, z + .4, .38, ar(rnd.choice([R_, J_, P_, V_]), r=.1)); x += 1.0
            else: [bloc(x + .5, 4.4, z + .12 + i * .24, .9, .7, .2, ar(rnd.choice(['#c8403a', '#2f6ad0', '#e8a02e', '#38a45c'])), .02) for i in range(3)]; x += 1.25
    for x, z, c in ((-5.2, 5.6, '#ff5a3a'), (-2.6, 6.1, '#ffb02a'), (2.6, 6.1, '#ff5a3a'), (5.2, 5.6, '#ffb02a')): bille(x, 3.2, z, .5, mat(c, .4, emi=2.4), (1.1, 1.1, .85)); [cyl(x, 3.2, z + s * .42, .22, .1, ar(J_)) for s in (-1, 1)]; fil([(x, 3.2, z - .5), (x, 3.2, z - .95)], .04, ar(J_)); fil([(x, 3.2, z + .5), (x, 3.2, 9)], .015, ar(N_))
    INC(lambda: PION(0, 0, R_), -5.4, -.6, .85, 0, 1.1); INC(lambda: CHEVAL(0, 0, B_), 5.5, -.4, 1.1, 0, 1.1); DE(-4.1, .42, 5, BL, N_, 0, .85, -1.0); DE(4.2, .36, 2, J_, N_, 0, .7, -1.2); [bille(x, y, .24, .24, ar(c, r=.08)) for x, y, c in ((-4.9, -2.0, V_), (4.7, -1.9, F_), (5.3, -2.3, P_), (-5.6, -2.2, J_))]
    return '#ffcf9a', (0, -9.5, 3.1), (rad(84), 0, 0), 13
def fond_sport():
    bloc(0, 0, -.1, 46, 16, .2, bs('#d89a5a'), 0); bloc(0, 7.6, 4, 46, .2, 16, mat('#3f68b0', .9), 0); [bloc(x, 0, .01, .1, 16, .02, ar(BL), 0) for x in (-5.5, 5.5)]; [tore(0, 1.5, .01, 2.2, .05, ar(BL))]
    for r in range(4): bloc(0, 5.4 + r * .5, .5 + r * .75, 34, .6, .7, ar('#c8d4ec'), .04); [bille(-15.5 + i * .72 + (r % 2) * .3, 5.2 + r * .5, 1.15 + r * .75, .26, ar([R_, J_, B_, V_, O_, F_, BL][(i * 3 + r * 2) % 7]), (1, 1, 1.2)) for i in range(44)]
    [([FANIONT(-8 + i * .9, 6.2, 6.6 - .5 * sin(i / 17 * pi), [R_, J_, B_, V_][i % 4])]) for i in range(18)]; [(cyl(s * 5, 5.6, 6.9, .5, .5, mat('#fff6d8', .3, emi=4), rot=(.5, 0, 0))) for s in (-1, 1)]
    ballon_foot(-5.2, .75, .75, -.8); ballon_basket(5.2, .72, .72, -.9); INC(VOLANT, 4.2, -1.8, .55, .3, .55); bille(-4.1, -1.8, .3, .3, mat('#d8f04a', .8, bump=.2)); QUILLE(6.3, -.2, .95, 0, .95); INC(g_halteres_vide, -6.6, -.4, .72, 0, .8)
    return '#eaf2ff', (0, -11, 3.0), (rad(84), 0, 0), 14
def FANIONT(x, y, z, c): PO([(x - .3, z), (x + .3, z), (x, z - .62)], c, y, .04, .01)
def g_halteres_vide(): BOUTS((-1.0, 0), (1.0, 0), .07, mat('#c8d0dc', .2, .9), 0); [cyl(s * x, 0, 0, r, .16, ar(c), bev=.05, rot=(0, pi / 2, 0)) for s in (-1, 1) for x, r, c in ((.62, .72, R_), (.8, .55, B_))]
def fond_enfance():
    bille(0, 4, -20, 20.0, mat('#7ac04e', .95)); bloc(0, 30, 10, 90, .2, 50, mat('#ffd8a0', .9, emi=.85), 0); bille(5.5, 26, 9.5, 2.2, mat('#fff2c0', .5, emi=3)); [bille(x, 20 + i, -6 + i * .3, 11, mat(c, 1)) for i, (x, c) in enumerate(((-14, '#8ab86a'), (2, '#9ac878'), (16, '#8ab86a')))]
    INC(e_hutte, -4.6, 5, 1.1, 0, 1.6); [INC(e_bambou, x, y, 1.6, 0, 1.7) for x, y in ((6.2, 4.6), (7.6, 5.4), (-8.2, 5.2))]; ARBRE_G(3.4, 7.5, 1.6); [nuage(x, z, e, 18) for x, z, e in ((-8, 9.5, 2.6), (-1.5, 11.5, 2.0), (11, 8, 2.2))]
    INC(e_cerfvolant, .5, 9, 6.6, 0, 1.0); [INC(e_lanterne, x, 2.6, z, 0, .42) for x, z in ((-6.4, 5.2), (-3.2, 5.5), (3.2, 5.5), (6.4, 5.2))]; fil([(-9, 2.6, 5.4), (-4.5, 2.6, 5.75), (0, 2.6, 6.2), (4.5, 2.6, 5.75), (9, 2.6, 5.4)], .02, ar(BOISF))
    INC(e_jarre, 5.3, 1.0, .75, 0, .75); INC(e_panier, -5.4, .6, .65, 0, .7); [e_f(x, y, c) for x, y, c in ((-6.6, -.6, F_), (-6.1, -1.2, J_), (-4.6, -1.5, R_), (4.4, -1.4, J_), (6.2, -.9, F_), (6.8, -.3, BL), (5.2, -1.7, P_))]; [bille(x, y, .2, .2, ar(c, r=.08)) for x, y, c in ((4.0, -.4, B_), (-4.1, -.6, R_))]
    return '#ffe2b0', (0, -11, 3.2), (rad(85), 0, 0), 14
def e_f(x, y, c): fil([(x, y, -.1), (x + .03, y, .35)], .035, ar(V_)); [bille(x + .16 * cos(a), y - .02, .45 + .16 * sin(a), .12, ar(c)) for a in [i * math.tau / 5 for i in range(5)]]; bille(x, y - .1, .45, .09, ar(J_))
def ARBRE_G(x, y, e): INC(lambda: (cyl(0, 0, .2, .35, 2.4, bs(BOISF, 'z')), [bille(a, b, c, r, ar('#3f9a4a', r=.8)) for a, b, c, r in ((0, 0, 2.0, 1.2), (-1.1, -.2, 1.6, .85), (1.1, -.2, 1.7, .9), (0, -.5, 2.8, .8))]), x, y, .6, 0, e)
def fond_soin():
    bloc(0, 5.2, 3, 34, .2, 14, mat('#f4b4c8', .9), 0); bloc(0, 0, -.2, 34, 11, .3, mat('#fff0f4', .25, coat=.8), 0); [bloc(x, 5.05, 3, .06, .05, 9, ar('#f4c0d0'), 0) for x in [-14.5 + i * 1.0 for i in range(30)]]
    AN(0, 3.4, 2.3, .16, mat('#f2b83a', .2, .7, coat=.6), 4.8); DI(0, 3.4, 2.25, mat('#d8e8f8', .08, coat=1), 4.95, .06, .01); [bille(2.65 * cos(a), 4.6, 3.4 + 2.65 * sin(a), .17, mat('#fff2d0', .3, emi=4)) for a in [i * math.tau / 14 for i in range(14)]]
    [INC(f, x, y, z, 0, e) for f, x, y, z, e in ((lambda: g_trangdiem(), -5.0, .4, 1.0, 1.0), (lambda: g_sonmong(), 5.2, .2, 1.0, 1.0))]; [(cyl(x, y, .35, .4, .7, ar(c)), cyl(x, y, .78, .42, .16, mat('#f2b83a', .2, .7))) for x, y, c in ((-3.5, 1.4, '#ffc0d4'), (3.6, 1.6, '#c8a8f0'), (-6.8, 1.0, '#a8e0d8'), (6.9, 1.2, '#ffd890'))]; [INC(e_fleur, x, 3.8, z, 0, .55) for x, z in ((-5.4, 4.2), (-4.4, 5.2), (5.2, 4.8), (4.4, 3.6))]
    return '#ffe8ee', (0, -9.5, 3.1), (rad(84), 0, 0), 13
FONDS = {'fond-jeux': fond_jeux, 'fond-sport': fond_sport, 'fond-enfance': fond_enfance, 'fond-soin': fond_soin}

os.makedirs(OUT, exist_ok=True); bpy.context.preferences.edit.use_global_undo = False
if JOBS == ['liste']: print('LISTE', ' '.join(sorted(list(CAR) + list(P))), flush=True); JOBS = []
for job in JOBS:
    t0 = time.time(); raz(); r = S.render; cam = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', cam); COL.objects.link(o); S.camera = o; wd = bpy.data.worlds.new('w'); S.world = wd; wd.use_nodes = True; bk = wd.node_tree.nodes['Background']
    if job in FONDS:
        ton, pos, rot, foc = FONDS[job](); o.location = pos; o.rotation_euler = rot; cam.lens = 24; cam.dof.use_dof = True; cam.dof.focus_distance = 8.5; cam.dof.aperture_fstop = .35; bk.inputs[0].default_value = rgb(ton); bk.inputs[1].default_value = .5; soleil((.5, .8, -.9), 2.2, ton, .3); soleil((-.8, .5, -.4), .6, '#b8ccff', .9)
        r.resolution_x, r.resolution_y = PX, PX * 9 // 16; r.film_transparent = False
    elif job in CAR or job in P:
        if job in CAR: CAR[job](); cx = cz = 0; w = 1.0; fw, fh = 1, 1
        else:
            INC(P[job], 0, 0, 0, 0, 1, 0, rad(12) if job in PENCHE else 0); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); X, Z = [], []
            for q in S.objects:
                if q.type in ('MESH', 'CURVE', 'FONT'):
                    e = q.evaluated_get(dg)
                    for c in e.bound_box: p = e.matrix_world @ Vector(c); X.append(p.x); Z.append(p.z)
            cx, cz, wx, wz = (max(X) + min(X)) / 2, (max(Z) + min(Z)) / 2, (max(X) - min(X)) * 1.02, (max(Z) - min(Z)) * 1.02; fw, fh = LARGE.get(job, 1), HAUT.get(job, 1)
            if job in LARGE or job in HAUT: fw, fh = (max(1, wx / wz), max(1, wz / wx)); w = max(wx, wz)
            else: w = max(wx, wz)
        cam.type = 'ORTHO'; o.rotation_euler = (pi / 2, 0, 0); o.location = (cx, -20, cz); cam.ortho_scale = w; r.film_transparent = True
        soleil((.55, .75, -.8), 2.7, '#fff6ea' if job in CAR else '#fff0dc', .4); soleil((-.9, .35, -.15), .8, '#ccd8ff', .8); soleil((.1, .9, -.35), 1.2, '#ffe8d0', .4); bk.inputs[0].default_value = rgb('#e8ecff'); bk.inputs[1].default_value = .6
        r.resolution_x, r.resolution_y = round(PX * fw), round(PX * fh)
        if job.startswith('plateau'): r.resolution_x = r.resolution_y = PX * 3
    else: print('Error absent', job, flush=True); continue
    r.engine = 'CYCLES'; c = S.cycles; c.device = 'CPU'; c.samples = SPP; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 5; c.transparent_max_bounces = 10; c.caustics_reflective = c.caustics_refractive = False
    r.resolution_percentage = 100; S.view_settings.view_transform = 'Khronos PBR Neutral'; S.view_settings.look = 'None'; S.view_settings.exposure = -.2 if job not in FONDS else (.15 if job == 'fond-jeux' else -.1)
    r.image_settings.file_format = 'WEBP'; r.image_settings.color_mode = 'RGB' if job in FONDS else 'RGBA'; r.image_settings.quality = 88 if job not in FONDS else 80; r.threads_mode = 'FIXED'; r.threads = 4; r.filepath = os.path.join(OUT, job + '.webp'); bpy.ops.render.render(write_still=True); print('FAIT', job, round(time.time() - t0, 1), 's', flush=True)
