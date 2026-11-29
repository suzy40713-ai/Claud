/**
 * Fiche de révision et quiz générés à partir d'un cours. Logique pure : format, contrôle, consigne, score.
 */
import { z } from "zod";

export const NIVEAUX = ["college", "lycee", "superieur"] as const;
export const NIVEAU_LABELS: Record<(typeof NIVEAUX)[number], string> = {
  college: "Collège",
  lycee: "Lycée",
  superieur: "Études supérieures",
};

export const COURS_MIN = 300;
export const COURS_MAX = 12_000;

export const requestSchema = z.object({
  cours: z
    .string()
    .trim()
    .min(COURS_MIN, `Collez un cours d'au moins ${COURS_MIN} caractères.`)
    .max(COURS_MAX, `Le cours est trop long (maximum ${COURS_MAX.toLocaleString("fr-FR")} caractères) : découpez-le en parties.`),
  niveau: z.enum(NIVEAUX).default("lycee"),
});
export type FicheRequest = z.infer<typeof requestSchema>;

export const ficheSchema = z.object({
  titre: z.string().describe("Titre court du chapitre."),
  resume: z.array(z.string()).describe("5 à 8 points essentiels, une phrase chacun."),
  notions: z
    .array(z.object({ terme: z.string(), definition: z.string().describe("Définition en une ou deux phrases.") }))
    .describe("4 à 10 notions ou dates clés du cours."),
  quiz: z
    .array(
      z.object({
        question: z.string(),
        choix: z.array(z.string()).describe("Exactement 4 réponses possibles."),
        reponse: z.number().int().describe("Indice (0 à 3) de la bonne réponse dans choix."),
        explication: z.string().describe("Pourquoi c'est la bonne réponse, d'après le cours, en une phrase."),
      }),
    )
    .describe("Exactement 10 questions."),
});
export type Fiche = z.infer<typeof ficheSchema>;

/** Contrôle qualité : null si la fiche est utilisable, sinon la raison. */
export function checkFiche(f: Fiche): string | null {
  if (!f.titre.trim()) return "titre manquant";
  if (f.resume.length < 3 || f.resume.length > 12) return "résumé de longueur inadaptée";
  if (f.notions.length < 2) return "pas assez de notions";
  if (f.quiz.length < 8 || f.quiz.length > 12) return "nombre de questions inadapté";
  for (const q of f.quiz) {
    if (!q.question.trim() || q.choix.length !== 4) return "question mal formée";
    if (!Number.isInteger(q.reponse) || q.reponse < 0 || q.reponse > 3) return "réponse hors limites";
    if (new Set(q.choix.map((c) => c.trim().toLowerCase())).size !== 4) return "choix en double";
  }
  return null;
}

/** Mélange déterministe des choix (évite que la bonne réponse soit toujours au même endroit). */
export function shuffleQuiz(f: Fiche, seed: number): Fiche {
  let s = seed >>> 0 || 1;
  const rnd = (n: number) => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s % n;
  };
  return {
    ...f,
    quiz: f.quiz.map((q) => {
      const order = [0, 1, 2, 3];
      for (let i = 3; i > 0; i--) {
        const j = rnd(i + 1);
        [order[i], order[j]] = [order[j], order[i]];
      }
      return { ...q, choix: order.map((i) => q.choix[i]), reponse: order.indexOf(q.reponse) };
    }),
  };
}

export function score(f: Fiche, answers: (number | null)[]) {
  const bonnes = f.quiz.reduce((n, q, i) => n + (answers[i] === q.reponse ? 1 : 0), 0);
  return { bonnes, total: f.quiz.length, note20: Math.round((bonnes / f.quiz.length) * 20 * 10) / 10 };
}

export const SYSTEM = `Tu es un professeur qui prépare des fiches de révision claires en français.
Règles strictes :
- Utilise UNIQUEMENT les informations du cours fourni. N'ajoute aucun fait, date ou chiffre absent du cours.
- Si le cours est incomplet, reste fidèle à ce qui est écrit, sans inventer.
- Le quiz vérifie la compréhension du cours : une seule bonne réponse par question, des mauvaises réponses plausibles mais clairement fausses d'après le cours.
- Adapte le vocabulaire au niveau indiqué. Phrases courtes et précises.`;

export function prompt(r: FicheRequest) {
  return `Niveau : ${NIVEAU_LABELS[r.niveau]}.
Crée une fiche de révision (titre, résumé en points, notions clés) et un quiz de 10 questions à choix multiples à partir de ce cours :
"""
${r.cours}
"""`;
}

/**
 * Rend la réponse de l'IA plus tolérante avant validation : bonne réponse donnée en lettre (« B »),
 * en texte (« 2 ») ou en numéro 1 à 4, ou égale au texte d'un des choix.
 */
export function normalizeFiche(raw: unknown): unknown {
  if (!raw || typeof raw !== "object") return raw;
  const f = raw as Record<string, unknown>;
  if (!Array.isArray(f.quiz)) return raw;
  const quiz = f.quiz.map((q) => {
    if (!q || typeof q !== "object") return q;
    const item = { ...(q as Record<string, unknown>) };
    const choix = Array.isArray(item.choix) ? item.choix.map((c) => String(c).trim()) : item.choix;
    item.choix = choix;
    let r = item.reponse ?? item.bonne_reponse ?? item.answer;
    if (typeof r === "string") {
      const t = r.trim();
      if (/^[A-Da-d]$/.test(t)) r = t.toUpperCase().charCodeAt(0) - 65;
      else if (/^\d+$/.test(t)) r = Number(t);
      else if (Array.isArray(choix)) r = choix.findIndex((c) => c.toLowerCase() === t.toLowerCase());
    }
    item.reponse = r;
    if (typeof item.explication !== "string") item.explication = "";
    return item;
  });
  // Numérotation 1 à 4 au lieu de 0 à 3 : aucune réponse à 0 et au moins une à 4.
  const reps = quiz.map((q) => (q as { reponse?: unknown }).reponse);
  if (reps.every((r) => typeof r === "number") && !reps.includes(0) && reps.includes(4)) {
    quiz.forEach((q) => ((q as { reponse: number }).reponse -= 1));
  }
  return { ...f, quiz };
}
