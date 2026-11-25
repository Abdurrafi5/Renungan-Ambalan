"use client";

import { useEffect, useState } from "react";
import { Check, LoaderCircle, Save } from "lucide-react";
import { statusLabels } from "@/lib/aspiration-copy";

type Status = keyof typeof statusLabels;
type Period = { id: string; name: string; isActive: boolean };

export function AspirationAdminActions({ id, currentStatus, currentPeriodId, periods }: { id: string; currentStatus: Status; currentPeriodId: string | null; periods: Period[] }) {
  const [token, setToken] = useState("");
  const [status, setStatus] = useState<Status>(currentStatus);
  const [periodId, setPeriodId] = useState(currentPeriodId ?? "");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetch("/api/admin/csrf", { cache: "no-store", credentials: "same-origin" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Sesi admin tidak aktif.");
        const result = (await response.json()) as { token?: string };
        if (!result.token) throw new Error("Sesi keamanan tidak tersedia.");
        setToken(result.token);
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Gagal menyiapkan sesi aman."));
  }, []);

  async function save() {
    setLoading(true); setError(""); setSuccess(false);
    try {
      const response = await fetch(`/api/admin/aspirasi/${encodeURIComponent(id)}`, {
        method: "PATCH", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csrfToken: token, ...(status !== currentStatus ? { status } : {}), ...(periodId !== (currentPeriodId ?? "") ? { activityPeriodId: periodId || null } : {}), ...(note.trim() ? { note: note.trim() } : {}) }),
      });
      const result = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Perubahan belum dapat disimpan.");
      setNote(""); setSuccess(true); window.location.reload();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Perubahan belum dapat disimpan.");
    } finally { setLoading(false); }
  }

  const changed = status !== currentStatus || periodId !== (currentPeriodId ?? "") || Boolean(note.trim());
  return (
    <section className="rounded-[22px] border border-[#e8e8e1] bg-white p-5 md:p-6">
      <div><p className="text-sm font-semibold text-forest">Tindak lanjut</p><p className="mt-1 text-xs leading-5 text-muted">Perubahan status akan masuk ke riwayat, beserta admin dan waktunya.</p></div>
      <label htmlFor="admin-status" className="mb-2 mt-5 block text-xs font-semibold text-[#536057]">Status penanganan</label>
      <select id="admin-status" value={status} onChange={(event) => setStatus(event.target.value as Status)} className="h-11 w-full rounded-xl border border-[#e1e3dc] bg-white px-3 text-sm text-forest outline-none focus:border-forest">{Object.entries(statusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select>
      <label htmlFor="admin-period" className="mb-2 mt-5 block text-xs font-semibold text-[#536057]">Periode kegiatan <span className="font-normal text-muted">(opsional)</span></label>
      <select id="admin-period" value={periodId} onChange={(event) => setPeriodId(event.target.value)} className="h-11 w-full rounded-xl border border-[#e1e3dc] bg-white px-3 text-sm text-forest outline-none focus:border-forest"><option value="">Tanpa periode kegiatan</option>{periods.map((period) => <option key={period.id} value={period.id} disabled={!period.isActive}>{period.name}{period.isActive ? "" : " (nonaktif)"}</option>)}</select>
      <label htmlFor="admin-note" className="mb-2 mt-5 block text-xs font-semibold text-[#536057]">Catatan internal admin <span className="font-normal text-muted">(opsional)</span></label>
      <textarea id="admin-note" maxLength={5000} rows={4} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Catatan ini hanya dapat dilihat admin…" className="w-full resize-y rounded-xl border border-[#e1e3dc] px-3.5 py-3 text-sm leading-6 outline-none focus:border-forest" />
      {error && <p role="alert" className="mt-3 rounded-xl bg-[#fff6f1] px-3 py-2 text-xs leading-5 text-[#8c4d38]">{error}</p>}
      {success && <p className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-forest"><Check size={14} /> Perubahan disimpan.</p>}
      <button type="button" disabled={!token || loading || !changed} onClick={save} className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-forest px-5 text-sm font-semibold text-white transition hover:bg-[#1d302b] disabled:cursor-not-allowed disabled:opacity-50">{loading ? <LoaderCircle size={16} className="animate-spin" /> : <Save size={15} />} Simpan perubahan</button>
    </section>
  );
}
