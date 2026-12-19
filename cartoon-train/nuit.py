# -*- coding: utf-8 -*-
"""« Juste 5 minutes » : rappel sur la prière, d'après le découpage en 6 plans de l'utilisateur.
Nuit bleu-violet, lumière orange, narrateur grave (ElevenLabs « Pierre ») : build/story-h/<slug>/NN.wav."""
import math

import engine
from engine import SCENES, rect, path, line, ellipse, text_el, f
from story import B
from sketches import P, SKIN
from rappel import YANIS

MERE = P(skin=SKIN[2], hair=("hijab", "#6a3d9a"), top=("dress", "#241b33"), bottom=("skirt", "#241b33"),
         shoes="#1b1b1b", R=110)


def circle(x, y, r, fill, stroke="#1b1b1b", sw=6, extra=""):  # comme engine.circle, mais accepte une opacité
    return ellipse(x, y, r, r, fill, stroke=stroke, sw=sw, extra=extra)


NIGHT, FLOOR, ORANGE = "#1b1e3a", "#2a2347", "#ffb35c"
SLEEP = dict(x=540, expr="neutral", mouth=0.0, pose="down", pose_amt=1.0, tilt=0, blink=1.0, look=(0, 0))


def sleeper(t, covered=False):
    """Yanis couché : le personnage debout pivoté de -90° (tête sur l'oreiller à droite), couverture par-dessus."""
    g = ('<g transform="translate(250 1425) scale(0.72) rotate(90) translate(-540 -1690)">%s</g>'
         % engine.person(YANIS, dict(SLEEP), t))
    breath = 4 * math.sin(t * 1.6)
    x1 = 880 if covered else 760
    blanket = path("M 300 %s Q 540 %s %s %s L %s 1575 L 300 1575 Z" % (
        f(1400 - breath), f(1330 - breath), f(x1), f(1390 - breath), f(x1)), fill="#3d4f8f", sw=6)
    return ("" if covered else g) + blanket


class Chambre(engine.Scene):
    mode = "alarme"

    def phone(self, t, on):
        s = [rect(930, 1395, 90, 26, "#111", rx=8, sw=4)]
        if on:
            s.append(rect(925, 1300, 100, 95, "#bcd7ff", rx=14, sw=5,
                          extra='opacity="%.2f"' % (0.75 + 0.25 * abs(math.sin(t * 6)))))
            s.append(text_el(975, 1365, "05:47", 30, "#1b1e3a"))
            for k in range(3):  # ondes de la sonnerie
                r = 70 + ((t * 90 + k * 40) % 120)
                s.append(circle(975, 1345, r, "none", stroke="#bcd7ff", sw=4,
                                extra='opacity="%.2f"' % max(0, 1 - (r - 70) / 120)))
        return "".join(s)

    def back(self, t):
        dawn = self.mode == "aube"
        s = [rect(-800, 0, 2700, 1600, "#5b3a29" if dawn else NIGHT, stroke="none", sw=0),
             rect(-800, 1600, 2700, 400, "#6b4a35" if dawn else FLOOR, stroke="none", sw=0),
             line(-800, 1600, 1900, 1600, sw=6)]
        # fenêtre + rideaux
        s.append(rect(380, 360, 320, 440, "#ffd58a" if dawn else "#2c3f7a", sw=8))
        if not dawn:
            s.append(circle(610, 470, 48, "#e8eeff", stroke="none", sw=0))
            s.append(path("M 380 360 L 700 800 L 560 800 L 380 560 Z", fill="#8fa8ff", stroke="none", sw=0,
                          extra='opacity="0.12"'))
        s.append(line(540, 360, 540, 800, sw=6) + line(380, 580, 700, 580, sw=6))
        for sx in (350, 730):
            s.append(rect(sx - 45, 330, 90, 520, "#4b2a6b", rx=20, sw=6))
        # porte (ouverte = coin de lumière orange)
        if self.mode == "mere":
            s.append(rect(30, 880, 300, 720, ORANGE, sw=8))
            s.append(path("M 30 1600 L 330 1600 L 620 1920 L -200 1920 Z", fill=ORANGE, stroke="none", sw=0,
                          extra='opacity="0.35"'))
        else:
            s.append(rect(30, 880, 300, 720, "#3a2f5c" if not dawn else "#8a5a3c", sw=8))
            s.append(circle(290, 1250, 14, "#c9b37e", sw=4))
        # lit + table de nuit
        s.append(rect(320, 1380, 600, 220, "#4a3b6b" if not dawn else "#7a5a8b", rx=20, sw=6))
        s.append(rect(300, 1300, 40, 300, "#33284d", rx=10, sw=5) + rect(900, 1260, 40, 340, "#33284d", rx=10, sw=5))
        s.append(ellipse(800, 1360, 95, 40, "#d9dcf2", sw=5))
        s.append(rect(940, 1420, 130, 180, "#3a2f5c", rx=10, sw=6))
        if self.mode != "dort":
            s.append(self.phone(t, self.mode in ("alarme", "aube")))
        else:  # le téléphone a glissé par terre, écran qui s'éteint
            s.append(rect(700, 1700, 110, 40, "#111", rx=8, sw=4, extra='transform="rotate(-12 755 1720)"'))
        if self.mode in ("alarme", "dort"):
            s.append(sleeper(t))
        elif self.mode == "mere":
            s.append(sleeper(t, covered=True))
        # tapis de prière : roulé dans le coin, ou déroulé à l'aube
        if dawn:
            s.append(path("M 330 1660 L 750 1660 L 800 1780 L 280 1780 Z", fill="#1b7f4b", sw=6))
            s.append(path("M 360 1675 L 720 1675 L 760 1765 L 320 1765 Z", fill="none", stroke="#ffd166", sw=4))
            s.append(rect(-800, 0, 2700, 2000, "#ffcf70", stroke="none", sw=0, extra='opacity="0.12"'))
        else:
            s.append(rect(60, 1700, 210, 60, "#1b7f4b", rx=30, sw=6) + ellipse(265, 1730, 16, 30, "#14603a", sw=4))
        return "".join(s)


