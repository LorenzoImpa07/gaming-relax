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
} from "firebase/firestore";
import { Plus, Trash2 } from "lucide-react";
import { db } from "@/lib/firebase";
import { customProducts } from "@/data/custom";

type PlanRow = {
  id: string;
  name: string;
  price: number;
  description: string;
  features: string;
};

type Row = {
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
  category: "web",
  features: "",
  popular: false,
  available: true,
  permanent: true,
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

function staticToRow(s: (typeof customProducts)[number]): Row {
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
    permanent: s.permanent !== false,
    discountPercent: s.discountPercent || 0,
    plans: parsePlans(s.plans),
    fromCatalog: true,
    inFirestore: false,
  };
}

export default function AdminCustomPage() {
  const [items, setItems] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(empty);
  const [quickPrice, setQuickPrice] = useState<Record<string, string>>({});

  const load = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, "site_custom"));
      const byId = new Map<string, Row>();

      snap.docs.forEach((d) => {
        const data = d.data();
        byId.set(d.id, {
          id: d.id,
          name: String(data.name || ""),
          description: String(data.description || ""),
          details: data.details ? String(data.details) : "",
          price: Number(data.price) || 0,
          category: String(data.category || "web"),
          features: Array.isArray(data.features)
            ? data.features.join("\n")
            : String(data.features || ""),
          popular: !!data.popular,
          available: data.available !== false,
          permanent: data.permanent !== false,
          discountPercent: Number(data.discountPercent) || 0,
          plans: parsePlans(data.plans),
          fromCatalog: customProducts.some((s) => s.id === d.id),
          inFirestore: true,
        });
      });

      for (const s of customProducts) {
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
      const fallback = customProducts.map(staticToRow);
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

  const buildPayload = () => ({
    name: form.name.trim(),
    description: form.description.trim(),
    details: form.details.trim(),
    price: Number(form.price) || 0,
    category: form.category,
    features: form.features
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean),
    popular: form.popular,
    available: form.available,
    permanent: form.permanent,
    discountPercent: Math.min(100, Math.max(0, Number(form.discountPercent) || 0)),
    plans: form.plans
      .filter((p) => p.name.trim())
      .map((p) => ({
        id: p.id,
        name: p.name.trim(),
        price: Number(p.price) || 0,
        description: p.description.trim() || undefined,
        features: p.features
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
      })),
    updatedAt: new Date().toISOString(),
  });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = buildPayload();
    if (editId) {
      await setDoc(doc(db, "site_custom", editId), payload, { merge: true });
    } else {
      await addDoc(collection(db, "site_custom"), payload);
    }
    setEditId(null);
    setForm(empty);
    await load();
  };

  const savePriceOnly = async (row: Row) => {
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
      features: row.features
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      popular: !!row.popular,
      available: row.available !== false,
      permanent: row.permanent !== false,
      discountPercent: row.discountPercent || 0,
      plans: (row.plans || [])
        .filter((p) => p.name.trim())
        .map((p) => ({
          id: p.id,
          name: p.name.trim(),
          price: Number(p.price) || 0,
          description: p.description || undefined,
          features: p.features
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
        })),
      updatedAt: new Date().toISOString(),
    };
    await setDoc(doc(db, "site_custom", row.id), payload, { merge: true });
    await load();
  };

  const startEdit = (row: Row) => {
    setEditId(row.id);
    setForm({
      name: row.name,
      description: row.description,
      details: row.details || "",
      price: row.price,
      category: row.category,
      features: row.features,
      popular: !!row.popular,
      available: row.available !== false,
      permanent: row.permanent !== false,
      discountPercent: row.discountPercent || 0,
      plans: parsePlans(row.plans),
    });
  };

  const remove = async (row: Row) => {
    if (!row.inFirestore) {
      alert(
        "Questo prodotto e nel catalogo predefinito. Per nasconderlo da /custom, aprilo in Modifica e togli Disponibile, poi salva."
      );
      return;
    }
    if (
      !confirm(
        "Eliminare questo prodotto da Firestore? Se era del catalogo, tornera il default."
      )
    )
      return;
    await deleteDoc(doc(db, "site_custom", row.id));
    await load();
  };

  const field =
    "w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white";

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-white">Custom — prodotti</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Catalogo pagina /custom. Include i prodotti predefiniti: puoi modificarne prezzo e
          dettagli dalla lista.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <form
          onSubmit={save}
          className="space-y-3 rounded-2xl border border-white/10 bg-[#0c0c14]/80 p-5"
        >
          <h2 className="font-semibold text-white">
            {editId ? "Modifica prodotto" : "Nuovo prodotto"}
          </h2>
          {editId && customProducts.some((s) => s.id === editId) && (
            <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
              Prodotto del catalogo Custom. Salvando sovrascrivi i valori su Firestore.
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
            rows={2}
            className={field}
          />
          <textarea
            placeholder="Dettagli lunghi"
            value={form.details}
            onChange={(e) => setForm({ ...form, details: e.target.value })}
            rows={3}
            className={field}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-zinc-500">Prezzo base (EUR)</label>
              <input
                type="number"
                min={0}
                placeholder="Prezzo"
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
                onChange={(e) =>
                  setForm({ ...form, discountPercent: Number(e.target.value) })
                }
                className={field}
              />
            </div>
          </div>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className={field}
          >
            <option value="web">Web</option>
            <option value="software">Software</option>
            <option value="bot">Discord</option>
            <option value="automation">Automazioni</option>
            <option value="support">Supporto</option>
          </select>
          <div className="flex flex-wrap gap-3 text-sm text-zinc-300">
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={form.popular}
                onChange={(e) => setForm({ ...form, popular: e.target.checked })}
                className="accent-violet-500"
              />
              Popolare
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={form.available}
                onChange={(e) => setForm({ ...form, available: e.target.checked })}
                className="accent-violet-500"
              />
              Disponibile
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={form.permanent}
                onChange={(e) => setForm({ ...form, permanent: e.target.checked })}
                className="accent-violet-500"
              />
              Permanente
            </label>
          </div>
          <textarea
            placeholder="Feature (una per riga)"
            value={form.features}
            onChange={(e) => setForm({ ...form, features: e.target.value })}
            rows={4}
            className={field}
          />
          <div className="space-y-2 rounded-xl border border-white/5 p-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-zinc-400">Piani / abbonamenti</p>
              <button
                type="button"
                onClick={() => setForm({ ...form, plans: [...form.plans, emptyPlan()] })}
                className="inline-flex items-center gap-1 text-xs text-violet-300 hover:underline"
              >
                <Plus className="h-3 w-3" /> Piano
              </button>
            </div>
            {form.plans.map((p, idx) => (
              <div key={p.id} className="space-y-1 rounded-lg border border-zinc-800 p-2">
                <div className="flex gap-2">
                  <input
                    placeholder="Nome piano"
                    value={p.name}
                    onChange={(e) => {
                      const plans = [...form.plans];
                      plans[idx] = { ...p, name: e.target.value };
                      setForm({ ...form, plans });
                    }}
                    className="flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-xs text-white"
                  />
                  <input
                    type="number"
                    placeholder="EUR"
                    value={p.price || ""}
                    onChange={(e) => {
                      const plans = [...form.plans];
                      plans[idx] = { ...p, price: Number(e.target.value) };
                      setForm({ ...form, plans });
                    }}
                    className="w-20 rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm({ ...form, plans: form.plans.filter((_, i) => i !== idx) })
                    }
                    className="text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <input
                  placeholder="Descrizione piano"
                  value={p.description}
                  onChange={(e) => {
                    const plans = [...form.plans];
                    plans[idx] = { ...p, description: e.target.value };
                    setForm({ ...form, plans });
                  }}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-xs text-white"
                />
                <textarea
                  placeholder="Feature piano (una per riga)"
                  value={p.features}
                  onChange={(e) => {
                    const plans = [...form.plans];
                    plans[idx] = { ...p, features: e.target.value };
                    setForm({ ...form, plans });
                  }}
                  rows={2}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-xs text-white"
                />
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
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
            Include Landing, Web App, E-commerce, Bot, Automazioni, Corporate. Cambia il prezzo o
            apri Modifica.
          </p>
          {loading && <p className="text-sm text-zinc-500">Caricamento...</p>}
          {!loading && items.length === 0 && (
            <p className="text-sm text-zinc-500">Nessun prodotto.</p>
          )}
          {items.map((row) => {
            const disc = row.discountPercent || 0;
            const final =
              disc > 0 ? Math.round(row.price * (1 - disc / 100) * 100) / 100 : row.price;
            const priceDirty =
              quickPrice[row.id] !== undefined && Number(quickPrice[row.id]) !== row.price;
            return (
              <div
                key={row.id}
                className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-white">
                      {row.name}{" "}
                      {row.fromCatalog && (
                        <span className="ml-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-normal text-emerald-300">
                          catalogo Custom
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {row.category}
                      {row.popular ? " · Popolare" : ""}
                      {row.available === false ? " · ESAURITO" : " · disponibile"}
                      {row.permanent ? " · permanente" : ""}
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
                      {disc > 0 && (
                        <span className="text-xs text-fuchsia-400">scontato EUR{final}</span>
                      )}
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
                          await updateDoc(doc(db, "site_custom", row.id), {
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
                        {row.popular ? "Popolare" : "Segna popolare"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => startEdit(row)}
                      className="text-xs text-violet-400"
                    >
                      Modifica
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(row)}
                      className="text-xs text-red-400"
                    >
                      Elimina
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
