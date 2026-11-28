import "server-only";

/**
 * Limites en mémoire (une seule instance sur l'offre gratuite) : par adresse IP et au total par jour,
 * pour rester dans le quota gratuit de l'IA. Remises à zéro chaque jour (UTC).
 */
const perIp = new Map<string, number>();
let total = 0;
let day = "";

function today(now: Date) {
  return now.toISOString().slice(0, 10);
}

export function consume(ip: string, now = new Date(), opts = { perIp: Number(process.env.PER_IP_DAILY || 8), total: Number(process.env.DAILY_CAP || 400) }) {
  const d = today(now);
  if (d !== day) {
    day = d;
    perIp.clear();
    total = 0;
  }
  if (total >= opts.total) return { ok: false as const, reason: "Beaucoup de demandes aujourd'hui : revenez demain." };
  const used = perIp.get(ip) ?? 0;
  if (used >= opts.perIp) return { ok: false as const, reason: `Limite de ${opts.perIp} fiches par jour atteinte : revenez demain.` };
  perIp.set(ip, used + 1);
  total++;
  return { ok: true as const };
}

/** Rend une demande comptée si la génération échoue. */
export function refund(ip: string) {
  const used = perIp.get(ip);
  if (used) perIp.set(ip, used - 1);
  if (total > 0) total--;
}

export function clientIp(req: Request) {
  const h = req.headers;
  return (
    h.get("true-client-ip") ||
    h.get("cf-connecting-ip") ||
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "inconnue"
  );
}
