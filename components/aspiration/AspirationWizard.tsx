"use client";

import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Heart,
  HeartCrack,
  Lightbulb,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { BrandMark } from "@/components/brand-mark";
import { SearchableSelect } from "@/components/aspiration/SearchableSelect";
import { categoryDescriptions, categoryLabels, targetLabels } from "@/lib/aspiration-copy";
import { aspirationSchema, type AspirationFormValues } from "@/lib/validations/aspiration";

type Option = { id: string; name: string };

const categories = [
  { value: "VENT", label: categoryLabels.VENT, description: categoryDescriptions.VENT, icon: HeartCrack },
  { value: "CRITICISM", label: categoryLabels.CRITICISM, description: categoryDescriptions.CRITICISM, icon: MessageSquareText },
  { value: "SUGGESTION", label: categoryLabels.SUGGESTION, description: categoryDescriptions.SUGGESTION, icon: Lightbulb },
  { value: "EVALUATION", label: categoryLabels.EVALUATION, description: categoryDescriptions.EVALUATION, icon: Sparkles },
  { value: "APPRECIATION", label: categoryLabels.APPRECIATION, description: categoryDescriptions.APPRECIATION, icon: Heart },
] as const;

const targets = [
  { value: "INDIVIDUAL", title: "Individu", description: "Untuk seorang anggota." },
  { value: "JOBDESK", title: "Jobdesk", description: "Untuk bidang atau tugas tertentu." },
  { value: "COUNCIL", title: "Dewan Ambalan", description: "Untuk Dewan Ambalan secara keseluruhan." },
  { value: "GENERAL", title: "Umum", description: "Tidak ditujukan kepada pihak tertentu." },
] as const;

const steps = ["Identitas & tujuan", "Kategori", "Ceritakan", "Periksa"];

