"use client";

import { useState } from "react";
import { decrypt } from "@/lib/crypto";
import { REWARDED_UNIT, watchRewardedAd } from "@/components/ad-gate";

export function Reveal({ id, exists }: { id: string; exists: boolean }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">(exists ? "idle" : "error");
  const [text, setText] = useState("");
  const [error, setError] = useState(exists ? "" : "Ce message a déjà été lu ou a expiré.");

  async function open() {
    const key = location.hash.slice(1);
    if (!key) {
      setState("error");
      return setError("Le lien est incomplet : la partie après le # manque.");
    }
    setState("busy");
    if (!(await watchRewardedAd())) {
      setState("idle");
      return setError("Regardez l'annonce jusqu'au bout pour afficher le message.");
    }
    const res = await fetch(`/api/secret/${id}`, { method: "POST" });
    const data = (await res.json().catch(() => ({}))) as { ciphertext?: string; iv?: string; error?: string };
    if (!res.ok || !data.ciphertext || !data.iv) {
      setState("error");
      return setError(data.error ?? "Impossible d'ouvrir ce message.");
    }
    try {
      setText(await decrypt({ ciphertext: data.ciphertext, iv: data.iv, key }));
      setState("done");
      history.replaceState(null, "", location.pathname);
    } catch {
      setState("error");
      setError("Le lien est incorrect : le message n'a pas pu être déchiffré.");
    }
  }

  if (state === "done")
    return (
      <div className="card p-5" data-testid="secret-text">
        <pre className="whitespace-pre-wrap break-words font-mono">{text}</pre>
        <button className="btn mt-4" onClick={() => navigator.clipboard.writeText(text)}>Copier</button>
        <p className="mt-3 text-sm muted">Ce message vient d&apos;être supprimé de nos serveurs : copiez-le maintenant, il ne pourra plus être rouvert.</p>
      </div>
    );
  if (state === "error") return <div className="card p-5"><p className="font-bold" data-testid="secret-error">{error}</p></div>;
  return (
    <div className="card p-5">
      <p>Quelqu&apos;un vous a envoyé un message secret. Il ne pourra être affiché <b>qu&apos;une seule fois</b>.</p>
      <button className="btn mt-4" onClick={open} disabled={state === "busy"} data-testid="open-secret">
        {state === "busy" ? "Ouverture…" : REWARDED_UNIT ? "▶ Regarder une courte pub et lire le message" : "Afficher le message"}
      </button>
      {error ? <p className="mt-3 text-red-700">{error}</p> : null}
    </div>
  );
}
