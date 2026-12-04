import { getOrderById, getSettings } from "@/lib/data";
import { formatDA } from "@/lib/utils";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/PrintButton";

export const dynamic = "force-dynamic";

export default async function PrintOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const orderId = Number(id);
  if (!orderId) notFound();
  const [order, settings] = await Promise.all([getOrderById(orderId), getSettings()]);
  if (!order) notFound();

  const items = order.items || [];
  const totalProductionCost = items.reduce((s, it) => s + (Number(it.production_cost || 0) * Number(it.quantity || 0)), 0);
  const netProfit = Number(order.total || 0) - Number(order.delivery_fee || 0) - totalProductionCost;
  const dateStr = new Date(order.created_at).toLocaleString("fr-DZ");
  const deliveryLabel = order.delivery_type === "desk" ? "???? ??????? / Stop Desk" : "????? ?????? / Domicile";

  return (
    <div className="min-h-screen bg-slate-100 p-4 print:p-0 print:bg-white">
      <div className="no-print max-w-[210mm] mx-auto mb-4 flex items-center justify-between gap-3">
        <div>
          <h1 className="font-bold text-slate-900">A4 Dual Receipt / ??? ?????</h1>
          <p className="text-sm text-slate-500">Order {order.order_code} — ???? ????? ?? ???? A4.</p>
        </div>
        <div className="flex gap-2">
          <a href="/admin" className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm">? Admin</a>
          <PrintButton />
        </div>
      </div>

      <div className="print-page max-w-[210mm] mx-auto bg-white shadow-lg print:shadow-none text-slate-900" style={{ minHeight: "297mm" }}>
        <section className="print-half px-8 pt-7 pb-4" style={{ minHeight: "132mm" }}>
          <div className="flex items-start justify-between gap-4 border-b-2 border-slate-800 pb-3">
            <div>
              <p className="text-[11px] text-slate-500 uppercase tracking-wide">SBA Print Studio</p>
              <h2 className="text-xl font-extrabold leading-tight">{settings.store_name_ar}</h2>
              <p className="text-sm font-semibold text-slate-700">{settings.store_name_fr}</p>
              <p className="text-xs text-slate-600 mt-1">{settings.location_fr} / {settings.location_ar}</p>
              <p className="text-xs text-slate-600" dir="ltr">Tél/WhatsApp: {settings.phone} • {settings.owner_email}</p>
            </div>
            <div className="text-end">
              <div className="inline-block border-2 border-slate-900 rounded-lg px-4 py-2">
                <p className="text-[10px] uppercase text-slate-500">Order Code / ??? ?????</p>
                <p className="text-2xl font-extrabold font-mono tracking-tight">{order.order_code}</p>
              </div>
              <p className="text-xs text-slate-600 mt-2">{dateStr}</p>
              <p className="text-[11px] font-semibold mt-1 text-emerald-700">???? ?????? ????? ???????</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-3">
            <div className="border border-slate-300 rounded-lg p-3">
              <p className="text-[10px] font-bold uppercase text-slate-500 mb-1">?????? / Client</p>
              <p className="font-bold text-base">{order.customer_name}</p>
              <p className="text-sm" dir="ltr">?? {order.phone}</p>
              {order.email ? <p className="text-xs text-slate-600" dir="ltr">{order.email}</p> : null}
            </div>
            <div className="border border-slate-300 rounded-lg p-3">
              <p className="text-[10px] font-bold uppercase text-slate-500 mb-1">??????? / Livraison</p>
              <p className="font-semibold text-sm">{order.wilaya_code} - {order.wilaya_name}</p>
              <p className="text-sm">{order.commune}</p>
              <p className="text-xs mt-1"><span className="font-semibold">{deliveryLabel}</span></p>
              {order.address ? <p className="text-xs text-slate-600 mt-1">{order.address}</p> : null}
            </div>
          </div>

          <table className="w-full text-xs mt-3 border-collapse">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-300 px-2 py-1.5 text-start">?????? / Produit</th>
                <th className="border border-slate-300 px-2 py-1.5 text-center">Qty</th>
                <th className="border border-slate-300 px-2 py-1.5 text-start">Couleur/Taille</th>
                <th className="border border-slate-300 px-2 py-1.5 text-start">Texte</th>
                <th className="border border-slate-300 px-2 py-1.5 text-end">Prix</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id}>
                  <td className="border border-slate-300 px-2 py-1.5">
                    <div className="font-medium">{it.product_name_fr}</div>
                    <div className="text-[10px] text-slate-500">{it.product_name_ar}</div>
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-semibold">{it.quantity}</td>
                  <td className="border border-slate-300 px-2 py-1.5">{it.color || "-"} {it.size ? `/ ${it.size}` : ""}</td>
                  <td className="border border-slate-300 px-2 py-1.5">{it.custom_text || "-"}</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-end font-semibold">{formatDA(Number(it.line_total), "fr")}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex items-end justify-between gap-4 mt-3">
            <div className="text-xs text-slate-600 max-w-[55%]">
              <p><span className="font-semibold">Notes:</span> {order.notes || "-"}</p>
              <div className="mt-6 pt-2 border-t border-dotted border-slate-400 w-48">
                <p className="text-[10px] text-slate-500">????? ??????? / Signature</p>
              </div>
            </div>
            <div className="w-64">
              <div className="flex justify-between text-xs py-0.5"><span>Sous-total</span><span>{formatDA(Number(order.subtotal), "fr")}</span></div>
              <div className="flex justify-between text-xs py-0.5"><span>Livraison</span><span>{formatDA(Number(order.delivery_fee), "fr")}</span></div>
              <div className="flex justify-between text-xs py-0.5"><span>Remise</span><span>- {formatDA(Number(order.discount), "fr")}</span></div>
              <div className="mt-1 border-2 border-slate-900 rounded-lg px-3 py-2 bg-amber-50">
                <p className="text-[10px] font-bold text-slate-700">COD — ?????? ?????? ?????? ??? ????????</p>
                <p className="text-xl font-extrabold">{formatDA(Number(order.total), "fr")}</p>
              </div>
            </div>
          </div>
        </section>

        <div className="print-cut px-6 py-2">
          <div className="border-t-2 border-dashed border-slate-500 relative">
            <span className="absolute left-1/2 -translate-x-1/2 -top-3 bg-white px-3 text-[11px] text-slate-600 whitespace-nowrap">
              ? ----------------------------------------- ?? ??? / Découper ici ----------------------------------------- ?
            </span>
          </div>
        </div>

        <section className="print-half px-8 pt-5 pb-6" style={{ minHeight: "128mm" }}>
          <div className="flex items-start justify-between gap-4 border-b border-slate-400 pb-2">
            <div>
              <p className="text-[10px] text-slate-500 uppercase tracking-wide">Copie Atelier / ???? ??????? ????????</p>
              <h3 className="text-base font-extrabold">{settings.store_name_fr}</h3>
              <p className="text-[11px] text-slate-600" dir="ltr">{settings.phone} • {settings.location_fr}</p>
            </div>
            <div className="text-end">
              <p className="font-mono font-extrabold text-lg">{order.order_code}</p>
              <p className="text-[11px] text-slate-600">{dateStr}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-3 text-xs">
            <div className="border border-slate-300 rounded p-2">
              <p className="text-[10px] text-slate-500 font-bold">Client</p>
              <p className="font-semibold">{order.customer_name}</p>
              <p dir="ltr">{order.phone}</p>
            </div>
            <div className="border border-slate-300 rounded p-2">
              <p className="text-[10px] text-slate-500 font-bold">Wilaya / Livraison</p>
              <p>{order.wilaya_code} - {order.wilaya_name}</p>
              <p>{order.commune} ({order.delivery_type === "desk" ? "Stop Desk" : "Domicile"})</p>
            </div>
            <div className="border border-slate-300 rounded p-2">
              <p className="text-[10px] text-slate-500 font-bold">Finance</p>
              <p>Total COD: <span className="font-bold">{formatDA(Number(order.total), "fr")}</span></p>
              <p>Coût prod: {formatDA(totalProductionCost, "fr")}</p>
              <p className="font-semibold text-emerald-700">Bénéfice net: {formatDA(netProfit, "fr")}</p>
            </div>
          </div>

          <table className="w-full text-[11px] mt-3 border-collapse">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-300 px-2 py-1 text-start">Produit</th>
                <th className="border border-slate-300 px-2 py-1 text-center">Qté</th>
                <th className="border border-slate-300 px-2 py-1 text-start">Couleur/Taille</th>
                <th className="border border-slate-300 px-2 py-1 text-start">Texte personnalisé</th>
                <th className="border border-slate-300 px-2 py-1 text-start">Logo</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id}>
                  <td className="border border-slate-300 px-2 py-1 font-medium">{it.product_name_fr}</td>
                  <td className="border border-slate-300 px-2 py-1 text-center font-bold">{it.quantity}</td>
                  <td className="border border-slate-300 px-2 py-1">{it.color || "-"} / {it.size || "-"}</td>
                  <td className="border border-slate-300 px-2 py-1">{it.custom_text || "-"}</td>
                  <td className="border border-slate-300 px-2 py-1">
                    {it.logo_url ? (
                      <div className="flex items-center gap-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={it.logo_url} alt="logo" className="h-10 w-10 object-contain border border-slate-200 rounded bg-white" />
                        <span className="text-[9px] text-slate-500 break-all max-w-[120px]">{it.logo_url.startsWith("data:") ? "(data upload)" : it.logo_url.slice(0, 40) + "..."}</span>
                      </div>
                    ) : <span className="text-slate-400">Aucun logo</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="border border-slate-300 rounded p-3">
              <p className="text-[10px] font-bold text-slate-500 uppercase mb-2">Checklist production / ????? ???????</p>
              <div className="grid grid-cols-2 gap-y-2 text-xs">
                {["?? ??????? / Design prêt", "??? ??????? ??????? / Imprimé", "?? ??????? / Emballé", "???? ??????? / Remis au livreur"].map((label) => (
                  <label key={label} className="flex items-center gap-2">
                    <span className="inline-block h-4 w-4 border border-slate-500 rounded-sm" />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="border border-slate-300 rounded p-3 text-xs">
              <p className="text-[10px] font-bold text-slate-500 uppercase mb-2">Notes internes</p>
              <div className="h-16 border border-dashed border-slate-300 rounded bg-slate-50" />
              <p className="mt-2 text-[10px] text-slate-500">Merci pour votre confiance! / ????? ??????!</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
