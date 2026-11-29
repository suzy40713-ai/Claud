import { describe, expect, it, vi } from "vitest";
import { checkFiche, requestSchema, score, shuffleQuiz, type Fiche } from "@/lib/fiche";

const fiche: Fiche = {
  titre: "La Révolution française",
  resume: ["1789 : prise de la Bastille.", "Abolition des privilèges le 4 août.", "Déclaration des droits de l'homme."],
  notions: [
    { terme: "Tiers état", definition: "Ceux qui ne sont ni nobles ni membres du clergé." },
    { terme: "Bastille", definition: "Prison royale prise le 14 juillet 1789." },
  ],
  quiz: Array.from({ length: 10 }, (_, i) => ({
    question: `Question ${i + 1} ?`,
    choix: [`bonne ${i}`, `faux a ${i}`, `faux b ${i}`, `faux c ${i}`],
    reponse: 0,
    explication: "D'après le cours.",
  })),
};

describe("fiche", () => {
  it("valide la demande", () => {
    expect(requestSchema.safeParse({ cours: "court" }).success).toBe(false);
    expect(requestSchema.parse({ cours: "x".repeat(400) }).niveau).toBe("lycee");
    expect(requestSchema.safeParse({ cours: "x".repeat(13_000) }).success).toBe(false);
  });

  it("contrôle la qualité", () => {
    expect(checkFiche(fiche)).toBeNull();
    expect(checkFiche({ ...fiche, quiz: fiche.quiz.slice(0, 5) })).toMatch(/questions/);
    expect(checkFiche({ ...fiche, quiz: fiche.quiz.map((q) => ({ ...q, reponse: 4 })) })).toMatch(/hors limites/);
    expect(checkFiche({ ...fiche, quiz: fiche.quiz.map((q) => ({ ...q, choix: ["a", "a", "b", "c"] })) })).toMatch(/double/);
    expect(checkFiche({ ...fiche, quiz: fiche.quiz.map((q) => ({ ...q, choix: q.choix.slice(0, 3) })) })).toMatch(/mal formée/);
  });

  it("mélange les choix sans perdre la bonne réponse", () => {
    const s = shuffleQuiz(fiche, 12345);
    s.quiz.forEach((q, i) => expect(q.choix[q.reponse]).toBe(`bonne ${i}`));
    expect(new Set(s.quiz.map((q) => q.reponse)).size).toBeGreaterThan(1);
  });

  it("calcule la note sur 20", () => {
    const answers = fiche.quiz.map((_, i) => (i < 7 ? 0 : 1));
    expect(score(fiche, answers)).toEqual({ bonnes: 7, total: 10, note20: 14 });
    expect(score(fiche, fiche.quiz.map(() => null)).note20).toBe(0);
  });
});

describe("limites", () => {
  it("bloque au-delà du quota par IP et rend en cas d'échec", async () => {
    vi.resetModules();
    const { consume, refund } = await import("@/server/limits");
    const now = new Date("2026-11-28T10:00:00Z");
    const o = { perIp: 2, total: 3 };
    expect(consume("1.1.1.1", now, o).ok).toBe(true);
    expect(consume("1.1.1.1", now, o).ok).toBe(true);
    expect(consume("1.1.1.1", now, o).ok).toBe(false);
    refund("1.1.1.1");
    expect(consume("1.1.1.1", now, o).ok).toBe(true);
    expect(consume("2.2.2.2", now, o).ok).toBe(true); // 3e demande du jour
    expect(consume("3.3.3.3", now, o).ok).toBe(false); // plafond total atteint
    expect(consume("3.3.3.3", new Date("2026-11-29T10:00:00Z"), o).ok).toBe(true); // nouveau jour
  });
});

describe("écriture par l'IA", () => {
  it("réessaie si la réponse est invalide puis renvoie une fiche valide", async () => {
    vi.stubEnv("GROQ_API_KEY", "cle-de-test-1234567890");
    const { writeFiche } = await import("@/server/ai");
    const replies = ["pas du json", JSON.stringify(fiche)];
    const fake = (async () =>
      new Response(JSON.stringify({ choices: [{ message: { content: replies.shift() } }] }))) as unknown as typeof fetch;
    const r = await writeFiche({ cours: "x".repeat(400), niveau: "lycee" }, fake);
    expect(r?.titre).toBe("La Révolution française");
    vi.unstubAllEnvs();
  });
});

describe("partage", () => {
  it("cache les réponses dans la version publique et valide le pseudo", async () => {
    const { publicQuiz, attemptSchema, sur20 } = await import("@/lib/share");
    const pub = publicQuiz(fiche);
    expect(JSON.stringify(pub)).not.toContain("explication");
    expect(JSON.stringify(pub)).not.toContain("reponse");
    expect(pub.questions).toHaveLength(10);
    expect(attemptSchema.safeParse({ pseudo: "Léa B.", answers: [0, 1, null] }).success).toBe(true);
    expect(attemptSchema.safeParse({ pseudo: "<script>", answers: [] }).success).toBe(false);
    expect(attemptSchema.safeParse({ pseudo: "Lé", answers: [5] }).success).toBe(false);
    expect(sur20(7, 10)).toBe(14);
  });

  it("signe les fiches : toute modification est refusée", async () => {
    vi.stubEnv("REVISE_SECRET", "secret-de-test-1234567890");
    const { signFiche, verifyFiche } = await import("@/server/sign");
    const json = JSON.stringify(fiche);
    const sig = signFiche(json);
    expect(verifyFiche(json, sig)).toBe(true);
    expect(verifyFiche(json.replace("Révolution", "Restauration"), sig)).toBe(false);
    expect(verifyFiche(json, "faux")).toBe(false);
    vi.unstubAllEnvs();
  });
});

describe("tolérance du format de l'IA", () => {
  it("accepte les réponses en lettre, en texte ou numérotées de 1 à 4", async () => {
    const { normalizeFiche, ficheSchema, checkFiche } = await import("@/lib/fiche");
    const lettres = { ...fiche, quiz: fiche.quiz.map((q) => ({ ...q, reponse: "B" })) };
    const n1 = ficheSchema.parse(normalizeFiche(lettres));
    expect(n1.quiz.every((q) => q.reponse === 1)).toBe(true);
    const unAQuatre = { ...fiche, quiz: fiche.quiz.map((q, i) => ({ ...q, reponse: (i % 4) + 1 })) };
    const n2 = ficheSchema.parse(normalizeFiche(unAQuatre));
    expect(n2.quiz.map((q) => q.reponse).slice(0, 4)).toEqual([0, 1, 2, 3]);
    const texte = { ...fiche, quiz: fiche.quiz.map((q) => ({ ...q, reponse: q.choix[2] })) };
    expect(ficheSchema.parse(normalizeFiche(texte)).quiz[0].reponse).toBe(2);
    expect(checkFiche(ficheSchema.parse(normalizeFiche(fiche)))).toBeNull();
  });
});
