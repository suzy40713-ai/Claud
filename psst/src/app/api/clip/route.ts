import { clipSchema } from "@/lib/rules";
import { allow, clientIp } from "@/server/limits";
import { saveClip } from "@/server/store";

export async function POST(req: Request) {
  if (!allow(clientIp(req), "clip", 40, 3600))
    return Response.json({ error: "Trop d'envois : réessayez dans une heure." }, { status: 429 });
  const p = clipSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return Response.json({ error: "Texte vide ou trop long." }, { status: 400 });
  return Response.json({ code: await saveClip(p.data.text) });
}
