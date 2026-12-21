# -*- coding: utf-8 -*-
"""Rappel en situation : Yanis rate le Fajr (« juste 5 minutes ») et rêve qu'il est devant le Sirat avec Bilal.
Même format que rappel.py (Yanis = Léo, Bilal = Aziz, tampons, republie au milieu, CTA partage).
Sources (à mettre en commentaire TikTok) :
- Pont dressé au-dessus de l'Enfer : Bukhari 7437, Muslim 182.
- « Plus fin qu'un cheveu, plus tranchant qu'une épée » (Abou Sa'id al-Khudri) : Muslim 183.
- Passage selon les actes (clin d'œil, éclair, vent, chevaux… griffés, précipités) : Muslim 183, Bukhari 7439.
- Première chose jugée = la prière : Tirmidhi 413, Nasa'i 465 (authentifié).
Pas de représentation d'Allah, des anges, des prophètes ni des compagnons : seulement deux amis, dans un rêve."""
import math
import engine
import nuit  # noqa: F401  (enregistre les scènes chambre_*)
from engine import SCENES, rect, path, line, ellipse
from story import B
from rappel import YANIS, BILAL, V_Y, V_B, XY, XB, GREEN, yanis, bilal, rappel, republie


def circle(x, y, r, fill, stroke="none", sw=0, extra=""):
    return ellipse(x, y, r, r, fill, stroke=stroke, sw=sw, extra=extra)


class Sirat(engine.Scene):
    """Rebord de pierre au-dessus d'un gouffre de feu ; un pont fin comme un fil part vers une lumière lointaine."""

    def back(self, t):
        s = [rect(-800, -400, 2700, 2400, "#1a0b12", stroke="none", sw=0),
             rect(-800, 700, 2700, 1100, "#5a1414", stroke="none", sw=0, extra='opacity="0.55"'),
             rect(-800, 1100, 2700, 700, "#a8321a", stroke="none", sw=0, extra='opacity="0.45"')]
        # lumière au bout du pont
        k = 0.5 + 0.5 * math.sin(t * 1.4)
        s.append(circle(560, 470, 120 + 25 * k, "#fff3c4", extra='opacity="%.2f"' % (0.25 + 0.25 * k)))
        s.append(circle(560, 470, 45, "#fffbe6", extra='opacity="0.9"'))
        # flammes du gouffre (derrière le rebord)
        for j in range(14):
            x = -300 + j * 120
            h = 150 + 70 * math.sin(t * 4 + j * 1.7)
            s.append(path("M %d 1560 Q %d %d %d %d Q %d %d %d 1560 Z" % (x - 60, x - 50, 1560 - h * 0.6, x, 1560 - h,
                                                                        x + 50, 1560 - h * 0.6, x + 60),
                          fill="#ff7b00" if j % 2 else "#ffb300", stroke="none", sw=0, extra='opacity="0.8"'))
        # le pont : un fil lumineux qui se perd au loin
        s.append(line(540, 1560, 560, 500, sw=14, stroke="#ffd9a0"))
        s.append(line(540, 1560, 560, 500, sw=4, stroke="#ffffff"))
        # étincelles
        for j in range(10):
            u = (t * 0.35 + j * 0.137) % 1
            s.append(circle(-200 + j * 150 + 40 * math.sin(t + j), 1700 - u * 1100, 7, "#ffd166",
                            extra='opacity="%.2f"' % (1 - u)))
        return "".join(s)

    def seat_back(self, t):  # rebord de pierre sous leurs pieds
        return (path("M -800 1560 L 1900 1560 L 1900 2000 L -800 2000 Z", fill="#4a3434", sw=6)
                + rect(-800, 1560, 2700, 30, "#ff8a3d", stroke="none", sw=0, extra='opacity="0.35"')
                + path("M 528 1700 L 534 1560 L 546 1560 L 552 1700 Z", fill="#ffd9a0", stroke="none", sw=0)
                + "".join(line(-700 + k * 230, 1600, -760 + k * 230, 1990, sw=3, stroke="#2a1d1d") for k in range(12)))


