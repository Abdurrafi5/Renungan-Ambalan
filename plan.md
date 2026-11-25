# Rencana Implementasi — Renungan Ambalan

## Ringkasan dan keputusan yang disetujui
Membangun platform internal berbahasa Indonesia untuk aspirasi Pramuka yang privat, nyaman, dan responsif. Pengguna menyetujui **MySQL terkelola** sebagai pengganti PostgreSQL agar dapat memakai database persisten yang disediakan WebDev. Stack aplikasi tetap **Next.js App Router, TypeScript, Tailwind CSS, Prisma, Zod, React Hook Form, dan Lucide React**. Server aplikasi Next.js menangani semua operasi database; browser tidak mengakses database langsung.

Dashboard memakai autentikasi Manus OAuth dan hanya dapat dipakai oleh admin yang terdaftar/diizinkan. Tidak ada login publik anggota. Pemilik telah memberikan email admin awal; alamat itu disimpan sebagai pengaturan proyek yang terlindungi dan bootstrap allowlist awal telah dijalankan. Password tidak disimpan karena autentikasi memakai OAuth.

## Rancangan arsitektur dan struktur folder

```text
app/
  page.tsx                                  # landing page
  aspirasi/page.tsx                         # formulir aspirasi bertahap
  terima-kasih/page.tsx                     # konfirmasi sukses
  kebijakan-privasi/page.tsx                # keterangan privasi transparan
  admin/login/page.tsx                      # login OAuth admin
  admin/(panel)/page.tsx                    # ringkasan dashboard
  admin/(panel)/aspirasi/page.tsx            # daftar, cari, filter, sort
  admin/(panel)/aspirasi/[id]/page.tsx       # detail, catatan dan status
  admin/(panel)/rekap/page.tsx               # rekap dan ekspor
  admin/(panel)/data/page.tsx                # master anggota, jobdesk, admin, periode
  api/aspirasi/route.ts                     # validasi dan penyimpanan aspirasi
  api/auth/manus/{start,callback,logout}/    # OAuth dan sesi admin
  api/admin/.../route.ts                    # endpoint privat dengan pemeriksaan role
components/
  landing/                                   # hero, prinsip, panduan
  aspiration/                               # langkah form, pencarian nama, ringkasan
  admin/                                     # tabel, filter, statistik, dialog CRUD
  shared/                                   # navigasi, toast, empty/loading states
lib/
  auth/                                     # OAuth, cookie, session dan allowlist admin
  db/prisma.ts                              # Prisma client tunggal untuk server
  services/                                 # aspiration, admin, rekap, export
  validations/                              # skema Zod
  permissions/                              # pemeriksaan role dan kebijakan akses
prisma/
  schema.prisma                             # MySQL schema dan relasi
  migrations/                               # migrasi deterministik
  seed.ts                                   # 58 anggota dan jobdesk awal idempoten
public/
  manus-routes.json                         # deklarasi seluruh halaman untuk Preview
```

## Skema relasional

- `Member`: `id`, `name` unik, `isActive`, `createdAt`, `updatedAt`.
- `Jobdesk`: `id`, `name` unik, `description` nullable, `isActive`, cap waktu.
- `Admin`: `id`, `name`, `email` unik, `oauthOpenId` nullable/unik setelah ditautkan, `isActive`, cap waktu. Tidak memiliki kolom password; autentikasi dilakukan oleh Manus OAuth.
- `ActivityPeriod`: `id`, `name`, `startsAt`, `endsAt` nullable, `isActive`, cap waktu.
- `Aspiration`: ID publik acak, `senderMemberId` nullable, `isAnonymous`, `targetType`, `targetMemberId` nullable, `targetJobdeskId` nullable, `category`, `message`, `expectation` nullable, `status`, `activityPeriodId` nullable, cap waktu.
- `AspirationNote`: `id`, `aspirationId`, `adminId`, `note`, cap waktu; hanya terlihat oleh admin.
- `AspirationStatusHistory`: `id`, `aspirationId`, `adminId`, `fromStatus`, `toStatus`, `createdAt`; setiap perubahan status dicatat dalam transaksi yang sama dengan perubahan aspirasi.

