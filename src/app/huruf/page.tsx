"use client";

import React, { useMemo, useState } from "react";
import {
  PenTool,
  Keyboard,
  FileEdit,
  Volume2,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ARABIC_LETTERS, LETTER_GROUPS } from "@/data/letters";
import { LetterGroupId } from "@/types/curriculum";
import { LetterTracingCanvas } from "@/components/lesson/LetterTracingCanvas";
import { ArabicKeyboard } from "@/components/lesson/ArabicKeyboard";
import { TabirEditor } from "@/components/lesson/TabirEditor";
import { useProgress } from "@/context/ProgressContext";
import {
  playArabicAudio,
  playCorrectSound,
  playWrongSound,
} from "@/lib/audio";
import { evaluateArabicImla } from "@/lib/arabic-validator";

const IMLA_DICTATION_PROMPTS = [
  {
    id: "imla-a2-u16",
    label: "A2 U16 · إِنَّ الصِّحَّةَ نِعْمَةٌ",
    arabic: "إِنَّ الصِّحَّةَ نِعْمَةٌ",
    meaning: "Sesungguhnya kesehatan adalah nikmat (Hamzah إ + ة)",
    strictSpelling: true,
    note: "Perhatikan hamzah qatha' bawah (إ) pada إِنَّ serta ta' marbuthah (ة).",
  },
  {
    id: "imla-a2-u15",
    label: "A2 U15 · غُرْفَتَانِ",
    arabic: "غُرْفَتَانِ",
    meaning: "Dua kamar (Mutsanna: ة berubah menjadi ت + mad ا)",
    strictSpelling: true,
    note: "Huruf ة pada غُرْفَةٌ terbuka menjadi ت saat diubah ke Mutsanna.",
  },
  {
    id: "imla-a2-u21",
    label: "A2 U21 · لَنْ أُخْلِفَ الْوَعْدَ",
    arabic: "لَنْ أُخْلِفَ الْوَعْدَ",
    meaning: "Saya tidak akan mengingkari janji (Hamzah أ + Nafi لَنْ)",
    strictSpelling: true,
    note: "أُخْلِفَ memakai hamzah qatha' atas (أ) dan berfathah setelah لَنْ.",
  },
  {
    id: "imla-a2-u27",
    label: "A2 U27 · لَمْ يَذْهَبُوا",
    arabic: "لَمْ يَذْهَبُوا",
    meaning: "Mereka tidak pergi (Af'al Khamsah buang ن + Alif Fariqah وا)",
    strictSpelling: true,
    note: "Setelah لَمْ (jazm), huruf ن pada يَذْهَبُونَ dibuang dan wajib diberi Alif Fariqah (ا): لَمْ يَذْهَبُوا.",
  },
  {
    id: "imla-u7-1",
    label: "A1 U7 · أَذْهَبُ",
    arabic: "أَذْهَبُ",
    meaning: "Saya pergi (Fi'il Mudhari')",
    strictSpelling: true,
    note: "Fi'il mudhari' subjek أَنَا selalu diawali hamzah qatha' (أ).",
  },
];

type KitabahTab = "a1" | "a2" | "b1b2";

