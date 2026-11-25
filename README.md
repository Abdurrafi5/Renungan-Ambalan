# Renungan Ambalan

Platform privat dan responsif untuk anggota Ambalan menyampaikan aspirasi secara anonim atau bernama. Aplikasi menggunakan Next.js App Router, TypeScript, Tailwind CSS, Prisma, MySQL terkelola, dan Manus OAuth untuk area admin.

## Fitur utama

- Landing page, panduan penyampaian aspirasi, dan kebijakan privasi.
- Form aspirasi bertahap: anonim/bernama, tujuan individu/jobdesk/dewan/umum, lima kategori, isi, dan harapan opsional.
- Penyimpanan relasional di MySQL; seed awal 58 anggota dan 9 jobdesk aktif bersifat idempoten.
- Area admin terlindungi dengan ringkasan, pencarian/filter, detail, status dan riwayat, catatan internal, periode kegiatan, master data, serta ekspor Excel/PDF.
- Pengirim anonim disimpan tanpa referensi anggota; ekspor tidak menyertakan identitas pengirim anonim.

## Persyaratan

- Node.js 22 atau lebih baru.
- pnpm 11.25.0 (dapat diaktifkan melalui Corepack).
- MySQL yang dapat diakses aplikasi.
- Untuk login admin: konfigurasi Manus OAuth dan `MANUS_JWT_SECRET` pada environment aplikasi.

## Menjalankan secara lokal

```bash
corepack enable
corepack prepare pnpm@11.25.0 --activate
pnpm install --frozen-lockfile
```

Atur `DATABASE_URL` di environment lokal menggunakan koneksi MySQL Anda. Jangan commit file `.env` atau membagikan credential. Untuk koneksi Manus, nilai `MANUS_PROJECT_ID`, `MANUS_OAUTH_PORTAL_URL`, `MANUS_OAUTH_API_URL`, dan `MANUS_JWT_SECRET` disediakan/configure melalui environment project Manus; jangan menyalin secret produksi ke arsip ini.

Jalankan migrasi dan data awal:

```bash
pnpm db:generate
pnpm db:migrate
pnpm db:seed
```

Atur `INITIAL_ADMIN_EMAIL` ke alamat admin yang Anda kelola, lalu bootstrap allowlist admin:

```bash
pnpm db:bootstrap-admin
```

Admin masuk dengan Manus OAuth; aplikasi tidak menyimpan password lokal. Pastikan alamat email akun Manus admin sesuai dengan allowlist aktif.

Mulai aplikasi:

```bash
pnpm dev
```

Pemeriksaan yang tersedia:

```bash
pnpm check
pnpm build
pnpm start
```

## Docker

Dockerfile menggunakan build multi-stage dan menjalankan Next.js standalone pada port 3000. Sediakan `DATABASE_URL`, Manus OAuth environment, dan `INITIAL_ADMIN_EMAIL` pada runtime; jangan bake secret ke image. Health check tersedia di `GET /api/health`.

## Privasi dan konfigurasi

Aspirasi tidak ditampilkan secara publik. Untuk pengiriman anonim, `sender_member_id` dipaksa `null`. Infrastruktur hosting tetap dapat mencatat metadata teknis seperti alamat jaringan sesuai kebijakan penyedianya, sehingga aplikasi tidak menjanjikan anonimitas absolut. Analytics situs dinonaktifkan. Situs ini belum dipublikasikan oleh paket ZIP ini.
