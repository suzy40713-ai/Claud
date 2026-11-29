import { z } from "zod";

export const SECRET_MAX = 10_000; // caractères avant chiffrement
export const CLIP_MAX = 20_000;
export const CLIP_TTL_MIN = 10;

export const TTLS = { "1h": 3600, "24h": 86_400, "7j": 604_800 } as const;
export const TTL_LABELS: Record<keyof typeof TTLS, string> = { "1h": "1 heure", "24h": "24 heures", "7j": "7 jours" };

const b64u = z.string().regex(/^[A-Za-z0-9_-]+$/);

export const secretSchema = z.object({
  // Le chiffré base64 d'un texte de SECRET_MAX caractères (jusqu'à 4 octets UTF-8 chacun) + 16 octets d'authentification.
  ciphertext: b64u.min(16).max(Math.ceil(((SECRET_MAX * 4 + 16) * 4) / 3)),
  iv: b64u.length(16),
  ttl: z.enum(Object.keys(TTLS) as [keyof typeof TTLS, ...(keyof typeof TTLS)[]]).default("24h"),
});

export const clipSchema = z.object({ text: z.string().min(1).max(CLIP_MAX) });
export const codeSchema = z.object({ code: z.string().regex(/^\d{6}$/, "Le code fait 6 chiffres.") });

export const SECRET_ID = /^[A-Za-z0-9_-]{22}$/;

/** Code à 6 chiffres (random : entier aléatoire sûr dans [0, n[). */
export function newCode(random: (n: number) => number) {
  return String(random(1_000_000)).padStart(6, "0");
}