export default function HurufPage() {
  const { progress } = useProgress();
  const [activeTab, setActiveTab] = useState<KitabahTab>("a1");
  const [activeGroup, setActiveGroup] = useState<LetterGroupId | "all">("all");
  const [selectedLetterId, setSelectedLetterId] = useState(
    ARABIC_LETTERS[0].id
  );

  // Imla' Dictation state
  const [dictIdx, setDictIdx] = useState(0);
  const [dictInput, setDictInput] = useState("");
  const [dictStatus, setDictStatus] = useState<"idle" | "correct" | "wrong">(
    "idle"
  );
  const [dictNote, setDictNote] = useState("");

  const filteredLetters = useMemo(() => {
    if (activeGroup === "all") return ARABIC_LETTERS;
    return ARABIC_LETTERS.filter((l) => l.groupId === activeGroup);
  }, [activeGroup]);

  const selectedLetter =
    filteredLetters.find((l) => l.id === selectedLetterId) ??
    filteredLetters[0] ??
    ARABIC_LETTERS[0];

  const currentDict = IMLA_DICTATION_PROMPTS[dictIdx];

  const handleGroupChange = (groupId: LetterGroupId | "all") => {
    setActiveGroup(groupId);
    const nextList =
      groupId === "all"
        ? ARABIC_LETTERS
        : ARABIC_LETTERS.filter((l) => l.groupId === groupId);
    if (nextList.length > 0 && !nextList.some((l) => l.id === selectedLetterId)) {
      setSelectedLetterId(nextList[0].id);
    }
  };

  const handleCheckDictation = () => {
    const res = evaluateArabicImla({
      input: dictInput,
      expectedArabic: currentDict.arabic,
      strictSpelling: currentDict.strictSpelling,
      grammarNote: currentDict.note,
    });
    setDictStatus(res.isCorrect ? "correct" : "wrong");
    if (res.isCorrect) {
      playCorrectSound(progress.audioMuted);
      setDictNote(`Mumtaz! ${res.feedbackNote}`);
    } else {
      playWrongSound(progress.audioMuted);
      setDictNote(
        `${res.feedbackNote} Ejaan tepat: ${currentDict.arabic}`
      );
    }
  };

  return (
    <AppShell>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-12 space-y-6">
        {/* Page Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e6dfd0] pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#9a4e1c]">
              Maharah Kitabah · 28 Hijaiyah + ة + Angka ١–١٠
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1f2421] mt-1">
              Studio Huruf &amp; Khat
            </h1>
            <p className="text-sm text-[#5c6660] mt-1">
              Lengkap seluruh kelompok huruf Unit 1–5 (28 huruf hijaiyah + ة),
              angka Arab ١–١٠ (Unit 6), Keyboard Arab Imla&apos; (Unit 7 / A2),
              dan Editor Ta&apos;bir (B1–B2).
            </p>
          </div>
          <p
            className="font-arabic-compact text-3xl font-bold text-[#1b4332]"
            dir="rtl"
          >
            الْحُرُوفُ وَالْخَطُّ
          </p>
        </div>

        {/* 3-Tier Kitabah Mode Switcher */}
        <div className="grid sm:grid-cols-3 gap-2.5">
          {[
            {
              id: "a1" as const,
              label: "Unit 1–6 · Tracing & 4 Posisi",
              sub: "28 Hijaiyah + ة & Angka ١–١٠",
              icon: PenTool,
            },
            {
              id: "a2" as const,
              label: "Unit 7 & A2 · Keyboard Arab",
              sub: "Imla' fi'il mudhari' & kalimat",
              icon: Keyboard,
            },
            {
              id: "b1b2" as const,
              label: "Level B1–B2 · Editor Ta'bir",
              sub: "Paragraf + hook koreksi AI",
              icon: FileEdit,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`kitabah-tab-${tab.id}`}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`p-3.5 rounded-2xl border-[1.5px] text-left flex items-start gap-3 transition-colors cursor-pointer ${
                  active
                    ? "bg-[#1b4332] border-[#122e22] text-[#fcfaf5]"
                    : "bg-[#ffffff] border-[#d6ccb8] text-[#1f2421] hover:bg-[#f6f1e6]"
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    active
                      ? "bg-[#122e22] text-[#fcfaf5]"
                      : "bg-[#f6f1e6] text-[#1b4332]"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold">{tab.label}</p>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      active ? "text-[#f6f1e6]/80" : "text-[#5c6660]"
                    }`}
                  >
                    {tab.sub}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* TAB 1: FULL HIJAIYAH (UNIT 1–5) + NUMERALS ١–١٠ (UNIT 6) WITH GROUP FILTER */}
        {activeTab === "a1" && (
          <div className="space-y-4 animate-editorial-enter">
            {/* Group Filter Bar */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {LETTER_GROUPS.map((grp) => {
                const active = activeGroup === grp.id;
                return (
                  <button
                    key={grp.id}
                    id={`letter-group-${grp.id}`}
                    type="button"
                    onClick={() => handleGroupChange(grp.id)}
                    className={`px-3 py-2 rounded-xl border-[1.5px] text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? "bg-[#1b4332] border-[#122e22] text-[#fcfaf5]"
                        : "bg-[#ffffff] border-[#d6ccb8] text-[#5c6660] hover:border-[#1b4332] hover:text-[#1f2421]"
                    }`}
                  >
                    {grp.label}
                  </button>
                );
              })}
            </div>

            <div className="grid lg:grid-cols-[320px_1fr] gap-6 items-start">
              {/* Letter / Numeral Picker Grid */}
              <div className="editorial-card p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#5c6660]">
                    {activeGroup === "u6"
                      ? "Angka Arab ١–١٠"
                      : `Daftar Huruf (${filteredLetters.length})`}
                  </p>
                  <span className="text-[11px] font-semibold text-[#9a4e1c]">
                    Klik untuk berlatih
                  </span>
                </div>
                <div
                  className="grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-4 gap-2 max-h-[380px] overflow-y-auto pr-1"
                  dir="rtl"
                >
                  {filteredLetters.map((letter) => {
                    const isSel = letter.id === selectedLetter.id;
                    return (
                      <button
                        key={letter.id}
                        id={`pick-letter-${letter.id}`}
                        type="button"
                        onClick={() => {
                          setSelectedLetterId(letter.id);
                          playArabicAudio({
                            text: letter.exampleWord.arabic,
                            muted: progress.audioMuted,
                          });
                        }}
                        className={`relative p-2 rounded-xl border-[1.5px] text-center transition-colors cursor-pointer ${
                          isSel
                            ? "bg-[#1b4332] border-[#122e22] text-[#fcfaf5]"
                            : "bg-[#fcfaf5] border-[#d6ccb8] text-[#1f2421] hover:border-[#1b4332]"
                        }`}
                      >
                        <span
                          className={`absolute top-1 left-1 text-[9px] font-bold px-1 rounded ${
                            isSel
                              ? "bg-[#9a4e1c] text-[#fcfaf5]"
                              : "bg-[#f9efe6] text-[#9a4e1c]"
                          }`}
                        >
                          U{letter.unitIntroduced}
                        </span>
                        <span className="font-arabic-compact text-2xl font-bold block mt-1">
                          {letter.arabic}
                        </span>
                        <span
                          dir="ltr"
                          className={`text-[10px] font-medium block truncate ${
                            isSel ? "text-[#f6f1e6]" : "text-[#5c6660]"
                          }`}
                        >
                          {letter.isNumeral
                            ? String(letter.numeralValue)
                            : letter.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="p-3 rounded-xl bg-[#f6f1e6] border border-[#d6ccb8] text-xs space-y-1">
                  <p className="font-bold text-[#1f2421]">
                    {selectedLetter.isNumeral
                      ? `Bilangan Arab · ${selectedLetter.name}`
                      : `Makhraj (${selectedLetter.name})`}
                  </p>
                  <p className="text-[#5c6660] leading-relaxed">
                    {selectedLetter.makhraj}
                  </p>
                  {!selectedLetter.isNumeral && (
                    <p className="text-[11px] font-semibold text-[#1b4332] pt-1">
                      {selectedLetter.connectsAfter
                        ? "✓ Dapat menyambung ke huruf setelahnya (kiri)."
                        : "• Non-sambung ke kiri (hanya menyambung dari kanan)."}
                    </p>
                  )}
                </div>
              </div>

              {/* Live Tracing Canvas */}
              <LetterTracingCanvas
                arabicChar={selectedLetter.arabic}
                name={`${selectedLetter.name} (${selectedLetter.transliteration})`}
                soundHint={selectedLetter.makhraj}
                strokeGuide={selectedLetter.strokeGuide}
                isNumeral={selectedLetter.isNumeral}
                numeralValue={selectedLetter.numeralValue}
                forms={selectedLetter.forms}
                exampleWord={selectedLetter.exampleWord}
                audioMuted={progress.audioMuted}
              />
            </div>
          </div>
        )}

        {/* TAB 2: UNIT 7 & LEVEL A2 VIRTUAL ARABIC KEYBOARD */}
        {activeTab === "a2" && (
          <div className="space-y-4 animate-editorial-enter">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {IMLA_DICTATION_PROMPTS.map((item, i) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setDictIdx(i);
                      setDictInput("");
                      setDictStatus("idle");
                      setDictNote("");
                    }}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                      i === dictIdx
                        ? "bg-[#1b4332] text-[#fcfaf5] border-[#122e22]"
                        : "bg-[#ffffff] text-[#5c6660] border-[#d6ccb8] hover:border-[#1b4332]"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  playArabicAudio({
                    text: currentDict.arabic,
                    muted: progress.audioMuted,
                  })
                }
                className="text-xs font-semibold text-[#1b4332] inline-flex items-center gap-1 cursor-pointer hover:underline"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Target: &ldquo;{currentDict.meaning}&rdquo;</span>
              </button>
            </div>

            <ArabicKeyboard
              value={dictInput}
              onChange={(val) => {
                setDictInput(val);
                setDictStatus("idle");
                setDictNote("");
              }}
              audioText={currentDict.arabic}
              indonesianHint={currentDict.meaning}
              strictSpelling={currentDict.strictSpelling}
              audioMuted={progress.audioMuted}
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                {dictStatus === "correct" && (
                  <p className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1b4332]">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span>{dictNote}</span>
                  </p>
                )}
                {dictStatus === "wrong" && (
                  <p className="inline-flex items-center gap-1.5 text-sm font-bold text-[#b42318]">
                    <XCircle className="w-5 h-5 shrink-0" />
                    <span>{dictNote}</span>
                  </p>
                )}
              </div>
              <button
                id="a2-check-imla-btn"
                type="button"
                disabled={!dictInput.trim()}
                onClick={handleCheckDictation}
                className="btn-primary px-6 py-2.5 text-sm"
              >
                Periksa Imla&apos;
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: UNIT 14 & LEVEL B1-B2 TA'BIR EDITOR */}
        {activeTab === "b1b2" && (
          <div className="animate-editorial-enter">
            <TabirEditor
              level="B1"
              badge="Ta'bir Bebas · Unit 14 & Level B1–B2"
              topicArabic="خُطَّتِي فِي الْعُطْلَةِ وَالدِّرَاسَةِ"
              prompt="Tulis 3 kalimat pendek Bahasa Arab tentang rencana liburan atau aktivitas belajar Anda:"
              guidelines={[
                "Tulis minimal 3 kalimat pendek (minimal 9 kata Arab Fusha).",
                "Gunakan kata sambung (وَ / ثُمَّ) atau penanda waktu (أَمْسِ / الْيَوْمَ / سَـ / سَوْفَ).",
                "Klik tombol Periksa Tulisan untuk koreksi Imla', Nahwu-Sharf, dan Saran Fusha via /api/check-tabir.",
              ]}
              minWords={9}
              minSentences={3}
              promptHints={[
                { arabic: "السَّلَامُ عَلَيْكُمْ، اِسْمِي خَالِدٌ", meaning: "Salam, nama saya Khalid" },
                { arabic: "سَأُسَافِرُ فِي الْعُطْلَةِ", meaning: "Saya akan bepergian saat liburan" },
                { arabic: "أَقْرَأُ الْكِتَابَ مَسَاءً", meaning: "Saya membaca buku di malam hari" },
              ]}
              targetKeywords={["العطلة", "سأسافر", "أقرأ", "المدرسة", "أسرتي"]}
              audioMuted={progress.audioMuted}
              sampleReference="السَّلَامُ عَلَيْكُمْ، اِسْمِي خَالِدٌ وَأَنَا إِنْدُونِيسِيٌّ. أَذْهَبُ إِلَى الْمَدْرَسَةِ صَبَاحًا، ثُمَّ أَقْرَأُ الْكِتَابَ مَسَاءً. وَسَأُسَافِرُ مَعَ أُسْرَتِي فِي الْعُطْلَةِ الْقَادِمَةِ."
            />
          </div>
        )}
      </div>
    </AppShell>
  );
}
