import type { Metadata } from "next";
import { SECRET_ID } from "@/lib/rules";
import { secretExists } from "@/server/store";
import { Reveal } from "./reveal";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Message secret", robots: { index: false, follow: false } };

export default async function Page(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const exists = SECRET_ID.test(id) && (await secretExists(id));
  return (
    <main className="mx-auto max-w-2xl px-4 pt-6">
      <h1 className="mb-6 text-3xl font-black">🤫 Message secret</h1>
      <Reveal id={id} exists={exists} />
    </main>
  );
}
