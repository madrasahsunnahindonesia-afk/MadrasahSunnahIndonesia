import { SectionMeta } from "@/types/curriculum";

export const SECTIONS: SectionMeta[] = [
  {
    id: 1,
    code: "A1",
    title: "Section 1 · Fondasi",
    shortLabel: "A1 Fondasi",
    arabicTitle: "الْمُسْتَوَى الأَسَاسِيّ",
    subtitle: "Sapaan, Identitas, Huruf Hijaiyah & Pola Dasar Berharakat Penuh",
    description:
      "Membangun fondasi 4 maharah dari nol: mengenal bunyi dan bentuk huruf hijaiyah (terpisah, awal, tengah, akhir), percakapan perkenalan, dhamir dasar, dan kalimat nominal sederhana dengan harakat penuh.",
    unitCount: 14,
    checkpointCount: 2,
    kitabahTier: "A1_TRACING",
    kitabahSummary: "Kanvas Tracing Huruf (4 Posisi) & Kuis Sambung Kata",
    status: "active",
    previewUnits: [],
  },
  {
    id: 2,
    code: "A2",
    title: "Section 2 · Harian",
    shortLabel: "A2 Harian",
    arabicTitle: "الْحَيَاةُ الْيَوْمِيَّةُ",
    subtitle: "Rutinitas, Belanja, Transportasi, Fi'il Madhi & Mudhari'",
    description:
      "Mengembangkan kemandirian percakapan sehari-hari: menceritakan jadwal, transaksi di pasar, arah jalan, kesehatan, dan mulai mengetik kalimat imla' langsung dengan keyboard Arab virtual.",
    unitCount: 14,
    checkpointCount: 2,
    kitabahTier: "A2_KEYBOARD",
    kitabahSummary: "Keyboard Arab Virtual On-Screen untuk Imla' & Ketik Kalimat",
    status: "preview",
    previewUnits: [
      {
        unitNumber: 15,
        arabicTitle: "رُوتِينِي الْيَوْمِيُّ",
        indonesianTitle: "Rutinitas Harian & Waktu",
        focus: "Fi'il Mudhari' (أَنَا / أَنْتَ / هُوَ) + Keterangan Waktu",
      },
      {
        unitNumber: 16,
        arabicTitle: "فِي السُّوقِ التَّقْلِيدِيِّ",
        indonesianTitle: "Berbelanja di Pasar",
        focus: "Bilangan 11–100 & Ungkapan Harga (بِكَمْ هَذَا؟)",
      },
      {
        unitNumber: 17,
        arabicTitle: "الْمُوَاصَلَاتُ وَالِاتِّجَاهَاتُ",
        indonesianTitle: "Transportasi & Petunjuk Arah",
        focus: "Fi'il Amr (Kalimat Perintah Halus) & Zharaf Makan",
      },
      {
        unitNumber: 18,
        arabicTitle: "فِي الْعِيَادَةِ الطِّبِّيَّةِ",
        indonesianTitle: "Kesehatan & Klinik",
        focus: "Mengungkapkan Keluhan Fisik + Huruf Jar (بِـ / مِنْ)",
      },
    ],
  },
  {
    id: 3,
    code: "B1",
    title: "Section 3 · Narasi",
    shortLabel: "B1 Narasi",
    arabicTitle: "السَّرْدُ وَالتَّعْبِيرُ",
    subtitle: "Kisah Pengalaman, Opini, Teks Semi-Berharakat & Ta'bir Paragraf",
    description:
      "Beralih ke teks naratif menengah, menghubungkan gagasan dengan huruf athaf dan jumlah ismiyah-fi'liyah majemuk, serta menulis paragraf pendek (ta'bir) dengan umpan balik imla' dan i'rab.",
    unitCount: 14,
    checkpointCount: 2,
    kitabahTier: "B1_B2_TABIR",
    kitabahSummary: "Editor Paragraf Ta'bir dengan Koreksi AI (Imla', I'rab, Uslub)",
    status: "preview",
    previewUnits: [
      {
        unitNumber: 29,
        arabicTitle: "رِحْلَةٌ لَا تُنْسَى",
        indonesianTitle: "Perjalanan Tak Terlupakan",
        focus: "Fi'il Madhi Lengkap + Kāna wa Akhawātuha",
      },
      {
        unitNumber: 30,
        arabicTitle: "بَيْنَ الْمَدِينَةِ وَالْقَرْيَةِ",
        indonesianTitle: "Membandingkan Kota & Desa",
        focus: "Ism Tafdhil (Perbandingan) & Kalimat Argumentatif",
      },
      {
        unitNumber: 31,
        arabicTitle: "ثَقَافَةُ الْقِرَاءَةِ",
        indonesianTitle: "Budaya Membaca & Literasi",
        focus: "Inna wa Akhawātuha + Pengurangan Harakat Bertahap",
      },
      {
        unitNumber: 32,
        arabicTitle: "رِسَالَةٌ رَسْمِيَّةٌ",
        indonesianTitle: "Menulis Surat & Email Formal",
        focus: "Uslub Fusha Resmi & Struktur Paragraf Kohesif",
      },
    ],
  },
  {
    id: 4,
    code: "B2",
    title: "Section 4 · Kemahiran & Teks Gundul",
    shortLabel: "B2 Teks Gundul",
    arabicTitle: "الْإِتْقَانُ وَالنُّصُوصُ الْمُجَرَّدَةُ",
    subtitle: "Artikel Berita, Kitab Klasik Ringkas, I'rab Lanjut & Teks Tanpa Harakat",
    description:
      "Membaca dan memahami teks Arab gundul (tanpa harakat) secara mandiri melalui penguasaan pola sharaf (wazan), sintaksis i'rab fungsional, serta produksi esai Fusha yang jernih.",
    unitCount: 14,
    checkpointCount: 2,
    kitabahTier: "B1_B2_TABIR",
    kitabahSummary: "Editor Esai Fusha Teks Gundul dengan Analisis I'rab & Uslub",
    status: "preview",
    previewUnits: [
      {
        unitNumber: 43,
        arabicTitle: "قراءة الأخبار المعاصرة",
        indonesianTitle: "Membaca Berita Arab Kontemporer",
        focus: "Dekoding Teks Gundul lewat Pola Wazan & Konteks",
      },
      {
        unitNumber: 44,
        arabicTitle: "مقتطفات من الأدب العربي",
        indonesianTitle: "Petikan Sastra & Hikmah Arab",
        focus: "Balaghah Dasar, Majaz & Struktur Idhafah Bertingkat",
      },
      {
        unitNumber: 45,
        arabicTitle: "النقاش الأكاديمي والمنطقي",
        indonesianTitle: "Diskusi Akademik & Penalaran",
        focus: "Jumlah Syarthiyyah (Kalimat Bersyarat) & Hal/Tamyiz",
      },
      {
        unitNumber: 46,
        arabicTitle: "تأليف المقال الفصيح",
        indonesianTitle: "Menyusun Artikel Fusha Utuh",
        focus: "Koherensi Wacana, I'rab Akurat & Penyuntingan Mandiri",
      },
    ],
  },
];

export const TOTAL_CURRICULUM_STATS = {
  sections: 4,
  unitsPerSection: 14,
  totalUnits: 56,
  totalCheckpoints: 8,
  nodesPerUnit: 7,
};
