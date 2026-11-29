import type { Metadata } from "next";
import Link from "next/link";
import { publicQuiz, QUIZ_ID } from "@/lib/share";
import { getQuiz, leaderboard, sharingEnabled } from "@/server/quizzes";
import { SharedQuiz } from "./shared-quiz";

export const dynamic = "force-dynamic";

async function load(id: string) {
  if (!sharingEnabled() || !QUIZ_ID.test(id)) return null;
  const fiche = await getQuiz(id);
  return fiche ? { quiz: publicQuiz(fiche), ...(await leaderboard(id)) } : null;
}

export async function generateMetadata(props: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await props.params;
  const d = await load(id);
  return {
    title: d ? `Quiz : ${d.quiz.titre}` : "Quiz introuvable",
    description: "Fais ce quiz de révision en 10 questions et compare ta note avec ta classe.",
    robots: { index: false, follow: false },
  };
}

export default async function Page(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const d = await load(id);
  if (!d)
    return (
      <main className="mx-auto max-w-2xl px-4 pt-6">
        <h1 className="text-3xl font-black">Quiz introuvable</h1>
        <p className="mt-3 muted">Ce quiz a peut-être expiré (90 jours). Crée le tien à partir de ton cours :</p>
        <Link href="/" className="btn mt-4">Créer un quiz</Link>
      </main>
    );
  return (
    <main className="mx-auto max-w-2xl px-4 pt-4">
      <p className="text-sm font-bold uppercase tracking-wide text-indigo-600">Quiz de la classe · {d.participants} participant{d.participants > 1 ? "s" : ""}</p>
      <h1 className="mt-1 text-3xl font-black">{d.quiz.titre}</h1>
      <SharedQuiz id={id} quiz={d.quiz} />
      <p className="mt-10 text-center text-sm muted">
        Toi aussi, transforme ton cours en fiche et en quiz : <Link href="/" className="font-semibold text-indigo-600 underline">Révise Malin, gratuit</Link>
      </p>
    </main>
  );
}
