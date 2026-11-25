import { MessageCircle, Sprout } from "lucide-react";

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-3" aria-label="Renungan Ambalan">
      <span className="relative grid size-11 shrink-0 place-items-center rounded-[17px] bg-forest text-white shadow-sm">
        <MessageCircle size={21} strokeWidth={1.7} aria-hidden="true" />
        <Sprout className="absolute -right-1 -top-1 rounded-full bg-paper p-0.5 text-forest" size={17} strokeWidth={2} aria-hidden="true" />
      </span>
      {!compact && (
        <span className="flex flex-col leading-tight">
          <span className="text-[0.95rem] font-bold tracking-[-0.04em] text-forest">Renungan</span>
          <span className="text-[0.65rem] font-semibold tracking-[0.19em] text-muted">AMBALAN</span>
        </span>
      )}
    </span>
  );
}
