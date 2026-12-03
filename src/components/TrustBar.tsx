"use client";

export function TrustBar() {
  return (
    <section className="border-b border-white/[0.06] bg-[#0a0814] px-4 py-14 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              n: "Store + Custom",
              l: "Abbonamenti mensili oppure acquisto permanente — scegli il modello giusto.",
            },
            {
              n: "Risposta rapida",
              l: "Preventivi e messaggi: di solito entro un giorno lavorativo.",
            },
            {
              n: "In produzione",
              l: "Consegniamo su ambienti reali, non solo demo locali.",
            },
          ].map((x) => (
            <div
              key={x.n}
              className="rounded-2xl border border-white/[0.07] bg-white/[0.02] px-5 py-5"
            >
              <p className="font-serif text-xl font-medium text-white sm:text-2xl">{x.n}</p>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{x.l}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {[
            {
              q: "Ci hanno spiegato scope e prezzo senza giri. Poi il sito è andato online come promesso.",
              a: "Progetto web",
            },
            {
              q: "Il bot ticket ha tolto caos dalla community: lo staff gestisce tutto dal pannello.",
              a: "Server Discord",
            },
            {
              q: "Preventivo leggibile, tempi rispettati. Niente “poi vediamo in corso d’opera”.",
              a: "Lavoro custom",
            },
          ].map((r) => (
            <blockquote
              key={r.a}
              className="rounded-2xl border border-violet-500/15 bg-violet-500/[0.04] px-5 py-4"
            >
              <p className="text-sm leading-relaxed text-zinc-300">&ldquo;{r.q}&rdquo;</p>
              <footer className="mt-3 text-[11px] font-medium text-amber-200/70">{r.a}</footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
