/** ads.txt : ligne(s) fournie(s) par Google Ad Manager / AdSense, via la variable ADS_TXT. */
export function GET() {
  const body = (process.env.ADS_TXT ?? "").replace(/\\n/g, "\n");
  return new Response(body ? `${body}\n` : "", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
