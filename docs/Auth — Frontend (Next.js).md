# Dokumentasi Auth — Frontend (Next.js)

Dokumen ini menjelaskan implementasi modul **Autentikasi Peserta & Portal Publik Dasar** yang telah dibangun di `olimpiade-frontend`.

---

## 1. Arsitektur & Keamanan

- **Sanctum SPA (Cookie + CSRF):** seluruh request autentikasi dikirim dengan `credentials: 'include'` melalui satu klien terpusat di [lib/api/client.ts](../lib/api/client.ts).
- **CSRF Otomatis:** sebelum mengirim request mutasi (`POST`, `PUT`, `PATCH`, `DELETE`), klien memeriksa cookie `XSRF-TOKEN`, mengambil `/sanctum/csrf-cookie` jika belum ada, dan menyertakan header `X-XSRF-TOKEN`.
- **Tanpa Penyimpanan Token di Browser:** tidak menggunakan `localStorage` atau `sessionStorage` untuk token autentikasi.
- **Error Seragam & Pelacakan:** error dari backend diparsing ke class `ApiError` (`code`, `message`, `fields`, `requestId`) dan ditampilkan melalui [AlertBanner.tsx](../components/ui/AlertBanner.tsx) beserta `Kode referensi: {requestId}` bila tersedia.

---

## 2. Konfigurasi Lingkungan (`.env.local`)

- `NEXT_PUBLIC_API_URL` — URL dasar API backend (default di kode: `http://localhost:8000`).
- **Catatan cookie lokal:** gunakan hostname yang konsisten antara frontend dan backend (mis. sama-sama `localhost`, bukan mencampur `localhost` dengan `127.0.0.1`) agar cookie sesi Sanctum terkirim dengan benar.

---

## 3. Modul & Komponen Utama

| File                                                                    | Fungsi                                                                                                                                                                                                                   |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [lib/api/client.ts](../lib/api/client.ts)                               | Central `fetch` wrapper (`apiRequest`), manajemen CSRF cookie, dan `ApiError`                                                                                                                                            |
| [lib/api/auth.ts](../lib/api/auth.ts)                                   | Fungsi API auth (`registerUser`, `loginUser`, `logoutUser`, `fetchCurrentUser`, `resendVerificationEmail`, `verifyEmailBySignedUrl`, `forgotPassword`, `resetPassword`) serta `getSafeRedirectPath` (anti open redirect) |
| [lib/i18n/auth.ts](../lib/i18n/auth.ts)                                 | Kamus label UI, hint, dan pesan error Bahasa Indonesia untuk modul auth                                                                                                                                                  |
| [lib/i18n/home.ts](../lib/i18n/home.ts)                                 | Kamus teks Bahasa Indonesia untuk beranda Portal Publik                                                                                                                                                                  |
| [components/auth/AuthProvider.tsx](../components/auth/AuthProvider.tsx) | React Context (`user`, `isLoading`, `setUser`, `refreshUser`, `logout`) yang dibungkus di [app/layout.tsx](../app/layout.tsx)                                                                                            |
| [components/auth/AuthCard.tsx](../components/auth/AuthCard.tsx)         | Tata letak kartu autentikasi mobile-first                                                                                                                                                                                |
| [components/ui/FormField.tsx](../components/ui/FormField.tsx)           | Input formulir aksesibel (`label`, `aria-invalid`, `aria-describedby`, pesan error per field)                                                                                                                            |
| [components/ui/AlertBanner.tsx](../components/ui/AlertBanner.tsx)       | Banner status sukses/error dengan tampilan `requestId`                                                                                                                                                                   |

---

## 4. Peta Halaman

| Rute               | File                                                            | Perilaku                                                                                                                                                                                   |
| ------------------ | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/`                | [app/page.tsx](../app/page.tsx)                                 | Beranda Portal Publik dasar (alur peserta, tombol masuk/daftar, placeholder katalog event)                                                                                                 |
| `/login`           | [app/login/page.tsx](../app/login/page.tsx)                     | Form login, ingat saya, redirect aman via `?redirect=...`                                                                                                                                  |
| `/register`        | [app/register/page.tsx](../app/register/page.tsx)               | Form pendaftaran akun peserta, redirect ke `/verify-email` setelah berhasil                                                                                                                |
| `/verify-email`    | [app/verify-email/page.tsx](../app/verify-email/page.tsx)       | Otomatis memverifikasi bila ada query `?verify_url=...` (dengan validasi origin `API_BASE_URL` & path `/api/v1/auth/email/verify/`), atau menyediakan tombol kirim ulang tautan verifikasi |
| `/forgot-password` | [app/forgot-password/page.tsx](../app/forgot-password/page.tsx) | Form permintaan tautan atur ulang kata sandi                                                                                                                                               |
| `/reset-password`  | [app/reset-password/page.tsx](../app/reset-password/page.tsx)   | Form kata sandi baru membaca `?token=...&email=...`                                                                                                                                        |
| `/app`             | [app/app/page.tsx](../app/app/page.tsx)                         | Dashboard peserta dasar (redirect ke `/login?redirect=/app` jika belum login, status badge verifikasi email dengan teks, dan tombol keluar)                                                |

---

## 5. Verifikasi Kualitas

```powershell
npm run lint
npx tsc --noEmit
```
