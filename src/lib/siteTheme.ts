export type SiteThemeId =
  | "normal"
  | "christmas"
  | "halloween"
  | "summer"
  | "valentine";

export type SiteThemeSettings = {
  theme: SiteThemeId;
  showBanner: boolean;
  showEffects: boolean;
  customMessage: string;
  updatedAt?: string;
};

export const SITE_THEMES: {
  id: SiteThemeId;
  label: string;
  description: string;
  emoji: string;
  bodyClass: string;
}[] = [
  {
    id: "normal",
    label: "Normale",
    description: "Viola brand, senza effetti stagionali",
    emoji: "✨",
    bodyClass: "theme-normal",
  },
  {
    id: "christmas",
    label: "Natale",
    description: "Neve, banner festivo, accenti rosso/verde",
    emoji: "🎄",
    bodyClass: "theme-christmas",
  },
  {
    id: "halloween",
    label: "Halloween",
    description: "Atmosfera dark arancio/viola, effetti leggeri",
    emoji: "🎃",
    bodyClass: "theme-halloween",
  },
  {
    id: "summer",
    label: "Estate",
    description: "Toni caldi e chiari, atmosfera leggera",
    emoji: "☀️",
    bodyClass: "theme-summer",
  },
  {
    id: "valentine",
    label: "San Valentino",
    description: "Rosa e cuori, messaggio romantico",
    emoji: "💝",
    bodyClass: "theme-valentine",
  },
];

export const DEFAULT_THEME_SETTINGS: SiteThemeSettings = {
  theme: "normal",
  showBanner: true,
  showEffects: true,
  customMessage: "",
};

export function themeMeta(id: SiteThemeId) {
  return SITE_THEMES.find((t) => t.id === id) || SITE_THEMES[0];
}

export function defaultBannerMessage(theme: SiteThemeId, custom?: string): string {
  const c = (custom || "").trim();
  if (c) return c;
  switch (theme) {
    case "christmas":
      return "Buone feste da Gaming Relax — il sito e in versione Natale. Auguri e buon coding!";
    case "halloween":
      return "Halloween da Gaming Relax — sconti e atmosfera dark. Non farti spaventare dal checkout!";
    case "summer":
      return "Modalita Estate attiva — progetti freschi, consegne al sole. Buona estate da Gaming Relax!";
    case "valentine":
      return "San Valentino da Gaming Relax — regala un bot o un sito a chi ami (o a te stesso).";
    default:
      return "";
  }
}
