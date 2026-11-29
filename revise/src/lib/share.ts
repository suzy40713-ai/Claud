/** Partage d'un quiz à une classe : règles pures (pseudo, réponses, classement). */
import { z } from "zod";
import type { Fiche } from "./fiche";

export const QUIZ_TTL_DAYS = 90;
export const QUIZ_ID = /^[A-Za-z0-9_-]{10}$/;

export const attemptSchema = z.object({
  pseudo: z
    .string()
    .trim()
    .min(2, "Pseudo : au moins 2 caractères.")
    .max(20, "Pseudo : 20 caractères maximum.")
    .regex(/^[\p{L}\p{N} ._'-]+$/u, "Pseudo : lettres, chiffres, espaces et . _ ' - uniquement."),
  answers: z.array(z.number().int().min(0).max(3).nullable()).max(12),
});

/** Version publique du quiz : sans les bonnes réponses ni les explications (pas de triche). */
export function publicQuiz(f: Fiche) {
  return { titre: f.titre, questions: f.quiz.map((q) => ({ question: q.question, choix: q.choix })) };
}
export type PublicQuiz = ReturnType<typeof publicQuiz>;

export type Rang = { pseudo: string; bonnes: number; total: number };

/** Note sur 20 arrondie au dixième. */
export const sur20 = (bonnes: number, total: number) => (total ? Math.round((bonnes / total) * 200) / 10 : 0);
