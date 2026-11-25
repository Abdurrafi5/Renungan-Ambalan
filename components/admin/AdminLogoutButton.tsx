"use client";

import { useState } from "react";

export function AdminLogoutButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  async function logout() {
    setLoading(true); setError("");
    try {
      const csrfResponse = await fetch("/api/auth/manus/logout/csrf", { cache: "no-store", credentials: "same-origin" });
      const csrf = (await csrfResponse.json().catch(() => ({}))) as { token?: string };
      if (!csrfResponse.ok || !csrf.token) throw new Error("Sesi keamanan tidak tersedia. Muat ulang halaman.");
      const response = await fetch("/api/auth/manus/logout", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ origin: window.location.origin, csrfToken: csrf.token }) });
      const result = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Belum dapat keluar.");
      window.location.assign("/admin/login");
    } catch (reason) {
      setLoading(false);
      setError(reason instanceof Error ? reason.message : "Belum dapat keluar.");
    }
  }
  return <span className="relative"><button type="button" disabled={loading} onClick={() => void logout()} className="rounded-lg px-2 py-1 text-xs font-semibold text-muted hover:bg-[#f0f1ec] hover:text-forest disabled:opacity-50">{loading ? "Keluar…" : "Keluar"}</button>{error && <span role="alert" className="absolute right-0 top-9 z-10 w-56 rounded-xl bg-[#fff6f1] p-2 text-xs text-[#8c4d38]">{error}</span>}</span>;
}
