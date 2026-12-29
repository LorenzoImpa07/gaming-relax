"use client";

import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  doc,
  orderBy,
  query,
} from "firebase/firestore";
import { Plus, Trash2 } from "lucide-react";
import { db } from "@/lib/firebase";
import { services as staticServices } from "@/data/services";

type PlanRow = {
  id: string;
  name: string;
  price: number;
  description: string;
  features: string;
};

type ServiceRow = {
  id: string;
  name: string;
  description: string;
  details?: string;
  price: number;
  category: string;
  features: string;
  popular?: boolean;
  available?: boolean;
  permanent?: boolean;
  discountPercent?: number;
  plans?: PlanRow[];
  fromCatalog?: boolean;
  inFirestore?: boolean;
};

const emptyPlan = (): PlanRow => ({
  id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  name: "",
  price: 0,
  description: "",
  features: "",
});

const empty = {
  name: "",
  description: "",
  details: "",
  price: 0,
  category: "bot",
  features: "",
  popular: false,
  available: true,
  permanent: false,
  discountPercent: 0,
  plans: [] as PlanRow[],
};

function parsePlans(raw: unknown): PlanRow[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((p: Record<string, unknown>, i: number) => ({
    id: String(p.id || `plan-${i}`),
    name: String(p.name || ""),
    price: Number(p.price) || 0,
    description: String(p.description || ""),
    features: Array.isArray(p.features)
      ? (p.features as string[]).join("\n")
      : String(p.features || ""),
  }));
}

function staticToRow(s: (typeof staticServices)[number]): ServiceRow {
  return {
    id: s.id,
    name: s.name,
    description: s.description,
    details: s.details || "",
    price: s.price,
    category: s.category,
    features: Array.isArray(s.features) ? s.features.join("\n") : "",
    popular: !!s.popular,
    available: s.available !== false,
    permanent: !!s.permanent,
    discountPercent: s.discountPercent || 0,
    plans: parsePlans(s.plans),
    fromCatalog: true,
    inFirestore: false,
  };
}