class Temps(engine.Scene):
    """Accéléré : la fenêtre passe du jour à la nuit, les pages du calendrier s'envolent, le tapis prend la poussière."""

    def back(self, t):
        day = 0.5 + 0.5 * math.sin(t * 3.0)
        sky = "#%02x%02x%02x" % (int(44 + day * 180), int(63 + day * 150), int(122 + day * 110))
        s = [rect(-800, -400, 2700, 2000, NIGHT, stroke="none", sw=0), rect(-800, 1600, 2700, 400, FLOOR, stroke="none", sw=0),
             line(-800, 1600, 1900, 1600, sw=6), rect(380, 360, 320, 440, sky, sw=8),
             circle(540 + 120 * math.cos(t * 3.0), 600 - 170 * math.sin(t * 3.0), 40, "#ffd166" if day > 0.5 else "#e8eeff",
                    stroke="none", sw=0),
             line(540, 360, 540, 800, sw=6), line(380, 580, 700, 580, sw=6)]
        # calendrier : une page tombe toutes les 0,5 s
        s.append(rect(640, 950, 300, 340, "#f1ead9", rx=12, sw=6) + rect(640, 950, 300, 70, "#c1121f", rx=12, sw=6))
        n = int(t * 2)
        s.append(text_el(790, 1200, str(n % 28 + 1), 120, "#1b1e3a"))
        u = (t * 2) % 1
        s.append('<g transform="translate(%s %s) rotate(%s 790 1150)" opacity="%.2f">' % (
            f(u * 380), f(-u * 520), f(u * 140), 1 - u))
        s.append(rect(640, 1020, 300, 270, "#ffffff", rx=8, sw=5) + text_el(790, 1200, str((n + 27) % 28 + 1), 120, "#1b1e3a"))
        s.append("</g>")
        # tapis roulé qui se couvre de poussière
        s.append(rect(160, 1700, 300, 80, "#1b7f4b", rx=40, sw=6) + ellipse(455, 1740, 22, 40, "#14603a", sw=4))
        dust = min(1.0, (t % 7) / 6)
        s.append(rect(160, 1700, 300, 80, "#9a9aa8", rx=40, stroke="none", sw=0, extra='opacity="%.2f"' % (0.6 * dust)))
        for k in range(14):
            s.append(circle(180 + k * 21, 1695 - (k * 37 % 20), 4, "#b8b8c8", stroke="none", sw=0,
                            extra='opacity="%.2f"' % dust))
        return "".join(s)


