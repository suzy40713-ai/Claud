"use client";

import { useState } from "react";
import { COURS_MAX, COURS_MIN, NIVEAU_LABELS, NIVEAUX, score, type Fiche } from "@/lib/fiche";
import { REWARDED_UNIT, watchRewardedAd } from "./ad-gate";

export function Studio() {
  const [cours, setCours] = useState("");
  const [niveau, setNiveau] = useState<(typeof NIVEAUX)[number]>("lycee");
  const [state, setState] = useState<"idle" | "ad" | "loading">("idle");
  const [error, setError] = useState<string | null>(null);
  const [fiche, setFiche] = useState<Fiche | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [corrige, setCorrige] = useState(false);

  async function create() {
    setError(null);
    if (cours.trim().length < COURS_MIN) return setError(`Collez un cours d'au moins ${COURS_MIN} caractères.`);
    setState("ad");
    const ok = await watchRewardedAd();
    if (!ok) {
      setState("idle");
      return setError("Regardez l'annonce jusqu'au bout pour débloquer votre fiche.");
    }
    setState("loading");
    try {
      const res = await fetch("/api/fiche", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cours, niveau }),
      });
      const data = (await res.json().catch(() => ({}))) as { fiche?: Fiche; error?: string };
      if (!res.ok || !data.fiche) return setError(data.error ?? "Erreur inattendue, réessayez.");
      setFiche(data.fiche);
      setAnswers(data.fiche.quiz.map(() => null));
      setCorrige(false);
      setTimeout(() => document.getElementById("fiche")?.scrollIntoView({ behavior: "smooth" }), 50);
    } finally {
      setState("idle");
    }
  }

  const s = fiche ? score(fiche, answers) : null;

  return (
    <div>
      <section className="card p-5 no-print" id="outil">
        <label htmlFor="cours" className="font-bold">Collez votre cours</label>
        <textarea
          id="cours"
          value={cours}
          onChange={(e) => setCours(e.target.value)}
          rows={10}
          maxLength={COURS_MAX}
          className="input mt-2"
          placeholder="Copiez ici le texte de votre leçon (cours, chapitre de manuel, notes)…"
        />
        <div className="mt-1 flex justify-between text-xs muted">
          <span>Minimum {COURS_MIN} caractères. Rien n&apos;est enregistré.</span>
          <span>{cours.length.toLocaleString("fr-FR")} / {COURS_MAX.toLocaleString("fr-FR")}</span>
        </div>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <label className="grid gap-1 text-sm">
            <span className="font-bold">Niveau</span>
            <select className="input" value={niveau} onChange={(e) => setNiveau(e.target.value as typeof niveau)}>
              {NIVEAUX.map((n) => <option key={n} value={n}>{NIVEAU_LABELS[n]}</option>)}
            </select>
          </label>
          <button className="btn" onClick={create} disabled={state !== "idle"} data-testid="creer">
            {state === "ad" ? "Chargement de l'annonce…" : state === "loading" ? "Création de la fiche… (≈ 15 s)" : REWARDED_UNIT ? "▶ Regarder une courte pub et créer ma fiche" : "Créer ma fiche et mon quiz"}
          </button>
        </div>
        {error ? <p className="mt-3 rounded-lg bg-red-50 p-3 text-red-800" role="alert">{error}</p> : null}
      </section>

      {fiche ? (
        <section id="fiche" className="mt-8" data-testid="fiche">
          <div className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-2xl font-black">{fiche.titre}</h2>
              <button className="btn btn-ghost no-print" onClick={() => window.print()}>Imprimer / PDF</button>
            </div>
            <h3 className="mt-4 font-bold">L&apos;essentiel</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5">{fiche.resume.map((r, i) => <li key={i}>{r}</li>)}</ul>
            <h3 className="mt-5 font-bold">Notions clés</h3>
            <dl className="mt-2 grid gap-2">
              {fiche.notions.map((n, i) => (
                <div key={i}><dt className="font-semibold">{n.terme}</dt><dd className="muted">{n.definition}</dd></div>
              ))}
            </dl>
            <p className="mt-4 text-xs muted">Fiche créée par une IA à partir de votre cours : relisez-la et vérifiez avec votre professeur en cas de doute.</p>
          </div>

          <div className="card mt-6 p-5" data-testid="quiz">
            <h2 className="text-2xl font-black">Quiz : 10 questions</h2>
            <ol className="mt-4 grid gap-5">
              {fiche.quiz.map((q, i) => (
                <li key={i}>
                  <p className="font-semibold">{i + 1}. {q.question}</p>
                  <div className="mt-2 grid gap-2">
                    {q.choix.map((c, j) => {
                      const chosen = answers[i] === j;
                      const good = corrige && j === q.reponse;
                      const bad = corrige && chosen && j !== q.reponse;
                      return (
                        <button
                          key={j}
                          type="button"
                          disabled={corrige}
                          onClick={() => setAnswers((a) => a.map((x, k) => (k === i ? j : x)))}
                          className={`choice ${chosen ? "chosen" : ""} ${good ? "good" : ""} ${bad ? "bad" : ""}`}
                        >
                          {c}
                        </button>
                      );
                    })}
                  </div>
                  {corrige ? <p className="mt-1 text-sm muted">💡 {q.explication}</p> : null}
                </li>
              ))}
            </ol>
            {!corrige ? (
              <button className="btn mt-6 no-print" onClick={() => setCorrige(true)} data-testid="corriger">
                Voir ma note
              </button>
            ) : s ? (
              <div className="mt-6 rounded-xl bg-indigo-50 p-4" data-testid="note">
                <p className="text-3xl font-black">{s.note20} / 20</p>
                <p className="muted">{s.bonnes} bonnes réponses sur {s.total}.</p>
                <button className="btn btn-ghost mt-3 no-print" onClick={() => { setAnswers(fiche.quiz.map(() => null)); setCorrige(false); }}>
                  Recommencer le quiz
                </button>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}
    </div>
  );
}