export default function AdminServiziPage() {
  const [items, setItems] = useState<ServiceRow[]>([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [quickPrice, setQuickPrice] = useState<Record<string, string>>({});

  const load = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(query(collection(db, "site_services"), orderBy("price")));
      const byId = new Map<string, ServiceRow>();

      snap.docs.forEach((d) => {
        const data = d.data();
        byId.set(d.id, {
          id: d.id,
          name: String(data.name || ""),
          description: String(data.description || ""),
          details: data.details ? String(data.details) : "",
          price: Number(data.price) || 0,
          category: String(data.category || "bot"),
          features:
            typeof data.features === "string"
              ? data.features
              : Array.isArray(data.features)
                ? data.features.join("\n")
                : "",
          popular: !!data.popular,
          available: data.available === undefined ? true : !!data.available,
          permanent: !!data.permanent,
          discountPercent: Number(data.discountPercent) || 0,
          plans: parsePlans(data.plans),
          fromCatalog: staticServices.some((s) => s.id === d.id),
          inFirestore: true,
        });
      });

      for (const s of staticServices) {
        if (!byId.has(s.id)) byId.set(s.id, staticToRow(s));
      }

      const merged = Array.from(byId.values()).sort((a, b) => a.price - b.price);
      setItems(merged);
      const qp: Record<string, string> = {};
      merged.forEach((r) => {
        qp[r.id] = String(r.price);
      });
      setQuickPrice(qp);
    } catch (e) {
      console.error(e);
      const fallback = staticServices.map(staticToRow);
      setItems(fallback);
      const qp: Record<string, string> = {};
      fallback.forEach((r) => {
        qp[r.id] = String(r.price);
      });
      setQuickPrice(qp);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const buildPayload = () => {
    const plans = (form.plans || [])
      .filter((p) => p.name.trim())
      .map((p) => ({
        id: p.id || `p-${Date.now()}`,
        name: p.name.trim(),
        price: Number(p.price) || 0,
        description: p.description?.trim() || "",
        features: p.features
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
      }))
      .sort((a, b) => a.price - b.price);

    return {
      name: form.name,
      description: form.description,
      details: form.details,
      price: Number(form.price),
      category: form.category,
      features: form.features,
      popular: !!form.popular,
      available: !!form.available,
      permanent: !!form.permanent,
      discountPercent: Math.min(100, Math.max(0, Number(form.discountPercent) || 0)),
      plans,
    };
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = buildPayload();
    if (editId) {
      await setDoc(doc(db, "site_services", editId), payload, { merge: true });
    } else {
      await addDoc(collection(db, "site_services"), payload);
    }
    setForm(empty);
    setEditId(null);
    load();
  };

  const savePriceOnly = async (row: ServiceRow) => {
    const price = Number(quickPrice[row.id]);
    if (Number.isNaN(price) || price < 0) {
      alert("Inserisci un prezzo valido (>= 0)");
      return;
    }
    const payload = {
      name: row.name,
      description: row.description,
      details: row.details || "",
      price,
      category: row.category,
      features: row.features,
      popular: !!row.popular,
      available: row.available !== false,
      permanent: !!row.permanent,
      discountPercent: row.discountPercent || 0,
      plans: (row.plans || [])
        .filter((p) => p.name.trim())
        .map((p) => ({
          id: p.id,
          name: p.name.trim(),
          price: Number(p.price) || 0,
          description: p.description || "",
          features: p.features
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
        })),
    };
    await setDoc(doc(db, "site_services", row.id), payload, { merge: true });
    load();
  };

  const startEdit = (row: ServiceRow) => {
    setEditId(row.id);
    setForm({
      name: row.name,
      description: row.description,
      details: row.details || "",
      price: row.price,
      category: row.category,
      features:
        typeof row.features === "string"
          ? row.features
          : (row.features as unknown as string[])?.join("\n") || "",
      popular: !!row.popular,
      available: row.available !== false,
      permanent: !!row.permanent,
      discountPercent: row.discountPercent || 0,
      plans: parsePlans(row.plans),
    });
  };

  const remove = async (row: ServiceRow) => {
    if (!row.inFirestore) {
      alert(
        "Questo servizio e nel catalogo predefinito. Per nasconderlo dallo Store, aprilo in Modifica e togli Disponibile, poi salva."
      );
      return;
    }
    if (!confirm("Eliminare questo servizio da Firestore? Se era del catalogo, tornera il default."))
      return;
    await deleteDoc(doc(db, "site_services", row.id));
    load();
  };

  const updatePlan = (idx: number, patch: Partial<PlanRow>) => {
    const plans = [...(form.plans || [])];
    plans[idx] = { ...plans[idx], ...patch };
    setForm({ ...form, plans });
  };

  const field =
    "w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white";

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <form onSubmit={save} className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5">
        <h2 className="mb-2 font-semibold text-white">
          {editId ? "Modifica servizio" : "Nuovo servizio"}
        </h2>
        {editId && staticServices.some((s) => s.id === editId) && (
          <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
            Servizio del catalogo Store. Salvando sovrascrivi i valori su Firestore.
          </p>
        )}
        <input
          required
          placeholder="Nome"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className={field}
        />
        <textarea
          required
          placeholder="Descrizione breve"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className={field}
          rows={2}
        />
        <textarea
          placeholder="Descrizione lunga (pagina dettaglio)"
          value={form.details}
          onChange={(e) => setForm({ ...form, details: e.target.value })}
          className={field}
          rows={3}
        />
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs text-zinc-500">Prezzo base (EUR)</label>
            <input
              type="number"
              required
              min={0}
              step={1}
              value={form.price || ""}
              onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
              className={field}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-zinc-500">Sconto %</label>
            <input
              type="number"
              min={0}
              max={100}
              value={form.discountPercent || ""}
              onChange={(e) => setForm({ ...form, discountPercent: Number(e.target.value) })}
              className={field}
            />
          </div>
        </div>
        <select
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          className={field}
        >
          <option value="bot">bot</option>
          <option value="web">web</option>
          <option value="software">software</option>
          <option value="automation">automation</option>
          <option value="support">support</option>
        </select>
        <textarea
          placeholder="Feature base (una per riga)"
          value={form.features}
          onChange={(e) => setForm({ ...form, features: e.target.value })}
          className={field}
          rows={3}
        />

        <div className="rounded-xl border border-zinc-700/80 bg-zinc-950/50 p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-white">Piani / abbonamenti</p>
              <p className="text-[11px] text-zinc-500">Opzionale. Visibili nel dettaglio prodotto.</p>
            </div>
            <button
              type="button"
              onClick={() => setForm({ ...form, plans: [...(form.plans || []), emptyPlan()] })}
              className="inline-flex items-center gap-1 rounded-full border border-violet-500/40 px-3 py-1 text-xs text-violet-300 hover:bg-violet-500/10"
            >
              <Plus className="h-3.5 w-3.5" />
              Aggiungi piano
            </button>
          </div>
          <div className="space-y-4">
            {(form.plans || []).map((plan, idx) => (
              <div key={plan.id} className="space-y-2 rounded-lg border border-zinc-800 bg-zinc-900/60 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-zinc-400">Piano {idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({ ...form, plans: form.plans.filter((_, i) => i !== idx) })
                    }
                    className="text-zinc-500 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <input
                  placeholder="Nome piano"
                  value={plan.name}
                  onChange={(e) => updatePlan(idx, { name: e.target.value })}
                  className={field}
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Prezzo EUR"
                  value={plan.price || ""}
                  onChange={(e) => updatePlan(idx, { price: Number(e.target.value) })}
                  className={field}
                />
                <textarea
                  placeholder="Feature piano (una per riga)"
                  value={plan.features}
                  onChange={(e) => updatePlan(idx, { features: e.target.value })}
                  className={field}
                  rows={2}
                />
              </div>
            ))}
            {(form.plans || []).length === 0 && (
              <p className="text-xs text-zinc-500">Nessun piano: nello store si usa solo il prezzo base.</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-4 text-sm text-zinc-300">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={!!form.popular}
              onChange={(e) => setForm({ ...form, popular: e.target.checked })}
            />
            Piu richiesto
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={!!form.available}
              onChange={(e) => setForm({ ...form, available: e.target.checked })}
            />
            Disponibile
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={!!form.permanent}
              onChange={(e) => setForm({ ...form, permanent: e.target.checked })}
            />
            Acquisto permanente
          </label>
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="submit"
            className="rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2 text-sm font-medium text-white"
          >
            {editId ? "Salva modifiche" : "Aggiungi"}
          </button>
          {editId && (
            <button
              type="button"
              onClick={() => {
                setEditId(null);
                setForm(empty);
              }}
              className="rounded-full border border-zinc-600 px-5 py-2 text-sm text-zinc-300"
            >
              Annulla
            </button>
          )}
        </div>
      </form>

      <div className="space-y-3">
        <p className="text-xs text-zinc-500">
          Include i servizi predefiniti dello Store. Puoi cambiare il prezzo o aprire Modifica.
        </p>
        {loading && <p className="text-sm text-zinc-500">Caricamento...</p>}
        {!loading && items.length === 0 && (
          <p className="text-sm text-zinc-500">Nessun servizio.</p>
        )}
        {items.map((row) => {
          const disc = row.discountPercent || 0;
          const final =
            disc > 0 ? Math.round(row.price * (1 - disc / 100) * 100) / 100 : row.price;
          const priceDirty =
            quickPrice[row.id] !== undefined && Number(quickPrice[row.id]) !== row.price;
          return (
            <div key={row.id} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-white">
                    {row.name}{" "}
                    {row.fromCatalog && (
                      <span className="ml-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-normal text-emerald-300">
                        catalogo Store
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {row.category}
                    {row.popular ? " · Piu richiesto" : ""}
                    {row.available === false ? " · ESAURITO" : " · disponibile"}
                    {row.permanent ? " · permanente" : " · al mese"}
                    {row.inFirestore ? " · salvato su DB" : " · default codice"}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <label className="text-xs text-zinc-500">Prezzo EUR</label>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={quickPrice[row.id] ?? String(row.price)}
                      onChange={(e) =>
                        setQuickPrice((prev) => ({ ...prev, [row.id]: e.target.value }))
                      }
                      className="w-24 rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-1 text-sm text-white"
                    />
                    {disc > 0 && <span className="text-xs text-fuchsia-400">scontato EUR{final}</span>}
                    {priceDirty && (
                      <button
                        type="button"
                        onClick={() => savePriceOnly(row)}
                        className="rounded-full bg-violet-600/80 px-3 py-0.5 text-xs font-medium text-white hover:bg-violet-500"
                      >
                        Salva prezzo
                      </button>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {row.inFirestore && (
                    <button
                      type="button"
                      onClick={async () => {
                        await updateDoc(doc(db, "site_services", row.id), {
                          popular: !row.popular,
                        });
                        load();
                      }}
                      className={`rounded-full border px-2 py-0.5 text-xs ${
                        row.popular
                          ? "border-fuchsia-500/50 text-fuchsia-300"
                          : "border-zinc-600 text-zinc-400"
                      }`}
                    >
                      {row.popular ? "Piu richiesto" : "Segna piu richiesto"}
                    </button>
                  )}
                  <button onClick={() => startEdit(row)} className="text-xs text-violet-400">
                    Modifica
                  </button>
                  <button onClick={() => remove(row)} className="text-xs text-red-400">
                    Elimina
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
