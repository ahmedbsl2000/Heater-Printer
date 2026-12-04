import Link from "next/link";
import { getOrders, getMessages } from "@/lib/data";
import { formatDA, statusColor } from "@/lib/utils";
import { Package, MessageSquare, TrendingUp, Clock, Settings, Printer, LogOut } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [orders, messages] = await Promise.all([getOrders(), getMessages()]);
  const pending = orders.filter(o => o.status === "pending").length;
  const revenue = orders.filter(o => o.status !== "cancelled").reduce((s, o) => s + Number(o.total || 0), 0);
  const delivered = orders.filter(o => o.status === "delivered").length;
  const unread = messages.filter(m => m.status === "new").length;

  return (
    <div className="min-h-screen bg-[#fafaf7] text-slate-900">
      <header className="border-b border-slate-200 bg-white sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">S</div>
            <div>
              <p className="font-extrabold leading-tight">SBA Print Studio — Admin</p>
              <p className="text-xs text-slate-500">Sidi Bel Abbès • 0674473811 • ahmedbousahla@gmail.com</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" className="px-3 py-2 text-sm rounded-lg border border-slate-200 hover:border-emerald-400">??????</Link>
            <form action="/api/admin/logout" method="post"><button className="px-3 py-2 text-sm rounded-lg border border-slate-200 hover:border-rose-400 text-slate-600 inline-flex items-center gap-1"><LogOut size={14}/>????</button></form>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-end justify-between gap-4 flex-wrap mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">???? ?????? / Tableau de bord</h1>
            <p className="text-slate-500 mt-1">????? ???????? ???????? ??????????. ????? ??? ???????? ???.</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Link href="/admin/settings" className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 text-white px-4 py-2.5 text-sm font-semibold hover:bg-emerald-700"><Settings size={16}/> ????????? / Settings</Link>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Stat icon={<Clock className="text-amber-600" />} label="????? ??? ???????? / En attente" value={String(pending)} />
          <Stat icon={<Package className="text-emerald-600" />} label="?????? ??????? / Total" value={String(orders.length)} />
          <Stat icon={<TrendingUp className="text-blue-600" />} label="???????? (??? ??????) / Revenu" value={formatDA(revenue, "fr")} />
          <Stat icon={<MessageSquare className="text-violet-600" />} label="????? ????? / Nouveaux messages" value={String(unread)} />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-bold">??? ??????? / Dernières commandes</h2>
              <span className="text-xs text-slate-500">{orders.length} total</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="text-start px-4 py-3 font-semibold">Code</th>
                    <th className="text-start px-4 py-3 font-semibold">Client</th>
                    <th className="text-start px-4 py-3 font-semibold">Wilaya</th>
                    <th className="text-start px-4 py-3 font-semibold">Total</th>
                    <th className="text-start px-4 py-3 font-semibold">Status</th>
                    <th className="text-start px-4 py-3 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.length === 0 && (
                    <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-500">?? ???? ????? ???. / Aucune commande. <br/><span className="text-xs">???? "????? ????? ????????" ?? ???? ????????? ????? ??? ?? ??? ????.</span></td></tr>
                  )}
                  {orders.slice(0, 30).map((o) => (
                    <tr key={o.id} className="border-t border-slate-100 hover:bg-slate-50/60">
                      <td className="px-4 py-3 font-mono text-xs font-semibold">{o.order_code}</td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{o.customer_name}</div>
                        <div className="text-xs text-slate-500" dir="ltr">{o.phone}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{o.wilaya_name}</td>
                      <td className="px-4 py-3 font-semibold">{formatDA(Number(o.total), "fr")}</td>
                      <td className="px-4 py-3"><span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${statusColor(o.status)}`}>{o.status}</span></td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <Link href={`/admin/orders/${o.id}/print`} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-700"><Printer size={13}/> ?????</Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-bold">????? ??????? / Messages</h2>
              <span className="text-xs text-slate-500">{unread} new</span>
            </div>
            <div className="divide-y divide-slate-100 max-h-[560px] overflow-auto">
              {messages.length === 0 && <div className="px-5 py-10 text-center text-slate-500 text-sm">?? ???? ????? / Aucun message</div>}
              {messages.slice(0, 20).map((m) => (
                <div key={m.id} className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-sm">{m.name} {m.status === "new" && <span className="ml-1 inline-block h-2 w-2 rounded-full bg-emerald-500 align-middle" />}</p>
                      <p className="text-xs text-slate-500" dir="ltr">{m.phone} {m.email ? `• ${m.email}` : ""}</p>
                    </div>
                    <span className="text-[10px] text-slate-400 whitespace-nowrap">{new Date(m.created_at).toLocaleDateString("fr-DZ")}</span>
                  </div>
                  {m.subject && <p className="text-xs font-medium text-slate-700 mt-1">{m.subject}</p>}
                  <p className="text-xs text-slate-600 mt-1 line-clamp-3 whitespace-pre-wrap">{m.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 text-xs text-slate-500">
          ?????: ?? ???? ????????? ????? ????? ????? ????????? ????? ???????? ????? Discord/SMTP? ?????? ?????????.
        </div>
      </main>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-500">{label}</p>
        <div className="h-9 w-9 rounded-xl bg-slate-50 flex items-center justify-center">{icon}</div>
      </div>
      <p className="mt-2 text-2xl font-extrabold">{value}</p>
    </div>
  );
}
