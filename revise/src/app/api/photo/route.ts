import { clientIp } from "@/server/limits";
import { allow } from "@/server/rate";

export const maxDuration = 120;

const MAX_IMAGES = 4;
const MAX_LEN = 4_000_000; // taille maximale d'une image encodée (limite de l'IA)
let day = "";
let visionModel: string | null = null;

/** Modèles de Groq capables de lire des images : on interroge la liste de votre compte (les noms changent souvent). */
async function visionCandidates(key: string): Promise<string[]> {
  const preferred = [process.env.GROQ_VISION_MODEL, visionModel].filter(Boolean) as string[];
  try {
    const res = await fetch("https://api.groq.com/openai/v1/models", {
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(10_000),
    });
    const data = (await res.json()) as { data?: { id: string; active?: boolean }[] };
    const ids = (data.data ?? []).filter((m) => m.active !== false).map((m) => m.id);
    const vision = ids.filter((id) => /vision|scout|maverick|vl\b|llava|pixtral|gemma-3|qwen.*vl/i.test(id));
    // Les plus récents d'abord (Llama 4), puis les autres.
    vision.sort((a, b) => Number(/llama-4/i.test(b)) - Number(/llama-4/i.test(a)));
    return [...new Set([...preferred, ...vision])];
  } catch (error) {
    console.error("[revise] liste des modèles Groq indisponible", error);
    return preferred;
  }
}
let totalToday = 0;

/** Lit le texte de photos de cours (même manuscrit) avec l'IA de vision gratuite de Groq. Rien n'est conservé. */
export async function POST(req: Request) {
  const key = process.env.GROQ_API_KEY;
  if (!key) return Response.json({ error: "Service momentanément indisponible." }, { status: 503 });
  if (!allow(clientIp(req), "photo", Number(process.env.PHOTO_PER_IP_DAILY || 10), 86_400))
    return Response.json({ error: "Limite de photos atteinte pour aujourd'hui." }, { status: 429 });
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) [day, totalToday] = [today, 0];
  if (totalToday >= Number(process.env.PHOTO_DAILY_CAP || 300))
    return Response.json({ error: "Beaucoup de demandes aujourd'hui : revenez demain ou collez le texte." }, { status: 429 });

  const body = (await req.json().catch(() => null)) as { images?: unknown } | null;
  const images = Array.isArray(body?.images) ? body!.images : [];
  if (
    images.length === 0 ||
    images.length > MAX_IMAGES ||
    !images.every((i) => typeof i === "string" && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(i) && i.length <= MAX_LEN)
  )
    return Response.json({ error: `Envoyez de 1 à ${MAX_IMAGES} photos (JPEG, PNG ou WebP).` }, { status: 400 });
  totalToday++;

  try {
    const models = await visionCandidates(key);
    if (models.length === 0) {
      console.error("[revise] aucun modèle de lecture d'image disponible sur ce compte Groq");
      return Response.json({ error: "La lecture des photos est momentanément indisponible. Collez le texte ou importez un fichier." }, { status: 503 });
    }
    let res: Response | null = null;
    for (const model of models.slice(0, 4)) {
      res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          temperature: 0,
          max_tokens: 4000,
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: "Ces photos sont les pages d'un cours d'élève (imprimé ou manuscrit). Recopie fidèlement tout le texte du cours, dans l'ordre des pages, en français, sans rien ajouter, résumer ni commenter. Garde les titres et les listes. Si un mot est illisible, écris [illisible]. Si une photo ne contient pas de texte de cours, écris seulement : AUCUN TEXTE.",
                },
                ...(images as string[]).map((url) => ({ type: "image_url", image_url: { url } })),
              ],
            },
          ],
        }),
        signal: AbortSignal.timeout(90_000),
      });
      if (res.ok) {
        if (visionModel !== model) console.info("[revise] modèle de lecture d'image utilisé :", model);
        visionModel = model;
        break;
      }
      const detail = (await res.text()).slice(0, 300);
      console.error("[revise] lecture photo HTTP", res.status, model, detail);
      if (visionModel === model) visionModel = null;
      // Modèle absent ou ne prenant pas les images : on essaie le suivant ; autre erreur : on arrête.
      if (!(res.status === 404 || res.status === 400)) break;
    }
    if (!res || !res.ok)
      return Response.json({ error: "La photo n'a pas pu être lue. Réessayez ou collez le texte." }, { status: 503 });
    const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const text = (data.choices?.[0]?.message?.content ?? "").trim();
    if (!text || /^AUCUN TEXTE\.?$/i.test(text))
      return Response.json({ error: "Aucun texte de cours trouvé sur la photo. Prenez-la de plus près, bien à plat et éclairée." }, { status: 422 });
    return Response.json({ text }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[revise] lecture photo en échec", error);
    return Response.json({ error: "La photo n'a pas pu être lue. Réessayez ou collez le texte." }, { status: 503 });
  }
}
