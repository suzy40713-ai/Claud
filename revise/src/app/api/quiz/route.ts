import { checkFiche, ficheSchema } from "@/lib/fiche";
import { allow } from "@/server/rate";
import { clientIp } from "@/server/limits";
import { createQuiz, sharingEnabled } from "@/server/quizzes";
import { verifyFiche } from "@/server/sign";

/** Partage d'un quiz : seule une fiche signée par le serveur est acceptée. */
export async function POST(req: Request) {
  if (!sharingEnabled()) return Response.json({ error: "Le partage n'est pas encore disponible." }, { status: 503 });
  if (!allow(clientIp(req), "share", 20, 86_400))
    return Response.json({ error: "Trop de quiz partagés aujourd'hui." }, { status: 429 });
  const body = (await req.json().catch(() => null)) as { fiche?: unknown; sig?: unknown } | null;
  if (!body || typeof body.sig !== "string") return Response.json({ error: "Demande invalide." }, { status: 400 });
  const json = JSON.stringify(body.fiche);
  if (!verifyFiche(json, body.sig)) return Response.json({ error: "Quiz non reconnu." }, { status: 400 });
  const parsed = ficheSchema.safeParse(body.fiche);
  if (!parsed.success || checkFiche(parsed.data)) return Response.json({ error: "Quiz invalide." }, { status: 400 });
  return Response.json({ id: await createQuiz(parsed.data) });
}
