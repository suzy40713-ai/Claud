"use client";

import { useEffect, useState } from "react";
import type { Fiche } from "@/lib/fiche";
import { sur20, type PublicQuiz, type Rang } from "@/lib/share";
import { AdSlot } from "@/components/ad-slot";

type Result = { fiche: Fiche; bonnes: number; total: number; rangs: Rang[]; participants: number };

export function SharedQuiz({ id, quiz }: { id: string; quiz: PublicQuiz }) {
  const [pseudo, setPseudo] = useState("");
  const [answers, setAnswers] = useState<(number | null)[]>(quiz.questions.map(() => null));
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPseudo(localStorage.getItem("revise-malin:pseudo") ?? "");
    } catch {
      /* rien */
    }
  }, []);

  async function submit() {
    setError(null);
    if (answers.some((a) => a === null)) return setError("Réponds à toutes les questions avant de valider.");
    setBusy(true);
    const res = await fetch(`/api/quiz/${id}/resultat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pseudo, answers }),
    });
    const data = (await res.json().catch(() => ({}))) as Result & { error?: string };
    setBusy(false);
    if (!res.ok) return setError(data.error ?? "Erreur, réessaie.");
    try {
      localStorage.setItem("revise-malin:pseudo", pseudo.trim());
    } catch {
      /* rien */
    }
    setResult(data);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (result)
    return (
      <div className="mt-6 grid gap-6">
        <div className="card p-5 text-center" data-testid="note-partage">
          <p className="text-5xl font-black">{sur20(result.bonnes, result.total)} / 20</p>
          <p className="muted">{result.bonnes} bonnes réponses sur {result.total}</p>
        </div>
        <AdSlot id={`resultat-${id}`} />
        <div className="card p-5" data-testid="classement">
          <h2 className="text-xl font-black">🏆 Classement ({result.participants} participant{result.participants > 1 ? "s" : ""})</h2>
          <ol className="mt-3 grid gap-1">
            {result.rangs.map((r, i) => (
              <li key={i} className={`flex justify-between rounded-lg px-3 py-2 ${r.pseudo === pseudo.trim() && r.bonnes === result.bonnes ? "bg-indigo-50 font-bold" : ""}`}>
                <span>{i + 1}. {r.pseudo}</span>
                <span>{sur20(r.bonnes, r.total)} / 20</span>
              </li>
            ))}
          </ol>
          <button className="btn btn-ghost mt-4" onClick={() => navigator.clipboard.writeText(location.href)}>Copier le lien pour inviter d&apos;autres élèves</button>
        </div>
        <div className="card p-5">
          <h2 className="text-xl font-black">Correction</h2>
          <ol className="mt-3 grid gap-4">
            {result.fiche.quiz.map((q, i) => (
              <li key={i}>
                <p className="font-semibold">{i + 1}. {q.question}</p>
                <p className={answers[i] === q.reponse ? "text-green-700" : "text-red-700"}>
                  {answers[i] === q.reponse ? "✔" : "✘"} Ta réponse : {answers[i] !== null ? q.choix[answers[i]!] : "aucune"}
                </p>
                {answers[i] !== q.reponse ? <p className="text-green-700">Bonne réponse : {q.choix[q.reponse]}</p> : null}
                <p className="text-sm muted">💡 {q.explication}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    );

  return (
    <div className="mt-6 grid gap-5">
      <label className="card grid gap-2 p-5">
        <span className="font-bold">Ton pseudo (visible dans le classement)</span>
        <input className="input" maxLength={20} value={pseudo} onChange={(e) => setPseudo(e.target.value)} placeholder="Ex. : Léa B." data-testid="pseudo" />
      </label>
      <ol className="card grid gap-5 p-5">
        {quiz.questions.map((q, i) => (
          <li key={i}>
            <p className="font-semibold">{i + 1}. {q.question}</p>
            <div className="mt-2 grid gap-2">
              {q.choix.map((c, j) => (
                <button key={j} type="button" onClick={() => setAnswers((a) => a.map((x, k) => (k === i ? j : x)))} className={`choice ${answers[i] === j ? "chosen" : ""}`}>
                  {c}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ol>
      {error ? <p className="rounded-lg bg-red-50 p-3 text-red-800" role="alert">{error}</p> : null}
      <button className="btn" onClick={submit} disabled={busy || pseudo.trim().length < 2} data-testid="valider">
        {busy ? "Correction…" : "Valider et voir le classement"}
      </button>
    </div>
  );
}
