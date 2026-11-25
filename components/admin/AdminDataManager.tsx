"use client";

import { type FormEvent, useEffect, useState } from "react";
import { Check, LoaderCircle, Pencil, Plus, RotateCcw, Save, X } from "lucide-react";

type Kind = "member" | "jobdesk" | "admin" | "period";
type Item = { id: string; name: string; isActive: boolean; description?: string | null; email?: string; startsAt?: string; endsAt?: string | null };
const labels: Record<Kind, string> = { member: "anggota", jobdesk: "jobdesk", admin: "admin", period: "periode" };

function toLocalDateTime(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}
function toIso(value: string) { return new Date(value).toISOString(); }

export function AdminDataManager({ kind, items, currentAdminId }: { kind: Kind; items: Item[]; currentAdminId?: string }) {
  const [token, setToken] = useState("");
  const [draft, setDraft] = useState("");
  const [email, setEmail] = useState("");
  const [description, setDescription] = useState("");
  const [periodStart, setPeriodStart] = useState("");
  const [periodEnd, setPeriodEnd] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState("");
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editStart, setEditStart] = useState("");
  const [editEnd, setEditEnd] = useState("");

  useEffect(() => {
    fetch("/api/admin/csrf", { cache: "no-store", credentials: "same-origin" })
      .then(async (response) => { if (!response.ok) throw new Error("Sesi admin tidak aktif."); const result = (await response.json()) as { token?: string }; if (!result.token) throw new Error("Token keamanan tidak tersedia."); setToken(result.token); })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Gagal memuat sesi aman."));
  }, []);

  async function mutate(method: "POST" | "PATCH", value: Record<string, unknown>) {
    setBusy(method === "POST" ? "new" : String(value.id)); setError("");
    try {
      const response = await fetch("/api/admin/data", { method, credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ csrfToken: token, kind, ...value }) });
      const result = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Perubahan belum dapat disimpan.");
      window.location.reload();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Perubahan belum dapat disimpan."); setBusy(""); }
  }

  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload: Record<string, unknown> = { name: draft.trim() };
    if (kind === "admin") payload.email = email.trim();
    if (kind === "jobdesk") payload.description = description.trim();
    if (kind === "period") {
      if (!periodStart) { setError("Tanggal mulai periode wajib diisi."); return; }
      payload.startsAt = toIso(periodStart);
      payload.endsAt = periodEnd ? toIso(periodEnd) : null;
    }
    void mutate("POST", payload);
  }

  function startEditing(item: Item) {
    setEditingId(item.id); setEditName(item.name); setEditEmail(item.email ?? ""); setEditDescription(item.description ?? ""); setEditStart(toLocalDateTime(item.startsAt)); setEditEnd(toLocalDateTime(item.endsAt)); setError("");
  }
  function saveEdit(item: Item) {
    const payload: Record<string, unknown> = { id: item.id, name: editName.trim() };
    if (kind === "admin") payload.email = editEmail.trim();
    if (kind === "jobdesk") payload.description = editDescription.trim();
    if (kind === "period") {
      if (!editStart) { setError("Tanggal mulai periode wajib diisi."); return; }
      payload.startsAt = toIso(editStart);
      payload.endsAt = editEnd ? toIso(editEnd) : null;
    }
    void mutate("PATCH", payload);
  }

  return (
    <div className="mt-5">
      <form onSubmit={create} className="space-y-2 rounded-2xl bg-[#f5f6f3] p-3.5">
        <label className="sr-only" htmlFor={`${kind}-new-name`}>Nama {labels[kind]}</label>
        <input id={`${kind}-new-name`} required minLength={2} maxLength={kind === "period" ? 160 : 120} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={kind === "member" ? "Nama anggota baru" : kind === "jobdesk" ? "Nama jobdesk baru" : kind === "admin" ? "Nama admin" : "Nama periode kegiatan"} className="h-10 w-full rounded-xl border border-[#e2e4dd] bg-white px-3 text-xs outline-none focus:border-forest" />
        {kind === "admin" && <><label className="sr-only" htmlFor="admin-new-email">Email admin</label><input id="admin-new-email" type="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="email akun Manus admin" className="h-10 w-full rounded-xl border border-[#e2e4dd] bg-white px-3 text-xs outline-none focus:border-forest" /></>}
        {kind === "jobdesk" && <><label className="sr-only" htmlFor="jobdesk-description">Deskripsi jobdesk</label><input id="jobdesk-description" maxLength={500} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Deskripsi singkat (opsional)" className="h-10 w-full rounded-xl border border-[#e2e4dd] bg-white px-3 text-xs outline-none focus:border-forest" /></>}
        {kind === "period" && <div className="grid gap-2 sm:grid-cols-2"><label className="space-y-1 text-[0.65rem] font-semibold text-[#536057]">Mulai<input type="datetime-local" required value={periodStart} onChange={(event) => setPeriodStart(event.target.value)} className="h-10 w-full rounded-xl border border-[#e2e4dd] bg-white px-2.5 text-xs outline-none focus:border-forest" /></label><label className="space-y-1 text-[0.65rem] font-semibold text-[#536057]">Selesai (opsional)<input type="datetime-local" value={periodEnd} onChange={(event) => setPeriodEnd(event.target.value)} className="h-10 w-full rounded-xl border border-[#e2e4dd] bg-white px-2.5 text-xs outline-none focus:border-forest" /></label></div>}
        <button type="submit" disabled={!token || Boolean(busy)} className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-forest px-4 text-xs font-semibold text-white disabled:opacity-50">{busy === "new" ? <LoaderCircle size={13} className="animate-spin" /> : <Plus size={14} />} Tambah {labels[kind]}</button>
      </form>
      {error && <p role="alert" className="mt-3 rounded-xl bg-[#fff6f1] px-3 py-2 text-xs leading-5 text-[#8c4d38]">{error}</p>}
      <ul className="mt-4 max-h-[440px] divide-y divide-[#efefe9] overflow-y-auto">
        {items.map((item) => {
          const isSelf = kind === "admin" && currentAdminId === item.id;
          const isEditing = editingId === item.id;
          const detail = kind === "admin" ? item.email : kind === "jobdesk" ? item.description : kind === "period" && item.startsAt ? `${new Date(item.startsAt).toLocaleString("id-ID")}${item.endsAt ? ` – ${new Date(item.endsAt).toLocaleString("id-ID")}` : ""}` : undefined;
          return <li key={item.id} className="py-3">
            <div className="flex items-center gap-3">
              <span className={`size-2 shrink-0 rounded-full ${item.isActive ? "bg-[#719275]" : "bg-[#c1c5c0]"}`} />
              <span className="min-w-0 flex-1">{isEditing ? <input autoFocus value={editName} maxLength={kind === "period" ? 160 : 120} onChange={(event) => setEditName(event.target.value)} aria-label={`Nama ${labels[kind]}`} className="h-9 w-full rounded-lg border border-[#dfe3db] bg-white px-2.5 text-xs outline-none focus:border-forest" /> : <><span className={`block truncate text-xs font-medium ${item.isActive ? "text-[#4c594f]" : "text-muted line-through"}`}>{item.name}{isSelf && <span className="ml-1.5 text-[0.6rem] font-normal no-underline">(akunmu)</span>}</span>{detail && <span className="block truncate text-[0.65rem] text-muted">{detail}</span>}</>}</span>
              {!isEditing ? <><button type="button" disabled={!token || Boolean(busy) || isSelf} onClick={() => startEditing(item)} aria-label={`Ubah data ${labels[kind]}`} title="Ubah data" className="grid size-8 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-[#eff2ed] hover:text-forest disabled:cursor-not-allowed disabled:opacity-30"><Pencil size={14} /></button><button type="button" disabled={!token || Boolean(busy) || isSelf} onClick={() => void mutate("PATCH", { id: item.id, isActive: !item.isActive })} title={isSelf ? "Admin yang digunakan tidak dapat dinonaktifkan di sini" : item.isActive ? "Nonaktifkan" : "Aktifkan kembali"} aria-label={isSelf ? "Tidak dapat menonaktifkan akun sendiri" : item.isActive ? `Nonaktifkan ${labels[kind]}` : `Aktifkan kembali ${labels[kind]}`} className="grid size-8 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-[#eff2ed] hover:text-forest disabled:cursor-not-allowed disabled:opacity-30">{busy === item.id ? <LoaderCircle size={14} className="animate-spin" /> : item.isActive ? <X size={15} /> : <RotateCcw size={14} />}</button></> : <button type="button" onClick={() => setEditingId("")} aria-label="Batal mengubah data" className="grid size-8 shrink-0 place-items-center rounded-lg text-muted hover:bg-[#eff2ed]"><X size={14} /></button>}
            </div>
            {isEditing && <div className="mt-3 space-y-2 pl-5">
              {kind === "jobdesk" && <label className="block text-[0.65rem] font-semibold text-[#536057]">Deskripsi<input value={editDescription} maxLength={500} onChange={(event) => setEditDescription(event.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#dfe3db] bg-white px-2.5 text-xs outline-none focus:border-forest" /></label>}
              {kind === "admin" && <label className="block text-[0.65rem] font-semibold text-[#536057]">Email Manus<input type="email" required value={editEmail} maxLength={254} onChange={(event) => setEditEmail(event.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#dfe3db] bg-white px-2.5 text-xs outline-none focus:border-forest" /></label>}
              {kind === "period" && <div className="grid gap-2 sm:grid-cols-2"><label className="space-y-1 text-[0.65rem] font-semibold text-[#536057]">Mulai<input type="datetime-local" required value={editStart} onChange={(event) => setEditStart(event.target.value)} className="h-9 w-full rounded-lg border border-[#dfe3db] bg-white px-2 text-xs outline-none focus:border-forest" /></label><label className="space-y-1 text-[0.65rem] font-semibold text-[#536057]">Selesai (opsional)<input type="datetime-local" value={editEnd} onChange={(event) => setEditEnd(event.target.value)} className="h-9 w-full rounded-lg border border-[#dfe3db] bg-white px-2 text-xs outline-none focus:border-forest" /></label></div>}
              <button type="button" disabled={!token || Boolean(busy) || !editName.trim() || (kind === "admin" && !editEmail.trim())} onClick={() => saveEdit(item)} className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-[#dce2db] bg-white px-3.5 text-xs font-semibold text-forest hover:bg-[#f4f6f2] disabled:opacity-50">{busy === item.id ? <LoaderCircle size={13} className="animate-spin" /> : <Save size={13} />} Simpan perubahan</button>
            </div>}
          </li>;
        })}
        {!items.length && <li className="py-8 text-center text-xs text-muted">Belum ada {labels[kind]}.</li>}
      </ul>
    </div>
  );
}
