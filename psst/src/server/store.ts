import "server-only";
import { randomBytes, randomInt } from "node:crypto";
import { CLIP_TTL_MIN, newCode, TTLS } from "@/lib/rules";
import { sql } from "./db";

async function purge() {
  const db = sql();
  await db`delete from psst_secret where expires_at < now()`;
  await db`delete from psst_clip where expires_at < now()`;
}

/** Enregistre un message chiffré (le serveur n'a jamais la clé). */
export async function saveSecret(ciphertext: string, iv: string, ttl: keyof typeof TTLS) {
  await purge();
  const id = randomBytes(16).toString("base64url");
  await sql()`insert into psst_secret (id, ciphertext, iv, expires_at)
    values (${id}, ${ciphertext}, ${iv}, now() + ${`${TTLS[ttl]} seconds`}::interval)`;
  return id;
}

/** Existe-t-il encore (sans l'ouvrir) ? */
export async function secretExists(id: string) {
  const [row] = await sql()`select 1 from psst_secret where id = ${id} and expires_at > now()`;
  return Boolean(row);
}

/** Lecture unique : le message est supprimé dans la même requête. */
export async function openSecret(id: string) {
  const [row] = await sql()<{ ciphertext: string; iv: string }[]>`
    delete from psst_secret where id = ${id} and expires_at > now() returning ciphertext, iv`;
  return row ?? null;
}

/** Dépose un texte et renvoie un code à 6 chiffres libre. */
export async function saveClip(body: string) {
  await purge();
  for (let i = 0; i < 10; i++) {
    const code = newCode((n) => randomInt(n));
    const rows = await sql()`insert into psst_clip (code, body, expires_at)
      values (${code}, ${body}, now() + ${`${CLIP_TTL_MIN} minutes`}::interval)
      on conflict (code) do nothing returning code`;
    if (rows.length) return code;
  }
  throw new Error("Aucun code libre");
}

/** Récupère et supprime le texte. */
export async function takeClip(code: string) {
  const [row] = await sql()<{ body: string }[]>`
    delete from psst_clip where code = ${code} and expires_at > now() returning body`;
  return row?.body ?? null;
}
