import Link from "next/link";
import { CLASSES, parMatiere, type FichePublique } from "@/content/fiches";

/** Fiches regroupées par matière, avec un titre par matière. */
export function ListeFiches({ fiches, niveauTitre = "h2" }: { fiches: FichePublique[]; niveauTitre?: "h2" | "h3" }) {
  const Titre = niveauTitre;
  return (
    <>
      {parMatiere(fiches).map(({ matiere, fiches: list }) => (
        <section key={matiere} className="mt-8">
          <Titre className="text-2xl font-black">{matiere}</Titre>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {list.map((f) => (
              <li key={f.slug}>
                <Link className="card block p-3 font-semibold hover:border-indigo-400" href={`/fiches/${f.slug}`}>
                  {f.titre}
                  <span className="block text-sm font-normal muted">{f.niveau}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

/** Liens vers chaque classe, le brevet et le bac. */
export function NavClasses({ actif }: { actif?: string }) {
  const lien = (href: string, label: string, on: boolean) => (
    <Link
      key={href}
      href={href}
      className={`rounded-full border px-3 py-1 text-sm font-semibold ${on ? "border-indigo-600 bg-indigo-600 text-white" : "border-[var(--line)] text-indigo-600 hover:border-indigo-400"}`}
    >
      {label}
    </Link>
  );
  return (
    <nav aria-label="Classes et examens" className="mt-5 flex flex-wrap gap-2">
      {CLASSES.map((c) => lien(`/classe/${c.slug}`, c.nom, actif === c.slug))}
      {lien("/brevet", "Brevet", actif === "brevet")}
      {lien("/bac", "Bac", actif === "bac")}
    </nav>
  );
}
