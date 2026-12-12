import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/ad-slot";
import { QuizPlay } from "@/components/quiz-play";
import { FICHES, classesDeFiche, fichesProches, getFiche, quizMelange } from "@/content/fiches";
import { SITE } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return FICHES.map((f) => ({ slug: f.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = getFiche((await params).slug);
  if (!f) return {};
  const title = `${f.titre} : fiche de révision et quiz (${f.niveau})`;
  return {
    title,
    description: f.description,
    alternates: { canonical: `/fiches/${f.slug}` },
    openGraph: { title, description: f.description, url: `${SITE.url}/fiches/${f.slug}`, type: "article" },
  };
}

export default async function FichePage({ params }: Props) {
  const f = getFiche((await params).slug);
  if (!f) notFound();
  const proches = fichesProches(f);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE.name, item: `${SITE.url}/` },
        { "@type": "ListItem", position: 2, name: "Fiches de révision", item: `${SITE.url}/fiches` },
        { "@type": "ListItem", position: 3, name: f.titre, item: `${SITE.url}/fiches/${f.slug}` },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "LearningResource",
      name: `${f.titre} : fiche de révision et quiz`,
      description: f.description,
      inLanguage: "fr",
      learningResourceType: ["Fiche de révision", "Quiz"],
      educationalLevel: f.niveau,
      about: f.matiere,
      isAccessibleForFree: true,
      url: `${SITE.url}/fiches/${f.slug}`,
    },
  ];

  return (
    <main className="mx-auto max-w-3xl px-4">
      <nav className="text-sm muted" aria-label="Fil d'Ariane">
        <Link href="/">Accueil</Link> › <Link href="/fiches">Fiches de révision</Link> › <span>{f.matiere}</span>
      </nav>
      <h1 className="mt-3 text-3xl leading-tight font-black sm:text-4xl">{f.titre} : fiche de révision et quiz</h1>
      <p className="mt-2 muted">{f.matiere} · {f.niveau} · {f.quiz.length} questions corrigées</p>
      <p className="mt-2 flex flex-wrap gap-2 text-sm">
        {classesDeFiche(f).map((c) => (
          <Link key={c.slug} className="rounded-full border border-[var(--line)] px-2 py-0.5 font-semibold text-indigo-600" href={`/classe/${c.slug}`}>Fiches {c.nom}</Link>
        ))}
      </p>

      <article className="card mt-6 p-5" data-testid="fiche">
        <h2 className="text-xl font-black">L&apos;essentiel à retenir</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">{f.resume.map((r, i) => <li key={i}>{r}</li>)}</ul>
        <h2 className="mt-6 text-xl font-black">Notions clés</h2>
        <dl className="mt-2 grid gap-2">
          {f.notions.map((n) => (
            <div key={n.terme}><dt className="font-semibold">{n.terme}</dt><dd className="muted">{n.definition}</dd></div>
          ))}
        </dl>
        <p className="mt-4 text-xs muted">Fiche générale sur ce chapitre : ton professeur peut insister sur d&apos;autres points. Compare-la avec ton cours.</p>
      </article>

      <AdSlot id={`fiche-publique-${f.slug}`} />
      <QuizPlay quiz={quizMelange(f)} />

      <section className="card mt-8 bg-indigo-50 p-5">
        <h2 className="text-xl font-black">Ton cours est différent ?</h2>
        <p className="mt-1 muted">Colle ton propre cours, prends-le en photo ou importe ton fichier : tu obtiens une fiche et un quiz faits sur mesure, gratuitement.</p>
        <Link className="btn mt-3" href="/#outil">Créer ma fiche à partir de mon cours</Link>
      </section>

      {proches.length ? (
        <section className="mt-8">
          <h2 className="text-xl font-black">Autres fiches de {f.matiere}</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {proches.map((p) => (
              <li key={p.slug}><Link className="card block p-3 font-semibold hover:border-indigo-400" href={`/fiches/${p.slug}`}>{p.titre}<span className="block text-sm font-normal muted">{p.niveau}</span></Link></li>
            ))}
          </ul>
          <p className="mt-3"><Link className="font-semibold text-indigo-600" href="/fiches">Toutes les fiches de révision →</Link></p>
        </section>
      ) : null}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </main>
  );
}
