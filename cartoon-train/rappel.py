# -*- coding: utf-8 -*-
"""Rappels islamiques, format dialogue à 2 (même mise en scène que fx01) : Yanis sort une excuse ou une
mauvaise habitude, Bilal lui fait un rappel calme avec une source (Coran ou hadith authentique).
Pas d'insulte dans ce format. Aucun prophète ni compagnon n'est représenté : seulement deux amis.
Voix ElevenLabs : Yanis = Léo, Bilal = Aziz. Audio : build/story-h/<slug>/NN_<voix>.wav."""
import engine
from engine import SCENES, rect, path, line, circle, ellipse, f
from story import B
from sketches import P, SKIN

YANIS = P(skin=SKIN[2], hair=("spiky", "#1c1412"), top=("hoodie", "#3a86ff", "#2f6fd6"), bottom=("pants", "#1f1f1f"),
          shoes="#ffffff", R=114)
BILAL = P(skin=SKIN[3], hair=("buzz", "#1c1412"), top=("cardigan", "#2a9d8f", "#f1faee"), bottom=("pants", "#264653"),
          shoes="#1b1b1b", beard="#1c1412", hat=("kufi", "#ffffff"), R=118)
V_Y = ("eleven-leo", None, 1.0, 0.0)
V_B = ("eleven-aziz", None, 1.0, 0.0)
XY, XB = 300, 790
GREEN = "#1b7f4b"


class Mosquee(engine.Scene):
    """Parvis d'une mosquée au coucher du soleil : coupole verte, minaret, croissant."""

    def back(self, t):
        s = [rect(-800, 0, 2700, 1150, "#ffb38a", stroke="none", sw=0),
             rect(-800, 0, 2700, 600, "#f4845f", stroke="none", sw=0, extra='opacity="0.45"'),
             circle(-300, 420, 90, "#ffe8a3", stroke="none", sw=0)]
        s.append(rect(160, 560, 760, 590, "#f1e3c8", sw=6))
        s.append(path("M 300 570 Q 300 250 540 230 Q 780 250 780 570 Z", fill="#2a9d8f", sw=6))
        s.append(line(540, 230, 540, 170, sw=8))
        s.append(path("M 560 150 A 26 26 0 1 1 560 110 A 20 20 0 1 0 560 150 Z", fill="#ffd166", sw=4))
        for ax in (260, 400, 680, 820):
            s.append(path("M %s 1150 L %s 820 Q %s 740 %s 820 L %s 1150 Z" % (ax - 45, ax - 45, ax, ax + 45, ax + 45),
                          fill="#8d6e63", sw=6))
        s.append(path("M 470 1150 L 470 860 Q 540 760 610 860 L 610 1150 Z", fill="#6d4c41", sw=6))
        for mx in (-260, 1340):
            s.append(rect(mx - 55, 330, 110, 820, "#f1e3c8", sw=6))
            s.append(rect(mx - 75, 520, 150, 34, "#e0cfa9", sw=5))
            s.append(path("M %s 335 Q %s 220 %s 190 Q %s 220 %s 335 Z" % (mx - 60, mx - 55, mx, mx + 55, mx + 60),
                          fill="#2a9d8f", sw=6))
            s.append(rect(mx - 18, 400, 36, 70, "#6d4c41", rx=18, sw=4))
        s.append(rect(-800, 1150, 2700, 770, "#e9d8a6", stroke="none", sw=0))
        s.append(line(-800, 1150, 1900, 1150, sw=6))
        for k in range(-5, 12):
            s.append(line(k * 220, 1150, k * 260 - 300, 1920, sw=3, stroke="#d4c08a"))
        return "".join(s)


SCENES["mosquee"] = Mosquee


def yanis(text, scene, expr="smug", tag=None):
    o = dict(expr=expr, look=(1, 0))
    if tag:
        o["tag"] = (tag, "#ffd166")
    cast = [(YANIS, XY, o), (BILAL, XB, dict(expr="smile", look=(-1, 0)))]
    return B(text, scene, cast, (XY + 140, 1000, 1.15), talk=0, voice=V_Y)


