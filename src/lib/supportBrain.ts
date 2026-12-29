/**
 * Assistente autonomo Gaming Relax — knowledge base sul progetto.
 */
export type SupportLink = { label: string; href: string };
export type SupportReply = { text: string; links?: SupportLink[] };

function n(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w\s]/g, " ").replace(/\s+/g, " ").trim();
}
function has(input: string, ...words: string[]) {
  const t = n(input);
  return words.some((w) => {
    const k = n(w);
    if (!k) return false;
    if (t.includes(k)) return true;
    return t.split(" ").some((tok) => tok === k || (k.length >= 4 && tok.includes(k)));
  });
}

type Intent =
  | "greeting" | "thanks" | "bye" | "who" | "services" | "store" | "custom" | "store_vs_custom"
  | "pricing" | "timeline" | "order" | "payment" | "gift" | "discount" | "preventivo" | "contact"
  | "hours" | "forum" | "portfolio" | "tech" | "bot_discord" | "website" | "ecommerce" | "automation"
  | "account" | "invoice" | "refund" | "privacy" | "reviews" | "novita" | "partners" | "hosting"
  | "revisions" | "human" | "language" | "how_it_works" | "security" | "fallback";

function detectIntent(raw: string): Intent {
  const t = n(raw);
  if (!t) return "greeting";
  if (has(t, "ciao", "salve", "buongiorno", "buonasera", "hey", "hola", "hi", "hello", "ehi", "buondi")) return "greeting";
  if (has(t, "grazie", "thanks", "thank you", "perfetto", "ok grazie", "chiaro", "super", "ottimo")) return "thanks";
  if (has(t, "arrivederci", "ciao ciao", "a presto", "bye")) return "bye";
  if (has(t, "parla con", "operatore", "umano", "persona vera", "staff umano", "non bot")) return "human";
  if (has(t, "inglese", "english", "lingua")) return "language";
  if (has(t, "privacy", "gdpr", "dati personali", "cookie")) return "privacy";
  if (has(t, "sicurezza", "sicuro", "ssl", "https", "hacker")) return "security";
  if (has(t, "rimborso", "refund", "reso", "disdici", "disdire", "cancellare abbonamento", "storno")) return "refund";
  if (has(t, "fattura", "iva", "partita iva", "ricevuta", "documento fiscale")) return "invoice";
  if (has(t, "sconto", "coupon", "codice sconto", "promo", "promozione")) return "discount";
  if (has(t, "recension", "feedback", "opinioni")) return "reviews";
  if (has(t, "novita", "news", "notizie", "aggiornamenti sito")) return "novita";
  if (has(t, "partner", "collaboraz", "affilia")) return "partners";
  if (has(t, "hosting", "dominio", "server", "deploy", "vercel")) return "hosting";
  if (has(t, "revision", "modifiche dopo", "round di", "correzioni")) return "revisions";
  if (has(t, "come funziona", "come ordino", "da dove inizio", "primo passo")) return "how_it_works";
  if (has(t, "differenza store", "store o custom", "differenza tra", "meglio store", "meglio custom")) return "store_vs_custom";
  if (has(t, "chi siete", "chi sei", "team", "azienda", "studio", "gaming relax", "cosa fate")) return "who";
  if (has(t, "orari", "quando rispondete", "disponibili", "h24", "weekend", "domenica", "sabato")) return "hours";
  if (has(t, "gift card", "gift", "buono regalo", "voucher")) return "gift";
  if (has(t, "preventivo", "preventivi", "stima", "preventivare")) return "preventivo";
  if (has(t, "paypal", "carta di credito", "carta di debito", "pagamento", "pagare", "bonifico", "metodi di pagamento", "stripe", "checkout", "come si paga")) return "payment";
  if (has(t, "carrello", "ordine", "ordinare", "acquistare", "comprare", "checkout")) return "order";
  if (has(t, "forum", "community", "discussione", "thread")) return "forum";
  if (has(t, "portfolio", "lavori", "progetti fatti", "case study", "esempi")) return "portfolio";
  if (has(t, "login", "registr", "account", "profilo", "password", "accedere")) return "account";
  if (has(t, "contatt", "email", "scrivervi", "supporto", "assistenza", "aiuto umano")) return "contact";
  if (has(t, "tempo", "tempi", "consegna", "quanto tempo", "giorni", "settimane", "scadenza")) return "timeline";
  if (has(t, "prezzo", "prezzi", "costo", "costa", "tariff", "budget", "euro", "quanto costa")) return "pricing";
  if (has(t, "e-commerce", "ecommerce", "negozio online", "shop online")) return "ecommerce";
  if (has(t, "automaz", "integraz", "webhook", "api esterne", "google sheets", "pipeline")) return "automation";
  if (has(t, "bot discord", "bot", "discord", "ticket bot", "economia bot")) return "bot_discord";
  if (has(t, "sito", "siti", "landing", "web app", "sito web", "dashboard")) return "website";
  if (has(t, "store", "abbonamento", "mensile", "piano store", "canone")) return "store";
  if (has(t, "custom", "su misura", "personalizzato", "software custom", "acquisto permanente")) return "custom";
  if (has(t, "typescript", "next", "react", "tecnolog", "stack", "come sviluppate", "firebase", "tailwind")) return "tech";
  if (has(t, "servizi", "offrite", "cosa offrite", "catalogo", "prodotti", "soluzioni")) return "services";
  if (t.length < 14 && has(t, "bot", "sito", "app", "store", "custom")) {
    if (has(t, "bot")) return "bot_discord";
    if (has(t, "store")) return "store";
    if (has(t, "custom")) return "custom";
    if (has(t, "sito", "app")) return "website";
  }
  return "fallback";
}

