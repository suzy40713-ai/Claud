import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ListeFiches, NavClasses } from "@/components/liste-fiches";
import { CLASSES, fichesParClasse, getClasse } from "@/content/fiches";
import { SITE } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return CLASSES.map((c) => ({ classe: c.slug }));
}

type Props = { params: Promise<{ classe: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getClasse((await params).classe);
  if (!c) return {};
  const n = fichesParClasse(c).length;
  const title = `Fiches de révision ${c.nom} : toutes les matières avec quiz`;
  const description = `${n} fiches de révision gratuites pour la ${c.nom} (maths, français, histoire-géo, sciences…), chacune avec l'essentiel du chapitre et un quiz corrigé.`;
  return {
    title,
    description,
    alternates: { canonical: `/classe/${c.slug}` },
    openGraph: { title, description, url: `${SITE.url}/classe/${c.slug}` },
  };
}

export default async function ClassePage({ params }: Props) {
  const c = getClasse((await params).classe);
  if (!c) notFound();
  const fiches = fichesParClasse(c);
  const examen = c.id === "3e" ? { href: "/brevet", label: "Spécial brevet" } : c.id === "1re" || c.id === "Terminale" ? { href: "/bac", label: "Spécial bac" } : null;
  return (
    <main className="mx-auto max-w-3xl px-4">
      <nav className="text-sm muted" aria-label="Fil d'Ariane">
        <Link href="/">Accueil</Link> › <Link href="/fiches">Fiches de révision</Link> › <span>{c.nom}</span>
      </nav>
      <h1 className="mt-3 text-3xl leading-tight font-black sm:text-4xl">Fiches de révision {c.nom}</h1>
      <p className="mt-3 text-lg muted">
        {fiches.length} fiches utiles en {c.nom}, classées par matière. Chaque fiche donne l&apos;essentiel du chapitre, les notions clés et un quiz corrigé de 10 questions.
        {examen ? (
          <>
            {" "}
            <Link className="font-semibold text-indigo-600" href={examen.href}>{examen.label} →</Link>
          </>
        ) : null}
      </p>
      <NavClasses actif={c.slug} />
      <ListeFiches fiches={fiches} />
      <section className="card mt-10 bg-indigo-50 p-5">
        <h2 className="text-xl font-black">Ton chapitre n&apos;est pas dans la liste ?</h2>
        <p className="mt-1 muted">Colle ton cours, prends-le en photo ou importe ton fichier : tu obtiens une fiche et un quiz faits sur mesure, gratuitement.</p>
        <Link className="btn mt-3" href="/#outil">Créer ma fiche à partir de mon cours</Link>
      </section>
    </main>
  );
}
