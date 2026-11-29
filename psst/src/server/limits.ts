import "server-only";

/** Limites en mémoire par adresse IP et par action, sur une fenêtre glissante simple. */
const hits = new Map<string, number[]>();

export function allow(ip: string, action: string, max: number, windowSec: number, now = Date.now()) {
  const k = `${action}:${ip}`;
  const list = (hits.get(k) ?? []).filter((t) => now - t < windowSec * 1000);
  if (list.length >= max) {
    hits.set(k, list);
    return false;
  }
  list.push(now);
  hits.set(k, list);
  if (hits.size > 50_000) hits.clear(); // garde-fou mémoire
  return true;
}

export function clientIp(req: Request) {
  const h = req.headers;
  return h.get("true-client-ip") || h.get("cf-connecting-ip") || h.get("x-forwarded-for")?.split(",")[0]?.trim() || "inconnue";
}
