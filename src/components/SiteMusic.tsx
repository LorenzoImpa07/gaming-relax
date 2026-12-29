"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { usePathname } from "next/navigation";
import { doc, onSnapshot } from "firebase/firestore";
import { Music2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { db } from "@/lib/firebase";
import { cn } from "@/lib/utils";

export type MusicThemeId =
  | "normal"
  | "christmas"
  | "halloween"
  | "summer"
  | "valentine"
  | "custom";

export type MusicSettings = {
  enabled: boolean;
  activeTheme: MusicThemeId;
  volume: number;
  loop: boolean;
  tracks: Partial<Record<MusicThemeId, string>>;
};

const STORAGE_MUTE = "gr-music-muted";
const STORAGE_VOL = "gr-music-volume";

const THEME_LABEL: Record<MusicThemeId, string> = {
  normal: "Normale",
  christmas: "Natale",
  halloween: "Halloween",
  summer: "Estate",
  valentine: "San Valentino",
  custom: "Personalizzato",
};

function clampVol(v: number) {
  if (Number.isNaN(v)) return 0.35;
  return Math.min(1, Math.max(0, v));
}

export function SiteMusic() {
  const pathname = usePathname() || "/";
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [settings, setSettings] = useState<MusicSettings | null>(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.35);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const userStarted = useRef(false);

  const hide =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register");

  useEffect(() => {
    try {
      const m = localStorage.getItem(STORAGE_MUTE);
      if (m === "0") setMuted(false);
      if (m === "1") setMuted(true);
      const v = localStorage.getItem(STORAGE_VOL);
      if (v != null) setVolume(clampVol(Number(v)));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, "site_settings", "music"),
      (snap) => {
        if (!snap.exists()) {
          setSettings({
            enabled: false,
            activeTheme: "normal",
            volume: 0.35,
            loop: true,
            tracks: {},
          });
          return;
        }
        const d = snap.data();
        const tracks = (d.tracks || {}) as Partial<Record<MusicThemeId, string>>;
        setSettings({
          enabled: !!d.enabled,
          activeTheme: (d.activeTheme as MusicThemeId) || "normal",
          volume: clampVol(Number(d.volume ?? 0.35)),
          loop: d.loop !== false,
          tracks,
        });
      },
      () => {
        setSettings({
          enabled: false,
          activeTheme: "normal",
          volume: 0.35,
          loop: true,
          tracks: {},
        });
      }
    );
    return () => unsub();
  }, []);

  const trackUrl =
    settings?.enabled && settings.activeTheme
      ? (settings.tracks[settings.activeTheme] || "").trim()
      : "";

  const effectiveVolume = muted ? 0 : volume;

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.volume = effectiveVolume;
    el.loop = settings?.loop !== false;
  }, [effectiveVolume, settings?.loop]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    setError(null);
    if (!trackUrl || !settings?.enabled) {
      el.pause();
      el.removeAttribute("src");
      el.load();
      setPlaying(false);
      return;
    }
    if (el.src !== trackUrl && !el.src.endsWith(trackUrl)) {
      el.src = trackUrl;
      el.load();
    }
    if (!muted && userStarted.current) {
      el.play()
        .then(() => setPlaying(true))
        .catch(() => {
          setPlaying(false);
          setError("Tocca play per avviare l'audio (policy browser).");
        });
    } else {
      el.pause();
      setPlaying(false);
    }
  }, [trackUrl, settings?.enabled, muted]);

  const togglePlay = useCallback(async () => {
    const el = audioRef.current;
    if (!el || !trackUrl) return;
    userStarted.current = true;
    setError(null);
    try {
      if (el.paused) {
        if (muted) {
          setMuted(false);
          try {
            localStorage.setItem(STORAGE_MUTE, "0");
          } catch {
            /* ignore */
          }
        }
        el.volume = volume;
        await el.play();
        setPlaying(true);
      } else {
        el.pause();
        setPlaying(false);
      }
    } catch {
      setError("Impossibile riprodurre. Controlla l'URL del brano in Dashboard.");
      setPlaying(false);
    }
  }, [trackUrl, muted, volume]);

  const toggleMute = () => {
    setMuted((m) => {
      const next = !m;
      try {
        localStorage.setItem(STORAGE_MUTE, next ? "1" : "0");
      } catch {
        /* ignore */
      }
      if (!next) {
        userStarted.current = true;
        audioRef.current
          ?.play()
          .then(() => setPlaying(true))
          .catch(() => setPlaying(false));
      } else {
        audioRef.current?.pause();
        setPlaying(false);
      }
      return next;
    });
  };

  const onVolume = (v: number) => {
    const c = clampVol(v);
    setVolume(c);
    try {
      localStorage.setItem(STORAGE_VOL, String(c));
    } catch {
      /* ignore */
    }
    if (c > 0 && muted) {
      setMuted(false);
      try {
        localStorage.setItem(STORAGE_MUTE, "0");
      } catch {
        /* ignore */
      }
    }
  };

  if (hide || !settings?.enabled || !trackUrl) {
    return (
      <audio ref={audioRef} preload="none" className="hidden" aria-hidden />
    );
  }

  const themeLabel = THEME_LABEL[settings.activeTheme] || settings.activeTheme;

  return (
    <>
      <audio
        ref={audioRef}
        preload="metadata"
        loop={settings.loop !== false}
        className="hidden"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() =>
          setError("Errore caricamento audio. Verifica l'URL in Dashboard → Musica.")
        }
      />

      <div className="fixed bottom-4 left-4 z-[55] flex flex-col items-start gap-2 sm:bottom-6 sm:left-6">
        {open && (
          <div className="w-64 overflow-hidden rounded-2xl border border-violet-500/25 bg-zinc-950/95 p-3 shadow-2xl shadow-violet-950/40 backdrop-blur-xl">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-violet-200">
                Musica · {themeLabel}
              </p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-xs text-zinc-500 hover:text-white"
              >
                Chiudi
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={togglePlay}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-600 text-white hover:bg-violet-500"
                aria-label={playing ? "Pausa" : "Play"}
              >
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
              </button>
              <button
                type="button"
                onClick={toggleMute}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-zinc-300 hover:bg-white/5"
                aria-label={muted ? "Smuta" : "Muta"}
              >
                {muted || volume === 0 ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={volume}
                onChange={(e) => onVolume(Number(e.target.value))}
                className="flex-1 accent-violet-500"
                aria-label="Volume"
              />
            </div>
            {error && <p className="mt-2 text-[11px] text-rose-300">{error}</p>}
            <p className="mt-2 text-[10px] leading-relaxed text-zinc-500">
              Il browser puo richiedere un click su Play prima di avviare l'audio. La preferenza
              muto resta salvata su questo dispositivo.
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className={cn(
            "flex h-11 w-11 items-center justify-center rounded-full border shadow-lg transition",
            playing && !muted
              ? "border-violet-400/50 bg-violet-600 text-white shadow-violet-600/30"
              : "border-white/15 bg-zinc-950/90 text-violet-200 shadow-black/40 backdrop-blur hover:border-violet-400/40 hover:text-white"
          )}
          aria-label="Musica del sito"
          title={`Musica (${themeLabel})`}
        >
          <Music2 className="h-5 w-5" />
        </button>
      </div>
    </>
  );
}
