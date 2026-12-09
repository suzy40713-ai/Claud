import type { Metadata } from "next";
import Link from "next/link";
import { FICHES, MATIERES, fichesParMatiere } from "@/content/fiches";

export const metadata: Metadata = {
  title: "Fiches de révision gratuites avec quiz corrigé, par matière",
  description: `${FICHES.length} fiches de révision gratuites du collège au lycée (SVT, histoire, physique-chimie, maths, français…), chacune avec un quiz de 10 questions corrigé.`,
  alternates: { canonical: "/fiches" },
};

export default function FichesIndex() {
  return (
    <main className="mx-auto max-w-3xl px-4">
      <h1 className="pt-2 text-3xl leading-tight font-black sm:text-4xl">Fiches de révision gratuites, avec quiz corrigé</h1>
      <p className="mt-3 text-lg muted">
        L&apos;essentiel de chaque chapitre, les notions clés et 10 questions pour vérifier que tu as compris. Tu ne trouves pas ton chapitre ?{" "}
        <Link className="font-semibold text-indigo-600" href="/#outil">Crée ta fiche à partir de ton propre cours</Link>.
      </p>
      {MATIERES.map((m) => {
        const list = fichesParMatiere(m);
        if (!list.length) return null;
        return (
          <section key={m} className="mt-8">
            <h2 className="text-2xl font-black">{m}</h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {list.map((f) => (
                <li key={f.slug}>
                  <Link className="card block p-3 font-semibold hover:border-indigo-400" href={`/fiches/${f.slug}`}>
                    {f.titre}<span className="block text-sm font-normal muted">{f.niveau}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </main>
  );
}
