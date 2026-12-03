"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

const CASES = [
  {
    t: "Pannello community Discord",
    d: "Ranking, economia e moderazione in un’area web collegata al bot: lo staff gestisce tutto senza entrare nei log grezzi.",
    s: "Community gaming · Discord + web",
  },
  {
    t: "Landing per campagne ads",
    d: "Pagina veloce con form lead e tracking: messa online in pochi giorni per testare creatività e offerta.",
    s: "Lead gen · Next.js",
  },
  {
    t: "Bot ticket + economia",
    d: "Ticket ordinati, punti e negozio interno per una community che cresceva troppo per gestirla a mano.",
    s: "Server Discord medio-grande",
  },
];

export function PortfolioTeaser() {
  return (
    <section className="px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-amber-200/80">
              Esempi di lavoro
            </p>
            <h2 className="font-serif text-3xl font-medium tracking-tight text-white sm:text-4xl">
              Casi concreti,
              <span className="text-zinc-400"> non solo screenshot finti.</span>
            </h2>
          </div>
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-2 text-sm font-medium text-violet-300 transition hover:gap-3"
          >
            Vedi il portfolio
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {CASES.map((x) => (
            <Link
              key={x.t}
              href="/portfolio"
              className="group flex flex-col rounded-2xl border border-white/[0.08] bg-[#0c0a16]/70 p-6 transition hover:border-violet-400/30 hover:bg-violet-500/[0.05]"
            >
              <h3 className="text-lg font-semibold text-white group-hover:text-violet-100">
                {x.t}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-400">{x.d}</p>
              <p className="mt-4 text-[11px] text-amber-200/70">{x.s}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
