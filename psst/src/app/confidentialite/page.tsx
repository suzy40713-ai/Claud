import { legal } from "@/lib/legal";

export const dynamic = "force-dynamic";
export const metadata = { title: "Confidentialité et cookies" };

export default function Page() {
  const l = legal();
  return (
    <main className="mx-auto max-w-3xl px-4 pt-6">
      <h1 className="text-3xl font-black">Confidentialité et cookies</h1>
      <div className="mt-6 grid gap-4 muted">
        <h2 className="text-lg font-bold text-[var(--fg)]">Messages secrets</h2>
        <p>Le message est chiffré dans votre navigateur (AES-GCM 256 bits). Nous ne conservons que la version chiffrée, sans la clé, jusqu&apos;à sa lecture ou son expiration (7 jours au maximum). Nous ne pouvons pas le lire.</p>
        <h2 className="text-lg font-bold text-[var(--fg)]">Presse-papier</h2>
        <p>Le texte est conservé au maximum 10 minutes, puis supprimé, ou supprimé dès qu&apos;il est récupéré. Il n&apos;est pas chiffré de bout en bout : n&apos;y mettez pas d&apos;informations sensibles.</p>
        <h2 className="text-lg font-bold text-[var(--fg)]">Publicité</h2>
        <p>Le service est financé par des annonces de Google. Google et ses partenaires peuvent utiliser des cookies pour diffuser et mesurer les annonces. Avec votre accord (bandeau de consentement), les annonces peuvent être personnalisées ; sinon, seules des annonces non personnalisées sont affichées. Vous pouvez modifier vos choix depuis le bandeau ou sur adssettings.google.com. En savoir plus : <a className="underline" href="https://policies.google.com/technologies/partner-sites" rel="nofollow">comment Google utilise les données des sites partenaires</a>.</p>
        <h2 className="text-lg font-bold text-[var(--fg)]">Limites d&apos;utilisation</h2>
        <p>Pour éviter les abus, l&apos;adresse IP est utilisée temporairement en mémoire pour limiter le nombre de demandes, sans être enregistrée.</p>
        <h2 className="text-lg font-bold text-[var(--fg)]">Vos droits</h2>
        <p>Contact : {l.email}. Vous pouvez aussi saisir la CNIL (cnil.fr).</p>
      </div>
    </main>
  );
}
