import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} : message secret qui s'autodétruit, gratuit et chiffré`, template: `%s · ${SITE.name}` },
  description:
    "Envoyez un mot de passe ou une info privée par un lien qui ne s'ouvre qu'une fois, puis s'efface. Chiffré dans votre navigateur. Et envoyez un texte de votre PC à votre téléphone avec un code.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="flex min-h-dvh flex-col">
        <header className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-4 py-4">
          <Link href="/" className="text-lg font-black">🤫 Psst</Link>
          <nav className="flex gap-4 text-sm font-semibold text-indigo-600">
            <Link href="/">Message secret</Link>
            <Link href="/presse-papier">PC ↔ téléphone</Link>
          </nav>
        </header>
        <div className="flex-1">{children}</div>
        <footer className="mt-16 border-t border-[var(--line)] py-8 text-sm muted">
          <div className="mx-auto flex max-w-3xl flex-wrap gap-x-5 gap-y-2 px-4">
            <span>© 2026 {SITE.name}</span>
            <Link href="/mentions-legales">Mentions légales</Link>
            <Link href="/confidentialite">Confidentialité et cookies</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
