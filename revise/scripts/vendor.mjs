// Copie les lecteurs PDF, Word et le lecteur de photos (Tesseract) dans public/vendor :
// tout est servi par le site lui-même (aucun CDN externe).
import { copyFileSync, mkdirSync, readdirSync } from "node:fs";
const v = "public/vendor";
for (const d of [v, `${v}/tesseract/core`, `${v}/tesseract/lang`]) mkdirSync(d, { recursive: true });
copyFileSync("node_modules/pdfjs-dist/build/pdf.min.mjs", `${v}/pdf.min.mjs`);
copyFileSync("node_modules/pdfjs-dist/build/pdf.worker.min.mjs", `${v}/pdf.worker.min.mjs`);
copyFileSync("node_modules/mammoth/mammoth.browser.min.js", `${v}/mammoth.browser.min.js`);
copyFileSync("node_modules/tesseract.js/dist/tesseract.min.js", `${v}/tesseract/tesseract.min.js`);
copyFileSync("node_modules/tesseract.js/dist/worker.min.js", `${v}/tesseract/worker.min.js`);
for (const f of readdirSync("node_modules/tesseract.js-core").filter((n) => n.endsWith("lstm.wasm.js")))
  copyFileSync(`node_modules/tesseract.js-core/${f}`, `${v}/tesseract/core/${f}`);
copyFileSync("node_modules/@tesseract.js-data/fra/4.0.0_best_int/fra.traineddata.gz", `${v}/tesseract/lang/fra.traineddata.gz`);
console.log("lecteurs PDF, Word et photo copiés dans public/vendor");
