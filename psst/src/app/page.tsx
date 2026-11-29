import { SecretCreate } from "@/components/secret-create";

const FAQ: [string, string][] = [
  ["Pouvez-vous lire mon message ?", "Non. Il est chiffré dans votre navigateur avant d'être envoyé. La clé se trouve dans la partie du lien après le #, qui n'est jamais transmise à nos serveurs."],
  ["Que se passe-t-il après la lecture ?", "Le message est supprimé de nos serveurs au moment où il est ouvert. Si quelqu'un rouvre le lien, il verra « déjà lu »."],
  ["Et si personne ne l'ouvre ?", "Il est supprimé automatiquement à la fin de la durée choisie (1 heure, 24 heures ou 7 jours)."],
  ["Puis-je savoir si mon message a été lu ?", "Si vous ouvrez vous-même le lien, vous le détruisez. En cas de doute, créez simplement un nouveau message."],
];

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-4">
      <section className="pt-4 pb-6">
        <h1 className="text-3xl leading-tight font-black sm:text-5xl">
          Un message secret qui <span className="text-indigo-600">s&apos;autodétruit</span> après lecture
        </h1>
        <p className="mt-4 text-lg muted">
          Mot de passe, code Wi-Fi, info privée : envoyez-le par un lien qui ne s&apos;ouvre qu&apos;une fois.
          Chiffré dans votre navigateur, gratuit, sans inscription.
        </p>
      </section>
      <SecretCreate />
      <section className="mt-14 grid gap-4">
        <h2 className="text-2xl font-black">Pourquoi ne pas envoyer un mot de passe par message ?</h2>
        <p className="muted">
          Un SMS, un email ou un message WhatsApp reste dans l&apos;historique des deux téléphones, dans les sauvegardes
          et parfois sur des ordinateurs. Avec un lien à usage unique, l&apos;information disparaît dès qu&apos;elle a été lue.
        </p>
        <h2 className="mt-4 text-2xl font-black">Questions fréquentes</h2>
        <dl className="grid gap-4">
          {FAQ.map(([q, a]) => (
            <div key={q}><dt className="font-bold">{q}</dt><dd className="muted">{a}</dd></div>
          ))}
        </dl>
      </section>
    </main>
  );
}