class Vide(engine.Scene):
    """Néant sombre, brume froide au sol, une lumière lointaine qui s'éloigne."""

    def back(self, t):
        s = [rect(-800, -200, 2700, 2400, "#0b0a18", stroke="none", sw=0)]
        k = 0.5 + 0.5 * math.cos(t * 0.6)
        s.append(circle(540, 520, 60 + 60 * k, "#fff3c4", stroke="none", sw=0, extra='opacity="%.2f"' % (0.25 + 0.5 * k)))
        s.append(circle(540, 520, 20 + 25 * k, "#ffffff", stroke="none", sw=0, extra='opacity="%.2f"' % (0.4 + 0.5 * k)))
        return "".join(s)

    def seat_back(self, t):  # brume froide autour des pieds
        return "".join(ellipse(540 + 400 * math.sin(t * 0.3 + k) - 200 + k * 90, 1720 + 25 * (k % 3), 330, 60, "#8a93c9",
                           stroke="none", sw=0, extra='opacity="0.18"') for k in range(6))


def chambre(mode):
    return type("Chambre_" + mode, (Chambre,), dict(mode=mode))


for _m in ("alarme", "mere", "dort", "aube"):
    SCENES["chambre_" + _m] = chambre(_m)
SCENES["temps"], SCENES["vide"] = Temps, Vide

N = dict(talk=-1)  # narrateur : aucune bouche ne bouge
STORIES = [dict(
    slug="nu01-juste-5-minutes", title="Juste 5 minutes", hero=YANIS, hook_text="Juste 5 minutes…", caption_y=1390,
    caps="keywords", no_title=True, out="videos-rappel", cta_title="Partage ce rappel",
    voice=("eleven-pierre", None, 1.0, 0.0),
    caption="« Juste 5 minutes »… jusqu'au jour où il n'y a plus eu de minutes 💔 Lève-toi pour le Fajr. "
            "Partage à quelqu'un qui en a besoin.",
    hashtags=["#rappel", "#islam", "#fajr", "#priere", "#rappelislam", "#muslim", "#pourtoi"],
    beats=[
        B("Chaque matin, son réveil sonnait. Et chaque matin... il l'éteignait.", "chambre_alarme", [],
          (690, 1350, 1.35), **N),
        B("Sa mère venait le réveiller. Il répondait toujours : juste cinq minutes.", "chambre_mere",
          [(MERE, 180, dict(expr="sad", look=(1, 0.1)))], (540, 1250, 1.0), **N),
        B("Les jours sont devenus des mois. Les mois, des années.", "temps", [], (540, 1150, 0.95), **N),
        B("Une nuit, il s'est endormi comme d'habitude. Mais cette fois... il ne s'est pas réveillé.", "chambre_dort",
          [], (650, 1400, 1.2), dark=0.45, **N),
        B("On lui a demandé : où était ta prière ? Et il n'avait rien à répondre.", "vide",
          [(YANIS, 540, dict(expr="shocked", look=(0, -0.8), pose="up"))], (540, 1150, 1.0), shake=True, **N),
        B("Toi, tu as encore le temps. Demain, ce réveil va sonner. Lève-toi.", "chambre_aube",
          [(YANIS, 540, dict(expr="smile", look="CAM"))], (540, 1250, 1.0), cta=True, **N),
    ])]

# sous-titres calés sur les temps des mots ElevenLabs (voir audio-elevenlabs/nuit/nu01_wt.json)
import json as _json, os as _os
_WT = _json.load(open(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "audio-elevenlabs/nuit/nu01_wt.json")))
for _i, _b in enumerate(STORIES[0]["beats"]):
    _b["fx"]["wt"] = _WT[str(_i)]
