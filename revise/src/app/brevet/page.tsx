import type { Metadata } from "next";
import Link from "next/link";
import { ListeFiches, NavClasses } from "@/components/liste-fiches";
import { fichesExamen } from "@/content/fiches";

export const metadata: Metadata = {
  title: "Réviser le brevet : fiches par matière, méthodes et quiz corrigés",
  description:
    "Tout pour réviser le brevet gratuitement : les épreuves expliquées, un planning de révision, la méthode du développement construit et de l'oral, et des fiches avec quiz corrigés.",
  alternates: { canonical: "/brevet" },
};

const EPREUVES = [
  ["Français", "Questions sur un texte, réécriture, dictée et rédaction (3 h au total)."],
  ["Mathématiques", "Exercices sur tout le programme du cycle 4 (2 h)."],
  ["Histoire-géographie et EMC", "Analyse de documents, développement construit, questions d'EMC (2 h)."],
  ["Sciences", "Deux disciplines parmi physique-chimie, SVT et technologie (1 h)."],
  ["Oral", "Présentation d'un projet mené en classe puis entretien avec le jury (15 min seul)."],
] as const;

export default function BrevetPage() {
  const fiches = fichesExamen("brevet");
  return (
    <main className="mx-auto max-w-3xl px-4">
      <nav className="text-sm muted" aria-label="Fil d'Ariane">
        <Link href="/">Accueil</Link> › <Link href="/fiches">Fiches de révision</Link> › <span>Brevet</span>
      </nav>
      <h1 className="mt-3 text-3xl leading-tight font-black sm:text-4xl">Réviser le brevet gratuitement</h1>
      <p className="mt-3 text-lg muted">Les épreuves, un planning simple, les méthodes à connaître et {fiches.length} fiches avec quiz corrigé sur le programme de 3e.</p>
      <NavClasses actif="brevet" />

      <section className="card mt-8 p-5">
        <h2 className="text-xl font-black">Les épreuves du brevet</h2>
        <dl className="mt-3 grid gap-3">
          {EPREUVES.map(([nom, detail]) => (
            <div key={nom}><dt className="font-semibold">{nom}</dt><dd className="muted">{detail}</dd></div>
          ))}
        </dl>
        <p className="mt-4 text-sm muted">
          Le diplôme combine ces épreuves finales et les résultats de l&apos;année (contrôle continu). Les modalités et le barème peuvent changer d&apos;une session à l&apos;autre : vérifie toujours la note officielle de ta session sur le site du ministère de l&apos;Éducation nationale ou auprès de ton collège.
        </p>
      </section>

      <section className="card mt-6 p-5">
        <h2 className="text-xl font-black">Un planning de révision qui marche</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li><strong>2 mois avant :</strong> liste les chapitres de chaque matière et repère ceux que tu maîtrises mal.</li>
          <li><strong>Chaque semaine :</strong> 3 ou 4 séances courtes (30 à 45 min) plutôt qu&apos;une longue, en alternant les matières.</li>
          <li><strong>À chaque séance :</strong> lis la fiche, ferme-la, puis fais le quiz. Note les questions ratées et refais-les 2 jours plus tard.</li>
          <li><strong>1 mois avant :</strong> entraîne-toi sur des sujets des années précédentes, en temps limité.</li>
          <li><strong>La dernière semaine :</strong> relis tes fiches et tes erreurs, prépare ton oral à voix haute, dors suffisamment.</li>
        </ol>
      </section>

      <section className="mt-8">
        <h2 className="text-2xl font-black">Les méthodes à connaître</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          <li><Link className="card block p-3 font-semibold hover:border-indigo-400" href="/fiches/developpement-construit">Rédiger un développement construit<span className="block text-sm font-normal muted">Histoire-géographie</span></Link></li>
          <li><Link className="card block p-3 font-semibold hover:border-indigo-400" href="/fiches/oral-du-brevet">Réussir l&apos;oral du brevet<span className="block text-sm font-normal muted">Oral</span></Link></li>
        </ul>
      </section>

      <h2 className="mt-10 text-2xl font-black sm:text-3xl">Fiches de révision pour le brevet</h2>
      <ListeFiches fiches={fiches.filter((f) => f.matiere !== "Méthodologie")} niveauTitre="h3" />
    </main>
  );
}