SCENES["sirat"] = Sirat

TIGHT_Y = (XY + 40, 1050, 1.45)

BEATS = [
    yanis("Frère… on est où là ?! C'est quoi ce pont au-dessus du feu ?!", "sirat", "shocked", tag="OÙ ON EST ?"),
    bilal("C'est le Sirat. Le Prophète, paix et salut sur lui, a dit qu'un pont sera dressé au-dessus de l'Enfer, "
          "le Jour du Jugement.", "sirat", stamp="AS-SIRAT", expr="sad"),
    yanis("Mais il est fin comme un fil ! Je vais jamais réussir à passer !", "sirat", "shocked"),
    bilal("Un compagnon a dit : il est plus fin qu'un cheveu, et plus tranchant qu'une épée.", "sirat",
          stamp="PLUS FIN QU'UN CHEVEU", expr="sad", shake=True),
    yanis("Et comment on traverse ?!", "sirat", "shocked"),
    bilal("Selon nos actes. Certains passent comme un clin d'œil, d'autres comme l'éclair, comme le vent. "
          "D'autres sont griffés… et d'autres tombent.", "sirat", stamp="SELON TES ACTES", expr="sad", dark=0.3),
    yanis("Moi… je ratais le Fajr tous les matins. Je disais toujours : juste cinq minutes.", "sirat", "sad",
          tag="JUSTE 5 MINUTES"),
    bilal("La première chose sur laquelle on sera jugé, c'est la prière.", "sirat", stamp="LA PRIÈRE"),
    yanis("Attends… j'ai encore le temps ?", "sirat", "sad"),
    bilal("Réveille-toi, Yanis. Réveille-toi !", "sirat", stamp=None, shake=True),
    B("C'était un rêve… Cinq heures quarante-sept. Allez, je me lève. Plus jamais juste cinq minutes.",
      "chambre_aube", [(YANIS, 540, dict(expr="smile", look="CAM"))], (540, 1250, 1.0), talk=0, voice=V_Y),
]

STORIES = [rappel("sr01-le-pont", "Le pont au-dessus de l'Enfer", "Le pont au-dessus de l'Enfer…",
                  "Il disait toujours « juste 5 minutes »… jusqu'à ce rêve 😨 Lève-toi pour le Fajr. "
                  "Partage à quelqu'un qui en a besoin.", ["#sirat", "#fajr", "#priere"], BEATS)]
# republie en plein milieu, juste après « d'autres tombent »
STORIES[0]["beats"].insert(6, republie("sirat"))
STORIES[0].update(mid_title="Republie la vidéo", mid_sub="Pour gagner des hassanat", mid_btn="Republier")


# --------------------------------------------------------------------------------------------------------------
# sr02-04 : autres situations, même schéma (rêve -> Bilal explique -> réveil dans la chambre à l'aube).
# Sources :
# - sr02 tombe : 1re étape de l'au-delà Tirmidhi 2308 ; 3 choses suivent le mort Bukhari 6514, Muslim 2960 ;
#   les 3 questions Abou Dawud 4753 ; Coran 14:27 (lié à la tombe : Bukhari 1369).
# - sr03 balance : Coran 99:7-8 ; deux paroles légères Bukhari 6406, Muslim 2694 ;
#   rien de plus lourd que le bon comportement Tirmidhi 2002, Abou Dawud 4799.
# - sr04 soleil : soleil rapproché à un mile, sueur selon les actes Muslim 2864 ;
#   les 7 à l'ombre Bukhari 660, Muslim 1031.

