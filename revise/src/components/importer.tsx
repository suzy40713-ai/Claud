"use client";

import { useRef, useState } from "react";

/**
 * Import du cours : photos (lues par l'IA), PDF, Word (.docx) ou texte (lus dans le navigateur).
 * onText reçoit le texte extrait, que l'élève peut vérifier avant de créer sa fiche.
 */
const dynamicImport = new Function("u", "return import(u)") as (u: string) => Promise<unknown>;

type PdfJs = {
  GlobalWorkerOptions: { workerSrc: string };
  getDocument: (src: { data: ArrayBuffer }) => {
    promise: Promise<{ numPages: number; getPage: (n: number) => Promise<{ getTextContent: () => Promise<{ items: { str?: string; hasEOL?: boolean }[] }> }> }>;
  };
};
type Mammoth = { extractRawText: (o: { arrayBuffer: ArrayBuffer }) => Promise<{ value: string }> };

async function readPdf(file: File) {
  const pdfjs = (await dynamicImport("/vendor/pdf.min.mjs")) as PdfJs;
  pdfjs.GlobalWorkerOptions.workerSrc = "/vendor/pdf.worker.min.mjs";
  const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const pages: string[] = [];
  for (let n = 1; n <= Math.min(doc.numPages, 40); n++) {
    const content = await (await doc.getPage(n)).getTextContent();
    pages.push(content.items.map((i) => (i.str ?? "") + (i.hasEOL ? "\n" : "")).join(""));
  }
  return pages.join("\n\n").replace(/[ \t]+\n/g, "\n").trim();
}

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement("script");
    s.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(src));
    document.head.appendChild(s);
  });
}

async function readDocx(file: File) {
  await loadScript("/vendor/mammoth.browser.min.js");
  const mammoth = (window as unknown as { mammoth: Mammoth }).mammoth;
  return (await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() })).value.trim();
}

/** Réduit une photo (1600 px max, JPEG) pour l'envoyer rapidement. */
async function compress(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.85);
}

type TesseractWorker = { recognize: (img: Blob) => Promise<{ data: { text: string } }>; terminate: () => Promise<unknown> };
type TesseractLib = {
  createWorker: (lang: string, oem: number, opts: Record<string, unknown>) => Promise<TesseractWorker>;
};

/** Lecture des photos directement dans le navigateur (Tesseract, gratuit, la photo n'est pas envoyée). */
async function readPhotosLocally(files: File[], onProgress: (p: string) => void) {
  await loadScript("/vendor/tesseract/tesseract.min.js");
  const T = (window as unknown as { Tesseract: TesseractLib }).Tesseract;
  onProgress("Préparation du lecteur (première fois : quelques secondes)…");
  const worker = await T.createWorker("fra", 1, {
    workerPath: "/vendor/tesseract/worker.min.js",
    corePath: "/vendor/tesseract/core",
    langPath: "/vendor/tesseract/lang",
    gzip: true,
  });
  try {
    const pages: string[] = [];
    for (let i = 0; i < files.length; i++) {
      onProgress(`Lecture de la page ${i + 1} sur ${files.length}…`);
      const bitmap = await createImageBitmap(files[i]);
      const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob>((r) => canvas.toBlob((b) => r(b!), "image/png"));
      pages.push((await worker.recognize(blob)).data.text.trim());
    }
    return pages.filter(Boolean).join("\n\n").replace(/[ \t]+\n/g, "\n").trim();
  } finally {
    await worker.terminate();
  }
}

export function Importer({ onText }: { onText: (text: string, source: string) => void }) {
  const photoInput = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function photos(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    const list = [...files].slice(0, 4);
    if (files.length > 4) setError("4 photos maximum à la fois : seules les 4 premières sont lues.");
    setBusy(`Lecture de ${list.length} photo${list.length > 1 ? "s" : ""}… (≈ 10 s)`);
    try {
      const images = await Promise.all(list.map(compress));
      const res = await fetch("/api/photo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ images }) }).catch(() => null);
      const data = (await res?.json().catch(() => ({}))) as { text?: string; error?: string; code?: string } | undefined;
      if (res?.ok && data?.text) return onText(data.text, "photo");
      if (res && res.status !== 503 && data?.error && data.code !== "local") return setError(data.error);
      // Lecture par l'IA indisponible : lecture directement dans le navigateur.
      const text = await readPhotosLocally(list, setBusy);
      if (text.replace(/\s/g, "").length < 20)
        return setError("Aucun texte lisible trouvé. Prenez la photo de plus près, bien à plat et éclairée (l'écriture à la main est plus difficile à lire).");
      onText(text, "photo");
    } catch {
      setError("Impossible de lire cette image. Essayez une photo JPEG ou PNG.");
    } finally {
      setBusy(null);
      if (photoInput.current) photoInput.current.value = "";
    }
  }

  async function file(files: FileList | null) {
    const f = files?.[0];
    if (!f) return;
    setError(null);
    const name = f.name.toLowerCase();
    try {
      if (f.type.startsWith("image/")) return await photos(files);
      if (f.size > 20_000_000) return setError("Fichier trop lourd (20 Mo maximum).");
      setBusy("Lecture du fichier…");
      let text = "";
      if (name.endsWith(".pdf")) {
        text = await readPdf(f);
        if (text.length < 50) return setError("Ce PDF ne contient pas de texte (c'est sans doute un scan) : utilisez plutôt « Photo du cours ».");
      } else if (name.endsWith(".docx")) text = await readDocx(f);
      else if (name.endsWith(".txt") || name.endsWith(".md") || f.type.startsWith("text/")) text = (await f.text()).trim();
      else return setError("Format non pris en charge : PDF, Word (.docx), texte ou photo.");
      if (!text) return setError("Aucun texte trouvé dans ce fichier.");
      onText(text, "fichier");
    } catch {
      setError("Ce fichier n'a pas pu être lu. Essayez de copier-coller le texte.");
    } finally {
      setBusy(null);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  return (
    <div className="mt-2">
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-ghost" disabled={!!busy} onClick={() => photoInput.current?.click()} data-testid="btn-photo">
          📷 Photo du cours
        </button>
        <button type="button" className="btn btn-ghost" disabled={!!busy} onClick={() => fileInput.current?.click()} data-testid="btn-fichier">
          📄 Importer un fichier
        </button>
      </div>
      <input ref={photoInput} type="file" accept="image/*" capture="environment" multiple hidden onChange={(e) => photos(e.target.files)} data-testid="input-photo" />
      <input ref={fileInput} type="file" accept=".pdf,.docx,.txt,.md,image/*,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" hidden onChange={(e) => file(e.target.files)} data-testid="input-fichier" />
      <p className="mt-1 text-xs muted">Photos (jusqu&apos;à 4 pages, même manuscrites), PDF, Word ou texte. Vérifiez le texte avant de créer la fiche.</p>
      {busy ? <p className="mt-2 text-sm font-semibold text-indigo-700">{busy}</p> : null}
      {error ? <p className="mt-2 rounded-lg bg-amber-50 p-2 text-sm text-amber-900" role="alert">{error}</p> : null}
    </div>
  );
}
