"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { ArrowRight } from "lucide-react";

type Member = {
  id: string;
  name: string;
  role: string;
  description: string;
  image?: string;
};

const fallback: Member[] = [
  {
    id: "1",
    name: "Lorenzo",
    role: "Full-Stack Developer",
    description:
      "Architettura, backend e bot Discord. Segue i progetti dal brief al deploy in produzione.",
  },
];

export function TeamSection() {
  const [team, setTeam] = useState<Member[]>(fallback);

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "site_team"),
      (snap) => {
        if (snap.empty) return;
        const list = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name || "Membro"),
            role: String(data.role || ""),
            description: String(data.description || ""),
            image: data.image ? String(data.image) : undefined,
          };
        });
        if (list.length) setTeam(list);
      },
      (err) => console.error(err)
    );
    return () => unsub();
  }, []);

  return (
    <section id="team" className="py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16 text-center"
        >
          <h2 className="font-serif text-3xl font-medium tracking-tight text-white sm:text-4xl">
            Chi c&apos;è dietro
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-zinc-400">
            Persone reali, non avatar generici. Il resto del team si aggiunge dalla dashboard.
          </p>
        </motion.div>

        <div className="grid gap-8 sm:grid-cols-2">
          {team.map((member, i) => (
            <motion.div
              key={member.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="card-shine box-glow-hover flex gap-5 card-lift rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6"
            >
              <div className="h-20 w-20 shrink-0 overflow-hidden card-lift rounded-2xl border border-zinc-700 bg-zinc-950">
                {member.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={member.image}
                    alt={member.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-violet-400">
                    {member.name.charAt(0)}
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-lg font-semibold text-white">{member.name}</h3>
                <p className="text-sm text-violet-400">{member.role}</p>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-400">
                  {member.description}
                </p>
                <Link
                  href={`/team/${member.id}`}
                  className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-violet-400 transition hover:text-violet-300"
                >
                  Vedi dettaglio
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
