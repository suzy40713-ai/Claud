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
