"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Providers } from "@/components/Providers";
import { useI18n } from "@/components/Providers";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { formatDA, statusColor } from "@/lib/utils";
import type { StoreSettings, Order, OrderItem } from "@/lib/types";
import { Search, Package } from "lucide-react";

function TrackInner({ settings }: { settings: StoreSettings }) {
  const { T, lang, dir } = useI18n();
  const sp = useSearchParams();
  const [code, setCode] = useState(sp.get("code") || "");
  const [phone, setPhone] = useState(sp.get("phone") || "");
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<(Order & { items: OrderItem[] }) | null>(null);
  const [error, setError] = useState("");

  async function lookup(e?: React.FormEvent) {
    e?.preventDefault();
    if (!code.trim() || !phone.trim()) return;
    setLoading(true); setError(""); setOrder(null);
    try {
      const res = await fetch(`/api/track?code=${encodeURIComponent(code.trim())}&phone=${encodeURIComponent(phone.trim())}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Not found");
      setOrder(data.order);
    } catch (err: any) { setError(lang === "ar" ? "?? ??? ?????? ??? ?????. ???? ?? ????? ???? ??????." : "Commande introuvable. Vérifiez le code et le téléphone."); }
    finally { setLoading(false); }
  }

  useEffect(() => { if (sp.get("code") && sp.get("phone")) lookup(); /* eslint-disable-next-line */ }, []);

  const steps = ["pending", "printing", "shipped", "delivered"] as const;
  const statusIndex = order ? steps.indexOf(order.status as any) : -1;

  return (
    <div dir={dir} className="min-h-screen">
      <Header phone={settings.phone} />
      <main className="container-shell py-12">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl font-extrabold mb-2">{T.trackOrder}</h1>
          <p className="text-[var(--muted)] mb-6">{T.trackHint}</p>

          <form onSubmit={lookup} className="card p-5 grid sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
            <div>
              <label className="label">{T.orderCode}</label>
              <input className="input font-mono" value={code} onChange={e => setCode(e.target.value)} placeholder="CMD-XXXXXX-XXXX" dir="ltr" />
            </div>
            <div>
              <label className="label">{T.phone}</label>
              <input className="input" value={phone} onChange={e => setPhone(e.target.value)} placeholder="0XXXXXXXXX" dir="ltr" />
            </div>
            <button className="btn-primary !py-3" disabled={loading}><Search size={16} /> {loading ? "..." : T.trackBtn}</button>
          </form>

          {error && <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 dark:bg-rose-900/20 dark:border-rose-800 px-4 py-3 text-rose-700 dark:text-rose-300 text-sm">{error}</div>}

          {order && (
            <div className="mt-6 card p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
                <div>
                  <p className="text-sm text-[var(--muted)]">{T.orderCode}</p>
                  <p className="text-2xl font-extrabold font-mono">{order.order_code}</p>
                  <p className="text-sm text-[var(--muted)] mt-1">{new Date(order.created_at).toLocaleString(lang === "ar" ? "ar-DZ" : "fr-DZ")}</p>
                </div>
                <span className={`badge text-sm px-4 py-2 ${statusColor(order.status)}`}>{(T as any)[`status_${order.status}`] || order.status}</span>
              </div>

              {/* progress */}
              <div className="grid grid-cols-4 gap-2 mb-6">
                {steps.map((s, i) => {
                  const active = statusIndex >= i && order.status !== "cancelled";
                  return (
                    <div key={s} className="text-center">
                      <div className={`h-2 rounded-full mb-2 ${active ? "bg-brand-500" : "bg-slate-200 dark:bg-slate-700"}`} />
                      <p className={`text-[11px] sm:text-xs font-medium ${active ? "text-brand-700 dark:text-brand-400" : "text-[var(--muted)]"}`}>{(T as any)[`status_${s}`]}</p>
                    </div>
                  );
                })}
              </div>

              <div className="grid sm:grid-cols-2 gap-4 text-sm mb-5">
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/40 p-4">
                  <p className="font-semibold mb-2">{T.customerInfo}</p>
                  <p>{order.customer_name}</p>
                  <p dir="ltr" className="text-[var(--muted)]">{order.phone}</p>
                  <p className="text-[var(--muted)]">{order.wilaya_name} — {order.commune}</p>
                  <p className="text-[var(--muted)]">{order.delivery_type === "home" ? T.homeDelivery : T.deskDelivery}</p>
                </div>
                <div className="rounded-xl bg-amber-50 dark:bg-amber-900/10 p-4 border border-amber-100 dark:border-amber-900">
                  <p className="font-semibold mb-2">{T.orderSummary}</p>
                  <div className="flex justify-between"><span className="text-[var(--muted)]">{T.subtotal}</span><span>{formatDA(order.subtotal, lang)}</span></div>
                  <div className="flex justify-between"><span className="text-[var(--muted)]">{T.deliveryFee}</span><span>{formatDA(order.delivery_fee, lang)}</span></div>
                  <div className="flex justify-between"><span className="text-[var(--muted)]">{T.discount}</span><span>- {formatDA(order.discount, lang)}</span></div>
                  <div className="flex justify-between font-extrabold text-base mt-2 pt-2 border-t border-amber-200 dark:border-amber-800">
                    <span>{T.total}</span><span className="text-brand-700 dark:text-brand-400">{formatDA(order.total, lang)}</span>
                  </div>
                  <p className="text-xs text-amber-800 dark:text-amber-300 mt-2">?? {T.cod}</p>
                </div>
              </div>

              <div>
                <p className="font-semibold mb-2 flex items-center gap-2"><Package size={16} /> {T.items}</p>
                <div className="space-y-2">
                  {order.items?.map((it) => (
                    <div key={it.id} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] p-3 text-sm">
                      <div className="flex items-center gap-3">
                        {it.logo_url ? <img src={it.logo_url} alt="logo" className="h-12 w-12 rounded-lg object-contain bg-white border border-[var(--border)]" /> : <div className="h-12 w-12 rounded-lg bg-slate-100 dark:bg-slate-800" />}
                        <div>
                          <p className="font-medium">{lang === "ar" ? it.product_name_ar : it.product_name_fr}</p>
                          <p className="text-xs text-[var(--muted)]">{T.qty}: {it.quantity} {it.color ? `• ${it.color}` : ""} {it.size ? `• ${it.size}` : ""} {it.custom_text ? `• "${it.custom_text}"` : ""}</p>
                        </div>
                      </div>
                      <div className="font-semibold">{formatDA(it.line_total, lang)}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer settings={settings} />
    </div>
  );
}

export default function TrackPage() {
  // We need settings; fetch client-side to keep this simple as a static-ish page.
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  useEffect(() => { fetch("/api/settings").then(r=>r.json()).then(d=>setSettings(d.settings)).catch(()=>{}); }, []);
  // Fallback defaults
  const s = settings || {
    phone: "0674473811", whatsapp: "0674473811", owner_email: "ahmedbousahla@gmail.com",
    store_name_ar: "?????? ??????? ???????? - ???? ??????", store_name_fr: "Studio d'impression thermique - Sidi Bel Abbès",
    location_ar: "???? ??????? ???????", location_fr: "Sidi Bel Abbès, Algérie",
    payment_method_ar: "????? ??? ???????? ??? (COD)", payment_method_fr: "Paiement à la livraison uniquement (COD)",
  } as StoreSettings;
  return <Providers><TrackInner settings={s} /></Providers>;
}
