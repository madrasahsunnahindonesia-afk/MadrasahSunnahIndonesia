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
    subtitle: "Inna/Kana, Manshub/Majzum, Fi'il Amr, Maushul, Tafdhil, Af'al Khamsah & Jadzr",
    description:
      "Menuntaskan seluruh 14 Unit Level A2: sewa tempat tinggal, kesehatan, transportasi, hobi, pasar, komunikasi, adab, kebersihan, ta'awun, akhlak, perpustakaan, kota-desa, hari raya, hingga cerita hikmah ber-akar kata (Jadzr) dilengkapi detektor Hamzah, ة/ت & Alif Fariqah.",
    unitCount: 14,
    checkpointCount: 2,
    kitabahTier: "A2_KEYBOARD",
    kitabahSummary:
      "Keyboard Arab A2 (Hamzah, ة/ت, Alif Fariqah) & Ta'bir 3–5 Kalimat AI",
    status: "active",
    previewUnits: [],
  },
  {
    id: 3,
    code: "B1",
    title: "Section 3 · Narasi & Opini",
    shortLabel: "B1 Narasi",
    arabicTitle: "السَّرْدُ وَالتَّعْبِيرُ",
    subtitle: "Majhul, Mazid, Manshubat, Mamnu' minash-Sharf, Syarth, Mu'tall, I'rab Jumlah & Ta'ajjub",
    description:
      "Menuntaskan seluruh 14 Unit Level B1 (Unit 29–42) dengan harakat parsial (toggle Harakat Penuh, popover akar & wazan), Mode Analisis Kalimat (I'rab al-Jumlah), Pemilih Harakat Akhir (Harakat Selector), hingga esai pendek 5–6 kalimat terkoreksi AI.",
    unitCount: 14,
    checkpointCount: 2,
    kitabahTier: "B1_B2_TABIR",
    kitabahSummary: "Harakat Selector, Paragraf & Esai Pendek 4–6 Kalimat + Koreksi AI",
    status: "active",
    previewUnits: [],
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
