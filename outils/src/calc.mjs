// Calculs des outils (fonctions pures, utilisées par les pages et par les tests).

export const round = (x, d = 2) => Math.round((x + Number.EPSILON) * 10 ** d) / 10 ** d;

/** Taux de cotisations salariales moyens (estimation courante en France). */
export const STATUTS = { "non-cadre": 0.22, cadre: 0.25, "fonction-publique": 0.15 };

/** Salaire brut → net (avant et après prélèvement à la source). */
export function brutNet(brut, statut = "non-cadre", tauxImpot = 0) {
  const taux = STATUTS[statut] ?? STATUTS["non-cadre"];
  const net = brut * (1 - taux);
  return { net: round(net), netApresImpot: round(net * (1 - tauxImpot / 100)), cotisations: round(brut - net) };
}

/** Salaire net → brut (inverse de l'estimation). */
export function netBrut(net, statut = "non-cadre") {
  const taux = STATUTS[statut] ?? STATUTS["non-cadre"];
  return round(net / (1 - taux));
}

const DAY = 86_400_000;
const utc = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};

/** Nombre de jours entre deux dates (AAAA-MM-JJ), et jours ouvrés (lundi-vendredi). */
export function joursEntre(debut, fin, inclureFin = false) {
  let a = utc(debut), b = utc(fin);
  const signe = b < a ? -1 : 1;
  if (b < a) [a, b] = [b, a];
  const jours = Math.round((b - a) / DAY) + (inclureFin ? 1 : 0);
  let ouvres = 0;
  for (let t = a; t < b + (inclureFin ? DAY : 0); t += DAY) {
    const wd = new Date(t).getUTCDay();
    if (wd !== 0 && wd !== 6) ouvres++;
  }
  return { jours: jours * signe, semaines: Math.floor(jours / 7), resteJours: jours % 7, ouvres };
}

/** Âge exact à une date donnée. */
export function age(naissance, ref) {
  const [y1, m1, d1] = naissance.split("-").map(Number);
  const [y2, m2, d2] = ref.split("-").map(Number);
  let ans = y2 - y1, mois = m2 - m1, jours = d2 - d1;
  if (jours < 0) {
    mois--;
    jours += new Date(Date.UTC(y2, m2 - 1, 0)).getUTCDate();
  }
  if (mois < 0) {
    ans--;
    mois += 12;
  }
  const totalJours = Math.round((utc(ref) - utc(naissance)) / DAY);
  let prochain = Date.UTC(y2, m1 - 1, d1);
  if (prochain <= utc(ref)) prochain = Date.UTC(y2 + 1, m1 - 1, d1);
  return { ans, mois, jours, totalJours, joursAvantAnniversaire: Math.round((prochain - utc(ref)) / DAY) };
}

export const pourcentageDe = (p, x) => round((p / 100) * x, 4);
export const quelPourcentage = (a, b) => (b === 0 ? NaN : round((a / b) * 100, 4));
export const evolution = (depart, arrivee) => (depart === 0 ? NaN : round(((arrivee - depart) / depart) * 100, 4));

/** TVA : à partir du HT ou du TTC. */
export function tva(montant, taux, depuis = "ht") {
  const ht = depuis === "ht" ? montant : montant / (1 + taux / 100);
  const ttc = depuis === "ht" ? montant * (1 + taux / 100) : montant;
  return { ht: round(ht), ttc: round(ttc), tva: round(ttc - ht) };
}

/** Règle de trois : a → b, donc c → ? */
export const regleDeTrois = (a, b, c) => (a === 0 ? NaN : round((b * c) / a, 4));

/** Prix après remise(s) successives (en %). */
export function remise(prix, ...pourcentages) {
  let p = prix;
  for (const r of pourcentages) if (r) p *= 1 - r / 100;
  return { prixFinal: round(p), economie: round(prix - p), remiseTotale: prix ? round((1 - p / prix) * 100, 2) : 0 };
}

/** Mensualité d'un prêt à taux fixe (taux annuel en %, durée en mois). */
export function mensualite(capital, tauxAnnuel, mois) {
  const r = tauxAnnuel / 100 / 12;
  const m = r === 0 ? capital / mois : (capital * r) / (1 - Math.pow(1 + r, -mois));
  return { mensualite: round(m), coutTotal: round(m * mois), interets: round(m * mois - capital) };
}

/** Épargne avec intérêts composés (versement mensuel, capitalisation mensuelle). */
export function interetsComposes(initial, mensuel, tauxAnnuel, annees) {
  const r = tauxAnnuel / 100 / 12;
  let solde = initial;
  for (let i = 0; i < annees * 12; i++) solde = solde * (1 + r) + mensuel;
  const verse = initial + mensuel * annees * 12;
  return { final: round(solde), verse: round(verse), interets: round(solde - verse) };
}

/** IMC (OMS) et catégorie. */
export function imc(poidsKg, tailleCm) {
  const m = tailleCm / 100;
  const v = poidsKg / (m * m);
  const cat = v < 18.5 ? "Insuffisance pondérale" : v < 25 ? "Corpulence normale" : v < 30 ? "Surpoids" : "Obésité";
  return { imc: round(v, 1), categorie: cat };
}

/** Durée entre deux heures (HH:MM), passage de minuit pris en compte. */
export function dureeHeures(debut, fin, pauseMin = 0) {
  const [h1, m1] = debut.split(":").map(Number);
  const [h2, m2] = fin.split(":").map(Number);
  let min = h2 * 60 + m2 - (h1 * 60 + m1);
  if (min < 0) min += 24 * 60;
  min = Math.max(0, min - pauseMin);
  return { heures: Math.floor(min / 60), minutes: min % 60, decimal: round(min / 60, 2) };
}

/** Statistiques d'un texte. */
export function compterTexte(t) {
  const mots = (t.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? []).length;
  const phrases = (t.match(/[^.!?…]+[.!?…]+/g) ?? []).length || (t.trim() ? 1 : 0);
  return {
    mots,
    caracteres: [...t].length,
    sansEspaces: [...t.replace(/\s/g, "")].length,
    phrases,
    paragraphes: t.split(/\n\s*\n/).filter((p) => p.trim()).length,
    lectureMin: Math.max(mots ? 1 : 0, Math.round(mots / 230)),
  };
}

/** Mot de passe aléatoire (random : fonction qui renvoie des entiers aléatoires sûrs). */
export function motDePasse(longueur, o, random) {
  const sets = [];
  if (o.minuscules) sets.push("abcdefghijkmnopqrstuvwxyz");
  if (o.majuscules) sets.push("ABCDEFGHJKLMNPQRSTUVWXYZ");
  if (o.chiffres) sets.push("23456789");
  if (o.symboles) sets.push("!@#$%&*?-_=+");
  if (!sets.length) return "";
  const all = sets.join("");
  const chars = sets.map((s) => s[random(s.length)]);
  while (chars.length < longueur) chars.push(all[random(all.length)]);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.slice(0, longueur).join("");
}

/** Tirage au sort de n éléments sans remise. */
export function tirage(liste, n, random) {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, Math.max(0, Math.min(n, a.length)));
}
