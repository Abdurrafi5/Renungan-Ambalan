"use client";

import { useMemo, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";

type SelectItem = { id: string; name: string };

type SearchableSelectProps = {
  items: SelectItem[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  searchPlaceholder: string;
  label: string;
  disabled?: boolean;
};

export function SearchableSelect({ items, value, onChange, placeholder, searchPlaceholder, label, disabled = false }: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const selected = items.find((item) => item.id === value);
  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("id-ID");
    return normalized ? items.filter((item) => item.name.toLocaleLowerCase("id-ID").includes(normalized)) : items;
  }, [items, query]);

  return (
    <div className="relative">
      <button
        type="button"
        disabled={disabled}
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => { setOpen((current) => !current); setQuery(""); }}
        className="flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl border border-[#dedfd8] bg-white px-4 text-left text-sm text-ink transition hover:border-[#a6b8a9] disabled:cursor-not-allowed disabled:opacity-55"
      >
        <span className={selected ? "truncate font-medium" : "truncate text-muted"}>{selected?.name ?? placeholder}</span>
        <ChevronDown size={17} className={`shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open && !disabled && (
        <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-2xl border border-[#e3e5de] bg-white p-2 shadow-[0_18px_44px_rgba(38,59,54,0.16)]">
          <label className="flex items-center gap-2 rounded-xl bg-[#f5f6f3] px-3 py-2.5">
            <Search size={15} className="shrink-0 text-muted" aria-hidden="true" />
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={searchPlaceholder}
              aria-label={`Cari ${label.toLocaleLowerCase("id-ID")}`}
              className="w-full bg-transparent text-sm outline-none placeholder:text-[#969d97]"
            />
          </label>
          <ul role="listbox" aria-label={label} className="mt-2 max-h-60 overflow-y-auto p-1">
            {filtered.length ? filtered.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={item.id === value}
                  onClick={() => { onChange(item.id); setOpen(false); setQuery(""); }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm text-[#4e5a52] transition hover:bg-[#f0f3ee] hover:text-forest"
                >
                  {item.name}{item.id === value && <Check size={15} className="text-forest" aria-hidden="true" />}
                </button>
              </li>
            )) : <li className="px-3 py-3 text-sm text-muted">Tidak ada nama yang cocok.</li>}
          </ul>
        </div>
      )}
      {open && <button type="button" aria-label="Tutup pilihan" className="fixed inset-0 z-20 cursor-default" onClick={() => setOpen(false)} />}
    </div>
  );
}
