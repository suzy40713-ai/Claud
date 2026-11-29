import "server-only";
import { z } from "zod";
import { checkFiche, ficheSchema, normalizeFiche, prompt, SYSTEM, type Fiche, type FicheRequest } from "@/lib/fiche";

function extractJson(text: string) {
  const a = text.indexOf("{");
  const b = text.lastIndexOf("}");
  if (a < 0 || b <= a) return null;
  try {
    return JSON.parse(text.slice(a, b + 1));
  } catch {
    return null;
  }
}

/** Fiche écrite par l'IA gratuite (Groq). Deux essais ; null si aucune fiche valide. */
export async function writeFiche(r: FicheRequest, fetchImpl: typeof fetch = fetch): Promise<Fiche | null> {
  const key = process.env.GROQ_API_KEY;
  if (!key) return null;
  const model = process.env.GROQ_MODEL || "openai/gpt-oss-120b";
  const system = `${SYSTEM}

Réponds UNIQUEMENT avec un objet JSON valide qui respecte ce schéma :
${JSON.stringify(z.toJSONSchema(ficheSchema))}`;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetchImpl("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: system },
            { role: "user", content: prompt(r) },
          ],
          max_tokens: 9000,
          temperature: 0.3,
          response_format: { type: "json_object" },
          ...(model.includes("gpt-oss") ? { reasoning_effort: "low" } : {}),
        }),
        signal: AbortSignal.timeout(60_000),
      });
      if (!res.ok) throw new Error(`Groq HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
      const data = (await res.json()) as { choices?: Array<{ message?: { content?: string }; finish_reason?: string }> };
      const choice = data.choices?.[0];
      if (choice?.finish_reason === "length") {
        console.warn("[revise] réponse de l'IA coupée (trop longue)");
        continue;
      }
      const json = extractJson(choice?.message?.content ?? "");
      if (!json) {
        console.warn("[revise] réponse de l'IA sans JSON lisible :", (choice?.message?.content ?? "").slice(0, 200));
        continue;
      }
      const parsed = ficheSchema.safeParse(normalizeFiche(json));
      if (!parsed.success) {
        console.warn("[revise] réponse hors format :", JSON.stringify(parsed.error.issues.slice(0, 3)));
        continue;
      }
      const problem = checkFiche(parsed.data);
      if (!problem) return parsed.data;
      console.warn("[revise] fiche refusée :", problem);
    } catch (error) {
      console.error("[revise] Groq en échec", error);
    }
  }
  return null;
}
