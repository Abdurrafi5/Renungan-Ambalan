# TODO — Renungan Ambalan

## Landing page, identitas visual, dan panduan
- [x] Bangun website modern, responsif, interaktif bernama **Renungan Ambalan** dengan bahasa Indonesia, tagline “Ruang untuk Mendengar, Memahami, dan Berbenah.”, konsep modern minimalist/calm and reflective/elegant typography/clean interface, kesan personal, hangat, nyaman dan bukan dashboard perusahaan. Gunakan warna utama #F8F7F4, primary #263B36, secondary #A6B8A9, accent #D9C6A5, card #FFFFFF, text #252B28, muted #858B86; font Inter atau Plus Jakarta Sans; rounded cards, subtle shadows, smooth transitions, micro interactions, animasi sederhana berpindah halaman, responsif smartphone/tablet/desktop; hindari desain ramai, terlalu banyak gradient, atau template dashboard AI.
- [x] Hero menampilkan judul “Setiap Suara Punya Arti.” dan deskripsi “Renungan Ambalan adalah ruang untuk menyampaikan apa yang selama ini ingin diutarakan. Sampaikan pendapat, masukan, evaluasi, maupun apresiasi demi Ambalan yang lebih baik.”, tombol “Sampaikan Aspirasi” dan “Lihat Panduan”, serta ilustrasi komunikasi, refleksi, dan kebersamaan.
- [x] Tampilkan tiga card informasi: “Bebas Berpendapat” / “Sampaikan apa yang ingin kamu ungkapkan dengan jujur dan bertanggung jawab.”; “Pilihan Identitas” / “Kamu dapat menyampaikan masukan dengan nama atau secara anonim.”; “Saling Menghargai” / “Setiap masukan merupakan kesempatan untuk memahami dan memperbaiki diri.”
- [x] Tampilkan panduan singkat: gunakan bahasa sopan; sampaikan masalah jelas; berikan masukan membangun; hindari penghinaan dan serangan pribadi; fokus pada perbaikan, bukan menjatuhkan seseorang.

## Form aspirasi dan pengalaman anggota
- [x] Form intuitif, mudah digunakan, bertahap, tidak terlalu panjang secara visual, dan nyaman di HP. Pilihan identitas: Anonim atau Menggunakan Nama. Jika nama, tampilkan searchable dropdown daftar anggota; jika anonim, sembunyikan pilihan nama dan jangan menyimpan identitas pengirim. Tampilkan keterangan: “Pilihan anonim membuat identitasmu tidak dicantumkan pada aspirasi yang dikirimkan.”
- [x] Pilihan tujuan: Individu, Jobdesk, Dewan Ambalan secara keseluruhan, atau Umum / Tidak ditujukan kepada pihak tertentu. Tujuan Individu menampilkan dropdown nama anggota; Jobdesk menampilkan dropdown jobdesk; Dewan Ambalan dan Umum tidak menampilkan dropdown tambahan.
- [x] Kategori berbentuk card atau segmented selection: Keluh Kesah, Kritik, Saran / Masukan, Evaluasi, Apresiasi; masing-masing mempunyai ikon dan deskripsi singkat.
- [x] Sediakan textarea dengan placeholder “Ceritakan apa yang ingin kamu sampaikan di sini...” dan kolom opsional “Harapan atau solusi yang ingin kamu berikan?”; solusi tidak wajib.
- [x] Sebelum mengirim, tampilkan ringkasan identitas pengirim atau anonim, tujuan, kategori, dan isi aspirasi, lalu tombol “Kirim Aspirasi”. Tampilkan loading, notifikasi hasil berhasil/gagal, dan halaman sukses berisi “Terima kasih telah menyampaikan suaramu.” serta “Setiap masukan adalah langkah kecil menuju perubahan yang lebih baik.”
- [x] Data master anggota berisi tepat seluruh 58 nama pada spesifikasi (dari Abdurrafi Firlan Putra sampai Zelita Nurzahwa), tersimpan di database, seluruhnya benar dan tidak terduplikasi; jangan hardcode daftar anggota di komponen frontend.
- [x] Master jobdesk awal di database: Pradana; Judat; Krani; Juang; Jugit; Humas; Jurlat; Kerohanian; Pembinaan. “Dewan Ambalan secara keseluruhan” merupakan jenis target tersendiri, bukan jobdesk.

