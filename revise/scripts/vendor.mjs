// Copie les lecteurs PDF et Word dans public/vendor : servis par le site lui-même (aucun CDN externe).
import { copyFileSync, mkdirSync } from "node:fs";
mkdirSync("public/vendor", { recursive: true });
copyFileSync("node_modules/pdfjs-dist/build/pdf.min.mjs", "public/vendor/pdf.min.mjs");
copyFileSync("node_modules/pdfjs-dist/build/pdf.worker.min.mjs", "public/vendor/pdf.worker.min.mjs");
copyFileSync("node_modules/mammoth/mammoth.browser.min.js", "public/vendor/mammoth.browser.min.js");
console.log("lecteurs PDF et Word copiés dans public/vendor");