const L = (items: [string, string][]): SupportLink[] => items.map(([label, href]) => ({ label, href }));

const KNOWLEDGE: Record<Intent, SupportReply> = {
  greeting: { text: "Ciao! Sono l'assistente di Gaming Relax. Ti aiuto su Store (abbonamenti), Custom (acquisti permanenti), prezzi, tempi, pagamenti, gift card, preventivo, forum e contatti. Scrivi pure cosa ti serve.", links: L([["Custom","/custom"],["Store","/store"],["Preventivo","/preventivo"]]) },
  thanks: { text: "Prego. Se ti serve altro — confronto Store/Custom, checkout o contatti staff — dimmi pure.", links: L([["Home","/"],["Contatti","/contatti"]]) },
  bye: { text: "A presto. Quando vuoi riapri la chat o passa da Contatti. Buon coding!", links: L([["Home","/"]]) },
  who: { text: "Gaming Relax e uno studio di sviluppo italiano: siti, web app, bot Discord, software e automazioni. Stack tipico TypeScript/Next.js/Firebase, consegna in produzione reale. Vedi Chi siamo e Portfolio.", links: L([["Chi siamo","/chi-siamo"],["Portfolio","/portfolio"]]) },
  services: { text: "Offriamo:\n1) Store — prodotti pronti in abbonamento mensile (es. bot Discord).\n2) Custom — lavori nostri permanenti (landing, e-commerce, web app, bot suite, automazioni).\n3) Preventivo guidato per scope fuori catalogo.\n4) Forum, gift card, assistenza.\nDimmi bot, sito o app e ti indirizzo.", links: L([["Store","/store"],["Custom","/custom"],["Preventivo","/preventivo"]]) },
  store: { text: "Store = catalogo abbonamenti mensili. Prezzi e feature sulla scheda; carrello → checkout → attivazione; gestisci dal profilo e interrompi quando non ti serve. Se non basta, valuta Custom o preventivo.", links: L([["Store","/store"],["Carrello","/carrello"],["Custom","/custom"]]) },
  custom: { text: "Custom = prodotti/progetti fatti da noi (landing, web app, e-commerce, bot, automazioni). Acquisto permanente: restano tuoi. Schede con piani e prezzi; fuori catalogo usa il preventivo.", links: L([["Custom","/custom"],["Preventivo","/preventivo"]]) },
  store_vs_custom: { text: "Store = canone mensile, prodotto pronto.\nCustom = di solito permanente (una tantum o piani evolutivi), resta tuo.\nEsempio bot: Store per piano standard; Custom per suite su misura. Dimmi budget e obiettivo.", links: L([["Store","/store"],["Custom","/custom"],["Preventivo","/preventivo"]]) },
  pricing: { text: "I prezzi sono sulle schede.\n• Store: canoni mensili.\n• Custom: da qualche centinaio di euro in su (vedi da €…).\n• Fuori catalogo: preventivo senza impegno.\nIn checkout: sconti, gift card, IVA stimata.", links: L([["Store","/store"],["Custom","/custom"],["Preventivo","/preventivo"]]) },
  timeline: { text: "Store/catalogo: dopo ordine e conferma, attivazione secondo istruzioni.\nCustom: giorni/settimane in base al prodotto.\nSu misura: milestone dopo il preventivo. Segnala le deadline in preventivo o Contatti.", links: L([["Preventivo","/preventivo"],["Contatti","/contatti"]]) },
  order: { text: "Ordine: scegli Store o Custom → piano se presente → carrello → checkout (dati + pagamento + eventuale gift card) → conferma. Segui email/profilo; lo staff completa attivazioni dove serve.", links: L([["Store","/store"],["Custom","/custom"],["Carrello","/carrello"]]) },
  payment: { text: "Checkout: metodi attivi (PayPal, carta, altri se abilitati). Carta: numero, scadenza, CVC, nome — non salvati in chiaro. Gift card in checkout. Problemi: Contatti senza dati sensibili carta.", links: L([["Checkout","/checkout"],["Contatti","/contatti"]]) },
  gift: { text: "Gift card/voucher: assegnate dallo staff a un'email; saldo in Profilo (#gift); codice in checkout. Accedi con la stessa email dell'assegnazione.", links: L([["Profilo / Gift","/profilo#gift"],["Checkout","/checkout"]]) },
  discount: { text: "Sconti: % in scheda, coupon in checkout se attivi, gift card come credito. Le promo cambiano: prova il codice in carrello.", links: L([["Store","/store"],["Carrello","/carrello"]]) },
  preventivo: { text: "Preventivo guidato: tipo progetto, budget, tempi in pochi step. Risposta staff di solito entro 24h lavorative, senza impegno. Prodotti in catalogo: spesso basta la scheda.", links: L([["Preventivo","/preventivo"],["Custom","/custom"],["Contatti","/contatti"]]) },
  contact: { text: "Contatti: form sul sito o supportogamingrelax@gmail.com.\nOrari: Lun–Ven 10–19, Sab 10–14, Dom chiuso.\nFuori orario: form, email e questa chat.", links: L([["Contatti","/contatti"],["Preventivo","/preventivo"]]) },
  hours: { text: "Supporto umano: Lun–Ven 10:00–19:00, Sab 10:00–14:00, Dom chiuso. Questa chat e disponibile anche fuori orario per orientarti.", links: L([["Contatti","/contatti"]]) },
  forum: { text: "Forum = community (canali e discussioni). Alcune aree richiedono login/ruoli. Per ordini privati meglio Contatti o profilo.", links: L([["Forum","/forum"],["Contatti","/contatti"]]) },
  portfolio: { text: "Portfolio: esempi di lavori. Non e un listino prezzi — per un lavoro simile apri Custom o preventivo.", links: L([["Portfolio","/portfolio"],["Preventivo","/preventivo"]]) },
  tech: { text: "Stack tipico: Next.js, React, TypeScript, Tailwind, Framer Motion, Firebase, API Discord, deploy moderno (es. Vercel). Adattabile in preventivo.", links: L([["Custom","/custom"],["Chi siamo","/chi-siamo"]]) },
  bot_discord: { text: "Bot Discord: Store per piani mensili (Base/Pro…); Custom per suite/build su misura. Dopo l'ordine, attivazione secondo istruzioni ricevute.", links: L([["Store","/store"],["Custom","/custom"],["Preventivo","/preventivo"]]) },
  website: { text: "Siti e web app: landing, corporate, dashboard, e-commerce in Custom con prezzi e piani. Scope particolare → preventivo.", links: L([["Custom","/custom"],["Preventivo","/preventivo"],["Portfolio","/portfolio"]]) },
  ecommerce: { text: "E-commerce in Custom: catalogo, carrello, checkout, pagamenti, pannello ordini. Piani Starter/Pro; marketplace complessi → preventivo.", links: L([["Custom","/custom"],["Preventivo","/preventivo"]]) },
  automation: { text: "Automazioni: Discord, Google, API, webhook, tool interni. Pacchetti in Custom; tanti sistemi → preventivo con elenco tool.", links: L([["Custom","/custom"],["Preventivo","/preventivo"]]) },
  account: { text: "Account: registrati/accedi (anche Google se abilitato). Profilo: dati, ordini, gift card. Recupero password da login; problemi → Contatti.", links: L([["Accedi","/login"],["Registrati","/register"],["Profilo","/profilo"]]) },
  invoice: { text: "Fattura: in checkout inserisci ragione sociale, P.IVA/CF. IVA stimata in riepilogo. Copia o correzioni: Contatti con n. ordine.", links: L([["Checkout","/checkout"],["Contatti","/contatti"]]) },
  refund: { text: "Rimborsi/disdette: Store — interrompi rinnovi secondo Termini; Custom — caso per caso. Scrivi a Contatti con n. ordine. Leggi Termini.", links: L([["Termini","/termini"],["Contatti","/contatti"]]) },
  privacy: { text: "Privacy: dati per account/ordini come da Privacy Policy; cookie con banner. Non inviare password o PIN carta in chat. Diritti GDPR → Contatti.", links: L([["Privacy","/privacy"],["Cookie","/cookie"]]) },
  reviews: { text: "Recensioni nella pagina dedicata. Dopo un ordine puoi lasciare feedback li o via Contatti.", links: L([["Recensioni","/recensioni"],["Contatti","/contatti"]]) },
  novita: { text: "Novita: annunci e aggiornamenti prodotti dello studio.", links: L([["Novita","/novita"],["Store","/store"]]) },
  partners: { text: "Partner in home/sezioni dedicate. Proposte commerciali: Contatti con presentazione breve.", links: L([["Home","/"],["Contatti","/contatti"]]) },
  hosting: { text: "Hosting: web tipicamente su infrastruttura moderna (HTTPS). Bot/backend possono avere hosting nel piano. Domini: tuoi o in fase progetto.", links: L([["Custom","/custom"],["Preventivo","/preventivo"]]) },
  revisions: { text: "Revisioni: spesso 1+ round nei pacchetti Custom. Fuori scope o post-consegna si quotano a parte/retainer. Leggi cosa include la scheda.", links: L([["Custom","/custom"],["Preventivo","/preventivo"]]) },
  human: { text: "Chat automatica. Staff: Contatti (form/email supportogamingrelax@gmail.com), preventivo, forum. Orari Lun–Ven 10–19, Sab 10–14.", links: L([["Contatti","/contatti"],["Preventivo","/preventivo"]]) },
  language: { text: "Sito e assistente in italiano. Per English: Contatti in English — staff risponde quando possibile.", links: L([["Contact","/contatti"]]) },
  how_it_works: { text: "1) Sfoglia Store o Custom e apri le schede.\n2) Carrello + checkout, oppure preventivo se su misura.\n3) Email/profilo per conferma e istruzioni.\nDimmi se ti serve bot, sito o app.", links: L([["Store","/store"],["Custom","/custom"],["Preventivo","/preventivo"]]) },
  security: { text: "HTTPS, auth standard. Non condividere password, token bot o dati carta in chat/forum. Accessi sospetti: cambia password e Contatti.", links: L([["Privacy","/privacy"],["Contatti","/contatti"]]) },
  fallback: { text: "Non ho collegato la domanda a una voce precisa. Posso aiutarti su Store, Custom, prezzi, ordini, pagamenti, gift card, preventivo, account, fatture, rimborsi e contatti. Riformula in una frase oppure apri Contatti.", links: L([["Contatti","/contatti"],["Preventivo","/preventivo"],["Custom","/custom"],["Store","/store"]]) },
};

