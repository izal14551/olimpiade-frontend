# PRD Frontend — Platform Olimpiade Multi-Event

**Stack:** Next.js (App Router), TypeScript, Tailwind CSS **Versi:** 1.0 • 4 Desember 2026 **Dasar:** Blueprint Teknis v1.0 (22 November 2026) **Pendamping:** PRD Backend (Laravel API)

## 1. Ringkasan dan Tujuan

Frontend adalah antarmuka **portal publik** dan **area peserta** untuk platform olimpiade multi-event. Frontend menampilkan katalog event, mengelola alur pendaftaran dan pembayaran dari sisi peserta, menjalankan ujian CBT di browser, serta menampilkan hasil dan sertifikat. Seluruh aturan bisnis dan keamanan ditegakkan oleh backend; frontend tidak pernah menjadi sumber kebenaran untuk status, waktu ujian, kelayakan, atau skor.

### 1.1 Cakupan MVP

- Portal publik: beranda, daftar event, detail event, cek sertifikat.
- Autentikasi: daftar, login, verifikasi email, reset password.
- Area peserta: dashboard, profil, pendaftaran saya, invoice dan unggah bukti, CBT, hasil, sertifikat.
- Ujian CBT yang tangguh pada koneksi tidak stabil.
- Responsif untuk mobile dan desktop.

### 1.2 Di luar cakupan frontend

**Panel admin tidak dibangun di Next.js.** Sesuai blueprint, Super Admin, Admin Event, Operator Soal, Verifikator Keuangan, dan Pengawas memakai panel Filament yang berjalan di backend Laravel. Frontend hanya menyediakan tautan masuk ke panel tersebut bila diperlukan. Fitur tahap berikutnya (esai/juri, pendaftaran kolektif sekolah, payment gateway, multi-penyelenggara) tidak termasuk MVP.

## 2. Pembagian Tanggung Jawab

| Area                 | Frontend Next.js                                    | Backend Laravel              |
| -------------------- | --------------------------------------------------- | ---------------------------- |
| Status dan kelayakan | Menampilkan apa adanya                              | Menentukan                   |
| Otorisasi            | Redirect dan sembunyikan menu (bukan keamanan)      | Ditegakkan di setiap route   |
| Timer ujian          | Hitung mundur dari `deadline_at`                    | Sumber waktu dan batas akhir |
| Validasi formulir    | Validasi UX di sisi klien                           | Validasi otoritatif          |
| Kunci jawaban        | Tidak pernah menerima                               | Tidak pernah mengirim        |
| Kontrak API          | Memakai tipe TypeScript hasil generate dari OpenAPI | Menerbitkan OpenAPI          |

## 3. Pengguna dan Area Aplikasi

| Pengguna | Area          | Akses       |
| -------- | ------------- | ----------- |
| Publik   | Portal publik | Tanpa login |
| Peserta  | Area peserta  | Login       |

Peserta dapat mengikuti banyak event; setiap event memiliki pendaftaran, invoice, ujian, dan hasil sendiri. Frontend harus selalu menampilkan **konteks event** yang jelas (nama event dan jenjang, mis. "Olimpiade Komputer Nasional 2027 - Mahasiswa").

## 4. Peta Halaman dan Navigasi

### 4.1 Portal publik

| Rute                  | Halaman        | Catatan                                     |
| --------------------- | -------------- | ------------------------------------------- |
| `/`                   | Beranda        | Event unggulan, ajakan daftar               |
| `/events`             | Semua event    | Filter jenjang dan status                   |
| `/events/[slug]`      | Detail event   | Syarat, jadwal, biaya, kuota, tombol daftar |
| `/login`, `/register` | Autentikasi    | Redirect kembali ke tujuan semula           |
| `/verify/[token]`     | Cek sertifikat | Data minimum, status valid/revoked          |
| `/contact`            | Kontak         | Statis                                      |

### 4.2 Area peserta

