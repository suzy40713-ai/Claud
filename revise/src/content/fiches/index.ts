import { shuffleQuiz } from "@/lib/fiche";
import { ANGLAIS, METHODO, PHILO, SES } from "./autres";
import { FRANCAIS2 } from "./francais2";
import { GEO2, HISTOIRE2 } from "./histgeo2";
import { HISTOIRE } from "./histoire";
import { FRANCAIS, GEO_EMC } from "./lettres";
import { MATHS2 } from "./maths2";
import { MATHS, PHYSIQUE } from "./sciences";
import { PHYSIQUE2, SVT2 } from "./sciences2";
import { SVT } from "./svt";
import { CLASSES, MATIERES, indicesClasses, type Classe, type FichePublique, type Matiere } from "./types";

export { CLASSES, MATIERES, type Classe, type FichePublique, type Matiere };

export const FICHES: FichePublique[] = [
  ...MATHS,
  ...MATHS2,
  ...FRANCAIS,
  ...FRANCAIS2,
  ...HISTOIRE,
  ...HISTOIRE2,
  ...GEO_EMC,
  ...GEO2,
  ...PHYSIQUE,
  ...PHYSIQUE2,
  ...SVT,
  ...SVT2,
  ...ANGLAIS,
  ...SES,
  ...PHILO,
  ...METHODO,
];

export const getFiche = (slug: string) => FICHES.find((f) => f.slug === slug);
export const fichesParMatiere = (m: Matiere) => FICHES.filter((f) => f.matiere === m);
export const fichesProches = (f: FichePublique, n = 4) => FICHES.filter((x) => x.matiere === f.matiere && x.slug !== f.slug).slice(0, n);

export const getClasse = (slug: string) => CLASSES.find((c) => c.slug === slug);
export const classesDeFiche = (f: FichePublique) => indicesClasses(f.niveau).map((i) => CLASSES[i]);
export const fichesParClasse = (c: Classe) => FICHES.filter((f) => classesDeFiche(f).some((x) => x.id === c.id));

/** Fiches utiles pour un examen : brevet (programme de 3e), bac (première et terminale). */
export function fichesExamen(examen: "brevet" | "bac") {
  const ids: string[] = examen === "brevet" ? ["3e"] : ["1re", "Terminale"];
  return FICHES.filter((f) => classesDeFiche(f).some((c) => ids.includes(c.id)));
}

/** Regroupe une liste de fiches par matière, dans l'ordre de MATIERES. */
export function parMatiere(list: FichePublique[]) {
  return MATIERES.map((m) => ({ matiere: m, fiches: list.filter((f) => f.matiere === m) })).filter((g) => g.fiches.length);
}

export function quizMelange(f: FichePublique) {
  let seed = 7;
  for (const c of f.slug) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
  return shuffleQuiz(f, seed).quiz;
}
