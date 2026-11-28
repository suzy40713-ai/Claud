// Génère le site statique dans dist/ : une page par outil, accueil, pages légales, sitemap, robots, ads.txt.
// Variables (au build) : SITE_URL, SITE_NAME, CONTACT_EMAIL, ADSENSE_CLIENT (ca-pub-…), NEXT_PUBLIC_LEGAL_*.
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { CATEGORIES, TOOLS } from "./src/tools.mjs";

const SITE_URL = (process.env.SITE_URL || "http://localhost:8080").replace(/\/$/, "");
const SITE_NAME = process.env.SITE_NAME || "Outils Malins";
const CONTACT = process.env.CONTACT_EMAIL || process.env.NEXT_PUBLIC_LEGAL_EMAIL || "contact@exemple.fr";
const ADS = (process.env.ADSENSE_CLIENT || "").trim();
const L = (k) => process.env[`NEXT_PUBLIC_LEGAL_${k}`]?.trim() || "à compléter";
if (ADS && !/^ca-pub-\d{10,20}$/.test(ADS)) throw new Error("ADSENSE_CLIENT doit ressembler à ca-pub-1234567890123456");

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const out = "dist";
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const CSS = `:root{--bg:#f7f7fb;--fg:#17172b;--mut:#5b5b72;--card:#fff;--line:#e4e4ee;--acc:#4f46e5;--acc2:#eef0ff}
@media (prefers-color-scheme:dark){:root{--bg:#0f0f1a;--fg:#ececf6;--mut:#a3a3bd;--card:#191928;--line:#2c2c40;--acc:#8b85ff;--acc2:#24224a}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:var(--acc)}header,main,footer{max-width:880px;margin:0 auto;padding:0 16px}
header{display:flex;justify-content:space-between;align-items:center;padding-top:16px;padding-bottom:16px}
.logo{font-weight:800;font-size:20px;text-decoration:none;color:var(--fg)}.logo b{color:var(--acc)}
h1{font-size:clamp(26px,5vw,38px);line-height:1.15;margin:8px 0 8px}h2{font-size:22px;margin:28px 0 8px}
.intro{color:var(--mut);margin-top:0}.tool{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:20px;margin:20px 0}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px}
.f{display:flex;flex-direction:column;gap:4px;font-size:14px;color:var(--mut)}.f.chk{flex-direction:row;align-items:center;gap:8px;padding-top:24px}
input,select,textarea{font:inherit;color:var(--fg);background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:10px 12px;width:100%}
input[type=checkbox]{width:auto}textarea{margin-bottom:12px}
fieldset{border:1px solid var(--line);border-radius:12px;margin:0 0 12px;padding:12px}legend{font-weight:700;padding:0 6px}
.res{margin-top:16px;background:var(--acc2);border-radius:12px;padding:14px 16px;min-height:20px}.res p{margin:4px 0}.res:empty{display:none}
.big{font-size:34px;font-weight:800;line-height:1.1}.big small{font-size:16px;font-weight:600;color:var(--mut)}
.mini{margin:8px 0 0;font-size:15px}.btn{font:inherit;font-weight:700;background:var(--acc);color:#fff;border:0;border-radius:999px;padding:10px 18px;cursor:pointer;margin-top:12px}
.pw{font:600 22px ui-monospace,Menlo,monospace;word-break:break-all}.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:4px}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px}.card{display:block;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 16px;text-decoration:none;color:var(--fg)}
.card:hover{border-color:var(--acc)}.card b{display:block}.card span{font-size:14px;color:var(--mut)}
.faq dt{font-weight:700;margin-top:12px}.faq dd{margin:4px 0 0;color:var(--mut)}.crumbs{font-size:14px;color:var(--mut)}
footer{border-top:1px solid var(--line);margin-top:48px;padding-top:20px;padding-bottom:40px;font-size:14px;color:var(--mut)}footer a{color:var(--mut);margin-right:14px}`;
writeFileSync(`${out}/style.css`, CSS);
copyFileSync("src/calc.mjs", `${out}/calc.mjs`);

