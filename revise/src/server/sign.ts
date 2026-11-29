import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/**
 * Signature des fiches générées par le serveur : seul un quiz réellement créé par Révise Malin
 * peut être partagé (impossible d'héberger un texte arbitraire via le partage).
 */
function secret() {
  const s = process.env.REVISE_SECRET || process.env.GROQ_API_KEY || "";
  return createHash("sha256").update(`revise-malin:${s}`).digest();
}

export function signFiche(json: string) {
  return createHmac("sha256", secret()).update(json).digest("base64url");
}

export function verifyFiche(json: string, sig: string) {
  const a = Buffer.from(signFiche(json));
  const b = Buffer.from(sig);
  return a.length === b.length && timingSafeEqual(a, b);
}
