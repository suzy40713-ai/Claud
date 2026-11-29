import { attemptSchema, QUIZ_ID } from "@/lib/share";
import { clientIp } from "@/server/limits";
import { allow } from "@/server/rate";
import { leaderboard, submitAttempt } from "@/server/quizzes";

/** Envoie ses réponses : note calculée par le serveur, correction et classement en retour. */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!QUIZ_ID.test(id)) return Response.json({ error: "Quiz introuvable." }, { status: 404 });
  if (!allow(clientIp(req), "attempt", 30, 3600))
    return Response.json({ error: "Trop de tentatives : réessayez plus tard." }, { status: 429 });
  const p = attemptSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return Response.json({ error: p.error.issues[0]?.message ?? "Réponses invalides." }, { status: 400 });
  const r = await submitAttempt(id, p.data.pseudo, p.data.answers);
  if (!r) return Response.json({ error: "Ce quiz a expiré ou n'existe pas." }, { status: 404 });
  return Response.json({ ...r, ...(await leaderboard(id)) }, { headers: { "Cache-Control": "no-store" } });
}
