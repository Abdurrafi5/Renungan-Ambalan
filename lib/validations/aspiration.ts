import { z } from "zod";

export const aspirationSchema = z
  .object({
    isAnonymous: z.boolean(),
    senderMemberId: z.string().trim().max(30).optional(),
    targetType: z.enum(["INDIVIDUAL", "JOBDESK", "COUNCIL", "GENERAL"]),
    targetMemberId: z.string().trim().max(30).optional(),
    targetJobdeskId: z.string().trim().max(30).optional(),
    category: z.enum(["VENT", "CRITICISM", "SUGGESTION", "EVALUATION", "APPRECIATION"]),
    message: z.string().trim().min(1, "Ceritakan hal yang ingin kamu sampaikan.").max(5000, "Pesan maksimal 5.000 karakter."),
    expectation: z.string().trim().max(2000, "Harapan maksimal 2.000 karakter.").optional(),
    csrfToken: z.string().min(32).max(128),
    website: z.string().max(0, "Permintaan tidak valid.").optional(),
  })
  .superRefine((data, ctx) => {
    const senderId = data.senderMemberId?.trim();
    const targetMemberId = data.targetMemberId?.trim();
    const targetJobdeskId = data.targetJobdeskId?.trim();

    if (data.isAnonymous && senderId) {
      ctx.addIssue({ code: "custom", path: ["senderMemberId"], message: "Identitas anonim tidak boleh dicantumkan." });
    }
    if (!data.isAnonymous && !senderId) {
      ctx.addIssue({ code: "custom", path: ["senderMemberId"], message: "Pilih nama anggota atau ubah pilihan menjadi anonim." });
    }
    if (data.targetType === "INDIVIDUAL" && !targetMemberId) {
      ctx.addIssue({ code: "custom", path: ["targetMemberId"], message: "Pilih anggota yang dituju." });
    }
    if (data.targetType === "JOBDESK" && !targetJobdeskId) {
      ctx.addIssue({ code: "custom", path: ["targetJobdeskId"], message: "Pilih jobdesk yang dituju." });
    }
    if (data.targetType !== "INDIVIDUAL" && targetMemberId) {
      ctx.addIssue({ code: "custom", path: ["targetMemberId"], message: "Tujuan ini tidak menggunakan pilihan individu." });
    }
    if (data.targetType !== "JOBDESK" && targetJobdeskId) {
      ctx.addIssue({ code: "custom", path: ["targetJobdeskId"], message: "Tujuan ini tidak menggunakan pilihan jobdesk." });
    }
  });

export type AspirationFormValues = z.infer<typeof aspirationSchema>;
