import type { Metadata } from "next";
import Link from "next/link";
import { ListeFiches, NavClasses } from "@/components/liste-fiches";
import { FICHES } from "@/content/fiches";

export const metadata: Metadata = {
  title: "Fiches de révision gratuites avec quiz corrigé, par classe et par matière",
  description: `${FICHES.length} fiches de révision gratuites de la 6e à la terminale (maths, français, histoire-géo, sciences, anglais, SES, philo), avec quiz corrigé, brevet et bac.`,
  alternates: { canonical: "/fiches" },
};

export default function FichesIndex() {
  return (
    <main className="mx-auto max-w-3xl px-4">
      <h1 className="pt-2 text-3xl leading-tight font-black sm:text-4xl">Fiches de révision gratuites, avec quiz corrigé</h1>
      <p className="mt-3 text-lg muted">
        {FICHES.length} fiches de la 6e à la terminale : l&apos;essentiel de chaque chapitre, les notions clés et 10 questions pour vérifier que tu as compris. Choisis ta classe, ou prépare le brevet et le bac.
      </p>
      <NavClasses />
      <ListeFiches fiches={FICHES} />
      <p className="mt-10 muted">
        Tu ne trouves pas ton chapitre ?{" "}
        <Link className="font-semibold text-indigo-600" href="/#outil">Crée ta fiche à partir de ton propre cours</Link>.
      </p>
    </main>
  );
}