| Rute                          | Halaman                                                   |
| ----------------------------- | --------------------------------------------------------- |
| `/app`                        | Dashboard (ringkasan pendaftaran dan tindakan berikutnya) |
| `/app/profile`                | Profil                                                    |
| `/app/registrations`          | Pendaftaran saya                                          |
| `/app/registrations/[id]`     | Detail pendaftaran: status, invoice, bukti                |
| `/app/registrations/[id]/pay` | Instruksi transfer dan unggah bukti                       |
| `/app/exams`                  | CBT saya                                                  |
| `/app/exams/[sessionId]`      | Halaman ujian                                             |
| `/app/results`                | Hasil                                                     |
| `/app/certificates`           | Sertifikat                                                |

Semua ID di URL berupa UUID/ULID dari backend.

## 5. Kebutuhan Fungsional Frontend

| ID    | Modul      | Kriteria                                                                     |
| ----- | ---------- | ---------------------------------------------------------------------------- |
| FE-01 | Publik     | Katalog event terbit dengan filter jenjang dan status                        |
| FE-02 | Publik     | Halaman detail event dengan syarat, periode, biaya, kuota                    |
| FE-03 | Auth       | Daftar, login, logout, verifikasi email, reset password                      |
| FE-04 | Registrasi | Formulir dinamis sesuai jenjang event (mahasiswa/SMA/SMK)                    |
| FE-05 | Registrasi | Unggah bukti status pendidikan                                               |
| FE-06 | Registrasi | Pesan penolakan yang jelas bila tidak memenuhi syarat (dari backend)         |
| FE-07 | Pembayaran | Tampilkan invoice: nominal, rekening tujuan snapshot, jatuh tempo            |
| FE-08 | Pembayaran | Unggah bukti dan metadata transfer (nominal, bank asal, tanggal, referensi)  |
| FE-09 | Pembayaran | Tampilkan status bukti dan alasan jika perlu perbaikan; izinkan unggah ulang |
| FE-10 | CBT        | Tombol mulai ujian hanya aktif sesuai respons eligibilitas backend           |
| FE-11 | CBT        | Tampilan soal, navigasi nomor, penanda ragu, hitung mundur                   |
| FE-12 | CBT        | Autosave dengan antrean lokal, retry, dan indikator status simpan            |
| FE-13 | CBT        | Resume ujian setelah refresh atau koneksi putus                              |
| FE-14 | CBT        | Submit manual dengan konfirmasi; penanganan auto-submit saat waktu habis     |
| FE-15 | Hasil      | Tampilkan nilai dan peringkat hanya jika backend telah merilis               |
| FE-16 | Sertifikat | Daftar dan unduh sertifikat milik sendiri                                    |
| FE-17 | Sertifikat | Halaman verifikasi publik dengan status valid/revoked                        |
| FE-18 | Umum       | Konteks event selalu terlihat; pergantian event tidak mencampur data         |

## 6. Alur Layar Utama

### 6.1 Pendaftaran dan pembayaran

1. Peserta membuka detail event, memilih daftar, lalu login atau membuat akun.
2. Mengisi identitas dan mengunggah bukti status sesuai jenjang.
3. Backend memvalidasi kelayakan; jika tidak memenuhi syarat, tampilkan alasan.
4. Jika lolos, tampilkan invoice dan instruksi transfer.
5. Peserta mentransfer, lalu mengunggah bukti dan metadata.
6. Status menjadi "menunggu verifikasi". Frontend **tidak pernah menyebut peserta lunas** sebelum backend menyatakan `confirmed`/`paid`.
7. Bila diminta perbaikan, tampilkan alasan dan form unggah ulang pada pendaftaran yang sama.
8. Bila disetujui, tampilkan nomor peserta dan akses CBT sesuai jadwal.

Kasus penolakan final (nominal salah, dana tidak ditemukan) ditampilkan sebagai status dengan alasan dan arahan menghubungi panitia; data tidak dihapus.