export function suggestionsForPath(pathname: string): string[] {
  if (pathname.startsWith("/store")) return ["Come funziona lo Store?", "Differenza con Custom", "Come pago?", "Tempi attivazione"];
  if (pathname.startsWith("/custom")) return ["Cosa include Custom?", "E permanente?", "Preventivo", "Quanto costa un sito?"];
  if (pathname.startsWith("/checkout") || pathname.startsWith("/carrello")) return ["Metodi di pagamento", "Gift card", "Fattura", "Tempi dopo l'ordine"];
  if (pathname.startsWith("/forum")) return ["Come funziona il forum?", "Contatti staff", "Cosa offrite?"];
  if (pathname.startsWith("/preventivo")) return ["Cosa serve per il preventivo?", "Tempi di risposta", "Store o Custom?"];
  if (pathname.startsWith("/profilo")) return ["Dove vedo le gift card?", "I miei ordini", "Come disdico un abbonamento?"];
  return ["Cosa offrite?", "Bot Discord", "Quanto costa un sito?", "Store o Custom?", "Come vi contatto?"];
}

export function welcomeForPath(pathname: string): string {
  if (pathname.startsWith("/store")) return "Sei nello Store (abbonamenti mensili). Posso spiegare piani, checkout, gift card e differenza con Custom.";
  if (pathname.startsWith("/custom")) return "Sei su Custom (acquisti permanenti). Posso chiarire catalogo, prezzi, piani e preventivo.";
  if (pathname.startsWith("/checkout") || pathname.startsWith("/carrello")) return "Sei in carrello/checkout. Posso aiutarti su pagamenti, gift card, fattura e post-ordine.";
  if (pathname.startsWith("/preventivo")) return "Sei nel preventivo guidato. Posso spiegare cosa inserire e i tempi di risposta dello staff.";
  if (pathname.startsWith("/forum")) return "Sei nel forum. Posso orientarti su quando usare Contatti per ordini privati.";
  return "Ciao, sono l'assistente di Gaming Relax. Rispondo su servizi, prezzi, ordini, gift card e contatti. Come posso aiutarti?";
}