class Tombe(engine.Scene):
    """Tombe étroite : murs de terre, racines, un mince filet de lumière en haut."""

    def back(self, t):
        s = [rect(-800, -400, 2700, 2400, "#120c08", stroke="none", sw=0),
             rect(60, 200, 960, 1400, "#2b1d14", stroke="none", sw=0)]
        k = 0.5 + 0.5 * math.sin(t * 0.8)
        s.append(rect(470, 200, 140, 18, "#fff3c4", stroke="none", sw=0, extra='opacity="%.2f"' % (0.4 + 0.4 * k)))
        s.append(path("M 470 218 L 610 218 L 760 1560 L 320 1560 Z", fill="#fff3c4", stroke="none", sw=0,
                      extra='opacity="%.2f"' % (0.05 + 0.05 * k)))
        for x0, d in ((60, 1), (1020, -1)):  # murs de terre + racines
            s.append(rect(x0 - 900 if d > 0 else x0, -400, 900, 2400, "#4a3222", sw=6))
            for j in range(6):
                y = 320 + j * 210
                s.append(path("M %d %d Q %d %d %d %d" % (x0, y, x0 + d * 60, y + 40, x0 + d * 110, y + 120),
                              fill="none", stroke="#6b4a32", sw=7))
        for j in range(18):  # cailloux
            s.append(circle(-200 + (j * 137) % 1500, 1600 + (j * 53) % 300, 14 + j % 3 * 6, "#3a281b"))
        return "".join(s)

    def seat_back(self, t):
        return path("M -800 1560 L 1900 1560 L 1900 2000 L -800 2000 Z", fill="#3a281b", sw=6)


class Balance(engine.Scene):
    """Grande balance dorée dans le vide étoilé ; mode « mal » penche à gauche (sombre), « bien » à droite."""

    def __init__(self, mode="mal"):
        self.mode = mode

    def back(self, t):
        s = [rect(-800, -400, 2700, 2400, "#0d1030", stroke="none", sw=0)]
        for j in range(40):
            s.append(circle((j * 197) % 1700 - 300, (j * 131) % 1300, 3 + j % 3, "#ffffff",
                            extra='opacity="%.2f"' % (0.3 + 0.3 * math.sin(t * 2 + j))))
        a = (-1 if self.mode == "mal" else 1) * (10 + 2 * math.sin(t * 1.5))  # inclinaison en degrés
        rd = math.radians(a)
        dx, dy = 280 * math.cos(rd), 280 * math.sin(rd)
        s.append(rect(520, 380, 40, 1180, "#d4a017", sw=6))
        s.append(path("M 420 1560 L 660 1560 L 600 1480 L 480 1480 Z", fill="#b8860b", sw=6))
        s.append(line(540 - dx, 400 - dy, 540 + dx, 400 + dy, sw=22, stroke="#d4a017"))
        for sx, sy, col in ((540 - dx, 400 - dy, "#3b2b4f"), (540 + dx, 400 + dy, "#fff3c4")):
            s.append(line(sx, sy, sx - 90, sy + 230, sw=4, stroke="#d4a017"))
            s.append(line(sx, sy, sx + 90, sy + 230, sw=4, stroke="#d4a017"))
            s.append(path("M %d %d Q %d %d %d %d Z" % (sx - 120, sy + 230, sx, sy + 320, sx + 120, sy + 230),
                          fill=col, sw=6))
        s.append(circle(540, 400, 30, "#ffd166", stroke="#111", sw=6))
        return "".join(s)

    def seat_back(self, t):
        return "".join(ellipse(540 + 400 * math.sin(t * 0.3 + k) - 200 + k * 90, 1640 + 25 * (k % 3), 330, 60,
                               "#8a93c9", stroke="none", sw=0, extra='opacity="0.2"') for k in range(6))


