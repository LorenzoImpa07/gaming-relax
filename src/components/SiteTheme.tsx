"use client";

import { useEffect, useMemo, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  DEFAULT_THEME_SETTINGS,
  defaultBannerMessage,
  themeMeta,
  type SiteThemeId,
  type SiteThemeSettings,
} from "@/lib/siteTheme";

const BODY_THEME_CLASSES = [
  "theme-normal",
  "theme-christmas",
  "theme-halloween",
  "theme-summer",
  "theme-valentine",
  "xmas-theme",
];

function SeasonalEffects({ theme }: { theme: SiteThemeId }) {
  const particles = useMemo(() => {
    const count =
      theme === "christmas" ? 42 : theme === "halloween" ? 28 : theme === "valentine" ? 24 : 16;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${(i * 17 + 7) % 100}%`,
      delay: `${(i % 14) * 0.4}s`,
      duration: `${8 + (i % 10)}s`,
      size: 10 + (i % 8) * 2,
      opacity: 0.2 + (i % 6) * 0.1,
      char:
        theme === "christmas"
          ? i % 5 === 0
            ? "❄"
            : i % 3 === 0
              ? "❅"
              : "•"
          : theme === "halloween"
            ? i % 4 === 0
              ? "🦇"
              : i % 3 === 0
                ? "🎃"
                : "•"
            : theme === "valentine"
              ? i % 3 === 0
                ? "♥"
                : "•"
              : theme === "summer"
                ? i % 4 === 0
                  ? "✦"
                  : "•"
                : "•",
    }));
  }, [theme]);

  if (theme === "normal") return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden>
      {particles.map((f) => (
        <span
          key={f.id}
          className="season-particle absolute top-[-20px] select-none"
          style={{
            left: f.left,
            fontSize: f.size,
            opacity: f.opacity,
            animationDelay: f.delay,
            animationDuration: f.duration,
            color:
              theme === "halloween"
                ? "#fb923c"
                : theme === "valentine"
                  ? "#fb7185"
                  : theme === "summer"
                    ? "#fbbf24"
                    : "#fff",
            textShadow: "0 0 8px rgba(255,255,255,0.35)",
            lineHeight: 1,
          }}
        >
          {f.char}
        </span>
      ))}
    </div>
  );
}

function ThemeBanner({ theme, message }: { theme: SiteThemeId; message: string }) {
  const [show, setShow] = useState(true);
  const storageKey = `theme-banner-dismissed-${theme}`;

  useEffect(() => {
    setShow(true);
    try {
      if (sessionStorage.getItem(storageKey) === "1") setShow(false);
    } catch {
      /* ignore */
    }
  }, [storageKey, theme]);

  if (!show || !message || theme === "normal") return null;

  const styles: Record<string, string> = {
    christmas:
      "border-red-500/25 bg-gradient-to-r from-[#1a0a12] via-[#2a1020] to-[#0a1a1a] text-rose-100/95",
    halloween:
      "border-orange-500/30 bg-gradient-to-r from-[#1a0a08] via-[#2a1508] to-[#1a0a20] text-orange-100/95",
    summer:
      "border-amber-400/25 bg-gradient-to-r from-[#1a1508] via-[#1a2010] to-[#0a1a20] text-amber-50/95",
    valentine:
      "border-rose-400/30 bg-gradient-to-r from-[#1a0810] via-[#2a1020] to-[#1a0818] text-rose-100/95",
  };

  const emoji = themeMeta(theme).emoji;

  return (
    <div
      className={`fixed left-0 right-0 top-16 z-[46] flex h-9 items-center justify-center gap-2 border-b px-3 text-center text-[11px] sm:top-[4.5rem] sm:text-xs ${
        styles[theme] || styles.christmas
      }`}
    >
      <span className="hidden sm:inline" aria-hidden>
        {emoji}
      </span>
      <p className="truncate font-medium tracking-wide">{message}</p>
      <span className="hidden sm:inline" aria-hidden>
        {emoji}
      </span>
      <button
        type="button"
        onClick={() => {
          setShow(false);
          try {
            sessionStorage.setItem(storageKey, "1");
          } catch {
            /* ignore */
          }
        }}
        className="ml-2 shrink-0 rounded-full px-2 py-0.5 opacity-80 hover:bg-white/10 hover:opacity-100"
        aria-label="Chiudi"
      >
        ×
      </button>
    </div>
  );
}

/** Applica tema globale da Firestore (site_settings/theme). */
export function SiteThemeRoot() {
  const [settings, setSettings] = useState<SiteThemeSettings>(DEFAULT_THEME_SETTINGS);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, "site_settings", "theme"),
      (snap) => {
        if (!snap.exists()) {
          setSettings(DEFAULT_THEME_SETTINGS);
          return;
        }
        const d = snap.data();
        const theme = (d.theme as SiteThemeId) || "normal";
        setSettings({
          theme: ["normal", "christmas", "halloween", "summer", "valentine"].includes(theme)
            ? theme
            : "normal",
          showBanner: d.showBanner !== false,
          showEffects: d.showEffects !== false,
          customMessage: String(d.customMessage || ""),
          updatedAt: d.updatedAt ? String(d.updatedAt) : undefined,
        });
      },
      () => setSettings(DEFAULT_THEME_SETTINGS)
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    const body = document.body;
    BODY_THEME_CLASSES.forEach((c) => body.classList.remove(c));
    const meta = themeMeta(settings.theme);
    body.classList.add(meta.bodyClass);
    if (settings.theme === "christmas") body.classList.add("xmas-theme");
  }, [settings.theme]);

  const bannerText = defaultBannerMessage(settings.theme, settings.customMessage);

  return (
    <>
      {settings.showEffects && <SeasonalEffects theme={settings.theme} />}
      {settings.showBanner && <ThemeBanner theme={settings.theme} message={bannerText} />}
    </>
  );
}
