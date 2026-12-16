import type {components} from "@/lib/api/generated/schema";

type EventAudience = components["schemas"]["EventResource"]["audience"];

export const EVENT_MESSAGES = {
  nav: {
    home: "Beranda",
    events: "Semua Event",
    contact: "Kontak",
  },
  audienceLabels: {
    sma_smk: "SMA / SMK",
    mahasiswa: "Mahasiswa",
    all: "Umum (SMA/SMK & Mahasiswa)",
  } as Record<EventAudience, string>,
  registrationStatus: {
    open: "Pendaftaran Dibuka",
    upcoming: "Akan Datang",
    closed: "Pendaftaran Ditutup",
    unscheduled: "Jadwal Belum Ditetapkan",
  },
  catalog: {
    title: "Katalog Event Olimpiade",
    subtitle:
      "Pilih event yang sesuai dengan jenjang pendidikan Anda. Setiap event memiliki pendaftaran dan hasil terpisah.",
    searchPlaceholder: "Cari nama atau kode event...",
    allAudiences: "Semua Jenjang",
    allStatuses: "Semua Status",
    filterButton: "Terapkan",
    resetFilter: "Reset",
    emptyTitle: "Belum ada event yang cocok",
    emptySubtitle: "Coba ubah filter jenjang atau kata kunci pencarian Anda.",
    loadError: "Gagal memuat daftar event. Silakan coba beberapa saat lagi.",
    viewDetail: "Lihat Detail",
    freeFee: "Gratis",
    feeUnset: "Biaya belum ditetapkan",
    quotaLabel: "Kuota",
    quotaUnlimited: "Tidak dibatasi",
    participantsUnit: "peserta",
    registrationPeriodLabel: "Periode Pendaftaran",
  },
  detail: {
    backToCatalog: "Kembali ke semua event",
    eventCodeLabel: "Kode Event",
    descriptionTitle: "Deskripsi Event",
    requirementsTitle: "Persyaratan Peserta",
    noRequirements: "Belum ada persyaratan khusus yang dicantumkan.",
    scheduleTitle: "Jadwal Pendaftaran",
    opensAt: "Dibuka",
    closesAt: "Ditutup",
    paymentTitle: "Informasi Biaya Pendaftaran",
    feeLabel: "Biaya Pendaftaran",
    deadlineLabel: "Batas Waktu Pembayaran",
    deadlineHoursSuffix: "jam setelah pendaftaran",
    destinationAccountLabel: "Rekening Tujuan Transfer",
    registerButton: "Daftar Event Ini",
    loginToRegisterNote:
      "Anda akan diarahkan untuk masuk atau membuat akun peserta terlebih dahulu.",
    registrationClosedNote: "Pendaftaran untuk event ini sedang tidak dibuka.",
  },
} as const;
