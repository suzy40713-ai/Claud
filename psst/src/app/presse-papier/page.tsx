import type { Metadata } from "next";
import { Clipboard } from "@/components/clipboard";

export const metadata: Metadata = {
  title: "Envoyer un texte du PC au téléphone (et inversement) avec un code",
  description:
    "Copiez un texte ou un lien sur votre ordinateur et récupérez-le sur votre téléphone avec un code à 6 chiffres. Sans compte, sans application, effacé après 10 minutes.",
};

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl px-4">
      <section className="pt-4 pb-6">
        <h1 className="text-3xl leading-tight font-black sm:text-5xl">
          Du PC au téléphone <span className="text-indigo-600">en 2 secondes</span>
        </h1>
        <p className="mt-4 text-lg muted">
          Collez un texte ou un lien, obtenez un code, tapez-le sur l&apos;autre appareil. Sans compte, sans application.
          Le texte s&apos;efface après 10 minutes ou dès qu&apos;il est récupéré.
        </p>
      </section>
      <Clipboard />
      <section className="mt-12 grid gap-3 muted">
        <h2 className="text-2xl font-black text-[var(--fg)]">À quoi ça sert ?</h2>
        <p>Envoyer un lien trouvé sur l&apos;ordinateur vers son téléphone, récupérer une adresse ou un numéro, passer un texte d&apos;un ordinateur du travail ou de l&apos;école à son téléphone sans se connecter à ses comptes.</p>
        <p>Pour un mot de passe ou une information sensible, utilisez plutôt le <a className="underline" href="/">message secret chiffré</a>.</p>
      </section>
    </main>
  );
}
