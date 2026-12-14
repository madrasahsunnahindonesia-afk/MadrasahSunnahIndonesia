import { UnitSyllabus } from "@/types/curriculum";

/**
 * Complete 14-Unit Syllabus for Section 2 (Level A2 · Harian · Units 15–28)
 * with Checkpoint 3 (after Unit 21) and Checkpoint 4 (after Unit 28).
 * Units 15–21 have full 7-node playable content (Tahap 4).
 * Units 22–28 display syllabus preview cards (ready for Tahap 5 JSON addition).
 */
export const SECTION_2_UNITS: UnitSyllabus[] = [
  {
    id: "u15",
    unitNumber: 15,
    sectionId: 2,
    level: "A2",
    arabicTitle: "السَّكَنُ وَالْإِيجَارُ",
    indonesianTitle: "Tempat Tinggal & Sewa",
    themeSummary:
      "Bernegosiasi sewa apartemen dan rumah, mendeskripsikan fasilitas ganda (2 kamar, 2 jendela) dengan pola Mutsanna (ـَانِ / ـَيْنِ) dan Isyarah dual (هٰذَانِ / هَاتَانِ).",
    videoTopics: [
      "Dialog AI #1: Menyewa apartemen dua kamar yang dekat dari masjid",
      "Video Kaidah #2: Bedah Mutsanna (ـَانِ / ـَيْنِ) & Isyarah Dual (هٰذَانِ / هَاتَانِ)",
    ],
    microGrammar: "Mutsanna (ـَانِ / ـَيْنِ) & Isyarah Dual (هٰذَانِ / هَاتَانِ)",
    kitabahTarget:
      "Imla' A2: Ubah isim tunggal ke bentuk Mutsanna (غُرْفَةٌ ← غُرْفَتَانِ) & bedakan ت vs ة",
    hasFullContent: true,
  },
  {
    id: "u16",
    unitNumber: 16,
    sectionId: 2,
    level: "A2",
    arabicTitle: "الصِّحَّةُ وَالْمُسْتَشْفَى",
    indonesianTitle: "Kesehatan & Rumah Sakit",
    themeSummary:
      "Berkonsultasi dengan dokter, menyampaikan keluhan kesehatan, dan memakai Inna wa Akhawatuha (إِنَّ، لٰكِنَّ، لَعَلَّ) untuk penekanan dan harapan kesembuhan.",
    videoTopics: [
      "Dialog AI #1: Konsultasi pasien & dokter di klinik kesehatan",
      "Video Kaidah #2: Bedah Inna wa Akhawatuha (إِنَّ، لٰكِنَّ، لَعَلَّ)",
    ],
    microGrammar: "Inna wa Akhawatuha (إِنَّ، لٰكِنَّ، لَعَلَّ) — Isim Manshub",
    kitabahTarget:
      "Imla' A2: Tulis ulang jumlah ismiyyah dengan memasukkan إِنَّ / لَعَلَّ + ejaan Hamzah Qatha' (إ)",
    hasFullContent: true,
  },
  {
    id: "u17",
    unitNumber: 17,
    sectionId: 2,
    level: "A2",
    arabicTitle: "الرِّحْلَةُ وَالْمُوَاصَلَاتُ",
    indonesianTitle: "Perjalanan & Transportasi",
    themeSummary:
      "Memahami pengumuman bandara dan stasiun, membaca jadwal tiket, serta menggunakan Kana wa Akhawatuha (كَانَ، لَيْسَ، أَصْبَحَ) untuk menceritakan kondisi perjalanan.",
    videoTopics: [
      "Dialog AI #1: Pengumuman keberangkatan kereta & pesawat di terminal",
      "Video Kaidah #2: Bedah Kana wa Akhawatuha (كَانَ، لَيْسَ، أَصْبَحَ)",
    ],
    microGrammar: "Kana wa Akhawatuha (كَانَ، لَيْسَ، أَصْبَحَ) — Khabar Manshub",
    kitabahTarget:
      "Imla' A2: Ketik kalimat lampau كَانَ, penyangkalan لَيْسَ, dan perubahan أَصْبَحَ",
    hasFullContent: true,
  },
  {
    id: "u18",
    unitNumber: 18,
    sectionId: 2,
    level: "A2",
    arabicTitle: "الْهَوَايَاتُ وَأَوْقَاتُ الْفَرَاغِ",
    indonesianTitle: "Hobi & Waktu Luang",
    themeSummary:
      "Berdiskusi tentang hobi, klub minat, dan manajemen waktu luang menggunakan Mashdar dasar (الْقِرَاءَةُ، السِّبَاحَةُ، الرَّسْمُ) serta pola أُحِبُّ + Mashdar.",
    videoTopics: [
      "Dialog AI #1: Diskusi klub membaca, kaligrafi, dan olahraga akhir pekan",
      "Video Kaidah #2: Bedah Mashdar Dasar & Pola أُحِبُّ / أُمَارِسُ + Mashdar",
    ],
    microGrammar: "Mashdar Dasar (الْقِرَاءَةُ، السِّبَاحَةُ) & Pola أُحِبُّ + Mashdar",
    kitabahTarget:
      "Ta'bir A2: Menulis 3 kalimat pendek tentang hobi (أُحِبُّ / أُمَارِسُ) via TabirEditor",
    hasFullContent: true,
  },
  {
    id: "u19",
    unitNumber: 19,
    sectionId: 2,
    level: "A2",
    arabicTitle: "السُّوقُ وَالتِّجَارَةُ",
    indonesianTitle: "Pasar & Transaksi",
    themeSummary:
      "Menceritakan aktivitas jual beli di pasar oleh berbagai pelaku dengan menguasai Tashrif Lughawi Fi'il Madhi lengkap (أَنَا، أَنْتَ، أَنْتِ، هُوَ، هِيَ، نَحْنُ، هُمْ).",
    videoTopics: [
      "Dialog AI #1: Cerita pengalaman belanja bersama keluarga di pasar tradisional",
      "Video Kaidah #2: Bedah Tashrif Lughawi Fi'il Madhi Lengkap & Ejaan ت vs ة",
    ],
    microGrammar: "Tashrif Lughawi Fi'il Madhi Lengkap (ـتُ / ـتَ / ـتِ / ـتْ / ـنَا / ـوا)",
    kitabahTarget:
      "Imla' A2: Ubah fi'il madhi sesuai subjek & latih pembedaan ejaan ت maftuhah vs ة marbuthah",
    hasFullContent: true,
  },
  {
    id: "u20",
    unitNumber: 20,
    sectionId: 2,
    level: "A2",
    arabicTitle: "الرِّسَالَةُ وَالتَّوَاصُلُ",
    indonesianTitle: "Surat & Komunikasi",
    themeSummary:
      "Bertelepon dengan keluarga, mengirim salam, dan menulis pesan singkat memakai Dhamir Muttashil Objek yang menempel di akhir kata kerja (سَأَلَنِي، رَأَيْتُهُ، أَخْبَرْتُكَ).",
    videoTopics: [
      "Dialog AI #1: Percakapan telepon keluarga & titip salam hangat",
      "Video Kaidah #2: Bedah Dhamir Muttashil Objek (ـنِي، ـكَ، ـكِ، ـهُ، ـهَا)",
    ],
    microGrammar: "Dhamir Muttashil Objek (سَأَلَنِي، رَأَيْتُهُ، أَرْسَلْتُهَا)",
    kitabahTarget:
      "Ta'bir A2: Menulis pesan 3 kalimat kepada sahabat menggunakan dhamir objek via TabirEditor",
    hasFullContent: true,
  },
  {
    id: "u21",
    unitNumber: 21,
    sectionId: 2,
    level: "A2",
    arabicTitle: "الْعَادَاتُ وَالتَّقَالِيدُ",
    indonesianTitle: "Adab & Kebiasaan",
    themeSummary:
      "Memahami adab bertamu, etika pergaulan, dan hadits pendek melalui penguasaan sistem Nafi lengkap (مَا untuk lampau, لَا untuk kini, لَنْ untuk masa depan manshub).",
    videoTopics: [
      "Dialog AI #1: Adab memuliakan tamu & ringkasan hadits akhlak",
      "Video Kaidah #2: Bedah Nafi Lengkap (مَا / لَا / لَنْ) & Hamzah Washal vs Qatha'",
    ],
    microGrammar: "Nafi Lengkap (مَا lampau · لَا kini · لَنْ depan manshub)",
    kitabahTarget:
      "Imla' A2: Ketik kalimat nafi (مَا/لَا/لَنْ) & latih pembedaan Hamzah Washal (ا) vs Qatha' (أ/إ)",
    hasFullContent: true,
    checkpointAfter: {
      id: "cp03",
      checkpointNumber: 3,
      title: "Checkpoint 3 · Ujian Paruh Section 2 (Level A2)",
      arabicTitle: "نُقْطَةُ التَّقْيِيمِ الثَّالِثَةُ",
      description:
        "10 soal campuran Unit 15–21 mencakup 4 maharah (termasuk imla' إِنَّ/كَانَ dan nafi) tanpa hint. Skor ≥80% menganugerahkan lencana Dasar A2 Paruh 1 & membuka Unit 22.",
      unitsCovered: "Unit 15 – Unit 21",
      badgeId: "dasar-a2-paruh-1",
      badgeTitle: "Dasar A2 Paruh 1",
      unlocksUnitId: "u22",
    },
  },
  // UNITS 22–28: SYLLABUS PREVIEW (READY FOR TAHAP 5)
  {
    id: "u22",
    unitNumber: 22,
    sectionId: 2,
    level: "A2",
    arabicTitle: "الْأَخْبَارُ وَالْإِعْلَامُ",
    indonesianTitle: "Berita & Media",
    themeSummary:
      "Membaca tajuk berita ringan harian dan menyimak laporan cuaca/peristiwa menggunakan Fi'il Majhul dasar (kalimat pasif).",
    videoTopics: [
      "Dialog AI #1: Menyimak berita pagi & kabar kota",
      "Video Kaidah #2: Pengantar Kalimat Pasif (Fi'il Majhul Dasar)",
    ],
    microGrammar: "Fi'il Majhul Dasar (كُتِبَ / يُقْرَأُ) & Na'ibul Fa'il",
    kitabahTarget: "Imla' ringkas tajuk berita pendek dengan Keyboard Arab A2",
    hasFullContent: false,
  },
  {
    id: "u23",
    unitNumber: 23,
    sectionId: 2,
    level: "A2",
    arabicTitle: "التِّقْنِيَةُ وَالْإِنْتَرْنِت",
    indonesianTitle: "Teknologi & Internet",
    themeSummary:
      "Kosakata gawai, belajar daring, dan etika digital memakai Isim Maushul (الَّذِي، الَّتِي، الَّذِينَ) untuk menyambung klausa penjelas.",
    videoTopics: [
      "Dialog AI #1: Belajar Bahasa Arab melalui aplikasi & perpustakaan digital",
      "Video Kaidah #2: Isim Maushul (الَّذِي / الَّتِي / الَّذِينَ)",
    ],
    microGrammar: "Isim Maushul (الَّذِي، الَّتِي، الَّذِينَ)",
    kitabahTarget: "Mengetik kalimat majemuk dengan kata sambung الَّذِي / الَّتِي",
    hasFullContent: false,
  },
  {
    id: "u24",
    unitNumber: 24,
    sectionId: 2,
    level: "A2",
    arabicTitle: "الطَّبِيعَةُ وَالْبِيئَةُ",
    indonesianTitle: "Alam & Lingkungan",
    themeSummary:
      "Membandingkan bentang alam (gunung, sungai, hutan) dan kepedulian lingkungan menggunakan Isim Tafdhil (أَكْبَرُ، أَجْمَلُ، أَنْظَفُ).",
    videoTopics: [
      "Dialog AI #1: Membandingkan keindahan gunung dan pantai",
      "Video Kaidah #2: Isim Tafdhil (Pola أَفْعَلُ untuk Perbandingan)",
    ],
    microGrammar: "Isim Tafdhil (أَكْبَرُ مِنْ / أَجْمَلُ مَدِينَةٍ)",
    kitabahTarget: "Ta'bir 3 kalimat perbandingan alam memakai pola أَفْعَلُ",
    hasFullContent: false,
  },
  {
    id: "u25",
    unitNumber: 25,
    sectionId: 2,
    level: "A2",
    arabicTitle: "الْحَفَلَاتُ وَالْأَعْيَادُ",
    indonesianTitle: "Hari Raya & Perayaan",
    themeSummary:
      "Mengucapkan selamat hari raya, undangan keluarga, dan tradisi silaturahmi dengan pola Nida' (يَا + Munada) dan ungkapan doa.",
    videoTopics: [
      "Dialog AI #1: Suasana Idul Fitri & kunjungan silaturahmi",
      "Video Kaidah #2: Kaidah Nida' (يَا أَخِي / يَا طَالِبَ الْعِلْمِ)",
    ],
    microGrammar: "Uslub Nida' (يَا + Munada) & Ungkapan Tahni'ah",
    kitabahTarget: "Menulis kartu ucapan hari raya 3 kalimat via TabirEditor",
    hasFullContent: false,
  },
  {
    id: "u26",
    unitNumber: 26,
    sectionId: 2,
    level: "A2",
    arabicTitle: "الْمَطْعَمُ وَالْمَأْكُولَاتُ",
    indonesianTitle: "Restoran & Kuliner",
    themeSummary:
      "Memesan menu lengkap di restoran, menyatakan alasan dan tujuan memakai Lam Ta'lil (لِـ) dan كَيْ + Fi'il Mudhari' Manshub.",
    videoTopics: [
      "Dialog AI #1: Memesan hidangan tradisional bersama rekan",
      "Video Kaidah #2: Lam Ta'lil (لِأَتَنَاوَلَ) & Huruf Nashb (أَنْ / كَيْ / لَنْ)",
    ],
    microGrammar: "Huruf Nashb Lengkap (أَنْ، لَنْ، كَيْ، لِـ التَّعْلِيل)",
    kitabahTarget: "Imla' kalimat sebab-akibat dengan لِـ / كَيْ",
    hasFullContent: false,
  },
  {
    id: "u27",
    unitNumber: 27,
    sectionId: 2,
    level: "A2",
    arabicTitle: "الْمُشْكِلَاتُ وَالْحُلُولُ",
    indonesianTitle: "Masalah & Solusi Harian",
    themeSummary:
      "Memberikan nasihat dan larangan santun dalam kehidupan sehari-hari memakai La Nahiyah (لَا تَفْعَلْ) dan Lam Amr (لِـ + Majzum).",
    videoTopics: [
      "Dialog AI #1: Saling memberi solusi ketika terlambat & kehilangan barang",
      "Video Kaidah #2: Jazm Fi'il Mudhari' (لَمْ & لَا النَّاهِيَة)",
    ],
    microGrammar: "Huruf Jazm (لَمْ lampau & لَا النَّاهِيَة larangan)",
    kitabahTarget: "Imla' kalimat larangan dan sangkal lampau dengan لَمْ",
    hasFullContent: false,
  },
  {
    id: "u28",
    unitNumber: 28,
    sectionId: 2,
    level: "A2",
    arabicTitle: "الْمُسْتَقْبَلُ وَالطُّمُوحُ",
    indonesianTitle: "Masa Depan & Cita-Cita",
    themeSummary:
      "Merangkum seluruh pola Section 2 dalam cerita cita-cita, rencana studi, dan kalimat syarat dasar (إِذَا / إِنْ) sebagai jembatan menuju Level B1.",
    videoTopics: [
      "Dialog AI #1: Berbagi cita-cita studi & pengabdian masyarakat",
      "Video Kaidah #2: Sintesis A2 & Pengantar Kalimat Syarat (إِذَا)",
    ],
    microGrammar: "Sintesis A2 (Inna, Kana, Nafi, Dhamir) & Syarat إِذَا",
    kitabahTarget: "Ta'bir 4 kalimat tentang cita-cita masa depan via TabirEditor",
    hasFullContent: false,
    checkpointAfter: {
      id: "cp04",
      checkpointNumber: 4,
      title: "Checkpoint 4 · Ujian Kenaikan ke Section 3 (Level B1)",
      arabicTitle: "الِاخْتِبَارُ النِّهَائِيُّ لِلْمُسْتَوَى الثَّانِي (A2)",
      description:
        "Ujian komprehensif lintas Unit 15–28 (4 maharah tanpa hint). Lulus ≥80% menganugerahkan lencana Dasar A2 & membuka Section 3 (Level B1 · Narasi).",
      unitsCovered: "Unit 15 – Unit 28 (Seluruh Section 2 · Level A2)",
      badgeId: "dasar-a2",
      badgeTitle: "Dasar A2",
      unlocksSectionId: 3,
    },
  },
];
