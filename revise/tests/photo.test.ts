import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const img = "data:image/jpeg;base64,AAAA";
const req = (images: unknown) =>
  new Request("http://x/api/photo", { method: "POST", body: JSON.stringify({ images }), headers: { "x-forwarded-for": `1.2.3.${Math.random()}` } });

describe("lecture de photo", () => {
  it("découvre un modèle de vision disponible quand le premier n'existe plus", async () => {
    vi.stubEnv("GROQ_API_KEY", "cle-de-test-1234567890");
    vi.stubEnv("GROQ_VISION_MODEL", "ancien-modele");
    const calls: string[] = [];
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
      if (url.endsWith("/models"))
        return new Response(JSON.stringify({ data: [{ id: "llama-3.3-70b-versatile" }, { id: "meta-llama/llama-4-maverick-17b-128e-instruct" }] }));
      const model = JSON.parse(String(init?.body)).model;
      calls.push(model);
      if (model === "ancien-modele") return new Response('{"error":{"code":"model_not_found"}}', { status: 404 });
      return new Response(JSON.stringify({ choices: [{ message: { content: "La cellule est l'unité du vivant." } }] }));
    });
    const { POST } = await import("@/app/api/photo/route");
    const res = await POST(req([img]));
    expect(res.status).toBe(200);
    expect((await res.json()).text).toContain("cellule");
    expect(calls).toEqual(["ancien-modele", "meta-llama/llama-4-maverick-17b-128e-instruct"]);
  });

  it("refuse les envois invalides", async () => {
    vi.stubEnv("GROQ_API_KEY", "cle-de-test-1234567890");
    const { POST } = await import("@/app/api/photo/route");
    expect((await POST(req(["javascript:alert(1)"]))).status).toBe(400);
    expect((await POST(req(Array(5).fill(img)))).status).toBe(400);
  });
});
