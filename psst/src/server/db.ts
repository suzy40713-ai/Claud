import "server-only";
import postgres from "postgres";

let client: ReturnType<typeof postgres> | null = null;

export function sql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL manquante");
  client ??= postgres(url, { max: 5, idle_timeout: 20, prepare: false });
  return client;
}
