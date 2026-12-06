"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

type Settings = any;

const defaultSettings = {
  store_name_ar: "?????? ??????? ???????? - ???? ??????",
  store_name_fr: "Studio d'impression thermique - Sidi Bel Abbès",
  location_ar: "???? ??????? ???????",
  location_fr: "Sidi Bel Abbès, Algérie",
  phone: "0674473811",
  whatsapp: "0674473811",
  owner_email: "ahmedbousahla@gmail.com",
  admin_notification_email: "ahmedbousahla@gmail.com",
  payment_method_ar: "????? ??? ???????? ??? (COD) — ????? ????? ??? ?????? ?????? ?????????",
  payment_method_fr: "Paiement à la livraison uniquement (COD) — Payez en espèces à la réception",
  currency_ar: "??",
  currency_fr: "DA",
  hero_title_ar: "???? ?????… ??????? ??? ???",
  hero_title_fr: "Imprimez votre idée… offrez-la avec style",
  hero_sub_ar: "",
  hero_sub_fr: "",
  about_ar: "",
  about_fr: "",
  facebook_url: "",
  instagram_url: "",
  tiktok_url: "",
  cloudinary_cloud_name: "",
  cloudinary_upload_preset: "",
  discord_webhook_url: "",
  smtp_host: "smtp.gmail.com",
  smtp_port: 587,
  smtp_user: "",
  smtp_pass: "",
  smtp_from_email: "",
  smtp_secure: false,
};

