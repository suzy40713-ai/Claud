import type { Fiche } from "@/lib/fiche";

/** Fiche publique rédigée et relue, publiée comme page à part entière (référencement). */
export type FichePublique = Fiche & {
  slug: string;
  matiere: Matiere;
  niveau: string;
  /** Description courte pour Google (150 caractères environ). */
  description: string;
};

export const MATIERES = ["SVT", "Histoire", "Géographie et EMC", "Physique-chimie", "Mathématiques", "Français"] as const;
export type Matiere = (typeof MATIERES)[number];

export const Q = (question: string, choix: [string, string, string, string], reponse: number, explication: string) => ({
  question,
  choix,
  reponse,
  explication,
});
