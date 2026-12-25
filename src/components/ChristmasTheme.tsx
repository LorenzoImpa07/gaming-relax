"use client";

import { useEffect, useMemo, useState } from "react";

/** Fiocchi di neve leggeri + fascia natalizia (Natale 2026). */
export function ChristmasSnow() {
  const flakes = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        id: i,
        left: `${(i * 17 + 7) % 100}%`,
        delay: `${(i % 12) * 0.45}s`,
        duration: `${10 + (i % 8)}s`,
        size: 4 + (i % 5),
        opacity: 0.35 + (i % 5) * 0.1,
      })),
    []
  );

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
      aria-hidden
    >
      {flakes.map((f) => (
        <span
          key={f.id}
          className="xmas-flake absolute top-[-12px] rounded-full bg-white"
          style={{
            left: f.left,
            width: f.size,
            height: f.size,
            opacity: f.opacity,
            animationDelay: f.delay,
            animationDuration: f.duration,
            boxShadow: "0 0 6px rgba(255,255,255,0.6)",
          }}
        />
      ))}
    </div>
  );
}

export function ChristmasBanner() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("xmas-banner-dismissed") === "1") setShow(false);
    } catch {
      /* ignore */
    }
  }, []);

  if (!show) return null;

  return (
    <div className="fixed left-0 right-0 top-16 z-[46] flex h-9 items-center justify-center gap-2 border-b border-red-500/25 bg-gradient-to-r from-[#1a0a12] via-[#2a1020] to-[#0a1a1a] px-3 text-center text-[11px] text-rose-100/95 sm:top-[4.5rem] sm:text-xs">
      <span className="hidden sm:inline" aria-hidden>
        🎄
      </span>
      <p className="truncate font-medium tracking-wide">
        Buone feste da <span className="text-emerald-300">Gaming Relax</span> — il sito è in
        versione Natale. Auguri e buon coding!
      </p>
      <span className="hidden sm:inline" aria-hidden>
        ❄️
      </span>
      <button
        type="button"
        onClick={() => {
          setShow(false);
          try {
            sessionStorage.setItem("xmas-banner-dismissed", "1");
          } catch {
            /* ignore */
          }
        }}
        className="ml-2 shrink-0 rounded-full px-2 py-0.5 text-rose-200/80 hover:bg-white/10 hover:text-white"
        aria-label="Chiudi"
      >
        ×
      </button>
    </div>
  );
}
