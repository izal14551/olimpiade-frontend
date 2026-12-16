# Portal Publik & Peserta (Next.js) — Peta Halaman & Fitur

Dokumen ini merinci struktur path, halaman, fitur, dan status pengerjaan untuk **Portal Publik** dan **Area Peserta** di `olimpiade-frontend` berdasarkan [Blueprint Teknis v1.0](../../Rancangan_Sistem_Olimpiade_Multi_Event_DFD_Flowchart.pdf) (§2, §4, §6, §9, §10) dan [PRD Frontend](PRD%20Frontend%20%E2%80%94%20Platform%20Olimpiade%20Multi-Event%20(Next.js).md).

**Keterangan Status:**
- `[x] Selesai` — Sudah diimplementasikan dan terverifikasi.
- `[~] Sebagian` — Dasar halaman sudah ada, fitur lanjutan menunggu modul berikutnya.
- `[ ] Belum` — Belum dikerjakan.

---

## 1. Prinsip Arsitektur & Keamanan Frontend

- **Tanpa Panel Admin:** Panel admin tidak dibuat di Next.js (menggunakan Filament di backend).
- **Sanctum SPA (Cookie + CSRF):** Autentikasi memakai cookie `httpOnly` + `X-XSRF-TOKEN` lewat satu klien terpusat ([client.ts](../lib/api/client.ts)); tidak menyimpan token di `localStorage`/`sessionStorage`.
- **Backend Sumber Kebenaran:** Frontend tidak pernah menghitung status pembayaran, kelayakan CBT, `answer_key`, timer server, atau nilai/ranking.
- **Kontrak OpenAPI:** Tipe API di-generate otomatis dari OpenAPI backend ke [schema.d.ts](../lib/api/generated/schema.d.ts).
- **Lokalisasi & Zona Waktu:** Teks UI Bahasa Indonesia terpisah di `lib/i18n/`, jadwal wajib menampilkan label zona waktu (`WIB`/`WITA`/`WIT`).

---

## 2. Peta Halaman Portal Publik (`Pengunjung Publik` — Tanpa Login)

| Path | Halaman | Fitur & Aksi Utama | Status |
| --- | --- | --- | --- |
| `/` | Beranda | Hero ajakan daftar, ringkasan 4 langkah alur peserta, daftar event unggulan (`published`), navigasi ke katalog/login/daftar. | `[x] Selesai` |
| `/events` | Semua Event | Katalog seluruh event `published`, filter jenjang (`SMA/SMK`, `Mahasiswa`, `Umum`), filter status pendaftaran (`Dibuka`, `Akan Datang`, `Ditutup`), pencarian nama/kode. | `[x] Selesai` |
| `/events/[slug]` | Detail Event | Badge jenjang & status, deskripsi HTML tersanitasi (`SafeHtmlContent`), syarat, jadwal + label zona waktu, kuota, biaya & rekening tujuan, tombol daftar. *(Tombol daftar menunggu form registrasi Modul 3.)* | `[x] Selesai` |
| `/login` | Masuk | Form login Sanctum SPA, toggle *eye icon*, ingat saya, redirect aman (`?redirect=...`), tampilan error seragam + `request_id`. | `[x] Selesai` |
| `/register` | Daftar Akun | Form registrasi peserta, normalisasi no. HP `+62` (di backend), toggle *eye icon*, pesan error per field. | `[x] Selesai` |
| `/forgot-password` | Lupa Kata Sandi | Form permintaan tautan atur ulang kata sandi ke email terdaftar. | `[x] Selesai` |
| `/reset-password` | Atur Ulang Kata Sandi | Form kata sandi baru membaca `?token=...&email=...` dari tautan email. | `[x] Selesai` |
| `/verify-email` | Verifikasi Email | Handler otomatis `?verify_url=...` & tombol kirim ulang tautan verifikasi *(verifikasi wajib sementara dinonaktifkan via env backend)*. | `[x] Selesai` |
| `/contact` | Kontak | Informasi email panitia, jam layanan, dan panduan menyertakan `request_id`. | `[x] Selesai` |
| `/verify/[token]` | Cek Sertifikat | Verifikasi keaslian sertifikat via token/QR (SSR tanpa cache panjang), menampilkan data minimum (nama snapshot, event, jenis, status `issued`/`revoked`) tanpa NIM penuh/data transfer (`T-11`). | `[ ] Belum` |

---

## 3. Peta Halaman Area Peserta (`Peserta` — Wajib Login `/app/*`)

| Path | Halaman | Fitur & Aksi Utama | Status |
| --- | --- | --- | --- |
| `/app` | Dashboard Peserta | Ringkasan pendaftaran aktif, status pembayaran, jadwal CBT berikutnya, dan tombol keluar. *(Saat ini sudah ada info akun, status email, dan logout; ringkasan pendaftaran menunggu Modul 3.)* | `[~] Sebagian` |
| `/app/profile` | Profil | Melihat dan memperbarui data profil akun (`name`, `phone`); perubahan profil tidak mengubah snapshot historis pendaftaran. | `[ ] Belum` |
| `/app/registrations` | Pendaftaran Saya | Daftar seluruh pendaftaran event milik peserta dengan konteks event jelas, badge status pendaftaran & pembayaran, dan akses ke detail. | `[ ] Belum` |
| `/app/registrations/new` *(atau `/events/[slug]/register`)* | Form Pendaftaran Event | Formulir dinamis sesuai jenjang event (`SMA/SMK`/`Mahasiswa`), unggah bukti status pendidikan (JPG/PNG/PDF), dan penanganan penolakan syarat dari server (`T-02`). | `[ ] Belum` |
| `/app/registrations/[id]` | Detail Pendaftaran | Detail identitas snapshot, nomor peserta (jika terverifikasi), detail invoice snapshot (nominal, rekening tujuan, jatuh tempo), dan riwayat pengajuan bukti. | `[ ] Belum` |
| `/app/registrations/[id]/pay` | Bayar & Unggah Bukti | Instruksi transfer dari invoice snapshot, form unggah bukti transfer + metadata (nominal, bank asal, tanggal, referensi), status `pending` (*menunggu verifikasi*, bukan lunas `T-03`), dan form unggah ulang bila `correction_required` (`T-04`). | `[ ] Belum` |
| `/app/exams` | CBT Saya | Daftar sesi CBT dari event yang sudah terverifikasi, status eligibilitas, jadwal + zona waktu, tombol *"Mulai Ujian"* hanya aktif jika eligible (`T-06`). | `[ ] Belum` |
| `/app/exams/[sessionId]` | Halaman Ujian CBT | Soal satu per satu (tanpa `answer_key`), navigasi nomor, penanda ragu, timer mundur berbasis `deadline_at` + `server_time`, antrean autosave lokal idempoten (`revision_no` + `Idempotency-Key`) + retry backoff + indikator status simpan, resume setelah refresh/offline (`T-07`), konfirmasi submit + anti double-submit (`T-08`). | `[ ] Belum` |
| `/app/results` | Hasil & Peringkat | Menampilkan nilai dan leaderboard per event **hanya** jika backend berstatus `finalized` dan `published` (`T-10`). | `[ ] Belum` |
| `/app/certificates` | Sertifikat Saya | Daftar sertifikat partisipasi/prestasi milik sendiri dan tombol unduh PDF melalui endpoint backend terotorisasi. | `[ ] Belum` |