export function AspirationWizard({ members, jobdesks }: { members: Option[]; jobdesks: Option[] }) {
  const [step, setStep] = useState(0);
  const [csrfToken, setCsrfToken] = useState("");
  const [csrfReady, setCsrfReady] = useState(false);
  const [csrfError, setCsrfError] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [isSending, setIsSending] = useState(false);

  const form = useForm<AspirationFormValues>({
    resolver: zodResolver(aspirationSchema),
    mode: "onTouched",
    defaultValues: {
      isAnonymous: true,
      senderMemberId: "",
      targetType: "GENERAL",
      targetMemberId: "",
      targetJobdeskId: "",
      category: "SUGGESTION",
      message: "",
      expectation: "",
      csrfToken: "",
      website: "",
    },
  });

  const { register, setValue, watch, trigger, handleSubmit, formState: { errors } } = form;
  const isAnonymous = watch("isAnonymous");
  const targetType = watch("targetType");
  const category = watch("category");
  const message = watch("message") ?? "";
  const expectation = watch("expectation") ?? "";
  const senderId = watch("senderMemberId") ?? "";
  const targetMemberId = watch("targetMemberId") ?? "";
  const targetJobdeskId = watch("targetJobdeskId") ?? "";
  const senderName = useMemo(() => members.find((member) => member.id === senderId)?.name, [members, senderId]);
  const targetName = useMemo(() => {
    if (targetType === "INDIVIDUAL") return members.find((member) => member.id === targetMemberId)?.name;
    if (targetType === "JOBDESK") return jobdesks.find((jobdesk) => jobdesk.id === targetJobdeskId)?.name;
    return targetType === "COUNCIL" ? "Dewan Ambalan secara keseluruhan" : "Umum / tidak ditujukan kepada pihak tertentu";
  }, [jobdesks, members, targetJobdeskId, targetMemberId, targetType]);

  useEffect(() => {
    let alive = true;
    fetch("/api/aspirasi/csrf", { cache: "no-store", credentials: "same-origin" })
      .then(async (response) => {
        if (!response.ok) throw new Error("csrf");
        const payload = (await response.json()) as { token?: string };
        if (!payload.token) throw new Error("csrf");
        if (alive) {
          setCsrfToken(payload.token);
          setValue("csrfToken", payload.token);
          setCsrfReady(true);
          setCsrfError(false);
        }
      })
      .catch(() => { if (alive) { setCsrfError(true); setCsrfReady(false); } });
    return () => { alive = false; };
  }, [setValue]);

  async function moveForward() {
    setSubmitError("");
    const fieldsByStep: (keyof AspirationFormValues)[][] = [
      ["isAnonymous", "senderMemberId", "targetType", "targetMemberId", "targetJobdeskId"],
      ["category"],
      ["message", "expectation"],
      [],
    ];
    const valid = await trigger(fieldsByStep[step]);
    if (valid) setStep((current) => Math.min(current + 1, steps.length - 1));
  }

  async function submit(values: AspirationFormValues) {
    setIsSending(true);
    setSubmitError("");
    try {
      const response = await fetch("/api/aspirasi", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, csrfToken }),
      });
      const payload = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(payload.error || "Aspirasi belum dapat dikirim. Coba lagi.");
      window.location.assign("/terima-kasih");
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Aspirasi belum dapat dikirim. Coba lagi.");
      setIsSending(false);
    }
  }

  const selectedCategory = categories.find((item) => item.value === category);

  return (
    <main className="min-h-screen px-4 pb-10 pt-5 md:px-8 md:pb-16 md:pt-8">
      <div className="page-wrap max-w-[1020px]">
        <header className="flex items-center justify-between">
          <a href="/" aria-label="Kembali ke beranda"><BrandMark /></a>
          <a href="/kebijakan-privasi" className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-medium text-muted transition hover:bg-white hover:text-forest"><ShieldCheck size={15} /> Privasi</a>
        </header>

        <div className="mt-8 grid gap-8 md:mt-12 md:grid-cols-[0.66fr_1.34fr] md:gap-12">
          <aside className="md:sticky md:top-8 md:self-start">
            <p className="eyebrow">Ruang untuk menyampaikan</p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.06em] text-forest md:text-[2.65rem]">Suaramu berarti. Sampaikan dengan nyaman.</h1>
            <p className="mt-4 text-sm leading-7 text-muted">Ambil waktu sejenak untuk menyampaikan apa yang ingin kamu utarakan. Aspirasi ini tidak ditampilkan secara publik.</p>
            <div className="mt-6 rounded-2xl border border-[#e4e7df] bg-white/65 p-4">
              <div className="flex items-start gap-3"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-forest" /><p className="text-xs leading-5 text-[#67726a]">Pilihan anonim membuat identitasmu tidak dicantumkan pada aspirasi yang dikirimkan. Lihat <a href="/kebijakan-privasi" className="font-semibold text-forest underline underline-offset-2">kebijakan privasi</a>.</p></div>
            </div>
            <a href="/" className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-[#68736b] transition hover:text-forest"><ArrowLeft size={14} /> Kembali ke beranda</a>
          </aside>

          <section className="surface rounded-[28px] p-5 md:rounded-[32px] md:p-9">
            <div className="mb-8">
              <div className="mb-3 flex items-center justify-between gap-4">
                <p className="text-xs font-semibold text-forest">Langkah {step + 1} dari {steps.length}</p>
                <p className="text-xs text-muted">{steps[step]}</p>
              </div>
              <div className="flex gap-1.5" aria-label={`Langkah ${step + 1} dari ${steps.length}`}>
                {steps.map((label, index) => <span key={label} className={`h-1.5 flex-1 rounded-full transition-colors ${index <= step ? "bg-forest" : "bg-[#e7e9e3]"}`} />)}
              </div>
            </div>

            <form onSubmit={handleSubmit(submit)} noValidate>
              <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-px w-px opacity-0" {...register("website")} />
              {step === 0 && (
                <div className="space-y-8">
                  <div>
                    <h2 className="text-xl font-semibold tracking-[-0.04em] text-forest">Bagaimana kamu ingin menyampaikan?</h2>
                    <p className="mt-1 text-sm text-muted">Kamu bisa memilih nama atau mengirim secara anonim.</p>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <ChoiceCard selected={isAnonymous} title="Secara anonim" description="Nama pengirim tidak dicantumkan." icon={<ShieldCheck size={18} />} onClick={() => { setValue("isAnonymous", true, { shouldValidate: true }); setValue("senderMemberId", "", { shouldValidate: true }); }} />
                      <ChoiceCard selected={!isAnonymous} title="Menggunakan nama" description="Pilih nama dari daftar anggota." icon={<UsersRound size={18} />} onClick={() => setValue("isAnonymous", false, { shouldValidate: true })} />
                    </div>
                    {!isAnonymous && <div className="mt-4"><label className="mb-2 block text-xs font-semibold text-[#515c54]">Nama pengirim</label><SearchableSelect items={members} value={senderId} onChange={(value) => setValue("senderMemberId", value, { shouldValidate: true })} placeholder="Cari dan pilih nama anggota" searchPlaceholder="Ketik nama anggota..." label="nama pengirim" />{errors.senderMemberId?.message && <FieldError>{errors.senderMemberId.message}</FieldError>}</div>}
                  </div>

                  <div>
                    <h2 className="text-xl font-semibold tracking-[-0.04em] text-forest">Aspirasi ini ditujukan kepada…</h2>
                    <p className="mt-1 text-sm text-muted">Pilih yang paling sesuai; tidak harus selalu kepada orang tertentu.</p>
                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                      {targets.map((target) => <ChoiceCard key={target.value} selected={targetType === target.value} title={target.title} description={target.description} compact onClick={() => { setValue("targetType", target.value, { shouldValidate: true }); setValue("targetMemberId", "", { shouldValidate: true }); setValue("targetJobdeskId", "", { shouldValidate: true }); }} />)}
                    </div>
                    {targetType === "INDIVIDUAL" && <div className="mt-4"><label className="mb-2 block text-xs font-semibold text-[#515c54]">Anggota yang dituju</label><SearchableSelect items={members} value={targetMemberId} onChange={(value) => setValue("targetMemberId", value, { shouldValidate: true })} placeholder="Cari dan pilih anggota" searchPlaceholder="Ketik nama anggota..." label="anggota tujuan" />{errors.targetMemberId?.message && <FieldError>{errors.targetMemberId.message}</FieldError>}</div>}
                    {targetType === "JOBDESK" && <div className="mt-4"><label className="mb-2 block text-xs font-semibold text-[#515c54]">Jobdesk yang dituju</label><SearchableSelect items={jobdesks} value={targetJobdeskId} onChange={(value) => setValue("targetJobdeskId", value, { shouldValidate: true })} placeholder="Cari dan pilih jobdesk" searchPlaceholder="Ketik nama jobdesk..." label="jobdesk tujuan" />{errors.targetJobdeskId?.message && <FieldError>{errors.targetJobdeskId.message}</FieldError>}</div>}
                  </div>
                </div>
              )}

              {step === 1 && (
                <div>
                  <h2 className="text-xl font-semibold tracking-[-0.04em] text-forest">Apa yang ingin kamu sampaikan?</h2>
                  <p className="mt-1 text-sm text-muted">Pilih kategori yang paling dekat dengan ceritamu.</p>
                  <div className="mt-5 grid gap-3">
                    {categories.map(({ value, label, description, icon: Icon }) => (
                      <button key={value} type="button" aria-pressed={category === value} onClick={() => setValue("category", value, { shouldValidate: true })} className={`flex items-start gap-4 rounded-2xl border p-4 text-left transition ${category === value ? "border-forest bg-[#f0f3ee] shadow-[0_0_0_1px_#263b36]" : "border-[#e4e5df] bg-white hover:border-[#a6b8a9]"}`}>
                        <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${category === value ? "bg-forest text-white" : "bg-[#f1f3ef] text-forest"}`}><Icon size={18} strokeWidth={1.8} /></span>
                        <span className="flex-1"><span className="block text-sm font-semibold text-forest">{label}</span><span className="mt-1 block text-xs leading-5 text-muted">{description}</span></span>
                        {category === value && <Check size={17} className="mt-1 shrink-0 text-forest" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <h2 className="text-xl font-semibold tracking-[-0.04em] text-forest">Ceritakan dengan tenang.</h2>
                  <p className="mt-1 text-sm text-muted">Tuliskan hal yang terjadi dan dampaknya. Tidak perlu menyebut informasi pribadi yang tidak relevan.</p>
                  <label htmlFor="message" className="mb-2 mt-6 block text-xs font-semibold text-[#515c54]">Isi aspirasi</label>
                  <textarea id="message" rows={7} maxLength={5000} placeholder="Ceritakan apa yang ingin kamu sampaikan di sini..." {...register("message")} className="w-full resize-y rounded-2xl border border-[#dedfd8] bg-white px-4 py-4 text-sm leading-7 text-ink outline-none transition placeholder:text-[#a0a59f] focus:border-forest focus:ring-4 focus:ring-[#263b36]/[0.07]" />
                  <div className="mt-2 flex justify-between gap-4 text-xs text-muted"><span>{errors.message?.message ? <FieldError>{errors.message.message}</FieldError> : "Gunakan bahasa yang sopan dan konstruktif."}</span><span className="shrink-0">{message.length}/5.000</span></div>
                  <label htmlFor="expectation" className="mb-2 mt-7 block text-xs font-semibold text-[#515c54]">Harapan atau solusi yang ingin kamu berikan? <span className="font-normal text-muted">(opsional)</span></label>
                  <textarea id="expectation" rows={3} maxLength={2000} placeholder="Kalau ada, ceritakan perubahan yang kamu harapkan..." {...register("expectation")} className="w-full resize-y rounded-2xl border border-[#dedfd8] bg-white px-4 py-3.5 text-sm leading-6 text-ink outline-none transition placeholder:text-[#a0a59f] focus:border-forest focus:ring-4 focus:ring-[#263b36]/[0.07]" />
                  <div className="mt-2 text-right text-xs text-muted">{expectation.length}/2.000</div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <h2 className="text-xl font-semibold tracking-[-0.04em] text-forest">Periksa sebelum mengirim.</h2>
                  <p className="mt-1 text-sm text-muted">Pastikan setiap bagian sudah sesuai dengan yang ingin kamu sampaikan.</p>
                  <dl className="mt-6 space-y-4 rounded-[22px] bg-[#f4f5f1] p-5 md:p-6">
                    <ReviewRow label="Identitas pengirim">{isAnonymous ? "Anonim" : senderName ?? "Nama anggota belum dipilih"}</ReviewRow>
                    <ReviewRow label="Tujuan aspirasi">{targetName ?? "Belum dipilih"}</ReviewRow>
                    <ReviewRow label="Kategori">{selectedCategory?.label ?? "Belum dipilih"}</ReviewRow>
                    <div className="border-t border-[#e2e6df] pt-4"><dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">Isi aspirasi</dt><dd className="mt-2 whitespace-pre-wrap text-sm leading-7 text-[#3c4840]">{message}</dd></div>
                    {expectation.trim() && <div className="border-t border-[#e2e6df] pt-4"><dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">Harapan / solusi</dt><dd className="mt-2 whitespace-pre-wrap text-sm leading-7 text-[#3c4840]">{expectation}</dd></div>}
                  </dl>
                  <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#e4e7df] bg-white p-4"><ShieldCheck size={17} className="mt-0.5 shrink-0 text-forest" /><p className="text-xs leading-5 text-[#68726b]">Aspirasi ini akan disimpan secara privat dan hanya dapat diakses admin yang berwenang.</p></div>
                </div>
              )}

              {submitError && <div role="alert" className="mt-5 rounded-2xl border border-[#eed7cb] bg-[#fff8f4] px-4 py-3 text-sm leading-6 text-[#8c4d38]">{submitError}</div>}
              {csrfError && <div role="alert" className="mt-5 rounded-2xl border border-[#eed7cb] bg-[#fff8f4] px-4 py-3 text-sm leading-6 text-[#8c4d38]">Belum dapat menyiapkan perlindungan formulir. Muat ulang halaman dan coba lagi.</div>}
              <div className="mt-8 flex flex-col-reverse gap-3 border-t border-[#eeede7] pt-6 sm:flex-row sm:items-center sm:justify-between">
                {step > 0 ? <button type="button" onClick={() => { setSubmitError(""); setStep((current) => Math.max(0, current - 1)); }} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#dfe1da] bg-white px-5 text-sm font-semibold text-forest transition hover:bg-[#f5f6f3]"><ArrowLeft size={16} /> Kembali</button> : <span className="hidden sm:block text-xs text-muted">Tidak ada jawaban yang salah.</span>}
                {step < 3 ? <button type="button" onClick={moveForward} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-white transition hover:bg-[#1d302b]">Lanjutkan <ArrowRight size={16} /></button> : <button type="submit" disabled={isSending || !csrfReady} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-white transition hover:bg-[#1d302b] disabled:cursor-not-allowed disabled:opacity-60">{isSending ? <><span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Mengirim…</> : <>Kirim Aspirasi <ArrowRight size={16} /></>}</button>}
              </div>
            </form>
          </section>
        </div>
        <footer className="mt-10 text-center text-[0.68rem] leading-5 text-[#939a93]">Renungan Ambalan · Ruang untuk Mendengar, Memahami, dan Berbenah.</footer>
      </div>
    </main>
  );
}

function ChoiceCard({ selected, title, description, icon, onClick, compact = false }: { selected: boolean; title: string; description: string; icon?: React.ReactNode; onClick: () => void; compact?: boolean }) {
  return (
    <button type="button" aria-pressed={selected} onClick={onClick} className={`flex min-h-[74px] items-center gap-3 rounded-2xl border px-4 text-left transition ${selected ? "border-forest bg-[#eff2ed] shadow-[0_0_0_1px_#263b36]" : "border-[#e4e5df] bg-white hover:border-[#a6b8a9]"} ${compact ? "py-3" : "py-4"}`}>
      {icon && <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${selected ? "bg-forest text-white" : "bg-[#f1f3ef] text-forest"}`}>{icon}</span>}
      <span className="flex-1"><span className="block text-sm font-semibold text-forest">{title}</span><span className="mt-0.5 block text-xs leading-5 text-muted">{description}</span></span>
      <span className={`grid size-5 shrink-0 place-items-center rounded-full border ${selected ? "border-forest bg-forest text-white" : "border-[#d4d8d2] bg-white"}`}>{selected && <Check size={12} strokeWidth={3} />}</span>
    </button>
  );
}

function FieldError({ children }: { children: React.ReactNode }) {
  return <span className="text-xs font-medium text-[#a34f43]">{children}</span>;
}

function ReviewRow({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">{label}</dt><dd className="mt-1.5 text-sm font-medium leading-6 text-forest">{children}</dd></div>;
}