### 6.2 Ujian CBT

1. Halaman ujian memanggil backend untuk cek hak ujian; jika ditolak, tampilkan alasan (belum bayar, belum jadwal, attempt sudah dipakai).
2. Jika berhak, frontend memulai attempt dan menerima soal tanpa kunci, urutan tetap, `server_time`, dan `deadline_at`.
3. Soal ditampilkan satu per satu dengan navigasi nomor dan status terjawab/ragu.
4. Setiap perubahan jawaban masuk antrean autosave.
5. Submit manual atau otomatis saat waktu habis; setelah final, tampilkan layar "ujian selesai" tanpa nilai kecuali sudah dirilis.

## 7. Persyaratan CBT (Modul Kritis)

### 7.1 Timer

- Hitung mundur dihitung dari `deadline_at` dan selisih jam server-klien (`server_time` saat respons diterima), bukan jam perangkat.
- Sinkronisasi ulang berkala (mis. setiap autosave dan setiap beberapa menit) untuk mengoreksi drift.
- Saat hitung mundur mencapai nol, frontend memanggil finalisasi dan menampilkan status; keputusan akhir tetap milik backend.
- Koneksi putus tidak menghentikan atau memperpanjang timer.

### 7.2 Autosave dan ketahanan

- Setiap jawaban disimpan lebih dulu di antrean lokal, lalu dikirim ke `PUT /attempts/{id}/answers/{qid}` dengan `revision_no` yang meningkat.
- Gunakan idempotency key per permintaan agar kirim ulang aman.
- Retry dengan exponential backoff; antrean dikirim berurutan per soal agar jawaban lama tidak menimpa yang baru.
- Indikator jelas: "Tersimpan", "Menyimpan...", "Offline, akan dikirim ulang".
- Antrean lokal bertahan setelah refresh (storage browser) dan dibersihkan setelah dikonfirmasi backend.
- Saat reconnect atau refresh, muat ulang jawaban tersimpan dari backend dan gabungkan dengan antrean yang belum terkirim.
- Respons konflik revisi dari backend ditangani dengan memuat ulang status dari server, bukan menimpa diam-diam.

### 7.3 Perilaku antarmuka ujian

- Konfirmasi sebelum submit, dengan ringkasan jumlah soal terjawab, kosong, dan ragu.
- Tombol submit dinonaktifkan setelah diklik; submit ganda tidak boleh menghasilkan dua permintaan (uji T-08).
- Peringatan jelas bila koneksi terputus atau sisa waktu menipis.
- Tidak menyimpan atau memuat kunci jawaban di klien dalam bentuk apa pun.
- Mobile: layout satu kolom, target sentuh memadai, tidak ada kehilangan jawaban saat berpindah tab atau layar mati.
- Penampilan soal mendukung teks panjang, gambar, dan rumus bila bank soal menyediakannya.

## 8. Autentikasi dan Keamanan di Frontend

- Sanctum SPA: cookie session httpOnly dan token CSRF; frontend dan API berada pada domain induk yang sama (mis. `olimpiade.id` dan `api.olimpiade.id`).
- Tidak menyimpan token autentikasi di `localStorage`.
- Route peserta dilindungi middleware Next.js dengan redirect ke login; ini hanya kenyamanan, bukan keamanan.
- Semua panggilan API melalui satu klien terpusat yang menangani CSRF, error seragam, dan `request_id`.
- Unggah bukti: validasi awal tipe dan ukuran (JPG/PNG/PDF), lalu unggah ke URL bertanda tangan atau endpoint backend; tidak ada URL publik statis untuk bukti.
- Halaman verifikasi sertifikat hanya menampilkan data minimum dari backend.
- Sanitasi konten HTML dari backend (deskripsi event) sebelum dirender.
- Header keamanan (CSP, frame-ancestors, referrer policy) dikonfigurasi di Next.js/Nginx.

