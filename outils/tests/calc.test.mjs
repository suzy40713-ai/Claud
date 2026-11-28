import { test } from "node:test";
import assert from "node:assert/strict";
import * as c from "../src/calc.mjs";

test("salaire brut/net", () => {
  assert.deepEqual(c.brutNet(2000, "non-cadre"), { net: 1560, netApresImpot: 1560, cotisations: 440 });
  assert.equal(c.brutNet(3000, "cadre", 10).netApresImpot, 2025);
  assert.equal(c.netBrut(1560, "non-cadre"), 2000);
});

test("jours entre deux dates", () => {
  assert.equal(c.joursEntre("2026-01-01", "2026-12-31").jours, 364);
  assert.equal(c.joursEntre("2026-01-01", "2026-12-31", true).jours, 365);
  assert.equal(c.joursEntre("2026-11-23", "2026-11-30").ouvres, 5); // lundi → lundi suivant
  assert.equal(c.joursEntre("2026-03-28", "2026-03-30").jours, 2); // passage à l'heure d'été
  assert.equal(c.joursEntre("2026-12-31", "2026-01-01").jours, -364);
});

test("âge exact", () => {
  const a = c.age("2000-02-29", "2026-11-28");
  assert.equal(a.ans, 26);
  assert.equal(a.mois, 8);
  assert.equal(c.age("1990-11-28", "2026-11-28").ans, 36);
  assert.equal(c.age("1990-11-29", "2026-11-28").joursAvantAnniversaire, 1);
});

test("pourcentages, TVA, règle de trois, remise", () => {
  assert.equal(c.pourcentageDe(20, 150), 30);
  assert.equal(c.quelPourcentage(30, 150), 20);
  assert.equal(c.evolution(80, 100), 25);
  assert.deepEqual(c.tva(100, 20, "ht"), { ht: 100, ttc: 120, tva: 20 });
  assert.deepEqual(c.tva(120, 20, "ttc"), { ht: 100, ttc: 120, tva: 20 });
  assert.equal(c.regleDeTrois(4, 10, 6), 15);
  assert.deepEqual(c.remise(100, 50, 20), { prixFinal: 40, economie: 60, remiseTotale: 60 });
});

test("prêt et épargne", () => {
  const p = c.mensualite(100000, 3, 240);
  assert.equal(p.mensualite, 554.6);
  assert.equal(c.mensualite(1200, 0, 12).mensualite, 100);
  assert.equal(c.interetsComposes(1000, 0, 12, 1).final, 1126.83);
});

test("IMC, heures, texte", () => {
  assert.deepEqual(c.imc(70, 175), { imc: 22.9, categorie: "Corpulence normale" });
  assert.deepEqual(c.dureeHeures("22:30", "06:15", 15), { heures: 7, minutes: 30, decimal: 7.5 });
  const t = c.compterTexte("Bonjour à tous. C'est l'été !\n\nDeuxième paragraphe.");
  assert.equal(t.mots, 7);
  assert.equal(t.phrases, 3);
  assert.equal(t.paragraphes, 2);
});

test("mot de passe et tirage", () => {
  let s = 0;
  const rnd = (n) => (s = (s * 7 + 3) % 9973) % n;
  const mdp = c.motDePasse(16, { minuscules: true, majuscules: true, chiffres: true, symboles: true }, rnd);
  assert.equal(mdp.length, 16);
  assert.match(mdp, /[a-z]/);
  assert.match(mdp, /[A-Z]/);
  assert.match(mdp, /[0-9]/);
  assert.match(mdp, /[!@#$%&*?\-_=+]/);
  assert.equal(c.motDePasse(10, {}, rnd), "");
  const t = c.tirage(["a", "b", "c", "d"], 2, rnd);
  assert.equal(t.length, 2);
  assert.equal(new Set(t).size, 2);
});
