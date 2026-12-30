"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  collection,
  query,
  where,
  getDocs,
  Timestamp,
} from "firebase/firestore";
import { updateProfile } from "firebase/auth";
import { db, auth } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { uploadImage } from "@/lib/upload";
import { CANCEL_REASONS, cancelReasonLabel, type CancelReasonId } from "@/lib/cancelReasons";

type ProfileForm = {
  nickname: string;
  nome: string;
  cognome: string;
  birthDate: string;
  bio: string;
  photoURL: string;
};

type GiftCardRow = {
  id: string;
  code: string;
  amount: number;
  balance: number;
  active: boolean;
  history?: {
    type: string;
    amount: number;
    balanceBefore: number;
    balanceAfter: number;
  }[];
};

type UserOrder = {
  id: string;
  total: number;
  status?: string;
  paymentMethod?: string;
  items?: { name: string; quantity: number; price: number; planName?: string | null }[];
  createdAt?: Timestamp;
  cancelReason?: string;
  cancelNote?: string;
  cancelledAt?: string;
  userId?: string;
  customer?: { email?: string };
};

export default function ProfiloPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<ProfileForm>({
    nickname: "",
    nome: "",
    cognome: "",
    birthDate: "",
    bio: "",
    photoURL: "",
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [giftCards, setGiftCards] = useState<GiftCardRow[]>([]);
  const [orders, setOrders] = useState<UserOrder[]>([]);
  const [cancelOrderId, setCancelOrderId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState<CancelReasonId | "">("");
  const [cancelNote, setCancelNote] = useState("");
  const [cancelBusy, setCancelBusy] = useState(false);
  const [cancelMsg, setCancelMsg] = useState("");

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login?next=/profilo");
      return;
    }
    (async () => {
      try {
        const snap = await getDoc(doc(db, "users", user.uid));
        const data = snap.exists() ? snap.data() : {};
        setForm({
          nickname: (data.nickname as string) || user.displayName || "",
          nome: (data.nome as string) || "",
          cognome: (data.cognome as string) || "",
          birthDate: (data.birthDate as string) || "",
          bio: (data.bio as string) || "",
          photoURL: (data.photoURL as string) || user.photoURL || "",
        });

        try {
          const gq = query(
            collection(db, "gift_cards"),
            where("assignedEmail", "==", (user.email || "").toLowerCase())
          );
          const gsnap = await getDocs(gq);
          setGiftCards(
            gsnap.docs.map((d) => {
              const gd = d.data();
              return {
                id: d.id,
                code: String(gd.code || ""),
                amount: Number(gd.amount) || 0,
                balance: Number(gd.balance) || 0,
                active: gd.active !== false,
                history: Array.isArray(gd.history) ? gd.history : [],
              };
            })
          );
        } catch (ge) {
          console.error("gift cards", ge);
        }

        try {
          const email = (user.email || "").toLowerCase();
          let list: UserOrder[] = [];
          try {
            const oq = query(collection(db, "orders"), where("customer.email", "==", email));
            const osnap = await getDocs(oq);
            list = osnap.docs.map((d) => ({ id: d.id, ...d.data() } as UserOrder));
          } catch {
            const osnap = await getDocs(collection(db, "orders"));
            list = osnap.docs
              .map((d) => ({ id: d.id, ...d.data() } as UserOrder))
              .filter(
                (o) =>
                  o.userId === user.uid ||
                  (o.customer?.email || "").toLowerCase() === email
              );
          }
          list.sort((a, b) => {
            const ta = a.createdAt?.toMillis?.() || 0;
            const tb = b.createdAt?.toMillis?.() || 0;
            return tb - ta;
          });
          setOrders(list);
        } catch (oe) {
          console.error("orders", oe);
        }
      } catch (e) {
        console.error(e);
      }
    })();
  }, [user, loading, router]);

  const submitCancel = async () => {
    if (!cancelOrderId || !cancelReason || !user) return;
    if (cancelReason === "altro" && !cancelNote.trim()) {
      setCancelMsg("Con motivo Altro descrivi brevemente il perche.");
      return;
    }
    setCancelBusy(true);
    setCancelMsg("");
    try {
      await updateDoc(doc(db, "orders", cancelOrderId), {
        status: "cancelled",
        cancelReason,
        cancelNote: cancelNote.trim() || null,
        cancelledAt: new Date().toISOString(),
        cancelledBy: user.uid,
        cancelledByEmail: user.email || null,
      });
      setOrders((prev) =>
        prev.map((o) =>
          o.id === cancelOrderId
            ? {
                ...o,
                status: "cancelled",
                cancelReason,
                cancelNote: cancelNote.trim(),
                cancelledAt: new Date().toISOString(),
              }
            : o
        )
      );
      setCancelOrderId(null);
      setCancelReason("");
      setCancelNote("");
      setCancelMsg("Disdetta registrata. Lo staff ricevera il motivo.");
    } catch (e) {
      console.error(e);
      setCancelMsg("Impossibile completare la disdetta. Riprova o contattaci.");
    } finally {
      setCancelBusy(false);
    }
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploading(true);
    setProgress(0);
    setError("");
    try {
      const url = await uploadImage(file, "profiles", (p) => setProgress(p.percent));
      setForm((f) => ({ ...f, photoURL: url }));
      setProgress(100);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Errore upload");
      setProgress(0);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setMessage("");
    setError("");
    try {
      await setDoc(
        doc(db, "users", user.uid),
        {
          nickname: form.nickname,
          nome: form.nome,
          cognome: form.cognome,
          birthDate: form.birthDate,
          bio: form.bio,
          photoURL: form.photoURL || null,
          email: user.email,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, {
          displayName: form.nickname || form.nome || user.displayName,
          photoURL: form.photoURL || null,
        });
      }
      setMessage("Profilo salvato!");
    } catch (err) {
      console.error(err);
      setError("Errore salvataggio profilo");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center text-sm text-zinc-500">
        Caricamento...
      </div>
    );
  }

  const field =
    "w-full border-0 border-b border-zinc-700 bg-transparent px-0 py-2 text-white placeholder-zinc-600 focus:border-fuchsia-500 focus:outline-none";

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:py-16">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold text-white">Il mio profilo</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Nickname, dati personali, foto e bio. Visibili nel forum e nel menu.
        </p>
      </div>

      <form onSubmit={save} className="space-y-6">
        <div className="flex justify-center">
          <div className="relative h-24 w-24 overflow-hidden rounded-full border border-zinc-700 bg-zinc-900">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={form.photoURL || "/logo.png"}
              alt=""
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div>
          <label className="text-xs uppercase tracking-wider text-zinc-500">Nickname</label>
          <input
            required
            value={form.nickname}
            onChange={(e) => setForm({ ...form, nickname: e.target.value })}
            className={field}
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-wider text-zinc-500">Nome</label>
          <input
            value={form.nome}
            onChange={(e) => setForm({ ...form, nome: e.target.value })}
            className={field}
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-wider text-zinc-500">Cognome</label>
          <input
            value={form.cognome}
            onChange={(e) => setForm({ ...form, cognome: e.target.value })}
            className={field}
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-wider text-zinc-500">Data di nascita</label>
          <input
            type="date"
            value={form.birthDate}
            onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
            className={field}
          />
          <p className="mt-1 text-xs text-zinc-600">Eta minima richiesta: 14 anni.</p>
        </div>
        <div>
          <label className="text-xs uppercase tracking-wider text-zinc-500">Foto profilo</label>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={onFile}
            className="mt-2 block w-full text-sm text-zinc-400 file:mr-3 file:rounded file:border-0 file:bg-zinc-800 file:px-3 file:py-1.5 file:text-white"
          />
          {uploading && (
            <div className="mt-2">
              <p className="mb-1 text-xs text-zinc-500">Caricamento {progress}%</p>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                <div
                  className="h-full bg-fuchsia-500 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </div>
        <div>
          <label className="text-xs uppercase tracking-wider text-zinc-500">Bio (opzionale)</label>
          <textarea
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            rows={3}
            className={`${field} resize-none`}
          />
        </div>

        {error && <p className="whitespace-pre-wrap text-sm text-red-400">{error}</p>}
        {message && <p className="text-sm text-green-400">{message}</p>}

        <button
          type="submit"
          disabled={saving || uploading}
          className="w-full rounded-full bg-gradient-to-r from-fuchsia-600 to-violet-500 py-3.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {saving ? "Salvataggio..." : "Salva profilo"}
        </button>
      </form>

      <div id="ordini" className="mt-12 scroll-mt-24 border-t border-zinc-800 pt-10">
        <h2 className="text-lg font-semibold text-white">I tuoi ordini e abbonamenti</h2>
        <p className="mt-1 text-sm text-zinc-500">
          Puoi richiedere la disdetta di un ordine/abbonamento attivo scegliendo un motivo. Lo staff
          vede il motivo in Dashboard → Ordini.
        </p>
        {cancelMsg && <p className="mt-3 text-sm text-emerald-400">{cancelMsg}</p>}
        {orders.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-600">Nessun ordine collegato a questo account.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {orders.map((o) => {
              const cancelled = (o.status || "") === "cancelled";
              return (
                <div
                  key={o.id}
                  className="rounded-2xl border border-white/10 bg-zinc-900/50 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-white">
                        {(o.items || []).map((i) => i.name).join(", ") || "Ordine"}
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-500">
                        €{(o.total || 0).toFixed(2)}
                        {o.paymentMethod ? ` · ${o.paymentMethod}` : ""}
                        {" · "}
                        <span className={cancelled ? "text-red-300" : "text-zinc-400"}>
                          {cancelled ? "Disdetto / annullato" : o.status || "pending"}
                        </span>
                      </p>
                      {cancelled && o.cancelReason && (
                        <p className="mt-1 text-xs text-zinc-500">
                          Motivo: {cancelReasonLabel(o.cancelReason)}
                          {o.cancelNote ? ` — ${o.cancelNote}` : ""}
                        </p>
                      )}
                    </div>
                    {!cancelled && (
                      <button
                        type="button"
                        onClick={() => {
                          setCancelOrderId(o.id);
                          setCancelReason("");
                          setCancelNote("");
                          setCancelMsg("");
                        }}
                        className="rounded-full border border-red-500/40 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-500/10"
                      >
                        Disdici
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {cancelOrderId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0c0c14] p-5 shadow-2xl">
              <h3 className="text-lg font-semibold text-white">Disdetta con motivo</h3>
              <p className="mt-1 text-sm text-zinc-400">
                Il rinnovo verra interrotto lato gestione. Eventuali rimborsi restano a valutazione
                dello staff secondo i Termini.
              </p>
              <label className="mt-4 block text-xs text-zinc-500">Motivo</label>
              <select
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value as CancelReasonId)}
                className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
              >
                <option value="">Seleziona…</option>
                {CANCEL_REASONS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
              <label className="mt-3 block text-xs text-zinc-500">
                Dettaglio (obbligatorio se Altro)
              </label>
              <textarea
                value={cancelNote}
                onChange={(e) => setCancelNote(e.target.value)}
                rows={3}
                placeholder="Facoltativo, tranne per Altro"
                className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
              />
              {cancelMsg && !cancelMsg.startsWith("Disdetta") && (
                <p className="mt-2 text-sm text-red-400">{cancelMsg}</p>
              )}
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  disabled={cancelBusy || !cancelReason}
                  onClick={submitCancel}
                  className="flex-1 rounded-full bg-red-600 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                >
                  {cancelBusy ? "Invio…" : "Conferma disdetta"}
                </button>
                <button
                  type="button"
                  disabled={cancelBusy}
                  onClick={() => setCancelOrderId(null)}
                  className="rounded-full border border-white/15 px-4 py-2.5 text-sm text-zinc-300"
                >
                  Annulla
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div id="gift" className="mt-12 scroll-mt-24 border-t border-zinc-800 pt-10">
        <h2 className="text-lg font-semibold text-white">Gift card e voucher</h2>
        <p className="mt-1 text-sm text-zinc-500">
          Codici e credito assegnati alla tua email. Saldo e storico prima / dopo ogni uso.
        </p>
        {giftCards.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-600">Nessuna gift card su questo account.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {giftCards.map((g) => (
              <div
                key={g.id}
                className="rounded-2xl border border-white/10 bg-zinc-900/50 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-sm font-semibold text-violet-300">{g.code}</p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] ${
                      g.active && g.balance > 0
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-zinc-800 text-zinc-500"
                    }`}
                  >
                    {g.active && g.balance > 0 ? "Attiva" : "Esaurita / off"}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-zinc-600">
                      Valore iniziale
                    </p>
                    <p className="text-white">€{g.amount.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-zinc-600">
                      Saldo attuale
                    </p>
                    <p className="font-semibold text-emerald-300">€{g.balance.toFixed(2)}</p>
                  </div>
                </div>
                {g.history && g.history.length > 0 && (
                  <div className="mt-3 border-t border-white/5 pt-3">
                    <p className="mb-1.5 text-[10px] uppercase tracking-wider text-zinc-600">
                      Storico (prima → dopo)
                    </p>
                    <ul className="space-y-1 text-xs text-zinc-400">
                      {[...g.history].reverse().map((h, i) => (
                        <li key={i}>
                          <span className="text-zinc-500">{h.type}</span>
                          {" · "}€{Number(h.amount).toFixed(2)}
                          {" · "}
                          <span className="text-zinc-300">
                            €{Number(h.balanceBefore).toFixed(2)} → €
                            {Number(h.balanceAfter).toFixed(2)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <p className="mt-3 text-[11px] text-zinc-600">
                  Usa il codice al checkout per applicare il credito.
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
