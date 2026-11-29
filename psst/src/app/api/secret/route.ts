import { secretSchema } from "@/lib/rules";
import { allow, clientIp } from "@/server/limits";
import { saveSecret } from "@/server/store";

/** Enregistre un message déjà chiffré par le navigateur. */
export async function POST(req: Request) {
  if (!allow(clientIp(req), "secret", 30, 3600))
    return Response.json({ error: "Trop de messages créés : réessayez dans une heure." }, { status: 429 });
  const p = secretSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return Response.json({ error: "Message invalide ou trop long." }, { status: 400 });
  const id = await saveSecret(p.data.ciphertext, p.data.iv, p.data.ttl);
  return Response.json({ id });
}
