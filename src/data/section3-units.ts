import { UnitSyllabus } from "@/types/curriculum";

/**
 * Complete 14-Unit Syllabus for Section 3 (Level B1 · Narasi & Opini · Units 29–42)
 * with Checkpoint 5 (after Unit 35) and Checkpoint 6 (after Unit 42).
 * Units 29–35 have full 7-node playable content (Tahap 6).
 * Units 36–42 display syllabus preview cards (ready for Tahap 7 JSON addition).
 */
export const SECTION_3_UNITS: UnitSyllabus[] = [
  {
    id: "u29",
    unitNumber: 29,
    sectionId: 3,
    level: "B1",
    arabicTitle: "الْعِنَايَةُ بِالصِّحَّةِ وَالرِّيَاضَةِ",
    indonesianTitle: "Kesehatan & Olahraga",
    themeSummary:
      "Menyimak laporan olahraga dan artikel gaya hidup sehat berharakat parsial sambil menguasai Fi'il Mabni lil-Majhul (kalimat pasif madhi & mudhari') serta Na'ibul Fa'il.",
    videoTopics: [
      "Dialog AI #1: Berita olahraga sekolah & gaya hidup sehat dengan pola pasif",
      "Video Kaidah #2: Bedah Fi'il Mabni lil-Majhul (فُعِلَ / يُفْعَلُ) & Na'ibul Fa'il",
    ],
    microGrammar: "Fi'il Mabni lil-Majhul (Pasif Madhi فُعِلَ & Mudhari' يُفْعَلُ) & Na'ibul Fa'il",
    kitabahTarget:
      "Transformasi Aktif → Pasif (Imla' B1: أُعْلِنَتِ النَّتِيجَةُ، يُمَارَسُ التَّمْرِينُ) & Detektor Ejaan",
    hasFullContent: true,
  },
  {
    id: "u30",
    unitNumber: 30,
    sectionId: 3,
    level: "B1",
    arabicTitle: "التَّعْلِيمُ وَالْجَامِعَةُ",
    indonesianTitle: "Pendidikan & Universitas",
    themeSummary:
      "Memahami kehidupan kampus, brosur fakultas, dan proses perkuliahan melalui Fi'il Tsulatsi Mazid 1 huruf (أَفْعَلَ، فَعَّلَ، فَاعَلَ) beserta pergeseran maknanya (transitif, intensif, timbal balik).",
    videoTopics: [
      "Dialog AI #1: Orientasi mahasiswa baru di kampus & pengenalan fakultas",
      "Video Kaidah #2: Bedah Fi'il Tsulatsi Mazid 1 Huruf (أَفْعَلَ، فَعَّلَ، فَاعَلَ)",
    ],
    microGrammar: "Fi'il Tsulatsi Mazid 1 Huruf (أَفْعَلَ، فَعَّلَ، فَاعَلَ) & Perubahan Maknanya",
    kitabahTarget:
      "Ta'bir B1: Menulis 4 kalimat proses belajar di kampus memakai wazan أَفْعَلَ / فَعَّلَ via TabirEditor",
    hasFullContent: true,
  },
  {
    id: "u31",
    unitNumber: 31,
    sectionId: 3,
    level: "B1",
    arabicTitle: "الْإِعْلَامُ وَالتِّقْنِيَّةُ",
    indonesianTitle: "Media & Teknologi",
    themeSummary:
      "Menyimak podcast teknologi dan beropini tentang manfaat serta etika gawai modern memakai Fi'il Tsulatsi Mazid 2–3 huruf (اِنْفَعَلَ، اِفْتَعَلَ، تَفَعَّلَ، تَفَاعَلَ، اِسْتَفْعَلَ).",
    videoTopics: [
      "Dialog AI #1: Podcast teknologi pendidikan & etika media digital",
      "Video Kaidah #2: Bedah Fi'il Mazid 2–3 Huruf (اِنْفَعَلَ، اِفْتَعَلَ، تَفَعَّلَ، تَفَاعَلَ، اِسْتَفْعَلَ)",
    ],
    microGrammar: "Fi'il Mazid 2–3 Huruf (اِنْفَعَلَ، اِفْتَعَلَ، تَفَعَّلَ، تَفَاعَلَ، اِسْتَفْعَلَ)",
    kitabahTarget:
      "Ta'bir B1: Meringkas berita teknologi dalam 4 kalimat memakai wazan mazid terkoreksi AI",
    hasFullContent: true,
  },
  {
    id: "u32",
    unitNumber: 32,
    sectionId: 3,
    level: "B1",
    arabicTitle: "السِّيَاحَةُ وَالْمَعَالِمُ",
    indonesianTitle: "Wisata & Situs Sejarah",
    themeSummary:
      "Menjelajahi situs sejarah Islam bersama pemandu wisata, menegaskan aksi dengan Al-Maf'ul al-Muthlaq (سَارَ سَيْرًا طَوِيلًا) dan menjelaskan alasan kunjungan memakai Al-Maf'ul li-Ajlih (طَلَبًا لِلْعِلْمِ).",
    videoTopics: [
      "Dialog AI #1: Pemandu wisata memperkenalkan situs sejarah Islam klasik",
      "Video Kaidah #2: Bedah Al-Maf'ul al-Muthlaq & Al-Maf'ul li-Ajlih (Manshub)",
    ],
    microGrammar: "Al-Maf'ul al-Muthlaq (Penegas/Penjelas Aksi) & Al-Maf'ul li-Ajlih (Alasan)",
    kitabahTarget:
      "Ta'bir B1: Menulis 4 kalimat pengalaman wisata memakai Maf'ul Muthlaq & Maf'ul li-Ajlih",
    hasFullContent: true,
  },
  {
    id: "u33",
    unitNumber: 33,
    sectionId: 3,
    level: "B1",
    arabicTitle: "الْحَضَارَةُ الْإِسْلَامِيَّةُ",
    indonesianTitle: "Peradaban Islam",
    themeSummary:
      "Membaca kejayaan ilmuwan Muslim dalam kedokteran, astronomi, dan perpustakaan sambil membedakan fungsi & tanda nashab Al-Hal (keadaan pelaku) dan At-Tamyiz (penjelas ukuran/keunggulan).",
    videoTopics: [
      "Dialog AI #1: Kisah keemasan ilmuwan Muslim & pusat riset peradaban",
      "Video Kaidah #2: Bedah Perbedaan Al-Hal (Keadaan) vs At-Tamyiz (Penjelas Spesifik)",
    ],
    microGrammar: "Al-Hal (Nakirah Manshub Penjelas Keadaan) & At-Tamyiz (Penjelas Ukuran/Tafdhil)",
    kitabahTarget:
      "Ta'bir B1: Menulis paragraf 4 kalimat sejarah peradaban memakai Al-Hal & At-Tamyiz",
    hasFullContent: true,
  },
  {
    id: "u34",
    unitNumber: 34,
    sectionId: 3,
    level: "B1",
    arabicTitle: "سِيَرُ الْعُلَمَاءِ",
    indonesianTitle: "Biografi Ulama",
    themeSummary:
      "Mempelajari keteladanan hidup para Imam dan ulama klasik serta mempresentasikan tokoh teladan memakai Isim Fa'il, Isim Maf'ul (tsulatsi & mazid: مُفْعِلٌ / مُفْعَلٌ), dan Shifat Musyabbahah.",
    videoTopics: [
      "Dialog AI #1: Biografi singkat Imam Al-Bukhari & ulama teladan",
      "Video Kaidah #2: Bedah Isim Fa'il, Isim Maf'ul (Tsulatsi & Mazid) & Shifat Musyabbahah",
    ],
    microGrammar: "Isim Fa'il (عَالِمٌ / مُجْتَهِدٌ), Isim Maf'ul (مَعْرُوفٌ / مُكَرَّمٌ) & Shifat Musyabbahah",
    kitabahTarget:
      "Ta'bir B1: Menulis profil tokoh teladan 4–5 kalimat memakai Isim Fa'il, Maf'ul & Shifat Musyabbahah",
    hasFullContent: true,
  },
  {
    id: "u35",
    unitNumber: 35,
    sectionId: 3,
    level: "B1",
    arabicTitle: "الْوَقْتُ وَتَنْظِيمُهُ",
    indonesianTitle: "Manajemen Waktu",
    themeSummary:
      "Berdiskusi strategi produktivitas pelajar dan manajemen jadwal menggunakan Tawabi' 1: Na'at kalimat, huruf 'Athaf (وَ، فَـ، ثُمَّ، بَلْ، لٰكِنْ), dan Taukid Ma'nawi (نَفْسُهُ، عَيْنُهُ، كُلُّهُمْ، جَمِيعُهُمْ).",
    videoTopics: [
      "Dialog AI #1: Diskusi strategi mengatur waktu belajar & ibadah pelajar",
      "Video Kaidah #2: Bedah Tawabi' 1 — Na'at Kalimat, 'Athaf & Taukid (نَفْسُهُ / كُلُّهُمْ)",
    ],
    microGrammar: "Tawabi' 1: Na'at Kalimat, 'Athaf (فَـ/ثُمَّ/بَلْ) & Taukid (نَفْسُهُ، كُلُّهُمْ)",
    kitabahTarget:
      "Ta'bir B1: Menulis tips atur waktu 4 kalimat memakai 'Athaf & Taukid via TabirEditor",
    hasFullContent: true,
    checkpointAfter: {
      id: "cp05",
      checkpointNumber: 5,
      title: "Checkpoint 5 · Ujian Paruh Section 3 (Level B1)",
      arabicTitle: "نُقْطَةُ التَّقْيِيمِ الْخَامِسَةِ (B1)",
      description:
        "10 soal campuran Unit 29–35 mencakup 4 maharah (transformasi pasif majhul, identifikasi wazan mazid, hal/tamyiz, taukid & paragraf mini 4 kalimat) tanpa hint. Skor ≥80% menganugerahkan lencana Menengah B1 Paruh 1 & membuka Unit 36.",
      unitsCovered: "Unit 29 – Unit 35",
      badgeId: "menengah-b1-paruh-1",
      badgeTitle: "Menengah B1 Paruh 1",
      unlocksUnitId: "u36",
    },
  },
  // UNITS 36–42: SYLLABUS PREVIEW (READY FOR TAHAP 7)
  {
    id: "u36",
    unitNumber: 36,
    sectionId: 3,
    level: "B1",
    arabicTitle: "الِاقْتِصَادُ وَالْمَالُ",
    indonesianTitle: "Ekonomi & Keuangan Syariah",
    themeSummary:
      "Memahami prinsip muamalah, anggaran belanja, dan zakat memakai Tawabi' 2 (Badal) serta aturan bilangan bertingkat (Al-'Adad wal-Ma'dud 11–99).",
    videoTopics: [
      "Dialog AI #1: Mengelola anggaran usaha & prinsip ekonomi amanah",
      "Video Kaidah #2: Tawabi' 2 (Badal) & Al-'Adad wal-Ma'dud (11–99)",
    ],
    microGrammar: "Badal (الْإِمَامُ الشَّافِعِيُّ / نِصْفُهُ) & Al-'Adad wal-Ma'dud (11–99)",
    kitabahTarget: "Ta'bir B1: Laporan ringkas anggaran & angka 4–5 kalimat via TabirEditor",
    hasFullContent: false,
  },
  {
    id: "u37",
    unitNumber: 37,
    sectionId: 3,
    level: "B1",
    arabicTitle: "الْمُجْتَمَعُ وَالتَّكَافُلُ",
    indonesianTitle: "Masyarakat & Kepedulian Sosial",
    themeSummary:
      "Membahas solidaritas sosial, kerja sukarela, dan sebab-akibat memakai Uslub Syarth (kalimat bersyarat dengan إِنْ، مَنْ، مَا، مَتَى + jazm dua fi'il).",
    videoTopics: [
      "Dialog AI #1: Program santunan sosial & gotong royong warga",
      "Video Kaidah #2: Uslub Syarth Jazim (إِنْ تَجْتَهِدْ تَنْجَحْ / مَنْ يَزْرَعْ يَحْصُدْ)",
    ],
    microGrammar: "Uslub Syarth Jazim (إِنْ، مَنْ، مَا، مَتَى) — Jazm Fi'il Syarat & Jawab",
    kitabahTarget: "Ta'bir B1: Paragraf sebab-akibat sosial memakai kalimat syarat",
    hasFullContent: false,
  },
  {
    id: "u38",
    unitNumber: 38,
    sectionId: 3,
    level: "B1",
    arabicTitle: "الْعُلُومُ وَالِابْتِكَارُ",
    indonesianTitle: "Sains & Inovasi",
    themeSummary:
      "Mengenal kosakata laboratorium, penemuan ilmiah, dan tempat/waktu kejadian lewat Isim Zaman, Isim Makan (مَفْعَل / مَفْعِل), dan Isim Alat (مِفْعَال / مِفْعَلَة).",
    videoTopics: [
      "Dialog AI #1: Kunjungan ke pusat sains & pameran inovasi pelajar",
      "Video Kaidah #2: Isim Zaman, Isim Makan & Isim Alat (مَخْبَر، مَوْعِد، مِجْهَر)",
    ],
    microGrammar: "Isim Zaman & Makan (مَفْعَل/مَفْعِل) serta Isim Alat (مِفْعَل/مِفْعَال)",
    kitabahTarget: "Ta'bir B1: Deskripsi alat & ruang penelitian dalam 4–5 kalimat",
    hasFullContent: false,
  },
  {
    id: "u39",
    unitNumber: 39,
    sectionId: 3,
    level: "B1",
    arabicTitle: "الْأَدَبُ وَالشِّعْرُ الْعَرَبِيُّ",
    indonesianTitle: "Sastra & Puisi Arab",
    themeSummary:
      "Menikmati petikan hikmah dan bait syair Arab klasik sambil menguasai Uslub Ta'ajjub (مَا أَجْمَلَ الْعِلْمَ!) dan Uslub Madah/Dzam (نِعْمَ الصَّدِيقُ / بِئْسَ الْكَسَلُ).",
    videoTopics: [
      "Dialog AI #1: Apresiasi syair hikmah & sastra Arab klasik",
      "Video Kaidah #2: Uslub Ta'ajjub (مَا أَفْعَلَهُ) & Madah/Dzam (نِعْمَ / بِئْسَ)",
    ],
    microGrammar: "Uslub Ta'ajjub (مَا أَجْمَلَ...) & Madah/Dzam (نِعْمَ / بِئْسَ)",
    kitabahTarget: "Ta'bir B1: Paragraf apresiasi karya sastra memakai Ta'ajjub & نِعْمَ",
    hasFullContent: false,
  },
  {
    id: "u40",
    unitNumber: 40,
    sectionId: 3,
    level: "B1",
    arabicTitle: "الْحِوَارُ وَالْإِقْنَاعُ",
    indonesianTitle: "Dialog & Argumentasi",
    themeSummary:
      "Menyampaikan opini terstruktur, pengecualian, dan sanggahan santun memakai Uslub Istitsna' (إِلَّا، غَيْرُ، سِوَى) serta konjungsi argumentatif.",
    videoTopics: [
      "Dialog AI #1: Diskusi panel pelajar tentang belajar daring vs tatap muka",
      "Video Kaidah #2: Uslub Istitsna' (إِلَّا، غَيْرُ، سِوَى) & Penanda Argumen",
    ],
    microGrammar: "Uslub Istitsna' (إِلَّا، غَيْرُ، سِوَى) & Konjungsi Argumentatif",
    kitabahTarget: "Ta'bir B1: Paragraf opini 5 kalimat dengan struktur tesis & argumen",
    hasFullContent: false,
  },
  {
    id: "u41",
    unitNumber: 41,
    sectionId: 3,
    level: "B1",
    arabicTitle: "الْمُخَاطَبَةُ الرَّسْمِيَّةُ",
    indonesianTitle: "Surat & Pidato Formal",
    themeSummary:
      "Menyusun surat resmi, permohonan beasiswa, dan pembukaan pidato formal memakai Uslub Nida' lengkap (يَا طَالِبَ الْعِلْمِ / أَيُّهَا الْحَاضِرُونَ) dan ungkapan resmi Fusha.",
    videoTopics: [
      "Dialog AI #1: Menyusun surat resmi permohonan kunjungan & pidato singkat",
      "Video Kaidah #2: Uslub Nida' Lengkap (Mudhaf, Nakirah, أَيُّهَا/أَيَّتُهَا)",
    ],
    microGrammar: "Uslub Nida' Lengkap & Kohesi Surat/Pidato Resmi Fusha",
    kitabahTarget: "Ta'bir B1: Menulis surat resmi ringkas 5 kalimat via TabirEditor",
    hasFullContent: false,
  },
  {
    id: "u42",
    unitNumber: 42,
    sectionId: 3,
    level: "B1",
    arabicTitle: "مَقَالَاتٌ مُعَاصِرَةٌ",
    indonesianTitle: "Artikel Kontemporer (Jembatan B2)",
    themeSummary:
      "Membaca artikel opini kontemporer berharakat minimal dan merangkum gagasan utama dalam paragraf analitis sebagai persiapan melangkah ke Level B2 (Teks Gundul).",
    videoTopics: [
      "Dialog AI #1: Bedah artikel berita & opini kontemporer berharakat minimal",
      "Video Kaidah #2: Sintesis Nahwu-Sharf B1 & Strategi Dekoding Teks Gundul",
    ],
    microGrammar: "Sintesis Nahwu-Sharf B1 (Mazid, Majhul, Syarth, Tawabi') menuju Teks Gundul",
    kitabahTarget: "Ta'bir B1 Puncak: Esai opini 5–6 kalimat terkoreksi AI via TabirEditor",
    hasFullContent: false,
    checkpointAfter: {
      id: "cp06",
      checkpointNumber: 6,
      title: "Checkpoint 6 · Ujian Kenaikan ke Section 4 (Level B2 · Teks Gundul)",
      arabicTitle: "الِاخْتِبَارُ النِّهَائِيُّ لِلْمُسْتَوَى الثَّالِثِ (B1)",
      description:
        "Ujian komprehensif lintas Unit 29–42 (4 maharah + paragraf opini) tanpa bantuan harakat penuh. Lulus ≥80% menganugerahkan lencana Menengah B1 & membuka Section 4 (Level B2).",
      unitsCovered: "Unit 29 – Unit 42 (Seluruh Section 3 · Level B1)",
      badgeId: "menengah-b1",
      badgeTitle: "Menengah B1",
      unlocksSectionId: 4,
    },
  },
];