## 9. Integrasi API

- Tipe TypeScript dan klien API di-generate dari OpenAPI backend; build gagal bila kontrak berubah tanpa pembaruan.
- Format error seragam dari backend (`code`, `message`, `fields`, `request_id`) dipetakan ke pesan pengguna dalam Bahasa Indonesia.
- Pengambilan data klien memakai TanStack Query (cache, retry, invalidasi); data publik memakai Server Components dengan ISR.
- Endpoint yang dipakai (dari blueprint dan PRD Backend): katalog event, registrasi, invoice, unggah bukti, mulai attempt, autosave, submit, hasil, unduh sertifikat, verifikasi sertifikat.
- Setiap respons ujian membawa `server_time` dan `deadline_at`.

## 10. Strategi Rendering

| Area                           | Strategi                    | Alasan                       |
| ------------------------------ | --------------------------- | ---------------------------- |
| Beranda, katalog, detail event | SSR/ISR                     | SEO dan kecepatan            |
| Verifikasi sertifikat          | SSR tanpa cache panjang     | Status revoked harus segar   |
| Area peserta                   | Client-side, terautentikasi | Data pribadi, interaktif     |
| Halaman CBT                    | Client-side penuh           | Autosave, timer, state lokal |

## 11. Desain, Aksesibilitas, dan Lokalisasi

- Bahasa antarmuka: Bahasa Indonesia; teks dipisahkan agar dapat ditambah bahasa lain.
- Mobile-first; diuji pada layar kecil dan koneksi lambat.
- Aksesibilitas: navigasi keyboard, kontras, label formulir, fokus yang jelas, dukungan pembaca layar pada halaman ujian.
- Zona waktu: tampilkan jadwal dalam WIB/WITA/WIT dengan label zona yang jelas.
- Komponen UI bersama (tombol, formulir, tabel, status badge) dalam satu design system kecil.
- Status pendaftaran, tagihan, dan bukti ditampilkan sebagai badge berwarna dengan teks, tidak hanya warna.

## 12. Persyaratan Non-Fungsional

- **Kinerja:** halaman publik memenuhi Core Web Vitals yang wajar pada ponsel kelas menengah; bundel halaman CBT dijaga ringan.
- **Ketahanan:** halaman CBT tetap berfungsi saat jaringan putus sementara (antrean lokal).
- **Kompatibilitas:** dua versi mayor terakhir Chrome, Firefox, Safari, Edge; Chrome dan Safari mobile.
- **Observabilitas:** pelaporan error klien (mis. Sentry) dengan `request_id`; metrik kegagalan autosave.
- **Pengujian:** unit test komponen dan logika antrean; end-to-end (Playwright) untuk alur utama.

## 13. Kriteria Penerimaan

| ID   | Skenario                               | Hasil di frontend                                            |
| ---- | -------------------------------------- | ------------------------------------------------------------ |
| T-01 | Event mahasiswa dan SMA aktif serentak | Masing-masing punya URL, formulir, tarif, dan hasil terpisah |
| T-02 | Peserta SMA daftar event mahasiswa     | Pesan penolakan jelas dari server ditampilkan                |
| T-03 | Unggah bukti transfer                  | Status "menunggu verifikasi", bukan lunas                    |
| T-04 | Bukti tidak cocok mutasi               | Alasan perbaikan tampil dan unggah ulang tersedia            |
| T-06 | Belum bayar membuka URL CBT            | Ditolak dengan status yang jelas                             |
| T-07 | Jaringan putus saat ujian              | Jawaban pulih, timer tetap mengikuti server                  |
| T-08 | Klik submit dua kali                   | Hanya satu permintaan finalisasi                             |
| T-10 | Peringkat belum final                  | Tidak ada nilai atau ranking tampil                          |
| T-11 | QR palsu atau dicabut                  | Halaman menunjukkan tidak valid/revoked                      |

