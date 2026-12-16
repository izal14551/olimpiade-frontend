export const CONTACT_MESSAGES = {
  title: "Kontak Panitia",
  subtitle:
    "Hubungi panitia penyelenggara apabila Anda mengalami kendala pendaftaran, verifikasi pembayaran, atau pelaksanaan CBT.",
  channels: [
    {
      label: "Email Panitia",
      value: "panitia@olimpiade.test",
      note: "Respon pada hari kerja pukul 08.00–17.00 WIB.",
    },
    {
      label: "Jam Layanan Bantuan",
      value: "Senin – Jumat, 08.00 – 17.00 WIB",
      note: "Untuk kendala mendesak saat hari ujian CBT, layanan dibuka selama sesi berlangsung.",
    },
  ],
  noteTitle: "Catatan Penting",
  noteBody:
    "Untuk mempercepat pengecekan kendala, selalu sertakan kode referensi error (request_id) dan kode event terkait saat menghubungi panitia.",
} as const;
