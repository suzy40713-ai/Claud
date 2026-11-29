"use client";

import { useEffect, useRef } from "react";

/**
 * Bloc d'annonce Google AdSense (format adaptable). N'affiche rien tant que
 * NEXT_PUBLIC_ADSENSE_CLIENT et NEXT_PUBLIC_ADSENSE_SLOT ne sont pas configurés.
 * Le bandeau de consentement est géré par Google (« Confidentialité et messages » dans AdSense).
 */
export const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "";
const SLOT = process.env.NEXT_PUBLIC_ADSENSE_SLOT ?? "";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export function AdSlot({ id }: { id: string }) {
  const ref = useRef<HTMLModElement>(null);
  useEffect(() => {
    if (!ADSENSE_CLIENT || !SLOT || !ref.current || ref.current.dataset.loaded) return;
    ref.current.dataset.loaded = "1";
    if (!document.querySelector('script[src*="adsbygoogle.js"]')) {
      const s = document.createElement("script");
      s.async = true;
      s.crossOrigin = "anonymous";
      s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
      document.head.appendChild(s);
    }
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* bloqueur de publicité : on n'insiste pas */
    }
  }, [id]);
  if (!ADSENSE_CLIENT || !SLOT) return null;
  return (
    <div className="no-print my-6 text-center" key={id}>
      <p className="mb-1 text-[11px] uppercase tracking-wide muted">Publicité</p>
      <ins
        ref={ref}
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={SLOT}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
