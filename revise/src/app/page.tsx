import Link from "next/link";
import { NavClasses } from "@/components/liste-fiches";
import { Studio } from "@/components/studio";
import { FICHES } from "@/content/fiches";

const FAQ: [string, string][] = [
  ["C'est vraiment gratuit ?", "Oui. Le service est financé par la publicité : une courte annonce peut s'afficher avant la création de la fiche."],
  ["Mon cours est-il enregistré ?", "Non. Le texte est envoyé à l'intelligence artificielle pour créer la fiche, puis il n'est pas conservé. Seuls les quiz que tu choisis de partager sont gardés 90 jours, sans ton cours."],
  ["Les fiches sont-elles fiables ?", "L'IA est guidée pour n'utiliser que ton cours, mais elle peut se tromper. Relis toujours la fiche et compare avec ton cours."],
  ["Quels cours fonctionnent le mieux ?", "Les cours rédigés (histoire, SVT, géographie, philosophie, droit, économie, sciences). Les exercices de maths avec beaucoup de formules marchent moins bien."],
  ["Je peux prendre mon cours en photo ?", "Oui : « Photo du cours » lit jusqu'à 4 pages, même écrites à la main. Tu peux aussi importer un PDF, un fichier Word ou un texte. Relis toujours le texte obtenu avant de créer la fiche."],
  ["Comment réviser à plusieurs ?", "Clique sur « Partager le quiz à ma classe » : tu obtiens un lien à envoyer sur WhatsApp ou Snap. Chacun répond avec un pseudo et un classement s'affiche."],
  ["Combien de fiches par jour ?", "Jusqu'à 8 fiches par jour et par personne, pour que le service reste gratuit pour tout le monde."],
];

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-4">
      <section className="pt-6 pb-6">
        <h1 className="text-3xl leading-tight font-black sm:text-5xl">
          Ton cours devient une <span className="text-indigo-600">fiche de révision</span> et un <span className="text-indigo-600">quiz</span>
        </h1>
        <p className="mt-4 text-lg muted">
          Colle ta leçon, prends-la en photo ou importe ton fichier : en 15 secondes, tu obtiens l&apos;essentiel à retenir, les notions clés et 10 questions corrigées
          pour vérifier que tu as compris. Gratuit, sans inscription.
        </p>
      </section>
      <Studio />
      <section className="mt-14 grid gap-4">
        <h2 className="text-2xl font-black">Comment réviser avec une fiche et un quiz ?</h2>
        <p className="muted">
          Relire son cours ne suffit pas : on retient mieux en se testant. La méthode la plus efficace consiste à lire la fiche,
          cacher son cours, puis répondre au quiz. Les questions ratées montrent exactement ce qu&apos;il faut revoir.
        </p>
        <ol className="list-decimal space-y-1 pl-5 muted">
          <li>Colle ton cours et choisis ton niveau.</li>
          <li>Lis la fiche : l&apos;essentiel, puis les notions clés.</li>
          <li>Fais le quiz sans regarder ton cours, puis regarde ta note et les explications.</li>
          <li>Refais le quiz le lendemain : c&apos;est la répétition espacée qui fixe les connaissances.</li>
        </ol>
        <h2 className="mt-6 text-2xl font-black">Fiches de révision prêtes à l&apos;emploi</h2>
        <p className="muted">Pas ton cours sous la main ? Révise avec nos {FICHES.length} fiches gratuites de la 6e à la terminale, chacune avec un quiz corrigé. Choisis ta classe ou prépare le brevet et le bac :</p>
        <NavClasses />
        <ul className="flex flex-wrap gap-2">
          {FICHES.slice(0, 12).map((f) => (
            <li key={f.slug}><Link className="choice inline-block text-sm" href={`/fiches/${f.slug}`}>{f.titre}</Link></li>
          ))}
        </ul>
        <p><Link className="font-semibold text-indigo-600" href="/fiches">Voir toutes les fiches par matière →</Link></p>
        <h2 className="mt-6 text-2xl font-black">Questions fréquentes</h2>
        <dl className="grid gap-4">
          {FAQ.map(([q, a]) => (
            <div key={q}><dt className="font-bold">{q}</dt><dd className="muted">{a}</dd></div>
          ))}
        </dl>
      </section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
          }).replace(/</g, "\\u003c"),
        }}
      />
    </main>
  );
}