export function generateSupportReply(
  userMessage: string,
  opts?: { pathname?: string; customQa?: { keywords: string[]; answer: string; enabled?: boolean }[] }
): SupportReply {
  const intent = detectIntent(userMessage);
  let reply: SupportReply = { text: KNOWLEDGE[intent].text, links: KNOWLEDGE[intent].links ? [...KNOWLEDGE[intent].links!] : undefined };

  const custom = opts?.customQa;
  if (custom?.length) {
    const msg = n(userMessage);
    let best: { answer: string; score: number } | null = null;
    for (const item of custom) {
      if (item.enabled === false || !item.answer) continue;
      let score = 0;
      for (const kw of item.keywords || []) {
        const k = n(kw);
        if (!k) continue;
        if (msg.includes(k)) score += k.length >= 5 ? 10 : 6;
      }
      if (score >= 14 && (!best || score > best.score)) best = { answer: item.answer, score };
    }
    if (best) reply = { text: best.answer, links: reply.links };
  }

  if (intent === "fallback" && opts?.pathname) {
    const path = opts.pathname;
    if (path.startsWith("/store"))
      reply = { text: "In Store i prodotti sono in abbonamento mensile. Dimmi se cerchi un bot, un prezzo, come ordinare o la differenza con Custom.", links: L([["Store","/store"],["Custom","/custom"],["Contatti","/contatti"]]) };
    else if (path.startsWith("/custom"))
      reply = { text: "In Custom l'acquisto e tipicamente permanente. Posso spiegare una scheda, i piani o quando serve il preventivo.", links: L([["Custom","/custom"],["Preventivo","/preventivo"]]) };
    else if (path.startsWith("/checkout") || path.startsWith("/carrello"))
      reply = { text: "Sei in carrello/checkout. Posso chiarire metodi di pagamento, gift card, fattura o problemi in pagamento.", links: L([["Checkout","/checkout"],["Contatti","/contatti"]]) };
  }
  return reply;
}
