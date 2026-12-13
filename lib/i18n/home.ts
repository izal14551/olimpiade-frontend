export const HOME_MESSAGES = {
  nav: {
    brand: "Platform Olimpiade",
    login: "Masuk",
    register: "Daftar Peserta",
    dashboard: "Dashboard Peserta",
  },
  hero: {
    badge: "Portal Resmi Olimpiade Multi-Event",
    title: "Satu Akun untuk Berbagai Kompetisi Olimpiade Berbasis CBT",
    subtitle:
      "Daftar event sesuai jenjang pendidikan Anda, selesaikan verifikasi pembayaran transparan, ikuti ujian CBT 90 menit yang andal, dan unduh sertifikat terverifikasi QR.",
    primaryCta: "Buat Akun Peserta",
    secondaryCta: "Masuk ke Akun",
  },
  steps: {
    title: "Alur Keikutsertaan Peserta",
    items: [
      {
        step: "1",
        title: "Buat Akun & Verifikasi Email",
        description:
          "Gunakan satu akun peserta untuk mendaftar ke berbagai event yang tersedia.",
      },
      {
        step: "2",
        title: "Daftar Event & Unggah Bukti Bayar",
        description:
          "Isi data sesuai jenjang, transfer ke rekening resmi pada invoice, lalu unggah bukti transfer.",
      },
      {
        step: "3",
        title: "Ikuti Ujian CBT",
        description:
          "Akses ruang ujian setelah pembayaran terverifikasi dengan autosave jawaban dan timer server.",
      },
      {
        step: "4",
        title: "Lihat Hasil & Unduh Sertifikat",
        description:
          "Nilai dan peringkat dirilis setelah finalisasi panitia, lengkap dengan sertifikat PDF ber-QR.",
      },
    ],
  },
  catalogPlaceholder: {
    title: "Katalog Event",
    description:
      "Daftar event yang dibuka untuk pendaftaran akan tampil di sini setelah modul katalog event diaktifkan.",
  },
} as const;
