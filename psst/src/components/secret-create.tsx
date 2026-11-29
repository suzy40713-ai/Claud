"use client";

import { useState } from "react";
import { encrypt } from "@/lib/crypto";
import { SECRET_MAX, TTL_LABELS, TTLS } from "@/lib/rules";

export function SecretCreate() {
  const [text, setText] = useState("");
  const [ttl, setTtl] = useState<keyof typeof TTLS>("24h");
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  async function create() {
    if (!text.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const e = await encrypt(text);
      const res = await fetch("/api/secret", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ciphertext: e.ciphertext, iv: e.iv, ttl }),
      });
      const data = (await res.json().catch(() => ({}))) as { id?: string; error?: string };
      if (!res.ok || !data.id) return setError(data.error ?? "Erreur, réessayez.");
      setLink(`${location.origin}/m/${data.id}#${e.key}`);
      setText("");
    } finally {
      setBusy(false);
    }
  }

  if (link)
    return (
      <div className="card p-5" data-testid="secret-link">
        <p className="font-bold">✅ Lien créé. Il ne s&apos;ouvrira qu&apos;une seule fois.</p>
        <input readOnly value={link} className="input mt-3 font-mono text-sm" onFocus={(e) => e.currentTarget.select()} />
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="btn" onClick={() => navigator.clipboard.writeText(link).then(() => setCopied(true))}>
            {copied ? "Copié ✔" : "Copier le lien"}
          </button>
          <button className="btn btn-ghost" onClick={() => { setLink(null); setCopied(false); }}>Nouveau message</button>
        </div>
        <p className="mt-3 text-sm muted">Envoyez ce lien à votre destinataire. Le message est chiffré : sans le lien complet, personne ne peut le lire, pas même nous.</p>
      </div>
    );

  return (
    <div className="card p-5">
      <label htmlFor="secret" className="font-bold">Votre message secret</label>
      <textarea id="secret" rows={6} maxLength={SECRET_MAX} value={text} onChange={(e) => setText(e.target.value)} className="input mt-2" placeholder="Mot de passe, code d'accès, info privée…" />
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label className="grid gap-1 text-sm">
          <span className="font-bold">S&apos;efface au plus tard après</span>
          <select className="input" value={ttl} onChange={(e) => setTtl(e.target.value as keyof typeof TTLS)}>
            {(Object.keys(TTLS) as (keyof typeof TTLS)[]).map((k) => <option key={k} value={k}>{TTL_LABELS[k]}</option>)}
          </select>
        </label>
        <button className="btn" onClick={create} disabled={busy || !text.trim()} data-testid="create-secret">
          {busy ? "Chiffrement…" : "Créer le lien secret"}
        </button>
      </div>
      {error ? <p className="mt-3 text-red-700" role="alert">{error}</p> : null}
    </div>
  );
}