def bilal(text, scene, stamp="RAPPEL", expr="smile", **kw):
    cast = [(YANIS, XY, dict(expr="sad", look=(1, 0))),
            (BILAL, XB, dict(expr=expr, look=(-1, 0), pose="gesture"))]
    fx = dict(talk=1, voice=V_B, **kw)
    if stamp:
        fx.update(stamp=stamp, stamp_col=GREEN)
    return B(text, scene, cast, (XB - 140, 1000, 1.18), **fx)


CTA = "Partage ce rappel à quelqu'un qui en a besoin. Et abonne-toi pour d'autres rappels."


def rappel(slug, title, hook, caption, tags, beats):
    beats.append(bilal(CTA, "mosquee", stamp="PARTAGE", cta=True))
    return dict(slug=slug, title=title, hero=YANIS, hook_text=hook, caption_y=1390, caps="keywords",
                no_title=True, out="videos-rappel", cta_title="Partage ce rappel", caption=caption, beats=beats,
                hashtags=["#rappel", "#islam", "#rappelislam"] + tags + ["#muslim", "#animation", "#pourtoi"])


STORIES = [
    rappel("ra01-priere", "Les excuses pour ne pas prier", "Ton excuse pour ne pas prier ?",
           "Les excuses qu'on se donne pour ne pas prier… 🤲 Tu te reconnais dans laquelle ? Partage à un frère "
           "ou une sœur.", ["#priere", "#salat"], [
               yanis("Je prierai quand je serai vieux. J'ai le temps.", "park", tag="PLUS TARD"),
               bilal("Mon frère, personne ne connaît l'heure de sa mort. Allah dit dans le Coran : "
                     "toute âme goûtera la mort.", "mosquee"),
               yanis("Là, je suis trop fatigué. Je rattraperai demain.", "waiting", "sad", tag="DEMAIN"),
               bilal("Le Prophète, paix et salut sur lui, a dit : la première chose sur laquelle le serviteur "
                     "sera jugé, le Jour du Jugement, c'est la prière.", "mosquee"),
               yanis("Une prière en retard, c'est pas si grave.", "cafe", tag="PAS GRAVE"),
               bilal("Allah dit : malheur à ceux qui prient tout en négligeant leur prière.", "mosquee"),
               yanis("De toute façon, j'ai fait trop de péchés. Allah ne me pardonnera pas.", "waiting", "sad",
                     tag="TROP TARD"),
               bilal("Ne désespère jamais. Allah dit : ne désespérez pas de la miséricorde d'Allah. "
                     "Allah pardonne tous les péchés.", "mosquee", stamp="ESPOIR"),
               yanis("Bon… je vais faire mes ablutions.", "mosquee", "smile"),
               bilal("Qu'Allah te facilite, mon frère.", "mosquee", stamp=None),
           ]),
    rappel("ra02-parents", "Tes parents ne seront pas toujours là", "Tu ignores encore ta mère ?",
           "Tes parents ne seront pas toujours là… 🤍 Appelle-les aujourd'hui. Partage à quelqu'un qui en a "
           "besoin.", ["#parents", "#mere"], [
               yanis("Ma mère m'appelle encore… Je décroche pas, elle me saoule.", "park", tag="JE DÉCROCHE PAS"),
               bilal("Attends. Allah dit dans le Coran : ne leur dis même pas « ouf », ne les repousse pas, "
                     "et adresse-leur des paroles respectueuses.", "mosquee"),
               yanis("Mais elle me demande tout le temps de l'aider.", "cafe", "sad", tag="TOUT LE TEMPS"),
               bilal("Un homme a demandé au Prophète, paix et salut sur lui : qui mérite le plus ma bonne "
                     "compagnie ? Il a répondu : ta mère. Puis ta mère. Puis ta mère. Puis ton père.",
                     "mosquee", stamp="TA MÈRE"),
               yanis("Je l'aiderai plus tard, quand j'aurai de l'argent.", "waiting", tag="PLUS TARD"),
               bilal("Allah dit : abaisse pour eux l'aile de l'humilité, et dis : Seigneur, fais-leur "
                     "miséricorde, comme ils m'ont élevé quand j'étais petit.", "mosquee"),
               yanis("De toute façon, ils seront toujours là.", "park", tag="TOUJOURS LÀ"),
               bilal("Pas toujours, mon frère. Un jour, tu voudras entendre sa voix… et le téléphone ne "
                     "sonnera plus.", "waiting", stamp="PAS TOUJOURS", dark=0.3),
               yanis("Allô, maman ? Oui… Tu as besoin de quelque chose ?", "park", "smile"),
           ]),
    rappel("ra03-langue", "Ce que tu dis derrière le dos des gens", "Tu parles dans le dos des gens ?",
           "Ce qu'on dit derrière le dos des gens… 🤐 Rappel pour moi en premier. Partage à quelqu'un qui en a "
           "besoin.", ["#medisance", "#langue"], [
               yanis("T'as vu Karim ? Il paraît que…", "cafe", tag="IL PARAÎT QUE"),
               bilal("Stop. Le Prophète, paix et salut sur lui, a dit : que celui qui croit en Allah et au "
                     "Jour dernier dise du bien, ou qu'il se taise.", "mosquee", stamp="STOP"),
               yanis("Mais c'est vrai, ce que je dis !", "cafe", "angry", tag="C'EST VRAI"),
               bilal("Justement. Le Prophète a expliqué que la médisance, c'est parler de ton frère d'une "
                     "façon qu'il déteste. Et si c'est faux, c'est encore pire : c'est de la calomnie.",
                     "mosquee"),
               yanis("C'est que des paroles. C'est pas grave.", "park", tag="PAS GRAVE"),
               bilal("Allah dit : ne médisez pas les uns des autres. L'un de vous aimerait-il manger la chair "
                     "de son frère mort ?", "mosquee", dark=0.25),
               yanis("Bon… je dis quoi, alors ?", "park", "sad"),
               bilal("Fais une invocation pour lui, en son absence. Le Prophète a dit qu'un ange répond : "
                     "et pour toi, la même chose.", "mosquee", stamp="DOUAA"),
           ]),
    rappel("ra04-sourire", "Les bonnes actions que tu sous-estimes", "Pas besoin d'argent pour ça",
           "Les bonnes actions que tout le monde sous-estime 😊 Laquelle tu vas faire aujourd'hui ? "
           "Partage ce rappel.", ["#sadaqa", "#bonnesactions"], [
               yanis("Moi, je peux pas faire de bonnes actions. J'ai pas d'argent.", "waiting", "sad",
                     tag="PAS D'ARGENT"),
               bilal("Le Prophète, paix et salut sur lui, a dit : ton sourire à ton frère est une aumône.",
                     "mosquee", stamp="UN SOURIRE"),
               yanis("Un sourire ? C'est tout ?", "park", "shocked", tag="C'EST TOUT ?"),
               bilal("Et ce n'est pas tout. Enlever ce qui gêne sur le chemin des gens, c'est aussi une "
                     "aumône.", "park"),
               yanis("Et une gentille phrase ? Ça compte ?", "cafe", tag="UNE PHRASE"),
               bilal("Le Prophète a dit : la bonne parole est une aumône.", "mosquee", stamp="ÇA COMPTE"),
               yanis("Mais c'est des toutes petites choses…", "park", "sad", tag="PETITES CHOSES"),
               bilal("Le Prophète a dit : ne méprise aucune bonne action, même accueillir ton frère avec "
                     "un visage souriant.", "mosquee"),
               yanis("Alors… je commence par sourire.", "park", "smile"),
           ]),
]


