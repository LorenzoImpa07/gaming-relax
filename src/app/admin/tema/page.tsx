"use client";

import { useEffect, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  DEFAULT_THEME_SETTINGS,
  SITE_THEMES,
  type SiteThemeId,
  type SiteThemeSettings,
} from "@/lib/siteTheme";

export default function AdminTemaPage() {
  const [form, setForm] = useState<SiteThemeSettings>(DEFAULT_THEME_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const snap = await getDoc(doc(db, "site_settings", "theme"));
        if (snap.exists()) {
          const d = snap.data();
          setForm({
            theme: (d.theme as SiteThemeId) || "normal",
            showBanner: d.showBanner !== false,
            showEffects: d.showEffects !== false,
            customMessage: String(d.customMessage || ""),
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
      await setDoc(
        doc(db, "site_settings", "theme"),
        {
          theme: form.theme,
          showBanner: form.showBanner,
          showEffects: form.showEffects,
          customMessage: form.customMessage.trim(),
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
      setOk(true);
    } catch (err) {
      console.error(err);
      alert("Errore salvataggio tema");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-sm text-zinc-500">Caricamento...</p>;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-white">Tema stagionale</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Un solo switch per tutto il sito: colori di sfondo, effetti (neve, pipistrelli, cuori…) e
          banner in alto. Il cambio e in tempo reale per i visitatori.
        </p>
      </div>

      <form
        onSubmit={save}
        className="space-y-5 rounded-2xl border border-white/10 bg-[#0c0c14]/80 p-5"
      >
        <div>
          <p className="mb-3 text-xs font-medium uppercase tracking-wider text-zinc-500">
            Tema attivo
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {SITE_THEMES.map((t) => {
              const active = form.theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setForm({ ...form, theme: t.id })}
                  className={`rounded-xl border px-4 py-3 text-left transition ${
                    active
                      ? "border-violet-500/60 bg-violet-600/20 shadow-lg shadow-violet-900/30"
                      : "border-white/10 bg-white/[0.03] hover:border-white/20"
                  }`}
                >
                  <span className="text-lg">{t.emoji}</span>
                  <p className="mt-1 text-sm font-semibold text-white">{t.label}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-zinc-500">{t.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/5 pt-4 sm:flex-row sm:gap-6">
          <label className="flex items-center gap-3 text-sm text-zinc-200">
            <input
              type="checkbox"
              checked={form.showBanner}
              onChange={(e) => setForm({ ...form, showBanner: e.target.checked })}
              className="accent-violet-500"
            />
            Mostra banner in alto
          </label>
          <label className="flex items-center gap-3 text-sm text-zinc-200">
            <input
              type="checkbox"
              checked={form.showEffects}
              onChange={(e) => setForm({ ...form, showEffects: e.target.checked })}
              className="accent-violet-500"
            />
            Effetti (neve / particelle)
          </label>
        </div>

        <div>
          <label className="mb-1 block text-xs text-zinc-500">
            Messaggio banner personalizzato (opzionale)
          </label>
          <textarea
            value={form.customMessage}
            onChange={(e) => setForm({ ...form, customMessage: e.target.value })}
            rows={2}
            placeholder="Lascia vuoto per il testo predefinito del tema"
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {saving ? "Salvataggio…" : "Salva tema"}
          </button>
          {ok && (
            <span className="text-sm text-emerald-400">
              Salvato. Il sito pubblico si aggiorna subito.
            </span>
          )}
        </div>
      </form>

      <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-4 text-xs leading-relaxed text-zinc-400">
        <p className="font-medium text-violet-200">Suggerimento</p>
        <p className="mt-1">
          A fine stagione torna su <strong className="text-zinc-300">Normale</strong> per ripristinare
          solo il brand viola senza banner ne effetti. Non serve toccare codice o fare deploy.
        </p>
      </div>
    </div>
  );
}