class Soleil(engine.Scene):
    """Soleil énorme et proche, ciel brûlant, sol craquelé, foule au loin."""

    def back(self, t):
        s = [rect(-800, -400, 2700, 2400, "#ff7b39", stroke="none", sw=0),
             rect(-800, 700, 2700, 900, "#ffb347", stroke="none", sw=0, extra='opacity="0.6"')]
        k = 0.5 + 0.5 * math.sin(t * 2)
        s.append(circle(540, 220, 420 + 20 * k, "#fff1a8", extra='opacity="0.35"'))
        s.append(circle(540, 220, 300, "#fff7d1", stroke="#ffd166", sw=10))
        for j in range(16):  # foule au loin
            x = -250 + j * 110
            s.append(circle(x, 1360 + (j % 3) * 12, 26, "#7a3b1c"))
            s.append(rect(x - 28, 1385 + (j % 3) * 12, 56, 180, "#7a3b1c", rx=24, stroke="none", sw=0))
        for j in range(5):  # ondes de chaleur
            y = 900 + j * 110 + 20 * math.sin(t * 3 + j)
            s.append(path("M -300 %d Q 0 %d 300 %d T 900 %d T 1500 %d" % (y, y - 30, y, y, y), fill="none",
                          stroke="#ffffff", sw=4, extra='opacity="0.25"'))
        return "".join(s)

    def seat_back(self, t):
        s = [path("M -800 1560 L 1900 1560 L 1900 2000 L -800 2000 Z", fill="#c9853f", sw=6)]
        for j in range(10):
            x = -300 + j * 190
            s.append(path("M %d 1600 L %d 1680 L %d 1720 L %d 1820" % (x, x + 40, x - 10, x + 30), fill="none",
                          stroke="#8a5523", sw=5))
        return "".join(s)


SCENES.update(tombe=Tombe, balance_mal=lambda: Balance("mal"), balance_bien=lambda: Balance("bien"), soleil=Soleil)


def reveil(text):
    return B(text, "chambre_aube", [(YANIS, 540, dict(expr="smile", look="CAM"))], (540, 1250, 1.0), talk=0, voice=V_Y)


def situation(slug, title, hook, caption, tags, beats, repub_at=6):
    s_ = rappel(slug, title, hook, caption, tags, beats)
    s_["beats"].insert(repub_at, republie(beats[repub_at - 1]["scene"]))
    s_.update(mid_title="Republie la vidéo", mid_sub="Pour gagner des hassanat", mid_btn="Republier")
    return s_


