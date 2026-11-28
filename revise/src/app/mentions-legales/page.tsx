import { legal } from "@/lib/legal";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mentions légales" };

export default function Page() {
  const l = legal();
  return (
    <main className="mx-auto max-w-3xl px-4 pt-6">
      <h1 className="text-3xl font-black">Mentions légales</h1>
      <div className="mt-6 grid gap-4 muted">
        <p>Éditeur : {l.company} ({l.form})<br />Adresse : {l.address}<br />SIREN : {l.siren}<br />Directeur de la publication : {l.director}<br />Contact : {l.email}</p>
        <p>Hébergement : Render Services, Inc., 525 Brannan Street, San Francisco, CA 94107, États-Unis.</p>
        <p>Les fiches et quiz sont générés automatiquement par une intelligence artificielle (Groq) à partir du texte fourni par l&apos;utilisateur. Ils peuvent contenir des erreurs et ne remplacent pas le cours ni l&apos;avis d&apos;un enseignant.</p>
      </div>
    </main>
  );
}
