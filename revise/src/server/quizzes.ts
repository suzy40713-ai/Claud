import "server-only";
import { randomBytes } from "node:crypto";
import { score, type Fiche } from "@/lib/fiche";
import { QUIZ_TTL_DAYS, type Rang } from "@/lib/share";
import { sql } from "./db";

export const sharingEnabled = () => Boolean(process.env.DATABASE_URL);

export async function createQuiz(fiche: Fiche) {
  await sql()`delete from rev_quiz where expires_at < now()`;
  const id = randomBytes(8).toString("base64url").slice(0, 10);
  await sql()`insert into rev_quiz (id, fiche, expires_at)
    values (${id}, ${sql().json(fiche)}, now() + ${`${QUIZ_TTL_DAYS} days`}::interval)`;
  return id;
}

export async function getQuiz(id: string): Promise<Fiche | null> {
  const [row] = await sql()<{ fiche: Fiche }[]>`select fiche from rev_quiz where id = ${id} and expires_at > now()`;
  return row?.fiche ?? null;
}

/** Corrige côté serveur et enregistre le résultat ; renvoie la correction complète. */
export async function submitAttempt(id: string, pseudo: string, answers: (number | null)[]) {
  const fiche = await getQuiz(id);
  if (!fiche) return null;
  const s = score(fiche, fiche.quiz.map((_, i) => answers[i] ?? null));
  await sql()`insert into rev_attempt (quiz_id, pseudo, bonnes, total) values (${id}, ${pseudo}, ${s.bonnes}, ${s.total})`;
  return { fiche, ...s };
}

export async function leaderboard(id: string): Promise<{ rangs: Rang[]; participants: number }> {
  const db = sql();
  const rangs = await db<Rang[]>`select pseudo, bonnes, total from rev_attempt where quiz_id = ${id}
    order by bonnes desc, created_at asc limit 30`;
  const [{ n }] = await db<{ n: number }[]>`select count(*)::int as n from rev_attempt where quiz_id = ${id}`;
  return { rangs: [...rangs], participants: n };
}