const adsHead = ADS
  ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADS}" crossorigin="anonymous"></script>`
  : "";

function page({ path, title, description, body, jsonLd = [], script = "" }) {
  const url = `${SITE_URL}${path}`;
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}"><meta property="og:type" content="website">
<link rel="stylesheet" href="/style.css">${adsHead}
${jsonLd.map((d) => `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, "\\u003c")}</script>`).join("")}
</head><body><header><a class="logo" href="/">Outils <b>Malins</b></a><a href="/#outils">Tous les outils</a></header>
<main>${body}</main>
<footer><p>${esc(SITE_NAME)} : des outils gratuits, simples et sans inscription. Les calculs se font dans votre navigateur.</p>
<p><a href="/mentions-legales/">Mentions légales</a><a href="/confidentialite/">Confidentialité et cookies</a><a href="/contact/">Contact</a></p></footer>
${script}</body></html>`;
}

const toolScript = (t) => `<script type="module">
import * as c from "/calc.mjs";
const $=(id)=>document.getElementById(id);
const fmt={eur:(x)=>x.toLocaleString("fr-FR",{style:"currency",currency:"EUR"}),num:(x)=>x.toLocaleString("fr-FR",{maximumFractionDigits:2}),esc:(s)=>String(s).replace(/[&<>"]/g,(ch)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[ch])};
function compute(){${t.script}}
function update(){try{const h=compute();if(h!==undefined)$("res").innerHTML=h}catch(e){$("res").innerHTML="<p>Vérifiez les valeurs saisies.</p>"}}
${t.init ?? ""}
document.querySelectorAll("#tool input,#tool select,#tool textarea").forEach((el)=>el.addEventListener("input",update));
update();
</script>`;

const urls = ["/"];
for (const t of TOOLS) {
  const others = TOOLS.filter((o) => o.cat === t.cat && o.slug !== t.slug).slice(0, 4);
  const body = `<p class="crumbs"><a href="/">Accueil</a> › ${esc(t.cat)}</p>
<h1>${esc(t.h1)}</h1><p class="intro">${esc(t.intro)}</p>
<section class="tool" id="tool">${t.form}<div class="res" id="res" aria-live="polite"></div></section>
${t.sections.map(([h, html]) => `<h2>${esc(h)}</h2>${html}`).join("")}
<h2>Questions fréquentes</h2><dl class="faq">${t.faq.map(([q, a]) => `<dt>${esc(q)}</dt><dd>${esc(a)}</dd>`).join("")}</dl>
${others.length ? `<h2>Outils similaires</h2><div class="cards">${others.map((o) => `<a class="card" href="/${o.slug}/"><b>${esc(o.name)}</b><span>${esc(o.intro)}</span></a>`).join("")}</div>` : ""}`;
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "WebApplication", name: t.h1, url: `${SITE_URL}/${t.slug}/`, applicationCategory: "UtilitiesApplication", operatingSystem: "Tous", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" }, inLanguage: "fr-FR" },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: t.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ];
  mkdirSync(`${out}/${t.slug}`, { recursive: true });
  writeFileSync(`${out}/${t.slug}/index.html`, page({ path: `/${t.slug}/`, title: t.title, description: t.description, body, jsonLd, script: toolScript(t) }));
  urls.push(`/${t.slug}/`);
}

const home = `<h1>Outils gratuits en ligne, simples et rapides</h1>
<p class="intro">Salaire brut en net, jours entre deux dates, TVA, pourcentages, prêt, mot de passe… ${TOOLS.length} outils gratuits, sans inscription. Les calculs se font directement dans votre navigateur.</p>
<div id="outils">${CATEGORIES.map((cat) => {
  const list = TOOLS.filter((t) => t.cat === cat);
  return list.length ? `<h2>${esc(cat)}</h2><div class="cards">${list.map((t) => `<a class="card" href="/${t.slug}/"><b>${esc(t.name)}</b><span>${esc(t.intro)}</span></a>`).join("")}</div>` : "";
}).join("")}</div>`;
writeFileSync(`${out}/index.html`, page({ path: "/", title: `${SITE_NAME} : outils et calculateurs gratuits en ligne`, description: "Calculateurs et outils gratuits en français : salaire brut net, jours entre deux dates, TVA, pourcentage, prêt, IMC, mot de passe, tirage au sort.", body: home, jsonLd: [{ "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: `${SITE_URL}/`, inLanguage: "fr-FR" }] }));

const legalPages = {
  "mentions-legales": ["Mentions légales", `<p>Éditeur : ${esc(L("COMPANY"))} (${esc(L("FORM"))})<br>Adresse : ${esc(L("ADDRESS"))}<br>SIREN : ${esc(L("SIREN"))}<br>Directeur de la publication : ${esc(L("DIRECTOR"))}<br>Contact : ${esc(CONTACT)}</p><p>Hébergement : Render Services, Inc., 525 Brannan Street, San Francisco, CA 94107, États-Unis.</p><p>Les résultats des outils sont fournis à titre indicatif et ne remplacent pas l'avis d'un professionnel (comptable, banque, médecin, administration).</p>`],
  confidentialite: ["Confidentialité et cookies", `<p>Les calculs se font dans votre navigateur : les valeurs que vous saisissez ne sont ni envoyées ni enregistrées par ${esc(SITE_NAME)}.</p>
<h2>Publicité et cookies</h2><p>Ce site peut afficher des publicités fournies par Google (AdSense). Google et ses partenaires peuvent utiliser des cookies pour diffuser des annonces en fonction de vos visites sur ce site et d'autres sites. Avec votre accord (demandé par le bandeau de consentement), ces annonces peuvent être personnalisées ; sans accord, seules des annonces non personnalisées sont affichées.</p>
<p>Vous pouvez gérer vos choix à tout moment via le lien de gestion du consentement affiché en bas de page, ou dans les paramètres des annonces Google (adssettings.google.com). Plus d'informations : <a href="https://policies.google.com/technologies/partner-sites" rel="nofollow">comment Google utilise les données des sites partenaires</a>.</p>
<h2>Vos droits</h2><p>Pour toute question sur vos données : ${esc(CONTACT)}. Vous pouvez aussi saisir la CNIL (cnil.fr).</p>`],
  contact: ["Contact", `<p>Une question, une erreur dans un calcul, une idée d'outil ? Écrivez-nous : <a href="mailto:${esc(CONTACT)}">${esc(CONTACT)}</a>.</p>`],
};
for (const [slug, [title, html]] of Object.entries(legalPages)) {
  mkdirSync(`${out}/${slug}`, { recursive: true });
  writeFileSync(`${out}/${slug}/index.html`, page({ path: `/${slug}/`, title: `${title} · ${SITE_NAME}`, description: `${title} du site ${SITE_NAME}.`, body: `<h1>${esc(title)}</h1>${html}` }));
}
writeFileSync(`${out}/404.html`, page({ path: "/404.html", title: `Page introuvable · ${SITE_NAME}`, description: "Page introuvable.", body: `<h1>Page introuvable</h1><p><a href="/">Voir tous les outils</a></p>` }));

const today = new Date().toISOString().slice(0, 10);
writeFileSync(`${out}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${SITE_URL}${u}</loc><lastmod>${today}</lastmod></url>`).join("\n")}\n</urlset>\n`);
writeFileSync(`${out}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`);
if (ADS) writeFileSync(`${out}/ads.txt`, `google.com, ${ADS.replace("ca-", "")}, DIRECT, f08c47fec0942fa0\n`);
console.log(`${TOOLS.length} outils, ${urls.length} pages dans ${out}/ (AdSense : ${ADS ? "activé" : "non configuré"})`);