Skenario T-05, T-09, dan T-12 diuji di backend; frontend memastikan pesan error yang dikembalikan ditampilkan dengan benar.

## 14. Tahapan Implementasi

| Sprint | Modul                                                    | Keluaran                    |
| ------ | -------------------------------------------------------- | --------------------------- |
| 1      | Fondasi Next.js, design system, auth, klien API          | Kerangka aplikasi dan login |
| 2      | Portal publik, registrasi, invoice, unggah bukti         | Alur daftar dan bayar       |
| 3      | Dashboard peserta, status pendaftaran                    | Area peserta dasar          |
| 4      | CBT: timer, autosave, resume, submit                     | Ujian 90 menit andal        |
| 5      | Hasil, sertifikat, verifikasi publik                     | Hasil dan sertifikat        |
| 6      | Aksesibilitas, performa, uji end-to-end, uji beban klien | Siap uji coba event pertama |

Sprint frontend mengikuti urutan backend; sprint 4 (CBT) adalah risiko terbesar dan perlu uji pada koneksi buruk sejak awal.

## 15. Keputusan Terbuka

Belum diputuskan panitia dan memengaruhi tampilan: tarif dan batas pembayaran, tanggal aktual, kebijakan refund, jenis soal final (apakah ada gambar atau rumus), formula skor, kriteria sertifikat, kuota, branding dan identitas visual, serta target beban serentak. Keputusan tentang tampilan peringkat (publik atau hanya peserta) juga perlu ditetapkan.

## 16. Do dan Don't (Panduan Implementasi Frontend)

Panduan singkat bagi developer frontend. Semua poin berasal dari aturan di dokumen ini dan blueprint.

### 16.1 Batas tanggung jawab dan keamanan

