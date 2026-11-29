import { codeSchema } from "@/lib/rules";
import { allow, clientIp } from "@/server/limits";
import { takeClip } from "@/server/store";

/** Récupère un texte par son code. Limité pour empêcher de deviner les codes. */
export async function POST(req: Request) {
  if (!allow(clientIp(req), "take", 15, 600))
    return Response.json({ error: "Trop de tentatives : patientez 10 minutes." }, { status: 429 });
  const p = codeSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return Response.json({ error: p.error.issues[0]?.message ?? "Code invalide." }, { status: 400 });
  const text = await takeClip(p.data.code);
  if (text === null) return Response.json({ error: "Code inconnu, déjà utilisé ou expiré." }, { status: 404 });
  return Response.json({ text }, { headers: { "Cache-Control": "no-store" } });
}
