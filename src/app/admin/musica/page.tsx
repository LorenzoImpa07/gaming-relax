"use client";

import { useEffect, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { MusicThemeId } from "@/components/SiteMusic";

const THEMES: { id: MusicThemeId; label: string; hint: string }[] = [
  { id: "normal", label: "Normale", hint: "Uso quotidiano / default" },
  { id: "christmas", label: "Natale", hint: "Periodo natalizio" },
  { id: "halloween", label: "Halloween", hint: "Ottobre / atmosfera dark" },
  { id: "summer", label: "Estate", hint: "Stagione estiva" },
  { id: "valentine", label: "San Valentino", hint: "Febbraio" },
  { id: "custom", label: "Personalizzato", hint: "Evento o campagna libera" },
];

type FormState = {
  enabled: boolean;
  activeTheme: MusicThemeId;
  volume: number;
  loop: boolean;
  tracks: Record<MusicThemeId, string>;
};

const emptyTracks = (): Record<MusicThemeId, string> => ({
  normal: "",
  christmas: "",
  halloween: "",
  summer: "",
  valentine: "",
  custom: "",
});

export default function AdminMusicaPage() {
  const [form, setForm] = useState<FormState>({
    enabled: false,
    activeTheme: "normal",
    volume: 0.35,
    loop: true,
    tracks: emptyTracks(),
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const snap = await getDoc(doc(db, "site_settings", "music"));
        if (snap.exists()) {
          const d = snap.data();
          const tracks = { ...emptyTracks(), ...(d.tracks || {}) };
          setForm({
            enabled: !!d.enabled,
            activeTheme: (d.activeTheme as MusicThemeId) || "normal",
            volume: Math.min(1, Math.max(0, Number(d.volume ?? 0.35))),
            loop: d.loop !== false,
            tracks: tracks as Record<MusicThemeId, string>,
          });
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setOk(false);
    try {
      const tracks: Partial<Record<MusicThemeId, string>> = {};
      for (const t of THEMES) {
        const url = form.tracks[t.id]?.trim() || "";
        if (url) tracks[t.id] = url;
      }
      await setDoc(
        doc(db, "site_settings", "music"),
        {
          enabled: form.enabled,
          activeTheme: form.activeTheme,
          volume: form.volume,
          loop: form.loop,
          tracks,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
      setOk(true);
    } catch (err) {
      console.error(err);
      alert("Errore salvataggio musica");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-sm text-zinc-500">Caricamento...</p>;

  const field =
    "w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white";

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-white">Musica del sito</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Sottofondo su tutte le pagine pubbliche. Scegli il tema attivo (Natale, Halloween,
          Normale…) e collega un URL audio per ogni momento. L'utente puo mettere in pausa o
          mutare dal player in basso a sinistra.
        </p>
      </div>

      <form
        onSubmit={save}
        className="space-y-5 rounded-2xl border border-white/10 bg-[#0c0c14]/80 p-5"
      >
        <label className="flex items-center gap-3 text-sm text-zinc-200">
          <input
            type="checkbox"
            checked={form.enabled}
            onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
            className="accent-violet-500"
          />
          Musica attiva sul sito
        </label>

        <div>
          <label className="mb-1 block text-xs text-zinc-500">Tema attivo in questo momento</label>
          <select
            value={form.activeTheme}
            onChange={(e) =>
              setForm({ ...form, activeTheme: e.target.value as MusicThemeId })
            }
            className={field}
          >
            {THEMES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label} — {t.hint}
              </option>
            ))}
          </select>
          <p className="mt-1 text-[11px] text-zinc-500">
            Cambia solo questo campo per passare da Natale a Normale senza toccare gli URL.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-zinc-500">
              Volume predefinito ({Math.round(form.volume * 100)}%)
            </label>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={form.volume}
              onChange={(e) => setForm({ ...form, volume: Number(e.target.value) })}
              className="w-full accent-violet-500"
            />
          </div>
          <label className="flex items-center gap-3 self-end pb-1 text-sm text-zinc-200">
            <input
              type="checkbox"
              checked={form.loop}
              onChange={(e) => setForm({ ...form, loop: e.target.checked })}
              className="accent-violet-500"
            />
            Loop continuo
          </label>
        </div>

        <div className="space-y-4 border-t border-white/5 pt-4">
          <p className="text-sm font-medium text-white">URL audio per tema</p>
          <p className="text-[11px] text-zinc-500">
            Usa un link diretto a un file MP3/OGG (CDN o file in /public/music/ come
            /music/natale.mp3).
          </p>
          {THEMES.map((t) => (
            <div key={t.id}>
              <label className="mb-1 flex items-center justify-between text-xs text-zinc-400">
                <span>
                  {t.label}
                  {form.activeTheme === t.id && (
                    <span className="ml-2 rounded-full bg-violet-600/30 px-1.5 py-0.5 text-[10px] text-violet-200">
                      attivo
                    </span>
                  )}
                </span>
                <span className="text-zinc-600">{t.hint}</span>
              </label>
              <input
                type="url"
                placeholder="https://…/brano.mp3 oppure /music/natale.mp3"
                value={form.tracks[t.id] || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    tracks: { ...form.tracks, [t.id]: e.target.value },
                  })
                }
                className={field}
              />
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {saving ? "Salvataggio…" : "Salva musica"}
          </button>
          {ok && (
            <span className="text-sm text-emerald-400">
              Salvato. Il sito si aggiorna in tempo reale.
            </span>
          )}
        </div>
      </form>

      <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-4 text-xs leading-relaxed text-zinc-400">
        <p className="font-medium text-violet-200">Note</p>
        <ul className="mt-2 list-disc space-y-1 pl-4">
          <li>
            I browser bloccano l'autoplay con volume: il visitatore deve premere Play una volta.
          </li>
          <li>
            File locali: metti il MP3 in public/music/ e usa URL tipo /music/christmas.mp3.
          </li>
          <li>Rispetta i diritti d'autore dei brani che colleghi.</li>
        </ul>
      </div>
    </div>
  );
}