export default function AdminSettingsPage() {
  const [s, setS] = useState<Settings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/settings");
        const data = await res.json();
        if (res.ok && data.settings) setS({ ...defaultSettings, ...data.settings });
      } catch {}
      setLoading(false);
    })();
  }, []);

  function set<K extends string>(k: K, v: any) { setS((p: any) => ({ ...p, [k]: v })); }

  async function save() {
    setSaving(true); setMsg(null);
    try {
      const res = await fetch("/api/admin/settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(s) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      setMsg({ type: "ok", text: "?? ????? ????? / Paramètres enregistrés." });
    } catch (e: any) { setMsg({ type: "err", text: e.message }); }
    finally { setSaving(false); }
  }

  async function initDb() {
    if (!confirm("Initialize & seed the database? This creates tables and inserts default products/wilayas/settings (safe to re-run).")) return;
    setMsg(null);
    try {
      const res = await fetch("/api/admin/init-db", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "init" }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Init failed");
      setMsg({ type: "ok", text: "✅ قاعدة البيانات جاهزة ومُعبأة / Database initialized & seeded." });
    } catch (e: any) { setMsg({ type: "err", text: e.message }); }
  }

  async function testEmail() {
    setMsg(null);
    try {
      const res = await fetch("/api/admin/test-email", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setMsg({ type: "ok", text: "? ?? ????? ???? ?????? / Test email sent." });
    } catch (e: any) { setMsg({ type: "err", text: "Email test failed: " + e.message }); }
  }

  async function testDiscord() {
    setMsg(null);
    try {
      const res = await fetch("/api/admin/test-discord", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setMsg({ type: "ok", text: "? ?? ????? ?????? ??????? / Discord test sent." });
    } catch (e: any) { setMsg({ type: "err", text: "Discord test failed: " + e.message }); }
  }

  return (
    <div className="min-h-screen bg-[#fafaf7] text-slate-900">
      <header className="border-b border-slate-200 bg-white sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div>
            <p className="font-extrabold">????????? / Settings</p>
            <p className="text-xs text-slate-500">SBA Print Studio — Sidi Bel Abbès</p>
          </div>
          <div className="flex gap-2">
            <Link href="/admin" className="px-3 py-2 text-sm rounded-lg border border-slate-200 hover:border-emerald-400">? Dashboard</Link>
            <Link href="/" className="px-3 py-2 text-sm rounded-lg border border-slate-200 hover:border-emerald-400">??????</Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {msg && (
          <div className={`rounded-xl px-4 py-3 text-sm border ${msg.type === "ok" ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-rose-50 border-rose-200 text-rose-700"}`}>{msg.text}</div>
        )}

        {/* DB init */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-bold text-lg">????? ???????? / Database (Postgres/Supabase)</h2>
              <p className="text-sm text-slate-500 mt-1">???? ??????? ??????? ?????????? ???????? (58)? ?????????? ??????????. ??? ?????? ???????.</p>
              <p className="text-xs text-slate-400 mt-2">Requires <code>DATABASE_URL</code> in environment (Netlify/ .env.local).</p>
            </div>
            <button onClick={initDb} className="rounded-xl bg-slate-900 text-white px-5 py-3 text-sm font-semibold hover:bg-slate-700">
              ? One-Click Initialize & Seed Database
            </button>
          </div>
        </section>

        {loading ? <div className="text-sm text-slate-500">Loading settings...</div> : (
          <>
            <Section title="???? ????? / Studio Identity">
              <Grid>
                <Field label="??? ????? (????)" value={s.store_name_ar} onChange={v=>set("store_name_ar",v)} />
                <Field label="Nom du studio (FR)" value={s.store_name_fr} onChange={v=>set("store_name_fr",v)} />
                <Field label="?????? (????)" value={s.location_ar} onChange={v=>set("location_ar",v)} />
                <Field label="Localisation (FR)" value={s.location_fr} onChange={v=>set("location_fr",v)} />
                <Field label="?????? / Phone" value={s.phone} onChange={v=>set("phone",v)} dir="ltr" />
                <Field label="WhatsApp" value={s.whatsapp} onChange={v=>set("whatsapp",v)} dir="ltr" />
                <Field label="Email (??????)" value={s.owner_email} onChange={v=>set("owner_email",v)} dir="ltr" />
                <Field label="Admin notification email" value={s.admin_notification_email} onChange={v=>set("admin_notification_email",v)} dir="ltr" />
              </Grid>
            </Section>

            <Section title="?????? ???????? / Hero & About">
              <Grid>
                <Field label="Hero title (AR)" value={s.hero_title_ar} onChange={v=>set("hero_title_ar",v)} />
                <Field label="Hero title (FR)" value={s.hero_title_fr} onChange={v=>set("hero_title_fr",v)} />
                <TextArea label="Hero subtitle (AR)" value={s.hero_sub_ar} onChange={v=>set("hero_sub_ar",v)} />
                <TextArea label="Hero subtitle (FR)" value={s.hero_sub_fr} onChange={v=>set("hero_sub_fr",v)} />
                <TextArea label="About (AR)" value={s.about_ar} onChange={v=>set("about_ar",v)} />
                <TextArea label="About (FR)" value={s.about_fr} onChange={v=>set("about_fr",v)} />
              </Grid>
            </Section>

            <Section title="??????? Discord / Email (SMTP)">
              <Grid>
                <Field label="Discord Webhook URL" value={s.discord_webhook_url} onChange={v=>set("discord_webhook_url",v)} dir="ltr" placeholder="https://discord.com/api/webhooks/..." />
                <Field label="SMTP Host" value={s.smtp_host} onChange={v=>set("smtp_host",v)} dir="ltr" />
                <Field label="SMTP Port" value={String(s.smtp_port ?? 587)} onChange={v=>set("smtp_port", Number(v)||587)} dir="ltr" />
                <Field label="SMTP User" value={s.smtp_user} onChange={v=>set("smtp_user",v)} dir="ltr" />
                <Field label="SMTP Pass / App Password" value={s.smtp_pass} onChange={v=>set("smtp_pass",v)} dir="ltr" type="password" />
                <Field label="SMTP From Email" value={s.smtp_from_email} onChange={v=>set("smtp_from_email",v)} dir="ltr" />
              </Grid>
              <div className="flex flex-wrap gap-3 mt-4">
                <button onClick={testDiscord} className="rounded-xl bg-indigo-600 text-white px-4 py-2.5 text-sm font-semibold hover:bg-indigo-700">Send Test Order to Discord</button>
                <button onClick={testEmail} className="rounded-xl bg-sky-600 text-white px-4 py-2.5 text-sm font-semibold hover:bg-sky-700">Send Test Email</button>
              </div>
              <p className="text-xs text-slate-500 mt-3">??????: ?????? ?????? ??? Gmail ?????? App Password (???? ???? ?????? ???????).</p>
            </Section>

            <Section title="Cloudinary (??????? ???? ??????)">
              <Grid>
                <Field label="Cloudinary Cloud Name" value={s.cloudinary_cloud_name} onChange={v=>set("cloudinary_cloud_name",v)} dir="ltr" />
                <Field label="Cloudinary Upload Preset (unsigned)" value={s.cloudinary_upload_preset} onChange={v=>set("cloudinary_upload_preset",v)} dir="ltr" />
              </Grid>
              <p className="text-xs text-slate-500 mt-2">??? ????? ??????? ????? ?????? ???????? ????? ??? ?????? ???????? ??? Data URL (???? ??? Netlify ???? ?????).</p>
            </Section>

            <Section title="????? ???????? / Social">
              <Grid>
                <Field label="Facebook URL" value={s.facebook_url} onChange={v=>set("facebook_url",v)} dir="ltr" />
                <Field label="Instagram URL" value={s.instagram_url} onChange={v=>set("instagram_url",v)} dir="ltr" />
                <Field label="TikTok URL" value={s.tiktok_url} onChange={v=>set("tiktok_url",v)} dir="ltr" />
              </Grid>
            </Section>

            <div className="flex items-center gap-3">
              <button onClick={save} disabled={saving} className="rounded-xl bg-emerald-600 text-white px-6 py-3 text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60">
                {saving ? "..." : "??? ????????? / Save Settings"}
              </button>
              <span className="text-xs text-slate-500">يتم حفظ الإعدادات في جدول <code>store_settings</code>.</span>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="font-bold text-lg mb-4">{title}</h2>
      {children}
    </section>
  );
}
function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid md:grid-cols-2 gap-4">{children}</div>;
}
function Field({ label, value, onChange, dir, placeholder, type = "text" }: { label: string; value: string; onChange: (v: string) => void; dir?: string; placeholder?: string; type?: string }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium mb-1.5 text-slate-700">{label}</span>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} dir={dir} placeholder={placeholder} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" />
    </label>
  );
}
function TextArea({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block md:col-span-2">
      <span className="block text-sm font-medium mb-1.5 text-slate-700">{label}</span>
      <textarea value={value} onChange={e => onChange(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 min-h-[100px]" />
    </label>
  );
}