## Database dan aturan integritas
- [x] Gunakan relasional database dengan tabel/relasi `members` (id, name, is_active, created_at, updated_at), `jobdesks` (id, name, description, is_active, created_at, updated_at), `admins` (id, name, email, password, created_at, updated_at — password hanya bila autentikasi lokal dipakai; rencana yang disetujui memakai OAuth tanpa password), `aspirations` (id, sender_member_id nullable, is_anonymous, target_type, target_member_id nullable, target_jobdesk_id nullable, category, message, expectation nullable, status, created_at, updated_at), dan `aspiration_notes` (id, aspiration_id, admin_id, note, created_at, updated_at), dengan foreign key sesuai.
- [x] Validasi: aspirasi anonim tidak menyimpan `sender_member_id`; aspirasi individu memiliki `target_member_id`; aspirasi jobdesk memiliki `target_jobdesk_id`; aspirasi umum tidak wajib memiliki target; pesan tidak boleh kosong; setiap perubahan status tercatat dengan baik. Tambahkan tabel histori status dan periode kegiatan agar status dan rekap dapat ditelusuri.
- [x] Seed anggota/jobdesk idempoten; data awal tidak ditimpa pada restart dan data admin tidak dihapus. Semua database access hanya dari server melalui Prisma/MySQL; operasi tulis tervalidasi.

## Privasi, autentikasi, dan keamanan
- [x] Aspirasi tidak dapat dilihat anggota lain; isi aspirasi tidak ditampilkan ke publik atau lewat URL publik. Hanya admin terautentikasi dengan izin admin dapat mengakses dashboard dan API privat.
- [x] Untuk anonim, identitas pengirim benar-benar tidak dimasukkan ke rekaman aspirasi; export tidak menampilkan identitas anonim; jangan membuat fitur untuk mencari tahu siapa pengirim anonim.
- [x] Gunakan validasi input untuk spam, CSRF protection untuk operasi berbasis sesi, perlindungan middleware/otorisasi server-side, dan role-based API access. Autentikasi admin menggunakan OAuth sesuai rancangan; tidak menyimpan password lokal.
- [x] Berikan pemberitahuan privasi transparan; jangan menjanjikan anonimitas mutlak bila penyedia layanan masih mungkin mencatat metadata teknis. Tidak ada komentar publik, like/dislike aspirasi, leaderboard anggota yang mendapat kritik terbanyak, halaman publik yang memuat keluh kesah, maupun sarana untuk saling menyerang.

## Admin dashboard, aspirasi, dan rekap
- [x] Halaman admin terpisah dan membutuhkan akun/admin yang diizinkan. Dashboard overview menampilkan total aspirasi, total anonim, total menggunakan nama, jumlah menurut kategori dan tujuan, jumlah belum ditinjau serta sudah ditinjau; gunakan chart sederhana.
- [x] Manajemen aspirasi menampilkan ID, tanggal/waktu, nama pengirim atau Anonim, tujuan, kategori, isi dan status. Sediakan search; filter kategori, tujuan, tanggal dan identitas; sort waktu terbaru.
- [x] Detail aspirasi menampilkan informasi lengkap. Admin dapat mengubah status ke Belum Ditinjau, Sedang Ditinjau, Selesai Ditindaklanjuti, atau Diarsipkan, dan menambah catatan internal yang hanya dapat dilihat admin. Simpan riwayat setiap perubahan status.
- [x] Rekap dapat dikelompokkan menurut individu, jobdesk, kategori, dan periode kegiatan serta diekspor ke Excel dan PDF. Aspirasi anonim tidak mengungkap identitas pengirim dalam ekspor.
- [x] Admin dapat mengelola daftar anggota, jobdesk (menambah, mengubah, menghapus/nonaktifkan), akun admin, informasi kegiatan/periode, serta aspirasi. Semua tindakan dilindungi autentikasi dan role.

## Kesiapan antarmuka dan operasional
- [x] Dropdown nama dapat dicari; semua tombol dan navigasi berfungsi; sediakan empty state ketika belum ada aspirasi, skeleton loading jika diperlukan, notifikasi dan state loading pengiriman.
- [x] Stack implementasi: Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui atau komponen setara, Lucide React, database MySQL terkelola (penyesuaian yang disetujui terhadap permintaan PostgreSQL), Prisma, Manus OAuth, Zod dan React Hook Form; pisahkan components, pages, services, database, validations, types dan authentication.
- [x] Integrasikan fitur dengan database sungguhan, bukan dummy data sebagai pengganti backend. Phase 1 mencakup landing, form, database anggota/jobdesk dan penyimpanan aspirasi; Phase 2 autentikasi admin, dashboard, pengelolaan aspirasi/filter/search; Phase 3 rekap, ekspor Excel/PDF, penyempurnaan UI/UX dan security review.


## Catatan akhir
- Pemeriksaan `pnpm check` dan `pnpm build` lulus; `/api/health`, halaman publik, dan `/manus-routes.json` merespons HTTP 200; akses `/admin` tanpa sesi diarahkan ke login.
- OAuth start berhasil membuat URL otorisasi Manus. Pengujian callback, sesi admin, CRUD privat, dan ekspor end-to-end masih menunggu login interaktif menggunakan akun admin yang diizinkan. Tidak ada aspirasi uji yang ditulis ke database bersama.
- Anti-spam saat ini memakai validasi server-side dan honeypot; pembatasan laju terpisah belum ditambahkan.
