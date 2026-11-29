import { SECRET_ID } from "@/lib/rules";
import { allow, clientIp } from "@/server/limits";
import { openSecret } from "@/server/store";

/** Ouvre le message (lecture unique) : il est supprimé immédiatement. */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!allow(clientIp(req), "open", 60, 600))
    return Response.json({ error: "Trop de tentatives : réessayez plus tard." }, { status: 429 });
  if (!SECRET_ID.test(id)) return Response.json({ error: "Lien invalide." }, { status: 404 });
  const row = await openSecret(id);
  if (!row) return Response.json({ error: "Ce message a déjà été lu ou a expiré." }, { status: 404 });
  return Response.json(row, { headers: { "Cache-Control": "no-store" } });
}
