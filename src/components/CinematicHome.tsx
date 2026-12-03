"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  motion,
  useScroll,
  useTransform,
  AnimatePresence,
} from "framer-motion";
import {
  ArrowRight,
  Bot,
  Globe,
  Zap,
  Cpu,
  MessageSquare,
} from "lucide-react";
import { TeamSection } from "@/components/TeamSection";
import { Partners } from "@/components/Partners";
import { TrustBar } from "@/components/TrustBar";
import { PortfolioTeaser } from "@/components/PortfolioTeaser";
import { HeroSpotlight } from "@/components/ui/HeroSpotlight";

/** Palette: violet + soft amber — meno “SaaS cyan template” */
const IMG = {
  hero: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1920&q=85",
  work: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1400&q=85",
  product: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=1400&q=85",
};

const WORDS = ["siti web", "bot Discord", "app", "automazioni"];

function WordCycle() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % WORDS.length), 2600);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="relative inline-block h-[1.1em] min-w-[11ch] overflow-hidden align-bottom">
      <AnimatePresence mode="wait">
        <motion.span
          key={WORDS[i]}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="absolute left-0 top-0 bg-gradient-to-r from-violet-200 to-amber-200/90 bg-clip-text text-transparent"
        >
          {WORDS[i]}
        </motion.span>
      </AnimatePresence>
      <span className="invisible">{WORDS[0]}</span>
    </span>
  );
}

function ServiceCard({
  icon: Icon,
  title,
  text,
  href,
  delay = 0,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  text: string;
  href: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8%" }}
      transition={{ delay, duration: 0.5 }}
    >
      <Link
        href={href}
        className="group flex h-full flex-col rounded-2xl border border-white/[0.08] bg-[#0c0a16]/80 p-6 transition hover:border-violet-400/35 hover:bg-violet-500/[0.06]"
      >
        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/20 bg-amber-500/10 text-amber-200">
          <Icon className="h-5 w-5" />
        </div>
        <h3 className="text-lg font-semibold text-white group-hover:text-violet-100">
          {title}
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-400">{text}</p>
        <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-violet-300/90 transition group-hover:gap-2">
          Scopri
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </Link>
    </motion.div>
  );
}

