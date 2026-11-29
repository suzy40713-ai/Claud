import { legal } from "@/lib/legal";

export const dynamic = "force-dynamic";
export const metadata = { title: "Confidentialité et cookies" };

export default function Page() {
  const l = legal();
  return (
    <main className="mx-auto max-w-3xl px-4 pt-6">
      <h1 className="text-3xl font-black">Confidentialité et cookies</h1>
      <div className="mt-6 grid gap-4 muted">
        <h2 className="text-lg font-bold text-[var(--fg)]">Votre cours</h2>
        <p>Le texte que vous collez est transmis à notre prestataire d&apos;intelligence artificielle (Groq, Inc.) uniquement pour créer la fiche et le quiz. Il n&apos;est pas enregistré sur nos serveurs. Évitez d&apos;y mettre des informations personnelles.</p>
        <h2 className="text-lg font-bold text-[var(--fg)]">Photos et fichiers</h2>
        <p>Les fichiers PDF, Word et texte sont lus directement dans votre navigateur : ils ne sont pas envoyés. Les photos sont réduites puis transmises à Groq, Inc. uniquement pour en lire le texte ; elles ne sont pas conservées sur nos serveurs. Évitez de photographier des informations personnelles.</p>
        <h2 className="text-lg font-bold text-[var(--fg)]">Quiz partagés</h2>
        <p>Si vous partagez un quiz, la fiche et le quiz (sans votre cours) sont conservés 90 jours pour que votre classe puisse y répondre. Les participants indiquent un pseudo et leur note apparaît dans le classement de ce quiz. N&apos;utilisez pas votre nom complet comme pseudo. Pour faire supprimer un quiz ou un résultat, écrivez-nous.</p>
        <h2 className="text-lg font-bold text-[var(--fg)]">Publicité</h2>
        <p>Le service est financé par des annonces de Google. Google et ses partenaires peuvent utiliser des cookies pour diffuser et mesurer les annonces. Avec votre accord (bandeau de consentement), les annonces peuvent être personnalisées ; sinon, seules des annonces non personnalisées sont affichées. Vous pouvez modifier vos choix à tout moment depuis le bandeau ou sur adssettings.google.com. En savoir plus : <a className="underline" href="https://policies.google.com/technologies/partner-sites" rel="nofollow">comment Google utilise les données des sites partenaires</a>.</p>
        <h2 className="text-lg font-bold text-[var(--fg)]">Limites d&apos;utilisation</h2>
        <p>Pour limiter les abus, l&apos;adresse IP est utilisée temporairement en mémoire pour compter les demandes du jour, puis effacée chaque jour.</p>
        <h2 className="text-lg font-bold text-[var(--fg)]">Vos droits</h2>
        <p>Contact : {l.email}. Vous pouvez aussi saisir la CNIL (cnil.fr).</p>
      </div>
    </main>
  );
}
