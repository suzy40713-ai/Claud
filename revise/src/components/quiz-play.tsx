"use client";

import { useState } from "react";
import { score, type Fiche } from "@/lib/fiche";

/** Quiz jouable d'une fiche publique : choix, correction, note sur 20. */
export function QuizPlay({ quiz }: { quiz: Fiche["quiz"] }) {
  const [answers, setAnswers] = useState<(number | null)[]>(() => quiz.map(() => null));
  const [corrige, setCorrige] = useState(false);
  const s = corrige ? score({ titre: "", resume: [], notions: [], quiz }, answers) : null;

  return (
    <div className="card mt-6 p-5" data-testid="quiz">
      <h2 className="text-2xl font-black">Quiz : {quiz.length} questions</h2>
      <p className="mt-1 text-sm muted">Réponds sans regarder la fiche, puis clique sur « Voir ma note ».</p>
      <ol className="mt-4 grid gap-5">
        {quiz.map((q, i) => (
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
        <button className="btn mt-6" onClick={() => setCorrige(true)} data-testid="corriger">Voir ma note</button>
      ) : s ? (
        <div className="mt-6 rounded-xl bg-indigo-50 p-4" data-testid="note">
          <p className="text-3xl font-black">{s.note20} / 20</p>
          <p className="muted">{s.bonnes} bonnes réponses sur {s.total}.</p>
          <button className="btn btn-ghost mt-3" onClick={() => { setAnswers(quiz.map(() => null)); setCorrige(false); }}>
            Recommencer le quiz
          </button>
        </div>
      ) : null}
    </div>
  );
}