# --- Récits : une seule histoire authentique qui dure toute la vidéo. Yanis pose UNE question au début,
# Bilal raconte, Yanis relance (« Et après ? »). Tampons seulement aux moments forts.
def conte(text, scene, stamp=None, **kw):
    return bilal(text, scene, stamp=stamp, **kw)


STORIES += [
    rappel("ra05-100-personnes", "L'homme qui avait tué 100 personnes", "Il a tué 100 personnes… et après ?",
           "Il avait tué 100 personnes… et la fin est incroyable 😳 Ne désespère jamais de la miséricorde d'Allah. "
           "Partage à quelqu'un qui en a besoin.", ["#repentir", "#histoire"], [
               yanis("Frère, j'ai fait trop de mauvaises choses. Allah ne me pardonnera jamais.", "park", "sad",
                     tag="TROP TARD ?"),
               conte("Tu connais l'histoire de l'homme qui avait tué cent personnes ? Le Prophète, paix et salut "
                     "sur lui, l'a racontée.", "mosquee"),
               yanis("Cent personnes ?! Raconte.", "mosquee", "shocked"),
               conte("Avant nous, un homme avait tué quatre-vingt-dix-neuf personnes. Il voulait se repentir. "
                     "Il est allé voir un moine, et il lui a demandé : est-ce que j'ai encore une chance ?",
                     "waiting"),
               yanis("Et le moine a dit quoi ?", "waiting", "shocked"),
               conte("Il a dit : non. Alors l'homme l'a tué, lui aussi. Ça faisait cent.", "waiting", stamp="100",
                     dark=0.3),
               conte("Mais il n'a pas abandonné. Il a continué à chercher, et il a trouvé un savant. Le savant lui a dit : bien sûr que "
                     "tu peux te repentir. Va dans telle ville, il y a des gens qui adorent Allah. Et ne reviens "
                     "jamais dans ta ville.", "park"),
               yanis("Et il y est arrivé ?", "park", "shocked"),
               conte("Non. Il est mort en plein milieu du chemin. Alors les anges de la miséricorde et les anges "
                     "du châtiment se sont disputés pour lui.", "park", dark=0.3),
               yanis("Et qui a gagné ?", "park", "shocked", tag="QUI ?"),
               conte("On a mesuré la distance. Il était plus proche de la ville des gens de bien. D'un tout petit "
                     "peu. Et ce sont les anges de la miséricorde qui l'ont emporté.", "mosquee",
                     stamp="PARDONNÉ"),
               yanis("Donc… pour moi non plus, ce n'est pas trop tard ?", "mosquee", "smile"),
               conte("Tant que tu es en vie, ce n'est jamais trop tard. Fais juste le premier pas.", "mosquee"),
           ]),
    rappel("ra06-chien", "L'homme qui a donné à boire à un chien", "Pardonné grâce à… un chien ?!",
           "Il a été pardonné pour un peu d'eau… 🥺 Aucune bonne action n'est petite. Partage ce rappel.",
           ["#bonnesactions", "#histoire"], [
               yanis("C'est quoi l'intérêt d'être gentil ? Personne ne voit ce que je fais.", "cafe", "smug",
                     tag="PERSONNE NE VOIT"),
               conte("Allah voit tout. Écoute cette histoire. Le Prophète, paix et salut sur lui, l'a racontée.",
                     "mosquee"),
               yanis("Vas-y, je t'écoute.", "mosquee", "smile"),
               conte("Un homme marchait sous une chaleur terrible. Il avait tellement soif. Il trouve un puits, "
                     "il descend, et il boit.", "beach"),
               yanis("D'accord… et ensuite ?", "beach", "smile"),
               conte("Quand il remonte, il voit un chien. La langue pendante, il mangeait la terre mouillée "
                     "tellement il avait soif.", "beach", dark=0.2),
               yanis("Et l'homme est reparti ?", "beach", "sad"),
               conte("Non. Il s'est dit : ce chien a aussi soif que moi tout à l'heure. Il redescend dans le "
                     "puits, et il remplit sa chaussure en cuir avec de l'eau.", "park"),
               yanis("Sa chaussure ?!", "park", "shocked", tag="SA CHAUSSURE ?!"),
               conte("Il la tient avec la bouche pour remonter, et il donne à boire au chien. Personne ne l'a "
                     "vu… sauf Allah.", "park"),
               yanis("Et alors ?", "park", "shocked"),
               conte("Allah l'a remercié pour ce geste, et Il lui a pardonné ses péchés.", "mosquee",
                     stamp="PARDONNÉ"),
               yanis("Tout ça… pour un peu d'eau ?", "mosquee", "shocked"),
               conte("Les compagnons ont demandé : même pour les animaux, il y a une récompense ? Il a répondu : "
                     "pour chaque être vivant, il y a une récompense.", "mosquee"),
               yanis("Alors j'arrête de dire que ça ne sert à rien.", "mosquee", "smile"),
           ]),
    rappel("ra07-grotte", "Les 3 hommes bloqués dans une grotte", "Bloqués dans une grotte… pour toujours ?",
           "3 hommes bloqués dans une grotte… ce qui les a sauvés va te surprendre 🤲 Partage ce rappel.",
           ["#invocation", "#histoire"], [
               yanis("Frère, je fais des invocations, mais j'ai l'impression que rien ne change.", "park", "sad",
                     tag="RIEN NE CHANGE"),
               conte("Tu connais l'histoire des trois hommes bloqués dans une grotte ? Le Prophète, paix et salut "
                     "sur lui, l'a racontée.", "mosquee"),
               yanis("Bloqués ? Comment ça ?", "mosquee", "shocked"),
               conte("Ils voyageaient. La pluie les a surpris, alors ils sont entrés dans une grotte. Et un énorme "
                     "rocher est tombé devant l'entrée.", "waiting", stamp="BLOQUÉS", dark=0.35),
               conte("Impossible de le pousser. Alors ils se sont dit : invoquons Allah, chacun avec la meilleure action qu'il a "
                     "faite sincèrement pour Lui.", "waiting", dark=0.3),
               yanis("Et le premier, il a dit quoi ?", "waiting", "smile"),
               conte("Seigneur, chaque soir, je donnais le lait à mes parents avant mes enfants. Un soir, ils "
                     "dormaient. Je suis resté debout avec le bol jusqu'au matin, pour ne pas les réveiller. "
                     "Et le rocher a bougé. Un petit peu.", "park"),
               yanis("Et le deuxième ?", "waiting", "shocked"),
               conte("Il avait eu l'occasion de commettre un grand péché. Personne ne l'aurait jamais su. Mais il "
                     "a eu peur d'Allah, et il a renoncé. Le rocher a bougé encore.", "park"),
               yanis("Et le dernier ?", "park", "shocked", tag="LE DERNIER"),
               conte("Un de ses ouvriers était parti sans prendre son salaire. L'homme l'a fait fructifier pendant "
                     "des années. Quand l'ouvrier est revenu, il y avait des vaches, des moutons, des chameaux. "
                     "Et il lui a tout donné.", "cafe"),
               conte("Alors le rocher s'est écarté, et ils sont sortis.", "mosquee", stamp="LIBRES"),
               yanis("Donc mes bonnes actions cachées… elles peuvent me sauver un jour ?", "mosquee", "smile"),
               conte("Fais du bien quand personne ne te voit. Et le jour où tu seras en difficulté, invoque Allah "
                     "avec.", "mosquee"),
           ]),
]


# --- Rappel « republie » en plein milieu de la vidéo, au moment du suspense (bandeau + Bilal face caméra).
REPUB = ("Attends. Avant de continuer, republie cette vidéo. Le Prophète, paix et salut sur lui, a dit : celui qui "
         "indique un bien a la même récompense que celui qui le fait.")
REPUB_AT = {"ra01": 6, "ra02": 6, "ra03": 4, "ra04": 4, "ra05": 6, "ra06": 6, "ra07": 5}


def republie(scene):
    cast = [(YANIS, XY, dict(expr="smile", look=(1, 0))),
            (BILAL, XB, dict(expr="smile", look="CAM", pose="gesture"))]
    return B(REPUB, scene, cast, (XB - 140, 1000, 1.18), talk=1, voice=V_B, mid_cta=True)


for _s in STORIES:
    _k = REPUB_AT[_s["slug"][:4]]
    _s["beats"].insert(_k, republie(_s["beats"][_k - 1]["scene"]))
    _s.update(mid_title="Republie la vidéo", mid_sub="Pour gagner des hassanat", mid_btn="Republier")
