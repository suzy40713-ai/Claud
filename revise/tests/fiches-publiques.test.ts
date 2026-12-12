import { describe, expect, it } from "vitest";
import { CLASSES, FICHES, MATIERES, classesDeFiche, fichesExamen, fichesParClasse, quizMelange } from "@/content/fiches";
import { checkFiche, ficheSchema } from "@/lib/fiche";

describe("fiches publiques", () => {
  it("compte au moins 70 fiches aux adresses uniques et lisibles", () => {
    expect(FICHES.length).toBeGreaterThanOrEqual(70);
    expect(new Set(FICHES.map((f) => f.slug)).size).toBe(FICHES.length);
    for (const f of FICHES) expect(f.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it.each(FICHES.map((f) => [f.slug, f] as const))("%s est bien formée", (_, f) => {
    expect(ficheSchema.safeParse(f).success).toBe(true);
    expect(checkFiche(f)).toBeNull();
    expect(f.quiz).toHaveLength(10);
    expect(MATIERES).toContain(f.matiere);
    expect(f.description.length).toBeGreaterThan(80);
    expect(f.description.length).toBeLessThanOrEqual(170);
    for (const q of f.quiz) expect(q.choix[q.reponse]).toBeTruthy();
    expect(classesDeFiche(f).length).toBeGreaterThan(0);
  });

  it("propose des fiches pour chaque classe, le brevet et le bac", () => {
    for (const c of CLASSES) expect(fichesParClasse(c).length).toBeGreaterThanOrEqual(10);
    expect(fichesExamen("brevet").map((f) => f.slug)).toContain("oral-du-brevet");
    expect(fichesExamen("bac").map((f) => f.slug)).toContain("grand-oral");
    expect(fichesExamen("bac").map((f) => f.slug)).not.toContain("nutrition-des-plantes");
  });

  it("ne met pas toujours la bonne réponse au même endroit", () => {
    const pos = FICHES.flatMap((f) => quizMelange(f).map((q) => q.reponse));
    FICHES.forEach((f) => quizMelange(f).forEach((q, i) => expect(q.choix[q.reponse]).toBe(f.quiz[i].choix[f.quiz[i].reponse])));
    for (const k of [0, 1, 2, 3]) expect(pos.filter((p) => p === k).length).toBeGreaterThan(10);
  });
});