export function CinematicHome() {
  const hero = useRef<HTMLDivElement>(null);
  const { scrollYProgress: heroP } = useScroll({
    target: hero,
    offset: ["start start", "end start"],
  });
  const heroOp = useTransform(heroP, [0, 0.5], [1, 0]);
  const heroY = useTransform(heroP, [0, 1], [0, 60]);

  return (
    <div className="relative bg-[#08060f] text-white">
      <section ref={hero} className="relative min-h-[92svh] overflow-hidden">
        <div className="absolute inset-0">
          <Image src={IMG.hero} alt="" fill priority className="object-cover object-center" sizes="100vw" />
          <div className="absolute inset-0 bg-[#08060f]/72" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#120a22]/50 via-transparent to-[#08060f]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_70%_40%,rgba(139,92,246,0.18),transparent_60%)]" />
        </div>
        <HeroSpotlight />

        <motion.div
          style={{ opacity: heroOp, y: heroY }}
          className="relative z-10 mx-auto flex min-h-[92svh] max-w-6xl flex-col justify-center px-4 pb-20 pt-28 sm:px-6"
        >
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-5 text-sm font-medium tracking-wide text-amber-200/90"
          >
            Studio di sviluppo · Italia
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl font-serif text-[2.6rem] font-medium leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl"
          >
            Costruiamo{" "}
            <WordCycle />
            <br />
            <span className="text-white/65">che usi davvero.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mt-6 max-w-lg text-base leading-relaxed text-zinc-300/95 sm:text-lg"
          >
            Siamo Gaming Relax: siti, bot Discord e software su misura.
            Dal brief al deploy, con prezzi e tempi detti chiaro.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28 }}
            className="mt-10 flex flex-wrap gap-3"
          >
            <Link
              href="/custom"
              className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-zinc-900 transition hover:bg-violet-100"
            >
              Catalogo Custom
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/store"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-medium text-white transition hover:border-violet-300/40 hover:bg-violet-500/15"
            >
              Store
            </Link>
            <Link
              href="/preventivo"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3.5 text-sm text-zinc-300 transition hover:border-amber-300/30 hover:text-amber-100"
            >
              Preventivo
            </Link>
          </motion.div>
        </motion.div>
      </section>

      <TrustBar />

      <section className="px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 max-w-2xl">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-amber-200/80">
              Cosa facciamo
            </p>
            <h2 className="font-serif text-3xl font-medium tracking-tight text-white sm:text-4xl">
              Quattro linee di lavoro.
              <span className="mt-1 block text-zinc-400">Stesso standard.</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
              Non vendiamo slide. Consegniamo prodotti che restano online e si possono
              mantenere — bot, siti, pannelli e integrazioni.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <ServiceCard
              icon={Globe}
              title="Siti e web app"
              text="Landing, corporate, dashboard e piccoli SaaS. Responsive, veloci, pronti per le ads o per il lavoro interno."
              href="/custom"
              delay={0}
            />
            <ServiceCard
              icon={Bot}
              title="Bot Discord"
              text="Economia, ticket, ranking e pannelli per lo staff. Pronto dallo Store oppure costruito su misura."
              href="/store"
              delay={0.06}
            />
            <ServiceCard
              icon={Zap}
              title="Automazioni"
              text="Colleghiamo Discord, fogli, API e tool che già usi: meno copia-incolla, meno errori a mano."
              href="/custom"
              delay={0.12}
            />
            <ServiceCard
              icon={Cpu}
              title="Software custom"
              text="Tool e gestionali pensati sul tuo flusso reale, non su un template generico."
              href="/custom"
              delay={0.18}
            />
          </div>
        </div>
      </section>

      <section className="border-y border-white/[0.06] bg-[#0a0814] px-4 py-20 sm:px-6 sm:py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="relative overflow-hidden rounded-2xl border border-white/10">
            <Image
              src={IMG.work}
              alt="Lavoro di squadra su un progetto"
              width={900}
              height={600}
              className="h-auto w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0814]/80 via-transparent to-transparent" />
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-amber-200/80">
              Come lavoriamo
            </p>
            <h2 className="font-serif text-3xl font-medium tracking-tight text-white sm:text-4xl">
              Brief chiaro.
              <span className="mt-1 block text-zinc-400">Poi si costruisce.</span>
            </h2>
            <ul className="mt-6 space-y-4 text-sm leading-relaxed text-zinc-300">
              <li className="flex gap-3">
                <span className="mt-0.5 font-mono text-xs text-amber-300/90">01</span>
                <span>
                  Capisco cosa ti serve davvero — non cosa “sembra figo” su un mockup.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-0.5 font-mono text-xs text-amber-300/90">02</span>
                <span>
                  Scope, tempi e prezzo in un preventivo leggibile. Niente sorprese a metà strada.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-0.5 font-mono text-xs text-amber-300/90">03</span>
                <span>
                  Consegna in produzione: account, deploy, istruzioni. Se serve, restiamo per la manutenzione.
                </span>
              </li>
            </ul>
            <Link
              href="/preventivo"
              className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-violet-300 transition hover:gap-3 hover:text-violet-200"
            >
              Apri il preventivo guidato
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <PortfolioTeaser />

      <section className="relative overflow-hidden px-4 py-24 sm:px-6">
        <div className="absolute inset-0">
          <Image src={IMG.product} alt="" fill className="object-cover opacity-25" sizes="100vw" />
          <div className="absolute inset-0 bg-[#08060f]/90" />
        </div>
        <div className="relative mx-auto max-w-2xl text-center">
          <h2 className="font-serif text-3xl font-medium text-white sm:text-4xl">
            Hai già in mente il progetto?
          </h2>
          <p className="mx-auto mt-4 max-w-md text-zinc-400">
            Scrivici due righe o usa il preventivo: ti rispondiamo con tempi e range di prezzo,
            senza giri.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/preventivo"
              className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-zinc-900"
            >
              Preventivo guidato
            </Link>
            <Link
              href="/contatti"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3.5 text-sm text-white transition hover:border-amber-300/40"
            >
              <MessageSquare className="h-4 w-4" />
              Contatti
            </Link>
          </div>
        </div>
      </section>

      <div className="bg-[#08060f]">
        <TeamSection />
      </div>
      <div className="border-t border-white/5 bg-[#08060f]">
        <Partners />
      </div>
      <div className="h-12 bg-[#08060f]" />
    </div>
  );
}
