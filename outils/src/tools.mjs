// Définition des outils : page, formulaire, script de calcul, contenu explicatif et FAQ.
// Le script de chaque outil reçoit `c` (module de calcul), `$` (sélecteur) et `fmt` (formatage).

const n = (id, label, opts = {}) =>
  `<label class="f"><span>${label}</span><input id="${id}" type="${opts.type ?? "number"}" ${opts.step ? `step="${opts.step}"` : 'step="any"'} ${opts.value !== undefined ? `value="${opts.value}"` : ""} ${opts.min !== undefined ? `min="${opts.min}"` : ""} inputmode="decimal"></label>`;
const sel = (id, label, options) =>
  `<label class="f"><span>${label}</span><select id="${id}">${options.map(([v, t]) => `<option value="${v}">${t}</option>`).join("")}</select></label>`;

export const CATEGORIES = ["Argent et travail", "Dates et temps", "Calculs", "Texte et sécurité", "Santé"];

export const TOOLS = [
  {
    slug: "salaire-brut-net",
    cat: "Argent et travail",
    name: "Salaire brut en net",
    title: "Calcul salaire brut en net 2026 (et net en brut) – simulateur gratuit",
    description: "Convertissez votre salaire brut en net (mensuel ou annuel) selon votre statut : non-cadre, cadre ou fonction publique, avec le prélèvement à la source.",
    h1: "Calcul du salaire brut en net",
    intro: "Entrez votre salaire brut et votre statut : le simulateur estime votre salaire net avant et après impôt sur le revenu.",
    form: `<div class="grid">${n("brut", "Salaire brut (€)", { value: 2000 })}${sel("statut", "Statut", [["non-cadre", "Non-cadre (≈ 22 %)"], ["cadre", "Cadre (≈ 25 %)"], ["fonction-publique", "Fonction publique (≈ 15 %)"]])}${n("impot", "Taux de prélèvement à la source (%)", { value: 0 })}${sel("periode", "Période", [["mois", "Par mois"], ["an", "Par an"]])}</div>`,
    script: `const r=c.brutNet(+$("brut").value||0,$("statut").value,+$("impot").value||0);const p=$("periode").value==="an"?"par an":"par mois";
      return \`<p class="big">\${fmt.eur(r.net)} <small>net \${p}</small></p><p>Après prélèvement à la source : <b>\${fmt.eur(r.netApresImpot)}</b></p><p>Cotisations salariales estimées : \${fmt.eur(r.cotisations)}</p>\`;`,
    sections: [
      ["Comment passer du brut au net ?", "<p>Le salaire net correspond au salaire brut moins les cotisations salariales (sécurité sociale, retraite, CSG, CRDS…). Leur montant dépend du statut : environ <b>22 %</b> pour un salarié non-cadre du privé, <b>25 %</b> pour un cadre et <b>15 %</b> dans la fonction publique.</p><p>Formule simplifiée : <b>net = brut × (1 − taux de cotisations)</b>.</p>"],
      ["Exemple", "<p>Pour 2 000 € brut par mois en non-cadre : 2 000 × (1 − 0,22) = <b>1 560 € net</b>. Avec un taux de prélèvement à la source de 5 %, il reste environ 1 482 € sur le compte.</p>"],
      ["À savoir", "<p>Ce simulateur donne une <b>estimation</b>. Le montant exact dépend de votre convention collective, de votre mutuelle, des heures supplémentaires et de certaines exonérations. Votre fiche de paie fait foi.</p>"],
    ],
    faq: [
      ["Quelle est la différence entre net et net après impôt ?", "Le net (ou « net à payer avant impôt ») est le salaire après cotisations. Le prélèvement à la source est ensuite retiré pour obtenir ce qui arrive réellement sur votre compte."],
      ["Où trouver mon taux de prélèvement à la source ?", "Sur votre fiche de paie ou dans votre espace particulier sur impots.gouv.fr."],
      ["Le calcul est-il valable pour un apprenti ?", "Non : les apprentis bénéficient d'exonérations spécifiques. Utilisez ce simulateur comme ordre de grandeur seulement."],
    ],
  },
  {
    slug: "salaire-net-brut",
    cat: "Argent et travail",
    name: "Salaire net en brut",
    title: "Calcul salaire net en brut – simulateur gratuit",
    description: "Retrouvez le salaire brut à partir d'un salaire net, selon votre statut (non-cadre, cadre, fonction publique). Pratique pour négocier une offre d'emploi.",
    h1: "Calcul du salaire net en brut",
    intro: "Vous connaissez le net que vous voulez toucher ? Le simulateur estime le brut correspondant, celui qui figure dans les offres d'emploi.",
    form: `<div class="grid">${n("net", "Salaire net souhaité (€)", { value: 1800 })}${sel("statut", "Statut", [["non-cadre", "Non-cadre (≈ 22 %)"], ["cadre", "Cadre (≈ 25 %)"], ["fonction-publique", "Fonction publique (≈ 15 %)"]])}</div>`,
    script: `const b=c.netBrut(+$("net").value||0,$("statut").value);return \`<p class="big">\${fmt.eur(b)} <small>brut</small></p><p>Soit environ \${fmt.eur(b*12)} brut par an (sur 12 mois).</p>\`;`,
    sections: [
      ["Pourquoi convertir le net en brut ?", "<p>Les offres d'emploi et les négociations salariales se font presque toujours en brut annuel. Connaître le brut correspondant à votre besoin en net vous évite les mauvaises surprises.</p><p>Formule : <b>brut = net ÷ (1 − taux de cotisations)</b>.</p>"],
      ["Exemple", "<p>Pour toucher 1 800 € net en non-cadre : 1 800 ÷ 0,78 ≈ <b>2 308 € brut par mois</b>, soit environ 27 700 € brut sur 12 mois.</p>"],
      ["À savoir", "<p>Résultat indicatif : les taux réels varient selon l'entreprise, la mutuelle et la convention collective.</p>"],
    ],
    faq: [
      ["Le brut annuel inclut-il un 13e mois ?", "Ce simulateur calcule sur 12 mois. Si l'offre prévoit un 13e mois, divisez le brut annuel par 13 pour obtenir le brut mensuel."],
      ["Le taux est-il le même pour tous les cadres ?", "Non, c'est une moyenne. Il varie légèrement selon la caisse de retraite complémentaire et la prévoyance."],
    ],
  },
  {
    slug: "jours-entre-deux-dates",
    cat: "Dates et temps",
    name: "Jours entre deux dates",
    title: "Calcul du nombre de jours entre deux dates (et jours ouvrés)",
    description: "Calculez gratuitement le nombre de jours, de semaines et de jours ouvrés entre deux dates. Option pour inclure le dernier jour.",
    h1: "Nombre de jours entre deux dates",
    intro: "Choisissez deux dates : l'outil calcule le nombre de jours, de semaines et de jours ouvrés (du lundi au vendredi).",
    form: `<div class="grid">${n("d1", "Date de début", { type: "date" })}${n("d2", "Date de fin", { type: "date" })}<label class="f chk"><input id="inc" type="checkbox"> <span>Inclure le dernier jour</span></label></div>`,
    init: `const t=new Date();$("d1").value=t.toISOString().slice(0,10);t.setMonth(11,25);if(t<new Date())t.setFullYear(t.getFullYear()+1);$("d2").value=t.toISOString().slice(0,10);`,
    script: `if(!$("d1").value||!$("d2").value)return "";const r=c.joursEntre($("d1").value,$("d2").value,$("inc").checked);
      return \`<p class="big">\${r.jours} <small>jours</small></p><p>Soit \${r.semaines} semaine(s) et \${r.resteJours} jour(s).</p><p>Jours ouvrés (lundi–vendredi) : <b>\${r.ouvres}</b> <small>(hors jours fériés)</small></p>\`;`,
    sections: [
      ["Comment est fait le calcul ?", "<p>L'outil compte le nombre de jours calendaires entre les deux dates. Par défaut, le jour de départ est compté mais pas le jour d'arrivée (comme pour une durée). Cochez « Inclure le dernier jour » pour compter les deux, par exemple pour un séjour ou un congé.</p>"],
      ["Jours ouvrés ou ouvrables ?", "<p>Les <b>jours ouvrés</b> sont les jours travaillés dans l'entreprise, en général du lundi au vendredi. Les <b>jours ouvrables</b> vont du lundi au samedi. Les jours fériés ne sont pas retirés automatiquement : pensez à les déduire.</p>"],
    ],
    faq: [
      ["Combien de jours dans une année ?", "365 jours, ou 366 pour une année bissextile (divisible par 4, sauf les années séculaires non divisibles par 400)."],
      ["Le changement d'heure fausse-t-il le calcul ?", "Non, le calcul se fait en dates, sans tenir compte des heures."],
    ],
  },
  {
    slug: "compte-a-rebours",
    cat: "Dates et temps",
    name: "Compte à rebours",
    title: "Compte à rebours : combien de jours avant Noël, les vacances ou une date ?",
    description: "Combien de jours avant Noël, le Nouvel An ou n'importe quelle date ? Compte à rebours gratuit en jours, heures et minutes.",
    h1: "Compte à rebours jusqu'à une date",
    intro: "Choisissez un événement ou une date : le compte à rebours s'affiche en direct.",
    form: `<div class="grid">${sel("evt", "Événement", [["noel", "Noël"], ["nouvelan", "Nouvel An"], ["perso", "Autre date"]])}${n("date", "Date", { type: "date" })}</div>`,
    init: `const y=new Date().getFullYear();const setD=()=>{const v=$("evt").value;if(v==="perso")return;let d=v==="noel"?new Date(y,11,25):new Date(y+1,0,1);if(d<new Date())d.setFullYear(d.getFullYear()+1);$("date").value=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};$("evt").addEventListener("change",setD);setD();setInterval(update,1000);`,
    script: `if(!$("date").value)return "";const [y,m,d]=$("date").value.split("-").map(Number);const ms=new Date(y,m-1,d)-new Date();if(ms<=0)return '<p class="big">C\\'est aujourd\\'hui ou passé 🎉</p>';
      const j=Math.floor(ms/864e5),h=Math.floor(ms/36e5)%24,mi=Math.floor(ms/6e4)%60,s=Math.floor(ms/1e3)%60;return \`<p class="big">\${j} <small>jours</small></p><p>\${h} h \${mi} min \${s} s</p>\`;`,
    sections: [
      ["À quoi sert un compte à rebours ?", "<p>Préparer un événement (cadeaux de Noël, voyage, examen, mariage), se motiver avant une échéance ou faire patienter les enfants. Le compteur se met à jour chaque seconde.</p>"],
    ],
    faq: [
      ["Le compte tient-il compte de mon fuseau horaire ?", "Oui, il se base sur l'heure de votre appareil."],
      ["Puis-je partager le compte à rebours ?", "Partagez simplement l'adresse de cette page ; chaque personne verra le temps restant depuis son appareil."],
    ],
  },
  {
    slug: "calcul-age",
    cat: "Dates et temps",
    name: "Calcul de l'âge",
    title: "Calcul de l'âge exact (années, mois, jours) et prochain anniversaire",
    description: "Calculez votre âge exact en années, mois et jours, le nombre total de jours vécus et le nombre de jours avant votre prochain anniversaire.",
    h1: "Calcul de l'âge exact",
    intro: "Entrez une date de naissance : l'outil donne l'âge exact et le temps restant avant le prochain anniversaire.",
    form: `<div class="grid">${n("naiss", "Date de naissance", { type: "date", value: "2000-01-01" })}${n("ref", "À la date du", { type: "date" })}</div>`,
    init: `$("ref").value=new Date().toISOString().slice(0,10);`,
    script: `if(!$("naiss").value||!$("ref").value)return "";const r=c.age($("naiss").value,$("ref").value);if(r.totalJours<0)return "<p>La date de naissance doit être avant la date de référence.</p>";
      return \`<p class="big">\${r.ans} <small>ans</small></p><p>\${r.ans} ans, \${r.mois} mois et \${r.jours} jours</p><p>Soit <b>\${fmt.num(r.totalJours)}</b> jours vécus.</p><p>Prochain anniversaire dans <b>\${r.joursAvantAnniversaire}</b> jours.</p>\`;`,
    sections: [
      ["Comment calcule-t-on l'âge exact ?", "<p>On compte les années complètes depuis la naissance, puis les mois complets, puis les jours restants. Pour une naissance un 29 février, l'anniversaire est fêté le 1er mars les années non bissextiles.</p>"],
    ],
    faq: [
      ["À quel âge est-on majeur en France ?", "À 18 ans révolus, c'est-à-dire le jour de son 18e anniversaire."],
      ["Puis-je calculer un âge à une date passée ?", "Oui : changez la date de référence."],
    ],
  },
  {
    slug: "calcul-heures",
    cat: "Dates et temps",
    name: "Calcul d'heures",
    title: "Calcul d'heures travaillées entre deux horaires (avec pause)",
    description: "Calculez la durée entre deux heures, pause déduite, en heures-minutes et en heures décimales. Gère le travail de nuit (passage de minuit).",
    h1: "Calcul d'heures entre deux horaires",
    intro: "Indiquez l'heure de début, l'heure de fin et la pause : l'outil calcule le temps de travail.",
    form: `<div class="grid">${n("h1", "Début", { type: "time", value: "08:30" })}${n("h2", "Fin", { type: "time", value: "17:00" })}${n("pause", "Pause (minutes)", { value: 60 })}</div>`,
    script: `if(!$("h1").value||!$("h2").value)return "";const r=c.dureeHeures($("h1").value,$("h2").value,+$("pause").value||0);
      return \`<p class="big">\${r.heures} h \${String(r.minutes).padStart(2,"0")}</p><p>En heures décimales : <b>\${fmt.num(r.decimal)}</b> h</p>\`;`,
    sections: [
      ["Heures décimales : à quoi ça sert ?", "<p>Les logiciels de paie utilisent souvent les heures décimales : 7 h 30 = 7,5 h ; 7 h 15 = 7,25 h ; 7 h 45 = 7,75 h. Pour convertir, divisez les minutes par 60.</p>"],
      ["Travail de nuit", "<p>Si l'heure de fin est plus petite que l'heure de début (par exemple 22 h → 6 h), l'outil considère que vous avez terminé le lendemain.</p>"],
    ],
    faq: [["Comment calculer mes heures de la semaine ?", "Calculez chaque journée puis additionnez les heures décimales ; multipliez le total par 60 pour revenir aux minutes si besoin."]],
  },
  {
    slug: "calcul-pourcentage",
    cat: "Calculs",
    name: "Pourcentage",
    title: "Calcul de pourcentage : X % de Y, évolution, proportion",
    description: "Calculez un pourcentage d'un nombre, quel pourcentage représente une valeur, et le pourcentage d'augmentation ou de baisse entre deux valeurs.",
    h1: "Calcul de pourcentage",
    intro: "Trois calculs en un : un pourcentage d'un nombre, une proportion, et une évolution en %.",
    form: `<fieldset><legend>Combien font X % de Y ?</legend><div class="grid">${n("p1", "Pourcentage (%)", { value: 20 })}${n("v1", "de la valeur", { value: 150 })}</div><p id="o1" class="mini"></p></fieldset>
      <fieldset><legend>A représente quel % de B ?</legend><div class="grid">${n("a2", "Valeur A", { value: 30 })}${n("b2", "Valeur B", { value: 150 })}</div><p id="o2" class="mini"></p></fieldset>
      <fieldset><legend>Évolution entre deux valeurs</legend><div class="grid">${n("a3", "Valeur de départ", { value: 80 })}${n("b3", "Valeur d'arrivée", { value: 100 })}</div><p id="o3" class="mini"></p></fieldset>`,
    script: `$("o1").innerHTML=\`= <b>\${fmt.num(c.pourcentageDe(+$("p1").value,+$("v1").value))}</b>\`;
      const q=c.quelPourcentage(+$("a2").value,+$("b2").value);$("o2").innerHTML=isNaN(q)?"B ne peut pas être 0":\`= <b>\${fmt.num(q)} %</b>\`;
      const e=c.evolution(+$("a3").value,+$("b3").value);$("o3").innerHTML=isNaN(e)?"La valeur de départ ne peut pas être 0":\`= <b>\${e>0?"+":""}\${fmt.num(e)} %</b>\`;return "";`,
    sections: [
      ["Les formules", "<ul><li>X % de Y = Y × X ÷ 100</li><li>A en % de B = A ÷ B × 100</li><li>Évolution = (arrivée − départ) ÷ départ × 100</li></ul>"],
      ["Exemple", "<p>Un prix passe de 80 € à 100 € : (100 − 80) ÷ 80 × 100 = <b>+25 %</b>. Attention : une baisse de 25 % ne ramène pas de 100 à 80, mais de 100 à 75.</p>"],
    ],
    faq: [["Une hausse de 10 % puis une baisse de 10 % s'annulent-elles ?", "Non : 100 → 110 → 99. On perd 1 %, car la baisse s'applique sur une base plus grande."]],
  },
  {
    slug: "calcul-tva",
    cat: "Argent et travail",
    name: "TVA (HT / TTC)",
    title: "Calcul TVA : HT en TTC et TTC en HT (20 %, 10 %, 5,5 %, 2,1 %)",
    description: "Convertissez un montant HT en TTC ou TTC en HT avec les taux de TVA français (20 %, 10 %, 5,5 %, 2,1 %) et obtenez le montant de TVA.",
    h1: "Calcul de TVA : HT ↔ TTC",
    intro: "Entrez un montant, choisissez s'il est HT ou TTC et le taux : l'outil calcule le reste.",
    form: `<div class="grid">${n("m", "Montant (€)", { value: 100 })}${sel("depuis", "Le montant est", [["ht", "Hors taxes (HT)"], ["ttc", "Toutes taxes comprises (TTC)"]])}${sel("taux", "Taux de TVA", [["20", "20 % (taux normal)"], ["10", "10 % (intermédiaire)"], ["5.5", "5,5 % (réduit)"], ["2.1", "2,1 % (particulier)"]])}</div>`,
    script: `const r=c.tva(+$("m").value||0,+$("taux").value,$("depuis").value);return \`<p>HT : <b>\${fmt.eur(r.ht)}</b></p><p>TVA : <b>\${fmt.eur(r.tva)}</b></p><p class="big">\${fmt.eur(r.ttc)} <small>TTC</small></p>\`;`,
    sections: [
      ["Les formules", "<ul><li>TTC = HT × (1 + taux)</li><li>HT = TTC ÷ (1 + taux)</li><li>TVA = TTC − HT</li></ul><p>Exemple à 20 % : 100 € HT = 120 € TTC. À l'inverse, 120 € TTC = 100 € HT (et non 96 € : on ne retire pas 20 % du TTC).</p>"],
      ["Quel taux appliquer ?", "<p>20 % pour la plupart des biens et services, 10 % pour la restauration et certains travaux, 5,5 % pour les produits alimentaires de base et certains livres, 2,1 % pour quelques médicaments et la presse. Vérifiez votre cas sur le site officiel des impôts.</p>"],
    ],
    faq: [["Un auto-entrepreneur facture-t-il la TVA ?", "Pas tant qu'il reste sous les seuils de la franchise en base de TVA ; il indique alors « TVA non applicable, art. 293 B du CGI » sur ses factures."]],
  },
  {
    slug: "regle-de-trois",
    cat: "Calculs",
    name: "Règle de trois",
    title: "Règle de trois : calculatrice de proportionnalité en ligne",
    description: "Calculez une quatrième proportionnelle avec la règle de trois : si A donne B, combien donne C ? Exemples de recettes, prix et conversions.",
    h1: "Calculatrice de règle de trois",
    intro: "Si A correspond à B, à combien correspond C ? L'outil fait le produit en croix.",
    form: `<div class="grid">${n("a", "A", { value: 4 })}${n("b", "correspond à B", { value: 10 })}${n("cc", "Combien pour C ?", { value: 6 })}</div>`,
    script: `const r=c.regleDeTrois(+$("a").value,+$("b").value,+$("cc").value);return isNaN(r)?"<p>A ne peut pas être 0.</p>":\`<p class="big">\${fmt.num(r)}</p><p>Calcul : \${fmt.num(+$("b").value)} × \${fmt.num(+$("cc").value)} ÷ \${fmt.num(+$("a").value)}</p>\`;`,
    sections: [["Exemple", "<p>Une recette pour 4 personnes demande 10 œufs… pour 6 personnes il en faut 10 × 6 ÷ 4 = <b>15</b>. La règle de trois ne marche que si les grandeurs sont proportionnelles.</p>"]],
    faq: [["Qu'est-ce que le produit en croix ?", "C'est la même chose : on multiplie en diagonale (B × C) puis on divise par la valeur restante (A)."]],
  },
  {
    slug: "calcul-remise",
    cat: "Argent et travail",
    name: "Remise et soldes",
    title: "Calcul de remise et prix soldé (réductions successives)",
    description: "Calculez le prix après une remise en %, l'économie réalisée, et l'effet de deux réductions successives (soldes + code promo).",
    h1: "Calcul de remise et de prix soldé",
    intro: "Entrez le prix et la ou les réductions : l'outil donne le prix final et l'économie.",
    form: `<div class="grid">${n("prix", "Prix de départ (€)", { value: 100 })}${n("r1", "Remise (%)", { value: 30 })}${n("r2", "2e remise (%) – facultatif", { value: 0 })}</div>`,
    script: `const r=c.remise(+$("prix").value||0,+$("r1").value||0,+$("r2").value||0);return \`<p class="big">\${fmt.eur(r.prixFinal)}</p><p>Économie : <b>\${fmt.eur(r.economie)}</b> (remise totale \${fmt.num(r.remiseTotale)} %)</p>\`;`,
    sections: [["Deux remises ne s'additionnent pas", "<p>−50 % puis −20 % ne font pas −70 %, mais −60 % : 100 € → 50 € → 40 €. La seconde remise s'applique au prix déjà réduit.</p>"]],
    faq: [["Comment retrouver le prix d'origine ?", "Prix d'origine = prix soldé ÷ (1 − remise). Exemple : 70 € après −30 % → 70 ÷ 0,7 = 100 €."]],
  },
  {
    slug: "simulateur-pret",
    cat: "Argent et travail",
    name: "Mensualité de prêt",
    title: "Simulateur de prêt : calcul de mensualité et coût du crédit",
    description: "Calculez la mensualité d'un prêt à taux fixe (immobilier, auto, conso), le coût total et les intérêts, selon le montant, le taux et la durée.",
    h1: "Simulateur de mensualité de prêt",
    intro: "Indiquez le montant emprunté, le taux annuel et la durée : l'outil calcule la mensualité hors assurance.",
    form: `<div class="grid">${n("cap", "Montant emprunté (€)", { value: 150000 })}${n("taux", "Taux annuel (%)", { value: 3.2 })}${n("ans", "Durée (années)", { value: 20 })}</div>`,
    script: `const m=Math.round((+$("ans").value||0)*12);if(m<=0)return "";const r=c.mensualite(+$("cap").value||0,+$("taux").value||0,m);return \`<p class="big">\${fmt.eur(r.mensualite)} <small>/ mois</small></p><p>Coût total : <b>\${fmt.eur(r.coutTotal)}</b> dont <b>\${fmt.eur(r.interets)}</b> d'intérêts</p>\`;`,
    sections: [
      ["La formule", "<p>Mensualité = C × r ÷ (1 − (1 + r)<sup>−n</sup>), avec C le capital, r le taux mensuel (taux annuel ÷ 12) et n le nombre de mois.</p>"],
      ["À savoir", "<p>Le résultat n'inclut ni l'assurance emprunteur ni les frais de dossier ou de garantie. Seule l'offre de prêt de la banque fait foi.</p>"],
    ],
    faq: [["Qu'est-ce que le taux d'endettement ?", "La part de vos revenus consacrée aux crédits. Les banques retiennent en général un maximum de 35 % assurance comprise."]],
  },
  {
    slug: "interets-composes",
    cat: "Argent et travail",
    name: "Intérêts composés",
    title: "Calcul d'intérêts composés : simulateur d'épargne mensuelle",
    description: "Simulez la croissance d'une épargne avec versements mensuels et intérêts composés : capital final, total versé et intérêts gagnés.",
    h1: "Simulateur d'épargne et intérêts composés",
    intro: "Combien aurez-vous en épargnant chaque mois ? Le résultat est une simulation à taux constant.",
    form: `<div class="grid">${n("ini", "Capital de départ (€)", { value: 1000 })}${n("mens", "Versement mensuel (€)", { value: 100 })}${n("taux", "Rendement annuel (%)", { value: 3 })}${n("ans", "Durée (années)", { value: 10 })}</div>`,
    script: `const r=c.interetsComposes(+$("ini").value||0,+$("mens").value||0,+$("taux").value||0,Math.min(60,+$("ans").value||0));return \`<p class="big">\${fmt.eur(r.final)}</p><p>Total versé : \${fmt.eur(r.verse)} · Intérêts : <b>\${fmt.eur(r.interets)}</b></p>\`;`,
    sections: [["Comment ça marche ?", "<p>Avec les intérêts composés, les intérêts gagnés produisent eux-mêmes des intérêts. Plus la durée est longue, plus l'effet est fort. Le rendement réel d'un placement varie et n'est jamais garanti, sauf pour certains livrets réglementés à taux fixé par l'État (taux révisés régulièrement).</p>"]],
    faq: [["La simulation tient-elle compte des impôts ?", "Non. Selon le placement, les intérêts peuvent être imposés et soumis aux prélèvements sociaux."]],
  },
  {
    slug: "calcul-imc",
    cat: "Santé",
    name: "IMC",
    title: "Calcul IMC (indice de masse corporelle) adulte – gratuit",
    description: "Calculez votre IMC à partir de votre poids et de votre taille, avec la catégorie de corpulence selon l'Organisation mondiale de la santé.",
    h1: "Calcul de l'IMC",
    intro: "Entrez votre poids et votre taille : l'outil calcule votre indice de masse corporelle (adulte).",
    form: `<div class="grid">${n("poids", "Poids (kg)", { value: 70 })}${n("taille", "Taille (cm)", { value: 175 })}</div>`,
    script: `const t=+$("taille").value;if(!t)return "";const r=c.imc(+$("poids").value||0,t);return \`<p class="big">\${fmt.num(r.imc)}</p><p>\${r.categorie}</p>\`;`,
    sections: [
      ["Les catégories de l'OMS", "<ul><li>Moins de 18,5 : insuffisance pondérale</li><li>18,5 à 24,9 : corpulence normale</li><li>25 à 29,9 : surpoids</li><li>30 et plus : obésité</li></ul><p>Formule : IMC = poids (kg) ÷ taille (m)².</p>"],
      ["Limites", "<p>L'IMC est un indicateur simple qui ne distingue pas muscle et graisse et ne s'applique pas tel quel aux enfants, aux femmes enceintes ou aux sportifs. Il ne remplace pas l'avis d'un professionnel de santé.</p>"],
    ],
    faq: [["L'IMC est-il valable pour un enfant ?", "Non : chez l'enfant, l'IMC s'interprète avec des courbes selon l'âge et le sexe, avec un médecin."]],
  },
  {
    slug: "compteur-de-mots",
    cat: "Texte et sécurité",
    name: "Compteur de mots",
    title: "Compteur de mots et de caractères en ligne (avec et sans espaces)",
    description: "Comptez les mots, caractères (avec et sans espaces), phrases et paragraphes d'un texte, et estimez le temps de lecture. Gratuit, rien n'est enregistré.",
    h1: "Compteur de mots et de caractères",
    intro: "Collez votre texte : le décompte se fait en direct, dans votre navigateur. Rien n'est envoyé ni enregistré.",
    form: `<textarea id="txt" rows="10" placeholder="Collez ou tapez votre texte ici…"></textarea>`,
    script: `const r=c.compterTexte($("txt").value);return \`<div class="stats"><p><b>\${fmt.num(r.mots)}</b> mots</p><p><b>\${fmt.num(r.caracteres)}</b> caractères</p><p><b>\${fmt.num(r.sansEspaces)}</b> sans espaces</p><p><b>\${r.phrases}</b> phrases</p><p><b>\${r.paragraphes}</b> paragraphes</p><p>≈ <b>\${r.lectureMin}</b> min de lecture</p></div>\`;`,
    sections: [["À quoi ça sert ?", "<p>Respecter une limite de mots pour un devoir, un dossier ou un article, une limite de caractères pour un post (réseaux sociaux, annonce), ou estimer le temps de lecture d'un texte (environ 230 mots par minute).</p>"]],
    faq: [["Mon texte est-il enregistré ?", "Non, le comptage se fait entièrement dans votre navigateur."]],
  },
  {
    slug: "generateur-mot-de-passe",
    cat: "Texte et sécurité",
    name: "Générateur de mot de passe",
    title: "Générateur de mot de passe sécurisé et aléatoire (gratuit)",
    description: "Créez un mot de passe fort et aléatoire : longueur au choix, majuscules, chiffres et symboles. Généré dans votre navigateur, jamais envoyé.",
    h1: "Générateur de mot de passe sécurisé",
    intro: "Choisissez la longueur et les caractères : le mot de passe est généré dans votre navigateur avec un générateur aléatoire sécurisé.",
    form: `<div class="grid">${n("len", "Longueur", { value: 16, min: 6 })}<label class="f chk"><input id="maj" type="checkbox" checked> <span>Majuscules</span></label><label class="f chk"><input id="chi" type="checkbox" checked> <span>Chiffres</span></label><label class="f chk"><input id="sym" type="checkbox" checked> <span>Symboles</span></label></div><button type="button" id="regen" class="btn">Générer un autre</button>`,
    init: `$("regen").addEventListener("click",update);`,
    script: `const rnd=(m)=>{const a=new Uint32Array(1);const lim=Math.floor(4294967296/m)*m;do{crypto.getRandomValues(a)}while(a[0]>=lim);return a[0]%m};
      const p=c.motDePasse(Math.min(64,Math.max(6,+$("len").value||16)),{minuscules:true,majuscules:$("maj").checked,chiffres:$("chi").checked,symboles:$("sym").checked},rnd);
      return \`<p class="pw" id="pw">\${fmt.esc(p)}</p><button type="button" class="btn" onclick="navigator.clipboard.writeText(document.getElementById('pw').textContent);this.textContent='Copié ✔'">Copier</button>\`;`,
    sections: [["Qu'est-ce qu'un mot de passe fort ?", "<p>Au moins 12 à 16 caractères, mélangeant minuscules, majuscules, chiffres et symboles, et <b>différent pour chaque site</b>. Le plus simple est d'utiliser un gestionnaire de mots de passe.</p><p>Les caractères ambigus (l, 1, O, 0) sont exclus pour éviter les erreurs de saisie.</p>"]],
    faq: [["Le mot de passe est-il envoyé quelque part ?", "Non. Il est créé dans votre navigateur et n'est ni envoyé ni enregistré."]],
  },
  {
    slug: "tirage-au-sort",
    cat: "Calculs",
    name: "Tirage au sort",
    title: "Tirage au sort en ligne : noms, nombres, gagnants (gratuit)",
    description: "Faites un tirage au sort équitable parmi une liste de noms ou de participants : un ou plusieurs gagnants, sans doublon.",
    h1: "Tirage au sort en ligne",
    intro: "Une ligne par participant, choisissez le nombre de gagnants, puis lancez le tirage.",
    form: `<textarea id="liste" rows="8">Alice\nBenoît\nChloé\nDavid\nEmma</textarea><div class="grid">${n("nb", "Nombre de gagnants", { value: 1, min: 1 })}</div><button type="button" id="go" class="btn">Lancer le tirage</button>`,
    init: `$("go").addEventListener("click",()=>{window.__draw=true;update()});`,
    script: `if(!window.__draw)return "<p>Cliquez sur « Lancer le tirage ».</p>";window.__draw=false;const l=$("liste").value.split("\\n").map(s=>s.trim()).filter(Boolean);
      const rnd=(m)=>{const a=new Uint32Array(1);const lim=Math.floor(4294967296/m)*m;do{crypto.getRandomValues(a)}while(a[0]>=lim);return a[0]%m};
      const w=c.tirage(l,+$("nb").value||1,rnd);return w.length?\`<p>Gagnant(s) :</p><ol class="win">\${w.map(x=>"<li>"+fmt.esc(x)+"</li>").join("")}</ol><p class="mini">Tirage du \${new Date().toLocaleString("fr-FR")} parmi \${l.length} participants.</p>\`:"<p>Ajoutez au moins un participant.</p>";`,
    sections: [["Un tirage équitable", "<p>Le tirage utilise le générateur aléatoire sécurisé de votre navigateur et un mélange de Fisher-Yates : chaque participant a exactement la même chance. Pour un jeu-concours officiel, vérifiez les règles applicables (règlement, huissier le cas échéant).</p>"]],
    faq: [["Un même nom peut-il gagner deux fois ?", "Non, chaque gagnant est tiré sans remise. Si un nom apparaît deux fois dans la liste, il a deux chances."]],
  },
];
