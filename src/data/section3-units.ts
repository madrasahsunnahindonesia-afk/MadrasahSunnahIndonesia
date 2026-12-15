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
  // UNITS 36–42: FULL PLAYABLE CONTENT (TAHAP 7 · MENUNTASKAN SECTION 3 B1)
  {
    id: "u36",
    unitNumber: 36,
    sectionId: 3,
    level: "B1",
    arabicTitle: "الْعَمَلُ التَّطَوُّعِيُّ",
    indonesianTitle: "Kerja Sosial & Kepedulian",
    themeSummary:
      "Menyimak dialog relawan kemanusiaan dan menyusun ajakan sosial yang santun melalui Tawabi' 2 — Badal (الْخَلِيفَةُ عُمَرُ، نِصْفُهُ) dan Uslub Nida' (يَا طَالِبَ الْعِلْمِ، يَا مُتَطَوِّعُ).",
    videoTopics: [
      "Dialog AI #1: Relawan kerja sosial & kepedulian kemanusiaan",
      "Video Kaidah #2: Bedah Tawabi' 2 — Badal & Uslub Nida' (يَا طَالِبَ الْعِلْمِ)",
    ],
    microGrammar: "Tawabi' 2: Badal (الْخَلِيفَةُ عُمَرُ) & Uslub Nida' (يَا طَالِبَ الْعِلْمِ)",
    kitabahTarget:
      "Ta'bir B1: Menulis surat ajakan kegiatan sosial 4 kalimat memakai Badal & Nida' via TabirEditor",
    hasFullContent: true,
  },
  {
    id: "u37",
    unitNumber: 37,
    sectionId: 3,
    level: "B1",
    arabicTitle: "الْاِقْتِصَادُ وَالْمَالُ",
    indonesianTitle: "Ekonomi & Muamalah",
    themeSummary:
      "Memahami prinsip adab jual beli halal dan fiqh muamalah dasar sambil menguasai Al-Mamnu' minash-Sharf (isim tanpa tanwin yang majrur dengan fathah kecuali saat ber-ال atau mudhaf).",
    videoTopics: [
      "Dialog AI #1: Penjelasan adab jual beli halal & etika bisnis amanah",
      "Video Kaidah #2: Bedah Al-Mamnu' minash-Sharf (Tanpa Tanwin & Majrur Fathah)",
    ],
    microGrammar: "Al-Mamnu' minash-Sharf (Tanpa Tanwin & Majrur Fathah: فِي مَسَاجِدَ)",
    kitabahTarget:
      "Kitabah B1: Latihan Pemilih Harakat Akhir (Harakat Selector) & ketik akurat kata Mamnu' minash-Sharf",
    hasFullContent: true,
  },
  {
    id: "u38",
    unitNumber: 38,
    sectionId: 3,
    level: "B1",
    arabicTitle: "الْأُسْرَةُ وَالتَّرْبِيَةُ",
    indonesianTitle: "Keluarga & Pendidikan Anak",
    themeSummary:
      "Menyimak wawancara pola asuh dan membaca artikel pendidikan keluarga sambil menerapkan Uslub asy-Syarth Jazim (إِنْ، مَنْ، مَا، مَتَى) yang menjazmkan Fi'il Syarth sekaligus Jawab Syarth.",
    videoTopics: [
      "Dialog AI #1: Wawancara pola asuh teladan & pendidikan karakter anak",
      "Video Kaidah #2: Bedah Uslub asy-Syarth Jazim (إِنْ، مَنْ، مَا، مَتَى + 2 Fi'il Majzum)",
    ],
    microGrammar: "Uslub asy-Syarth Jazim (إِنْ، مَنْ، مَا، مَتَى · Fi'il Syarth & Jawab Syarth)",
    kitabahTarget:
      "Ta'bir B1: Latihan Harakat Selector jazm & menulis 4 kalimat bersyarat via TabirEditor",
    hasFullContent: true,
  },
  {
    id: "u39",
    unitNumber: 39,
    sectionId: 3,
    level: "B1",
    arabicTitle: "اللُّغَةُ الْعَرَبِيَّةُ وَمَكَانَتُهَا",
    indonesianTitle: "Kedudukan Bahasa Arab",
    themeSummary:
      "Menggali keindahan sejarah dan kedudukan Bahasa Arab dalam peradaban ilmu melalui Uslub al-Istitsna' (إِلَّا، غَيْرُ، سِوَى) serta menyusun paragraf opini 5 kalimat.",
    videoTopics: [
      "Dialog AI #1: Ceramah singkat keutamaan & kedudukan Bahasa Arab",
      "Video Kaidah #2: Bedah Al-Istitsna' (إِلَّا، غَيْرُ، سِوَى) & Hukum Mustatsna",
    ],
    microGrammar: "Al-Istitsna' (إِلَّا، غَيْرُ، سِوَى — Pengecualian & I'rabnya)",
    kitabahTarget:
      "Ta'bir B1: Menulis opini 5 kalimat tentang belajar Bahasa Arab memakai Al-Istitsna' via TabirEditor",
    hasFullContent: true,
  },
  {
    id: "u40",
    unitNumber: 40,
    sectionId: 3,
    level: "B1",
    arabicTitle: "آدَابُ طَالِبِ الْعِلْمِ",
    indonesianTitle: "Adab Penuntut Ilmu",
    themeSummary:
      "Menelaah nasihat ulama dan hadits menuntut ilmu sambil menguasai Al-Fi'l al-Mu'tall (Mitsal وَعَدَ, Ajwaf قَالَ, Naqish دَعَا) beserta perubahan dan pembuangan huruf 'illat saat jazm/amr.",
    videoTopics: [
      "Dialog AI #1: Nasihat ulama & hadits adab penuntut ilmu",
      "Video Kaidah #2: Bedah Al-Fi'l al-Mu'tall (Mitsal وَعَدَ، Ajwaf قَالَ، Naqish دَعَا)",
    ],
    microGrammar: "Al-Fi'l al-Mu'tall (Mitsal وَعَدَ، Ajwaf قَالَ، Naqish دَعَا & Perubahan 'Illat)",
    kitabahTarget:
      "Kitabah B1: Harakat Selector (Buang 'Illat) & tashrif + ketik kalimat memakai Fi'il Mu'tall",
    hasFullContent: true,
  },
  {
    id: "u41",
    unitNumber: 41,
    sectionId: 3,
    level: "B1",
    arabicTitle: "قَصَصٌ مِنَ الْقُرْآنِ",
    indonesianTitle: "Kisah-Kisah Al-Qur'an",
    themeSummary:
      "Bertadabbur pada kisah para nabi dengan Mode Analisis Kalimat (I'rab al-Jumlah) untuk mengidentifikasi kedudukan klausa sebagai Khabar, Na'at, atau Hal secara visual.",
    videoTopics: [
      "Dialog AI #1: Tadabbur kisah Nabi Yusuf & Nabi Musa penuh hikmah",
      "Video Kaidah #2: Bedah I'rab al-Jumlah (Kalimat berkedudukan Khabar, Na'at, atau Hal)",
    ],
    microGrammar: "I'rab al-Jumlah (Kedudukan Kalimat sebagai Khabar, Na'at, & Hal)",
    kitabahTarget:
      "Ta'bir B1: Menulis ringkasan ibrah kisah 5 kalimat terkoreksi AI + Mode Analisis Kalimat",
    hasFullContent: true,
  },
  {
    id: "u42",
    unitNumber: 42,
    sectionId: 3,
    level: "B1",
    arabicTitle: "مُخْتَارَاتٌ أَدَبِيَّةٌ",
    indonesianTitle: "Pilihan Sastra & Opini",
    themeSummary:
      "Menikmati prosa sastra Fusha pilihan dan menyampaikan apresiasi memakai Uslub at-Ta'ajjub (مَا أَجْمَلَ!) serta Al-Madh wadz-Dzamm (نِعْمَ، بِئْسَ), ditutup esai pendek 5–6 kalimat sebagai jembatan menuju Level B2.",
    videoTopics: [
      "Dialog AI #1: Pembacaan prosa sastra Arab & ungkapan kekaguman",
      "Video Kaidah #2: Bedah Uslub at-Ta'ajjub (مَا أَجْمَلَ!) & Al-Madh wadz-Dzamm (نِعْمَ، بِئْسَ)",
    ],
    microGrammar: "Uslub at-Ta'ajjub (مَا أَجْمَلَ!) & Al-Madh wadz-Dzamm (نِعْمَ، بِئْسَ)",
    kitabahTarget:
      "Ta'bir B1 Puncak: Menulis esai pendek 5–6 kalimat terkoreksi AI via TabirEditor",
    hasFullContent: true,
    checkpointAfter: {
      id: "cp06",
      checkpointNumber: 6,
      title: "Checkpoint 6 · Ujian Kenaikan ke Section 4 (Level B2 · Teks Gundul)",
      arabicTitle: "الِاخْتِبَارُ النِّهَائِيُّ لِلْمُسْتَوَى الثَّالِثِ (B1)",
      description:
        "12 soal komprehensif lintas Unit 29–42 mencakup 4 maharah (termasuk Pemilih Harakat Akhir & esai pendek 5–6 kalimat via TabirEditor) tanpa bantuan harakat penuh. Skor ≥80% menganugerahkan lencana Menengah B1 & membuka Section 4 (Level B2).",
      unitsCovered: "Unit 29 – Unit 42 (Seluruh Section 3 · Level B1)",
      badgeId: "menengah-b1",
      badgeTitle: "Menengah B1",
      unlocksSectionId: 4,
    },
  },
];
