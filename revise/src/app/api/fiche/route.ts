import { requestSchema, shuffleQuiz } from "@/lib/fiche";
import { writeFiche } from "@/server/ai";
import { clientIp, consume, refund } from "@/server/limits";
import { sharingEnabled } from "@/server/quizzes";
import { signFiche } from "@/server/sign";

export const maxDuration = 120;

/** Crée une fiche + quiz à partir d'un cours. Rien n'est enregistré. */
export async function POST(req: Request) {
  const parsed = requestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Demande invalide." }, { status: 400 });
  if (!process.env.GROQ_API_KEY)
    return Response.json({ error: "Service momentanément indisponible." }, { status: 503 });
  const ip = clientIp(req);
  const limit = consume(ip);
  if (!limit.ok) return Response.json({ error: limit.reason }, { status: 429 });
  const fiche = await writeFiche(parsed.data);
  if (!fiche) {
    console.warn("[revise] fiche non créée après 2 essais");
    refund(ip);
    return Response.json({ error: "La fiche n'a pas pu être créée. Réessayez dans un instant." }, { status: 503 });
  }
  const shuffled = shuffleQuiz(fiche, Date.now());
  // Signature : permet de partager ce quiz plus tard sans pouvoir le modifier.
  return Response.json(
    { fiche: shuffled, sig: signFiche(JSON.stringify(shuffled)), partage: sharingEnabled() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