STORIES += [
    situation("sr02-la-tombe", "Seul dans la tombe", "Seul dans ta tombe…",
              "Il pensait avoir le temps… jusqu'à ce rêve dans la tombe 😨 Seuls tes actes restent avec toi. "
              "Partage à quelqu'un qui en a besoin.", ["#tombe", "#akhira", "#priere"], [
                  yanis("Frère ?! Il fait tout noir… on est où ?! Pourquoi c'est si étroit ?!", "tombe", "shocked",
                        tag="OÙ ON EST ?"),
                  bilal("On est dans la tombe, Yanis. Le Prophète, paix et salut sur lui, a dit que la tombe est la "
                        "première étape de l'au-delà.", "tombe", stamp="LA TOMBE", expr="sad", dark=0.2),
                  yanis("Mais… où est ma famille ? Mon téléphone ? Mon argent ?", "tombe", "sad"),
                  bilal("Trois choses suivent le mort : sa famille, ses biens et ses actes. Deux repartent… seuls "
                        "tes actes restent avec toi.", "tombe", stamp="SEULS TES ACTES", expr="sad"),
                  yanis("Et après ? Il se passe quoi ici ?", "tombe", "shocked"),
                  bilal("On va te poser trois questions. Qui est ton Seigneur ? Quelle est ta religion ? Et qui est "
                        "cet homme qui a été envoyé parmi vous ?", "tombe", stamp="3 QUESTIONS", expr="sad",
                        dark=0.35),
                  yanis("Je connais les réponses ! C'est facile !", "tombe", "smug"),
                  bilal("Ici, on ne peut pas réviser. Allah dit : Allah affermit les croyants par une parole ferme, "
                        "dans cette vie et dans l'au-delà.", "tombe", stamp="CORAN 14:27"),
                  yanis("Et moi… j'ai vécu comment ?", "tombe", "sad"),
                  bilal("Réveille-toi, Yanis. Tant que tu respires, tu peux encore changer.", "tombe", stamp=None,
                        shake=True),
                  reveil("C'était un rêve… Allez. Aujourd'hui, je change. Et je commence par la prière."),
              ]),
    situation("sr03-la-balance", "La balance du Jugement", "Ta balance penche de quel côté ?",
              "Sa balance penchait du mauvais côté… 😨 Deux paroles peuvent tout changer. "
              "Partage à quelqu'un qui en a besoin.", ["#balance", "#dhikr", "#akhira"], [
                  yanis("Frère, c'est quoi cette balance géante ?!", "balance_mal", "shocked", tag="C'EST QUOI ÇA ?"),
                  bilal("C'est la balance du Jour du Jugement. Allah dit : quiconque fait le poids d'un atome de "
                        "bien le verra, et quiconque fait le poids d'un atome de mal le verra.", "balance_mal",
                        stamp="UN ATOME"),
                  yanis("Elle penche du mauvais côté… j'ai rien fait de lourd.", "balance_mal", "sad"),
                  bilal("Écoute. Deux paroles, légères sur la langue, lourdes dans la balance : Subhanallahi wa "
                        "bihamdihi, Subhanallahil adhim.", "balance_mal", stamp="SUBHANALLAH"),
                  yanis("C'est tout ? Juste ça ?", "balance_mal", "shocked"),
                  bilal("Et le Prophète, paix et salut sur lui, a dit : rien n'est plus lourd dans la balance que le "
                        "bon comportement.", "balance_mal", stamp="BON COMPORTEMENT"),
                  yanis("Et moi qui m'énerve contre ma mère… qui parle mal aux gens…", "balance_mal", "sad"),
                  bilal("Alors commence maintenant. Chaque bonne parole, chaque sourire, chaque patience… ça pèse.",
                        "balance_bien", stamp="ÇA PÈSE"),
                  yanis("Attends… elle bouge ! Elle penche du bon côté !", "balance_bien", "smile"),
                  bilal("Réveille-toi, Yanis. Ta balance se remplit chaque jour.", "balance_bien", stamp=None,
                        shake=True),
                  reveil("C'était un rêve… Subhanallahi wa bihamdihi. Subhanallahil adhim."),
              ]),
    situation("sr04-le-soleil", "Le soleil du Jugement", "Le soleil au-dessus de nos têtes…",
              "Le soleil à un mile au-dessus de nos têtes… et seulement 7 personnes à l'ombre 😨 Tu veux en faire "
              "partie ? Partage à quelqu'un qui en a besoin.", ["#jourdujugement", "#akhira", "#jeunesse"], [
                  yanis("Frère, il fait trop chaud ! Le soleil est juste au-dessus de nous !", "soleil", "shocked",
                        tag="TROP CHAUD"),
                  bilal("Le Jour du Jugement, le soleil sera rapproché des gens, à la distance d'un mile. Et chacun "
                        "sera dans la sueur selon ses actes.", "soleil", stamp="1 MILE", expr="sad"),
                  yanis("Il y a de l'ombre nulle part ?!", "soleil", "shocked"),
                  bilal("Ce jour-là, il n'y aura qu'une seule ombre : celle qu'Allah donne. Et sept personnes y "
                        "seront abritées.", "soleil", stamp="7 PERSONNES"),
                  yanis("C'est qui ?! Vite, dis-moi !", "soleil", "shocked"),
                  bilal("Un dirigeant juste. Un jeune qui a grandi dans l'adoration d'Allah. Un homme dont le cœur "
                        "est attaché aux mosquées.", "soleil", stamp="1, 2, 3"),
                  yanis("Et les autres ?!", "soleil", "shocked"),
                  bilal("Deux personnes qui s'aiment pour Allah. Un homme qui refuse la tentation par crainte "
                        "d'Allah. Celui qui donne en cachette. Et celui qui se souvient d'Allah, seul, et ses yeux "
                        "pleurent.", "soleil", stamp="4, 5, 6, 7"),
                  yanis("Moi je suis jeune… je peux encore être de ceux-là ?", "soleil", "sad"),
                  bilal("Réveille-toi, Yanis. Ta jeunesse, c'est maintenant.", "soleil", stamp=None, shake=True),
                  reveil("C'était un rêve… Allez, Fajr à la mosquée. Je veux être à l'ombre ce jour-là."),
              ]),
]
