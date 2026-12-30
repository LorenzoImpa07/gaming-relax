/** Motivi di disdetta abbonamento / annullamento ordine (lato cliente). */

export const CANCEL_REASONS = [
  { id: "troppo_caro", label: "Troppo caro / non vale il prezzo" },
  { id: "non_serve", label: "Non mi serve piu" },
  { id: "problemi_tecnici", label: "Problemi tecnici o di attivazione" },
  { id: "supporto", label: "Supporto insufficiente" },
  { id: "concorrente", label: "Passo a un'altra soluzione" },
  { id: "errore_ordine", label: "Ordine sbagliato / duplicato" },
  { id: "altro", label: "Altro" },
] as const;

export type CancelReasonId = (typeof CANCEL_REASONS)[number]["id"];

export function cancelReasonLabel(id?: string | null): string {
  if (!id) return "—";
  return CANCEL_REASONS.find((r) => r.id === id)?.label || id;
}
