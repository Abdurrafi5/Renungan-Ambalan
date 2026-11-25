"use client";

import { useState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";

export function AdminLoginButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  async function beginLogin() {
    setLoading(true); setError("");
    try {
      const csrfResponse = await fetch("/api/auth/manus/csrf", { cache: "no-store", credentials: "same-origin" });
      const csrf = (await csrfResponse.json().catch(() => ({}))) as { token?: string };
      if (!csrfResponse.ok || !csrf.token) throw new Error("Sesi keamanan tidak tersedia. Muat ulang halaman.");
      const response = await fetch("/api/auth/manus/start", {
        method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ origin: window.location.origin, csrfToken: csrf.token }),
      });
      const result = (await response.json()) as { authorizationUrl?: string; error?: string };
      if (!response.ok || !result.authorizationUrl) throw new Error(result.error || "Login belum dapat dimulai.");
      window.location.assign(result.authorizationUrl);
    } catch (reason) {
      setLoading(false);
      setError(reason instanceof Error ? reason.message : "Login belum dapat dimulai.");
    }
  }
  return (
    <>
      <button type="button" disabled={loading} onClick={() => void beginLogin()} className="mt-7 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-white transition hover:bg-[#1d302b] disabled:cursor-wait disabled:opacity-70">
        {loading ? <><LoaderCircle size={17} className="animate-spin" /> Menghubungkan…</> : <>Lanjutkan dengan Manus <ArrowRight size={16} /></>}
      </button>
      {error && <p role="alert" className="mt-3 rounded-xl bg-[#fff6f1] px-3 py-2 text-xs leading-5 text-[#8c4d38]">{error}</p>}
    </>
  );
}
