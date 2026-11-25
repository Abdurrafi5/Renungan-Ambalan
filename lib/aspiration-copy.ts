export const targetLabels = {
  INDIVIDUAL: "Individu",
  JOBDESK: "Jobdesk",
  COUNCIL: "Dewan Ambalan secara keseluruhan",
  GENERAL: "Umum / tidak ditujukan kepada pihak tertentu",
} as const;

export const categoryLabels = {
  VENT: "Keluh Kesah",
  CRITICISM: "Kritik",
  SUGGESTION: "Saran / Masukan",
  EVALUATION: "Evaluasi",
  APPRECIATION: "Apresiasi",
} as const;

export const categoryDescriptions = {
  VENT: "Hal yang terasa berat dan ingin kamu ungkapkan.",
  CRITICISM: "Hal yang perlu diperhatikan agar bisa diperbaiki.",
  SUGGESTION: "Ide atau usulan untuk langkah ke depan.",
  EVALUATION: "Refleksi tentang kegiatan atau cara kerja.",
  APPRECIATION: "Ucapan terima kasih atas hal baik yang kamu rasakan.",
} as const;

export const statusLabels = {
  NOT_REVIEWED: "Belum Ditinjau",
  IN_REVIEW: "Sedang Ditinjau",
  FOLLOWED_UP: "Selesai Ditindaklanjuti",
  ARCHIVED: "Diarsipkan",
} as const;
