"use client";

import { useState } from "react";
import { CLIP_MAX, CLIP_TTL_MIN } from "@/lib/rules";
import { REWARDED_UNIT, watchRewardedAd } from "./ad-gate";

export function Clipboard() {
  const [text, setText] = useState("");
  const [code, setCode] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [received, setReceived] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function send() {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/clip", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
    const data = (await res.json().catch(() => ({}))) as { code?: string; error?: string };
    setBusy(false);
    if (!res.ok || !data.code) return setError(data.error ?? "Erreur, réessayez.");
    setCode(data.code);
    setText("");
  }

  async function receive() {
    setBusy(true);
    setError(null);
    if (!(await watchRewardedAd())) {
      setBusy(false);
      return setError("Regardez l'annonce jusqu'au bout pour récupérer le texte.");
    }
    const res = await fetch("/api/clip/recuperer", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: input.trim() }) });
    const data = (await res.json().catch(() => ({}))) as { text?: string; error?: string };
    setBusy(false);
    if (!res.ok || data.text === undefined) return setError(data.error ?? "Erreur, réessayez.");
    setReceived(data.text);
    setInput("");
  }

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <section className="card p-5">
        <h2 className="text-xl font-black">1. Envoyer</h2>
        {code ? (
          <div className="mt-3" data-testid="clip-code">
            <p className="muted">Tapez ce code sur l&apos;autre appareil :</p>
            <p className="my-2 font-mono text-5xl font-black tracking-[0.2em]">{code}</p>
            <p className="text-sm muted">Valable {CLIP_TTL_MIN} minutes, utilisable une seule fois.</p>
            <button className="btn btn-ghost mt-3" onClick={() => setCode(null)}>Envoyer autre chose</button>
          </div>
        ) : (
          <>
            <textarea rows={5} maxLength={CLIP_MAX} value={text} onChange={(e) => setText(e.target.value)} className="input mt-3" placeholder="Collez un texte, un lien, une adresse…" />
            <button className="btn mt-3" onClick={send} disabled={busy || !text.trim()} data-testid="clip-send">Obtenir un code</button>
          </>
        )}
      </section>
      <section className="card p-5">
        <h2 className="text-xl font-black">2. Recevoir</h2>
        {received !== null ? (
          <div className="mt-3" data-testid="clip-received">
            <pre className="whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-3 font-mono text-sm">{received}</pre>
            <div className="mt-3 flex flex-wrap gap-2">
              <button className="btn" onClick={() => navigator.clipboard.writeText(received)}>Copier</button>
              {/^https?:\/\/\S+$/.test(received.trim()) ? <a className="btn btn-ghost" href={received.trim()} rel="noopener noreferrer nofollow" target="_blank">Ouvrir le lien</a> : null}
              <button className="btn btn-ghost" onClick={() => setReceived(null)}>Recevoir autre chose</button>
            </div>
          </div>
        ) : (
          <>
            <input inputMode="numeric" maxLength={6} value={input} onChange={(e) => setInput(e.target.value.replace(/\D/g, ""))} className="input mt-3 text-center font-mono text-3xl tracking-[0.3em]" placeholder="000000" aria-label="Code à 6 chiffres" />
            <button className="btn mt-3" onClick={receive} disabled={busy || input.length !== 6} data-testid="clip-receive">
              {REWARDED_UNIT ? "▶ Pub puis récupérer" : "Récupérer le texte"}
            </button>
          </>
        )}
      </section>
      {error ? <p className="text-red-700 md:col-span-2" role="alert">{error}</p> : null}
    </div>
  );
}
