"use client";

import React, { useState } from "react";
import {
  PenTool,
  Keyboard,
  FileEdit,
  Volume2,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ARABIC_LETTERS } from "@/data/letters";
import { LetterTracingCanvas } from "@/components/lesson/LetterTracingCanvas";
import { ArabicVirtualKeyboard } from "@/components/lesson/ArabicVirtualKeyboard";
import { TabirEditor } from "@/components/lesson/TabirEditor";
import { useProgress } from "@/context/ProgressContext";
import {
  normalizeArabic,
  playArabicAudio,
  playCorrectSound,
  playWrongSound,
} from "@/lib/audio";

const A2_DICTATION_PROMPTS = [
  {
    id: "imla-1",
    arabic: "السَّلَامُ عَلَيْكُمْ",
    meaning: "Semoga keselamatan atas kalian",
  },
  {
    id: "imla-2",
    arabic: "صَبَاحُ الْخَيْرِ",
    meaning: "Selamat pagi",
  },
  {
    id: "imla-3",
    arabic: "اِسْمِي خَالِدٌ",
    meaning: "Nama saya Khalid",
  },
];

type KitabahTab = "a1" | "a2" | "b1b2";

export default function HurufPage() {
  const { progress } = useProgress();
  const [activeTab, setActiveTab] = useState<KitabahTab>("a1");
  const [selectedLetterId, setSelectedLetterId] = useState(
    ARABIC_LETTERS[0].id
  );

  // A2 Dictation state
  const [dictIdx, setDictIdx] = useState(0);
  const [dictInput, setDictInput] = useState("");
  const [dictStatus, setDictStatus] = useState<"idle" | "correct" | "wrong">(
    "idle"
  );

  const selectedLetter =
    ARABIC_LETTERS.find((l) => l.id === selectedLetterId) ?? ARABIC_LETTERS[0];
  const currentDict = A2_DICTATION_PROMPTS[dictIdx];

  const handleCheckDictation = () => {
    const ok =
      normalizeArabic(dictInput) === normalizeArabic(currentDict.arabic);
    setDictStatus(ok ? "correct" : "wrong");
    if (ok) {
      playCorrectSound(progress.audioMuted);
    } else {
      playWrongSound(progress.audioMuted);
    }
  };

  return (
    <AppShell>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-12 space-y-6">
        {/* Page Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e6dfd0] pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#9a4e1c]">
              Maharah Kitabah · A1 hingga B2
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1f2421] mt-1">
              Studio Huruf &amp; Khat
            </h1>
            <p className="text-sm text-[#5c6660] mt-1">
              Latihan menulis berjenjang: Tracing &amp; 4 Posisi (A1), Keyboard
              Arab Imla&apos; (A2), hingga Editor Paragraf Ta&apos;bir (B1–B2).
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
              label: "Level A1 · Tracing & 4 Posisi",
              sub: "Kanvas huruf ا ب ت ث س ص+",
              icon: PenTool,
            },
            {
              id: "a2" as const,
              label: "Level A2 · Keyboard Arab",
              sub: "Imla' (dikte) & ketik kalimat",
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

        {/* TAB 1: LEVEL A1 TRACING & 4 POSITIONS */}
        {activeTab === "a1" && (
          <div className="grid lg:grid-cols-[290px_1fr] gap-6 items-start animate-editorial-enter">
            {/* Letter Picker Grid */}
            <div className="editorial-card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5c6660]">
                  Pilih Huruf Hijaiyah
                </p>
                <span className="text-[11px] font-semibold text-[#9a4e1c]">
                  U1 = Fokus Unit 1
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2" dir="rtl">
                {ARABIC_LETTERS.map((letter) => {
                  const isSel = letter.id === selectedLetter.id;
                  return (
                    <button
                      key={letter.id}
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
                      {letter.unitIntroduced === 1 && (
                        <span
                          className={`absolute top-1 left-1 text-[9px] font-bold px-1 rounded ${
                            isSel
                              ? "bg-[#9a4e1c] text-[#fcfaf5]"
                              : "bg-[#f9efe6] text-[#9a4e1c]"
                          }`}
                        >
                          U1
                        </span>
                      )}
                      <span className="font-arabic-compact text-2xl font-bold block">
                        {letter.arabic}
                      </span>
                      <span
                        className={`text-[10px] font-medium block ${
                          isSel ? "text-[#f6f1e6]" : "text-[#5c6660]"
                        }`}
                      >
                        {letter.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="p-3 rounded-xl bg-[#f6f1e6] border border-[#d6ccb8] text-xs space-y-1">
                <p className="font-bold text-[#1f2421]">
                  Makhraj ({selectedLetter.name})
                </p>
                <p className="text-[#5c6660] leading-relaxed">
                  {selectedLetter.makhraj}
                </p>
                <p className="text-[11px] font-semibold text-[#1b4332] pt-1">
                  {selectedLetter.connectsAfter
                    ? "✓ Dapat menyambung dengan huruf setelahnya (ke kiri)."
                    : "• Huruf non-sambung ke kiri (hanya menyambung dari kanan)."}
                </p>
              </div>
            </div>

            {/* Live Tracing Canvas */}
            <LetterTracingCanvas
              arabicChar={selectedLetter.arabic}
              name={`${selectedLetter.name} (${selectedLetter.transliteration})`}
              soundHint={selectedLetter.makhraj}
              strokeGuide={selectedLetter.strokeGuide}
              forms={selectedLetter.forms}
              exampleWord={selectedLetter.exampleWord}
              audioMuted={progress.audioMuted}
            />
          </div>
        )}

        {/* TAB 2: LEVEL A2 VIRTUAL ARABIC KEYBOARD */}
        {activeTab === "a2" && (
          <div className="space-y-4 animate-editorial-enter">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {A2_DICTATION_PROMPTS.map((item, i) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setDictIdx(i);
                      setDictInput("");
                      setDictStatus("idle");
                    }}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                      i === dictIdx
                        ? "bg-[#1b4332] text-[#fcfaf5] border-[#122e22]"
                        : "bg-[#ffffff] text-[#5c6660] border-[#d6ccb8]"
                    }`}
                  >
                    Imla&apos; #{i + 1}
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
                <span>Dengar target: &ldquo;{currentDict.meaning}&rdquo;</span>
              </button>
            </div>

            <ArabicVirtualKeyboard
              value={dictInput}
              onChange={(val) => {
                setDictInput(val);
                setDictStatus("idle");
              }}
              audioText={currentDict.arabic}
              indonesianHint={currentDict.meaning}
              audioMuted={progress.audioMuted}
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                {dictStatus === "correct" && (
                  <p className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1b4332]">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>
                      Mumtaz! Ejaan sesuai:{" "}
                      <span className="font-arabic-compact text-lg" dir="rtl">
                        {currentDict.arabic}
                      </span>
                    </span>
                  </p>
                )}
                {dictStatus === "wrong" && (
                  <p className="inline-flex items-center gap-1.5 text-sm font-bold text-[#b42318]">
                    <XCircle className="w-5 h-5" />
                    <span>
                      Belum tepat. Contoh baku:{" "}
                      <span
                        className="font-arabic-compact text-lg text-[#1b4332]"
                        dir="rtl"
                      >
                        {currentDict.arabic}
                      </span>
                    </span>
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

        {/* TAB 3: LEVEL B1-B2 TA'BIR EDITOR */}
        {activeTab === "b1b2" && (
          <div className="animate-editorial-enter">
            <TabirEditor
              level="B1"
              topicArabic="التَّعَارُفُ وَالْحَيَاةُ الْجَامِعِيَّةُ"
              prompt="Tulis paragraf pendek (2–4 kalimat) memperkenalkan diri, asal negara, dan tujuan Anda belajar Bahasa Arab:"
              guidelines={[
                "Gunakan minimal 8 kata Bahasa Arab Fusha yang jelas.",
                "Sertakan ungkapan salam pembuka dan kata sambung (وَ / أَيْضًا).",
                "Klik tombol Koreksi untuk menguji endpoint API /api/kitabah/review (Imla', I'rab, Uslub).",
              ]}
              minWords={8}
              sampleReference="السَّلَامُ عَلَيْكُمْ، اِسْمِي خَالِدٌ وَأَنَا مِنْ إِنْدُونِيسِيَا. أَنَا طَالِبٌ فِي الْجَامِعَةِ وَأُحِبُّ اللُّغَةَ الْعَرَبِيَّةَ أَيْضًا."
            />
          </div>
        )}
      </div>
    </AppShell>
  );
}
