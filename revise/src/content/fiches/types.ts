import type { Fiche } from "@/lib/fiche";

/** Fiche publique rédigée et relue, publiée comme page à part entière (référencement). */
export type FichePublique = Fiche & {
  slug: string;
  matiere: Matiere;
  /** Classes concernées : « 3e », « 4e - 2de », « 1re - Terminale », « Collège », « Lycée », « Collège - Lycée »… */
  niveau: string;
  /** Description courte pour Google (150 caractères environ). */
  description: string;
};

export const MATIERES = [
  "Mathématiques",
  "Français",
  "Histoire",
  "Géographie et EMC",
  "Physique-chimie",
  "SVT",
  "Anglais",
  "SES",
  "Philosophie",
  "Méthodologie",
] as const;
export type Matiere = (typeof MATIERES)[number];

export const CLASSES = [
  { id: "6e", slug: "6e", nom: "6e" },
  { id: "5e", slug: "5e", nom: "5e" },
  { id: "4e", slug: "4e", nom: "4e" },
  { id: "3e", slug: "3e", nom: "3e" },
  { id: "2de", slug: "seconde", nom: "Seconde" },
  { id: "1re", slug: "premiere", nom: "Première" },
  { id: "Terminale", slug: "terminale", nom: "Terminale" },
] as const;
export type Classe = (typeof CLASSES)[number];

const ETAPES: Record<string, [number, number]> = { "Collège": [0, 3], "Lycée": [4, 6] };

/** Indices des classes couvertes par un niveau (« 4e - 2de » → 4e, 3e, 2de). */
export function indicesClasses(niveau: string): number[] {
  const bornes = niveau.split(" - ").map((p) => {
    const t = p.trim();
    if (ETAPES[t]) return ETAPES[t];
    const i = CLASSES.findIndex((c) => c.id === t);
    if (i < 0) throw new Error(`Niveau inconnu : ${niveau}`);
    return [i, i] as [number, number];
  });
  const debut = Math.min(...bornes.map((b) => b[0]));
  const fin = Math.max(...bornes.map((b) => b[1]));
  return Array.from({ length: fin - debut + 1 }, (_, k) => debut + k);
}

export const Q = (question: string, choix: [string, string, string, string], reponse: number, explication: string) => ({
  question,
  choix,
  reponse,
  explication,
});
