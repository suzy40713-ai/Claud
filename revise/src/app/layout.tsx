import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} : fiche de révision et quiz automatiques à partir de ton cours`, template: `%s · ${SITE.name}` },
  description:
    "Colle ton cours : obtiens en quelques secondes une fiche de révision (l'essentiel, les notions clés) et un quiz de 10 questions corrigé. Gratuit, sans inscription.",
  // Vérification du site par Google AdSense (seulement quand l'identifiant est configuré).
  ...(process.env.NEXT_PUBLIC_ADSENSE_CLIENT
    ? { other: { "google-adsense-account": process.env.NEXT_PUBLIC_ADSENSE_CLIENT } }
    : {}),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      {process.env.NEXT_PUBLIC_ADSENSE_CLIENT ? (
        <head>
          {/* Code Google AdSense (vérification du site et annonces) */}
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.NEXT_PUBLIC_ADSENSE_CLIENT}`}
            crossOrigin="anonymous"
          />
        </head>
      ) : null}
      <body className="flex min-h-dvh flex-col">
        <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-4">
          <Link href="/" className="text-lg font-black whitespace-nowrap">Révise <span className="text-indigo-600">Malin</span></Link>
          <nav className="flex gap-3 text-sm font-semibold whitespace-nowrap text-indigo-600 sm:gap-4"><Link href="/fiches">Fiches</Link><Link href="/brevet">Brevet</Link><Link href="/bac">Bac</Link><Link className="hidden sm:inline" href="/#outil">Créer une fiche</Link></nav>
        </header>
        <div className="flex-1">{children}</div>
        <footer className="mt-16 border-t border-[var(--line)] py-8 text-sm muted">
          <div className="mx-auto flex max-w-3xl flex-wrap gap-x-5 gap-y-2 px-4">
            <span>© 2026 {SITE.name}</span>
            <Link href="/fiches">Fiches de révision</Link>
            <Link href="/brevet">Brevet</Link>
            <Link href="/bac">Bac</Link>
            <Link href="/mentions-legales">Mentions légales</Link>
            <Link href="/confidentialite">Confidentialité et cookies</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
