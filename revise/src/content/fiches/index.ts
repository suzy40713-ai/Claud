import { shuffleQuiz } from "@/lib/fiche";
import { HISTOIRE } from "./histoire";
import { FRANCAIS, GEO_EMC } from "./lettres";
import { MATHS, PHYSIQUE } from "./sciences";
import { SVT } from "./svt";
import { MATIERES, type FichePublique, type Matiere } from "./types";

export { MATIERES, type FichePublique, type Matiere };

export const FICHES: FichePublique[] = [...SVT, ...HISTOIRE, ...GEO_EMC, ...PHYSIQUE, ...MATHS, ...FRANCAIS];

export const getFiche = (slug: string) => FICHES.find((f) => f.slug === slug);

export const fichesParMatiere = (m: Matiere) => FICHES.filter((f) => f.matiere === m);

/** Autres fiches de la même matière (maillage interne). */
export const fichesProches = (f: FichePublique, n = 4) => FICHES.filter((x) => x.matiere === f.matiere && x.slug !== f.slug).slice(0, n);

/** Quiz avec les choix mélangés de façon stable (la bonne réponse change de place d'une question à l'autre). */
export function quizMelange(f: FichePublique) {
  let seed = 7;
  for (const c of f.slug) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
  return shuffleQuiz(f, seed).quiz;
}
