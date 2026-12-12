import type { Metadata } from "next";
import Link from "next/link";
import { ListeFiches, NavClasses } from "@/components/liste-fiches";
import { fichesExamen } from "@/content/fiches";

export const metadata: Metadata = {
  title: "Réviser le bac : fiches, méthodes (dissertation, commentaire, Grand oral) et quiz",
  description:
    "Tout pour réviser le bac gratuitement : les épreuves de première et de terminale, la méthode de la dissertation, du commentaire et du Grand oral, et des fiches avec quiz corrigés.",
  alternates: { canonical: "/bac" },
};

const EPREUVES = [
  ["En première : épreuves anticipées de français", "Un écrit de 4 h (commentaire ou dissertation en voie générale) et un oral sur les textes étudiés dans l'année."],
  ["En terminale : philosophie", "Un écrit de 4 h : au choix, une dissertation ou une explication de texte."],
  ["En terminale : spécialités", "Une épreuve écrite pour chacune de tes deux spécialités."],
  ["En terminale : Grand oral", "20 minutes sur une question préparée en lien avec tes spécialités et sur ton projet d'orientation."],
  ["Contrôle continu", "Les autres enseignements sont évalués par les moyennes de première et de terminale."],
] as const;

export default function BacPage() {
  const fiches = fichesExamen("bac");
  return (
    <main className="mx-auto max-w-3xl px-4">
      <nav className="text-sm muted" aria-label="Fil d'Ariane">
        <Link href="/">Accueil</Link> › <Link href="/fiches">Fiches de révision</Link> › <span>Bac</span>
      </nav>
      <h1 className="mt-3 text-3xl leading-tight font-black sm:text-4xl">Réviser le bac gratuitement</h1>
      <p className="mt-3 text-lg muted">Les épreuves, les méthodes indispensables et {fiches.length} fiches avec quiz corrigé pour la première et la terminale.</p>
      <NavClasses actif="bac" />

      <section className="card mt-8 p-5">
        <h2 className="text-xl font-black">Les épreuves du bac général</h2>
        <dl className="mt-3 grid gap-3">
          {EPREUVES.map(([nom, detail]) => (
            <div key={nom}><dt className="font-semibold">{nom}</dt><dd className="muted">{detail}</dd></div>
          ))}
        </dl>
        <p className="mt-4 text-sm muted">
          Les modalités (dates, coefficients, nouvelles épreuves anticipées) évoluent régulièrement et diffèrent pour la voie technologique : vérifie toujours les informations officielles de ta session sur le site du ministère de l&apos;Éducation nationale ou auprès de ton lycée.
        </p>
      </section>

      <section className="card mt-6 p-5">
        <h2 className="text-xl font-black">Comment réviser efficacement</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li><strong>Teste-toi au lieu de relire :</strong> fais le quiz de chaque fiche sans regarder le cours, puis corrige-toi.</li>
          <li><strong>Espace tes révisions :</strong> reviens sur un chapitre 1 jour, 1 semaine puis 1 mois après l&apos;avoir appris.</li>
          <li><strong>Entraîne-toi en conditions réelles :</strong> au moins un sujet complet en temps limité par matière d&apos;écrit.</li>
          <li><strong>Prépare tes exemples :</strong> pour la philo et le français, une liste d&apos;auteurs, d&apos;œuvres et de citations que tu sais expliquer.</li>
          <li><strong>L&apos;oral se travaille à voix haute :</strong> chronomètre-toi et présente devant quelqu&apos;un.</li>
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="text-2xl font-black">Les méthodes à connaître</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          <li><Link className="card block p-3 font-semibold hover:border-indigo-400" href="/fiches/methode-dissertation">Méthode de la dissertation<span className="block text-sm font-normal muted">Français et philosophie</span></Link></li>
          <li><Link className="card block p-3 font-semibold hover:border-indigo-400" href="/fiches/methode-commentaire">Méthode du commentaire de texte<span className="block text-sm font-normal muted">Bac de français</span></Link></li>
          <li><Link className="card block p-3 font-semibold hover:border-indigo-400" href="/fiches/grand-oral">Réussir le Grand oral<span className="block text-sm font-normal muted">Terminale</span></Link></li>
        </ul>
      </section>

      <h2 className="mt-10 text-2xl font-black sm:text-3xl">Fiches de révision pour le bac</h2>
      <ListeFiches fiches={fiches.filter((f) => f.matiere !== "Méthodologie")} niveauTitre="h3" />
    </main>
  );
}
