"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const sp = useSearchParams();
  const next = sp.get("next") || "/admin";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError("");
    const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setError(data.error || "Login failed"); setLoading(false); return; }
    router.push(next);
    router.refresh();
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fafaf7] p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5">
          <p className="text-sm text-emerald-700 font-semibold">SBA Print Studio</p>
          <h1 className="text-2xl font-extrabold text-slate-900">???? ??????? / Admin</h1>
          <p className="text-sm text-slate-500 mt-1">Sidi Bel AbbΦs ù 0674473811</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">???? ?????? / Password</label>
            <input type="password" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          {error && <div className="text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">{error}</div>}
          <button disabled={loading} className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 transition disabled:opacity-60">{loading ? "..." : "???? / Login"}</button>
        </form>
        <p className="text-xs text-slate-400 mt-4">Default password: <code>admin123</code> (change via env <code>ADMIN_PASSWORD</code>).</p>
      </div>
    </div>
  );
}