| Lakukan (Do)                                                                                     | Jangan (Don't)                                                           |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| Anggap backend sebagai sumber kebenaran untuk status, kelayakan, waktu, dan skor                 | Menghitung atau menebak status, kelayakan, atau skor di klien            |
| Redirect dan sembunyikan menu sebagai kenyamanan pengguna saja                                   | Menganggap route yang dilindungi di Next.js sebagai keamanan             |
| Pakai cookie httpOnly (Sanctum SPA) lewat satu klien API terpusat dengan CSRF                    | Menyimpan token autentikasi di `localStorage` atau `sessionStorage`      |
| Sanitasi HTML dari backend (mis. deskripsi event) sebelum dirender                               | Merender HTML mentah dengan `dangerouslySetInnerHTML` tanpa sanitasi     |
| Pakai tipe TypeScript hasil generate dari OpenAPI                                                | Menulis tipe respons API secara manual yang bisa menyimpang dari backend |
| Petakan error seragam backend (`code`, `message`, `fields`) ke pesan Bahasa Indonesia yang jelas | Menampilkan pesan error teknis atau stack trace ke peserta               |

### 16.2 Registrasi dan pembayaran

| Lakukan (Do)                                                                           | Jangan (Don't)                                                                 |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Tampilkan status "menunggu verifikasi" setelah bukti diunggah (T-03)                   | Menyebut peserta lunas sebelum backend menyatakan `confirmed` atau `paid`      |
| Tampilkan nominal dan rekening dari invoice snapshot milik backend                     | Mengambil nominal atau rekening dari data event terkini                        |
| Tampilkan alasan perbaikan dan sediakan unggah ulang pada pendaftaran yang sama (T-04) | Mengarahkan peserta membuat akun atau pendaftaran baru untuk memperbaiki bukti |
| Validasi awal tipe (JPG/PNG/PDF) dan ukuran berkas untuk kenyamanan                    | Menganggap validasi klien menggantikan validasi backend                        |
| Tampilkan alasan penolakan dari server dengan jelas (T-02)                             | Menyembunyikan penyebab penolakan di balik pesan umum                          |
| Jaga konteks event (nama dan jenjang) selalu terlihat                                  | Mencampur data pendaftaran atau invoice antar event                            |

### 16.3 CBT dan ujian

| Lakukan (Do)                                                                                      | Jangan (Don't)                                                       |
| ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Hitung mundur dari `deadline_at` dan selisih `server_time`                                        | Memakai jam perangkat sebagai sumber timer                           |
| Sinkronkan ulang waktu berkala, mis. setiap autosave                                              | Menghentikan atau memperpanjang timer saat koneksi putus             |
| Simpan jawaban ke antrean lokal dulu, kirim dengan `revision_no` dan idempotency key              | Mengirim autosave tanpa antrean sehingga jawaban hilang saat offline |
| Kirim antrean berurutan per soal dengan retry dan backoff                                         | Membiarkan permintaan lama menimpa jawaban yang lebih baru           |
| Tampilkan indikator "Tersimpan", "Menyimpan...", dan "Offline, akan dikirim ulang"                | Membiarkan peserta tidak tahu apakah jawabannya sudah tersimpan      |
| Muat ulang jawaban dari backend saat refresh atau reconnect, lalu gabungkan dengan antrean (T-07) | Mengandalkan state lokal saja setelah halaman dimuat ulang           |
| Tangani konflik revisi dengan memuat ulang status dari server                                     | Menimpa diam-diam saat backend melaporkan konflik                    |
| Nonaktifkan tombol submit setelah diklik dan minta konfirmasi dengan ringkasan jawaban (T-08)     | Mengizinkan klik ganda yang mengirim dua permintaan finalisasi       |
| Aktifkan tombol mulai hanya sesuai respons eligibilitas backend (T-06)                            | Mengaktifkan tombol berdasarkan dugaan status di klien               |
| Pastikan jawaban tidak hilang saat pindah tab atau layar mati di ponsel                           | Mengasumsikan peserta selalu memakai desktop dengan koneksi stabil   |

### 16.4 Hasil, sertifikat, dan verifikasi

| Lakukan (Do)                                                                          | Jangan (Don't)                                                                    |
| ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Tampilkan nilai dan ranking hanya bila backend telah merilis (T-10)                   | Menampilkan nilai atau ranking sementara                                          |
| Render halaman `/verify/[token]` tanpa cache panjang agar status revoked segar (T-11) | Meng-cache halaman verifikasi sehingga sertifikat yang dicabut masih tampak valid |
| Tampilkan hanya data minimum dari backend di halaman verifikasi                       | Menampilkan NIM penuh atau data pribadi di halaman publik                         |
| Unduh sertifikat lewat endpoint backend milik pemilik                                 | Menautkan berkas sertifikat atau bukti ke URL publik statis                       |

### 16.5 Antarmuka dan kualitas

| Lakukan (Do)                                                                      | Jangan (Don't)                                              |
| --------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Gunakan Bahasa Indonesia dengan teks yang terpisah agar mudah diterjemahkan       | Menanam teks langsung di dalam komponen                     |
| Tampilkan jadwal dengan label zona waktu (WIB/WITA/WIT)                           | Menampilkan jam tanpa zona waktu                            |
| Tampilkan status sebagai badge dengan teks, bukan warna saja                      | Mengandalkan warna saja untuk membedakan status             |
| Rancang mobile-first, uji pada layar kecil dan koneksi lambat                     | Menguji hanya di desktop dengan koneksi cepat               |
| Pakai SSR/ISR untuk halaman publik dan client-side untuk CBT                      | Merender halaman CBT di server atau meng-cache data peserta |
| Pastikan navigasi keyboard, kontras, dan label formulir                           | Mengabaikan aksesibilitas pada halaman ujian                |
| Jaga bundel halaman CBT tetap ringan dan laporkan error klien dengan `request_id` | Memuat pustaka berat di halaman ujian                       |
| Prioritaskan ketahanan CBT dan kejujuran status pembayaran                        | Menghabiskan waktu pada animasi sebelum alur utama andal    |