Foreign key digunakan pada semua relasi; indeks mendukung pencarian/filter dan sort waktu. Validasi server menegakkan bahwa anonim berarti `senderMemberId = null`; identitas bernama membutuhkan anggota aktif; tujuan individu harus memiliki `targetMemberId`; tujuan jobdesk harus memiliki `targetJobdeskId`; tujuan Dewan Ambalan/umum tidak memerlukan target; pesan wajib berisi teks; catatan dan transisi status terhubung pada admin. Jobdesk aktif awal: Pradana, Judat, Krani, Juang, Jugit, Humas, Jurlat, Kerohanian, dan Pembinaan. “Dewan Ambalan secara keseluruhan” tetap menjadi jenis target aspirasi terpisah, bukan jobdesk. Seed anggota berisi tepat 58 nama yang diberikan tanpa duplikasi dan tidak menimpa perubahan admin pada startup.

## Alur kerja aplikasi

1. Pengunjung membaca landing page dan panduan, membuka kebijakan privasi, lalu memulai aspirasi.
2. Form multi-langkah memilih identitas anonim/bernama, tujuan, kategori, pesan, dan harapan opsional. Dropdown anggota dapat dicari. Sebelum kirim, ringkasan memungkinkan pengguna memeriksa isi.
3. API server memvalidasi ulang semua nilai. Untuk anonim, form/API tidak mengirimkan sender member ID dan database tidak menyimpan identitas pengirim; aplikasi tidak menyimpan IP/user-agent. Aspirasi dan metadata teknis layanan dijelaskan terpisah dalam pemberitahuan privasi. Setelah berhasil, pengguna diarahkan ke ucapan terima kasih.
4. Admin memilih “Masuk sebagai admin”, menjalani Manus OAuth, lalu server memverifikasi sesi dan keanggotaan admin aktif sebelum mengizinkan setiap halaman/API privat. Tidak ada akses anonim ke isi aspirasi. Email admin pertama perlu diberikan pemilik sebelum dashboard dapat diaktifkan.
5. Dashboard menampilkan statistik kategori, tujuan, anonim/bernama, status tinjauan serta total aspirasi. Daftar memungkinkan pencarian, filter kategori/tujuan/tanggal/identitas dan urut terbaru. Detail memungkinkan status: Belum Ditinjau → Sedang Ditinjau → Selesai Ditindaklanjuti → Diarsipkan, dengan histori status dan catatan internal admin.
6. Rekap mengelompokkan aspirasi menurut individu, jobdesk, kategori, dan periode kegiatan. Export Excel/PDF dijalankan server-side, mengecualikan identitas pengirim anonim, dan menjaga endpoint ekspor tetap terautentikasi.
7. Panel data admin mengelola anggota, jobdesk, admin yang diizinkan, serta periode kegiatan. Semua mutation memvalidasi input dan role.

## Arah desain

