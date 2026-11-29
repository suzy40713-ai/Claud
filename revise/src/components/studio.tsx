"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { COURS_MAX, COURS_MIN, NIVEAU_LABELS, NIVEAUX, score, type Fiche } from "@/lib/fiche";
import { REWARDED_UNIT, watchRewardedAd } from "./ad-gate";
import { Importer } from "./importer";
import { AdSlot } from "./ad-slot";

export function Studio() {
  const [cours, setCours] = useState("");
  const [niveau, setNiveau] = useState<(typeof NIVEAUX)[number]>("lycee");
  const [state, setState] = useState<"idle" | "ad" | "loading">("idle");
  const [error, setError] = useState<string | null>(null);
  const [fiche, setFiche] = useState<Fiche | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [corrige, setCorrige] = useState(false);
  const [sig, setSig] = useState<string | null>(null);
  const [partage, setPartage] = useState(false);
  const [shareLink, setShareLink] = useState<string | null>(null);
  const [mesQuiz, setMesQuiz] = useState<MesQuiz>([]);
  const [imported, setImported] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMesQuiz(loadMesQuiz());
  }, []);

  async function share() {
    if (!fiche || !sig) return;
    setError(null);
    const res = await fetch("/api/quiz", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fiche, sig }) });
    const data = (await res.json().catch(() => ({}))) as { id?: string; error?: string };
    if (!res.ok || !data.id) return setError(data.error ?? "Le partage a échoué, réessayez.");
    const link = `${location.origin}/q/${data.id}`;
    setShareLink(link);
    const next = [{ id: data.id, titre: fiche.titre, date: new Date().toISOString() }, ...mesQuiz.filter((q) => q.id !== data.id)].slice(0, 30);
    setMesQuiz(next);
    saveMesQuiz(next);
  }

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
      const data = (await res.json().catch(() => ({}))) as { fiche?: Fiche; sig?: string; partage?: boolean; error?: string };
      if (!res.ok || !data.fiche) return setError(data.error ?? "Erreur inattendue, réessayez.");
      setFiche(data.fiche);
      setSig(data.sig ?? null);
      setPartage(Boolean(data.partage));
      setShareLink(null);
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
        <label htmlFor="cours" className="font-bold">Collez votre cours, prenez-le en photo ou importez un fichier</label>
        <Importer
          onText={(t, source) => {
            const next = (cours.trim() ? cours.trim() + "\n\n" : "") + t;
            setCours(next.slice(0, COURS_MAX));
            setError(next.length > COURS_MAX ? `Le texte dépasse ${COURS_MAX.toLocaleString("fr-FR")} caractères : seule la première partie est gardée. Faites une fiche par partie.` : null);
            setImported(source === "photo" ? "Texte lu sur la photo : relisez-le et corrigez les erreurs éventuelles avant de créer la fiche." : "Texte importé : vérifiez-le avant de créer la fiche.");
          }}
        />
        <textarea
          id="cours"
          data-testid="cours"
          value={cours}
          onChange={(e) => setCours(e.target.value)}
          rows={10}
          maxLength={COURS_MAX}
          className="input mt-2"
          placeholder="Copiez ici le texte de votre leçon (cours, chapitre de manuel, notes)…"
        />
        {imported ? <p className="mt-2 rounded-lg bg-emerald-50 p-2 text-sm text-emerald-900" data-testid="import-ok">{imported}</p> : null}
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
              <div className="flex flex-wrap gap-2 no-print">
                {partage && sig ? (
                  <button className="btn" onClick={share} data-testid="partager">👥 Partager le quiz à ma classe</button>
                ) : null}
                <button className="btn btn-ghost" onClick={() => window.print()}>Imprimer / PDF</button>
              </div>
            </div>
            {shareLink ? (
              <div className="mt-4 rounded-xl bg-emerald-50 p-4 no-print" data-testid="lien-partage">
                <p className="font-bold">Envoie ce lien à ta classe : chacun fait le quiz et le classement s&apos;affiche.</p>
                <input readOnly value={shareLink} className="input mt-2 font-mono text-sm" onFocus={(e) => e.currentTarget.select()} />
                <div className="mt-2 flex flex-wrap gap-2">
                  <button className="btn" onClick={() => navigator.clipboard.writeText(shareLink)}>Copier le lien</button>
                  <a className="btn btn-ghost" href={`https://wa.me/?text=${encodeURIComponent(`Révise avec moi ! Fais ce quiz sur « ${fiche.titre} » et compare ta note : ${shareLink}`)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                  <Link className="btn btn-ghost" href={`/q/${shareLink.split("/q/")[1]}`}>Voir le classement</Link>
                </div>
              </div>
            ) : null}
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

          <AdSlot id={`fiche-${fiche.titre}`} />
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

      {mesQuiz.length ? (
        <section className="card mt-8 p-5 no-print" data-testid="mes-quiz">
          <h2 className="text-xl font-black">Mes quiz partagés</h2>
          <p className="text-sm muted">Refais-les dans quelques jours pour mieux retenir. Liste enregistrée sur cet appareil uniquement.</p>
          <ul className="mt-3 grid gap-2">
            {mesQuiz.map((q) => (
              <li key={q.id}>
                <Link href={`/q/${q.id}`} className="flex justify-between gap-3 rounded-lg border border-[var(--line)] p-3 hover:border-indigo-400">
                  <span className="truncate font-medium">{q.titre}</span>
                  <span className="shrink-0 text-xs muted">{new Date(q.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

type MesQuiz = { id: string; titre: string; date: string }[];
const KEY = "revise-malin:mes-quiz";
function loadMesQuiz(): MesQuiz {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((q) => typeof q?.id === "string" && typeof q?.titre === "string").slice(0, 30) : [];
  } catch {
    return [];
  }
}
function saveMesQuiz(list: MesQuiz) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* stockage indisponible : la liste ne sera pas conservée */
  }
}