- **Gerakan desain:** editorial minimalis yang hangat, terinspirasi catatan refleksi dan suasana pertemuan komunitas; bukan dashboard perusahaan.
- **Prinsip inti:** tenang, mudah dipahami, menjaga martabat, dan mobile-first.
- **Palet:** latar #F8F7F4 memberi ruang bernapas; hijau hutan #263B36 menjadi warna kepercayaan; sage #A6B8A9 dan oat #D9C6A5 memberi aksen lembut; kartu putih dan teks #252B28 menjaga keterbacaan; muted #858B86 untuk informasi sekunder.
- **Paradigma tata letak:** landing editorial dengan teks utama dan ilustrasi reflektif berdampingan pada desktop, bertumpuk di mobile; form seperti lembar refleksi bertahap; panel admin berorientasi tugas tanpa tampilan korporat yang berat.
- **Elemen khas:** garis/ornamen lengkung seperti lingkaran percakapan; penanda langkah tipis seperti alur catatan; kartu lembut dengan tepi membulat dan bayangan tipis.
- **Interaksi dan animasi:** transisi 150–220 ms, fokus keyboard jelas, status hover/focus, pengiriman dengan loading state, toast hasil, empty state ramah dan skeleton hanya saat diperlukan; hormati `prefers-reduced-motion`.
- **Tipografi:** Plus Jakarta Sans untuk antarmuka dan judul, fallback sans-serif sistem; skala judul ringkas, body nyaman dibaca, label form jelas.
- **Esensi merek:** ruang refleksi privat anggota Ambalan untuk mendengar dan berbenah bersama; hangat, jujur, teduh.
- **Nada bahasa:** ramah, langsung, tidak menghakimi. Contoh: “Setiap Suara Punya Arti.” / “Sampaikan dengan jujur, mari berbenah bersama.”
- **Wordmark/mark:** simbol lingkar percakapan yang bertemu dengan garis daun/nyala kecil sebagai tanda mendengar dan refleksi; wordmark Renungan Ambalan digambar sebagai elemen antarmuka, bukan teks dalam gambar.
- **Warna merek utama:** hijau hutan `#263B36`.

## Urutan implementasi dan workflow build
1. Siapkan proyek Next.js dan dokumen, konfigurasikan pemeriksaan TypeScript, manifest route, metadata merek, dan dependency yang dipin.
2. Implementasikan schema Prisma, migrasi awal dan seed idempoten untuk anggota/jobdesk pada database MySQL; tidak menghapus data.
3. Implementasikan landing, panduan/kebijakan privasi, form aspirasi bertahap, endpoint server, validasi, empty/loading/success states.
4. Implementasikan autentikasi OAuth Manus dan pembatasan admin setelah email admin awal ditentukan; lanjutkan dashboard, aspirasi, histori status, catatan privat, manajemen master, rekap dan ekspor.
5. Deklarasikan command Next.js melalui WebDev runtime manager, pastikan `/manus-routes.json` melayani JSON, verifikasi HTTP dan tipe, periksa build/check yang relevan.
6. Siapkan kontrak container produksi/Dockerfile yang memakai lockfile dan port `PORT` (default 3000), health endpoint publik tanpa autentikasi, rahasia hanya dibaca pada runtime, dan database tetap menjadi penyimpanan persisten. Auto-publish tetap nonaktif; publikasi tidak dilakukan tanpa permintaan eksplisit.

## Batasan yang disepakati
- Database menggunakan MySQL terkelola WebDev, bukan PostgreSQL.
- Autentikasi admin memakai Manus OAuth; tidak ada password lokal.
- Sistem tidak mengklaim anonimitas mutlak karena log teknis penyedia/hosting berada di luar kendali aplikasi.
- Aspirasi, komentar, atau penilaian tidak pernah ditampilkan publik; tidak ada likes/dislikes, leaderboard, atau fitur pelacakan pengirim anonim.
- Email admin awal yang diberikan pemilik telah ditambahkan ke allowlist admin; autentikasi OAuth tetap harus berhasil diuji langsung di browser oleh akun tersebut sebelum akses dinyatakan terverifikasi.


## Catatan koneksi database
Database terkelola proyek ini berjalan di TiDB Cloud, yang mengharuskan koneksi publik memakai TLS; Prisma MySQL harus menggunakan parameter `sslaccept=strict`. Karena URL database dikelola platform dan nilainya tidak boleh disalin ke berkas, aplikasi dan skrip migrasi menambahkan opsi TLS saat runtime tanpa mencetak URL. Dokumentasi resmi yang mendasari: [TiDB Prisma example](https://docs.pingcap.com/developer/serverless-driver-prisma-example/) dan [TLS connections to TiDB Cloud](https://docs.pingcap.com/tidbcloud/secure-connections-to-serverless-clusters/).
