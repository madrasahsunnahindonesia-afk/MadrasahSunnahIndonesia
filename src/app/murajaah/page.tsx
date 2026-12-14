"use client";

import React, { useMemo, useState } from "react";
import {
  RotateCcw,
  Volume2,
  CheckCircle2,
  Sparkles,
  Heart,
  XCircle,
  BookOpen,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useProgress } from "@/context/ProgressContext";
import {
  playArabicAudio,
  playCompleteSound,
  playCorrectSound,
  playWrongSound,
} from "@/lib/audio";
import { WeakWordSeed } from "@/types/curriculum";

const FALLBACK_SPIRAL_DECK: WeakWordSeed[] = [
  {
    id: "drill-sabah",
    unitId: "u01",
    arabic: "صَبَاحُ النُّورِ",
    transliteration: "Shabāḥun-nūr",
    meaning: "Selamat pagi (balasan)",
    grammarNote: "Balasan standar untuk sapaan صَبَاحُ الْخَيْرِ.",
    distractorMeanings: ["Selamat sore", "Sampai jumpa", "Terima kasih"],
  },
  {
    id: "drill-masmuki",
    unitId: "u01",
    arabic: "مَا اسْمُكِ؟",
    transliteration: "Masmuki?",
    meaning: "Siapa namamu? (perempuan)",
    grammarNote: "Kasrah (ـكِ) menandakan lawan bicara perempuan (mu'annats).",
    distractorMeanings: [
      "Siapa namamu? (laki-laki)",
      "Bagaimana kabarmu?",
      "Nama saya Khaulah",
    ],
  },
  {
    id: "drill-tasyarrafna",
    unitId: "u01",
    arabic: "تَشَرَّفْنَا",
    transliteration: "Tasyarrafnā",
    meaning: "Senang berkenalan denganmu",
    grammarNote: "Ungkapan sopan setelah saling memperkenalkan diri.",
    distractorMeanings: ["Selamat jalan", "Baik alhamdulillah", "Sama-sama"],
  },
];

export default function MurajaahPage() {
  const {
    progress,
    markWeakWordMastered,
    addBonusXp,
    refillHearts,
  } = useProgress();

  const [inDrill, setInDrill] = useState(false);
  const [drillIdx, setDrillIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [checked, setChecked] = useState<"idle" | "correct" | "wrong">("idle");
  const [drillDone, setDrillDone] = useState(false);
  const [drillXp, setDrillXp] = useState(0);

  const activeWeakWords = progress.weakWords.filter((w) => !w.masteredInReview);
  const masteredWeakWords = progress.weakWords.filter((w) => w.masteredInReview);

  const drillDeck: WeakWordSeed[] = useMemo(
    () => (activeWeakWords.length > 0 ? activeWeakWords : FALLBACK_SPIRAL_DECK),
    [activeWeakWords]
  );

  const currentCard = drillDeck[drillIdx];

  const currentOptions = useMemo(() => {
    if (!currentCard) return [];
    const all = [currentCard.meaning, ...currentCard.distractorMeanings.slice(0, 3)];
    return [...all].sort((a, b) => a.localeCompare(b));
  }, [currentCard]);

  const startDrill = () => {
    setInDrill(true);
    setDrillIdx(0);
    setSelectedAnswer(null);
    setChecked("idle");
    setDrillDone(false);
    setDrillXp(0);
  };

  const handleCheck = () => {
    if (!currentCard || !selectedAnswer) return;
    const isCorrect = selectedAnswer === currentCard.meaning;
    setChecked(isCorrect ? "correct" : "wrong");
    if (isCorrect) {
      playCorrectSound(progress.audioMuted);
      setDrillXp((x) => x + 10);
      if (activeWeakWords.some((w) => w.id === currentCard.id)) {
        markWeakWordMastered(currentCard.id);
      }
    } else {
      playWrongSound(progress.audioMuted);
    }
  };

  const handleNext = () => {
    if (drillIdx + 1 < drillDeck.length) {
      setDrillIdx((i) => i + 1);
      setSelectedAnswer(null);
      setChecked("idle");
    } else {
      playCompleteSound(progress.audioMuted);
      addBonusXp(Math.max(10, drillXp));
      if (progress.hearts < progress.maxHearts) {
        refillHearts();
      }
      setDrillDone(true);
    }
  };

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 pb-12 space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e6dfd0] pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#9a4e1c]">
              Retensi Spaced &amp; Spiral Review
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1f2421] mt-1">
              Muraja&apos;ah &amp; Kata Lemah
            </h1>
            <p className="text-sm text-[#5c6660] mt-1">
              Setiap kekeliruan saat latihan otomatis tersimpan di sini agar
              Anda dapat mengulangnya hingga benar-benar tuntas.
            </p>
          </div>
          <p
            className="font-arabic-compact text-3xl font-bold text-[#1b4332]"
            dir="rtl"
          >
            الْمُرَاجَعَةُ
          </p>
        </div>

        {/* Interactive Mini-Drill Mode */}
        {inDrill ? (
          drillDone ? (
            <div className="editorial-card p-7 text-center space-y-4 animate-editorial-enter">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-[#eaf3ee] border border-[#1b4332] flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-[#1b4332]" />
              </div>
              <h2 className="text-xl font-bold text-[#1f2421]">
                Sesi Muraja&apos;ah Tuntas!
              </h2>
              <p className="text-sm text-[#5c6660]">
                Anda memperoleh{" "}
                <strong className="text-[#9a4e1c]">
                  +{Math.max(10, drillXp)} XP
                </strong>{" "}
                dan nyawa belajar Anda telah dipulihkan penuh (5/5 ♥).
              </p>
              <button
                type="button"
                onClick={() => setInDrill(false)}
                className="btn-primary px-6 py-2.5 text-sm"
              >
                Kembali ke Daftar Muraja&apos;ah
              </button>
            </div>
          ) : (
            currentCard && (
              <div className="editorial-card p-5 sm:p-6 space-y-5 animate-editorial-enter">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#9a4e1c]">
                    Kartu {drillIdx + 1} dari {drillDeck.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setInDrill(false)}
                    className="text-xs font-semibold text-[#5c6660] hover:text-[#1f2421] cursor-pointer"
                  >
                    Tutup Sesi
                  </button>
                </div>

                <div className="p-6 rounded-2xl bg-[#fcfaf5] border border-[#d6ccb8] text-center space-y-3">
                  <p
                    className="font-arabic text-3xl sm:text-4xl font-bold text-[#1b4332]"
                    dir="rtl"
                  >
                    {currentCard.arabic}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      playArabicAudio({
                        text: currentCard.arabic,
                        muted: progress.audioMuted,
                      })
                    }
                    className="btn-secondary px-4 py-2 text-xs inline-flex items-center gap-1.5"
                  >
                    <Volume2 className="w-4 h-4 text-[#1b4332]" />
                    <span>Putar Audio</span>
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-2.5">
                  {currentOptions.map((opt) => {
                    const selected = selectedAnswer === opt;
                    let stateAttr: "correct" | "wrong" | undefined;
                    if (checked !== "idle") {
                      if (opt === currentCard.meaning) stateAttr = "correct";
                      else if (selected) stateAttr = "wrong";
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={checked !== "idle"}
                        data-selected={selected ? "true" : "false"}
                        data-state={stateAttr}
                        onClick={() => setSelectedAnswer(opt)}
                        className="choice-tile p-3.5 text-left text-sm font-semibold text-[#1f2421]"
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {checked !== "idle" && (
                  <div
                    className={`p-4 rounded-xl border flex items-start gap-3 ${
                      checked === "correct"
                        ? "bg-[#eaf3ee] border-[#1b4332] text-[#122e22]"
                        : "bg-[#fdf2f1] border-[#b42318] text-[#b42318]"
                    }`}
                  >
                    {checked === "correct" ? (
                      <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    )}
                    <div className="text-xs sm:text-sm">
                      <p className="font-bold">
                        {checked === "correct"
                          ? "Mumtaz! +10 XP"
                          : `Kurang Tepat — Arti benar: ${currentCard.meaning}`}
                      </p>
                      <p className="text-[#1f2421] mt-0.5">
                        {currentCard.grammarNote}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex justify-end">
                  {checked === "idle" ? (
                    <button
                      type="button"
                      disabled={!selectedAnswer}
                      onClick={handleCheck}
                      className="btn-primary px-6 py-2.5 text-sm uppercase tracking-wider"
                    >
                      Periksa
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="btn-primary px-6 py-2.5 text-sm uppercase tracking-wider"
                    >
                      Lanjutkan
                    </button>
                  )}
                </div>
              </div>
            )
          )
        ) : (
          <>
            {/* CTA Hero Banner */}
            <div className="editorial-card p-5 sm:p-6 bg-[#f6f1e6] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1b4332]">
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {activeWeakWords.length > 0
                      ? `${activeWeakWords.length} Kata Lemah Siap Diulang`
                      : "Daftar Kata Lemah Bersih — Latih Penyegaran Unit 1"}
                  </span>
                </div>
                <p className="text-sm text-[#5c6660]">
                  Menuntaskan 1 sesi Muraja&apos;ah menambah XP dan memulihkan
                  nyawa belajar Anda menjadi 5{" "}
                  <Heart className="w-3.5 h-3.5 inline text-[#b42318] fill-[#b42318]" />
                  .
                </p>
              </div>
              <button
                id="start-murajaah-drill-btn"
                type="button"
                onClick={startDrill}
                className="btn-primary px-5 py-3 text-sm inline-flex items-center justify-center gap-2 shrink-0"
              >
                <RotateCcw className="w-4 h-4" />
                <span>
                  {activeWeakWords.length > 0
                    ? "Ulangi Kata Lemah"
                    : "Latihan Penyegaran"}
                </span>
              </button>
            </div>

            {/* Active Weak Words List */}
            <section className="space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#5c6660]">
                Perlu Perhatian Khusus ({activeWeakWords.length})
              </h2>

              {activeWeakWords.length === 0 ? (
                <div className="editorial-card p-6 text-center space-y-2">
                  <BookOpen className="w-8 h-8 mx-auto text-[#1b4332]" />
                  <p className="text-sm font-bold text-[#1f2421]">
                    Belum ada catatan kesalahan aktif.
                  </p>
                  <p className="text-xs text-[#5c6660] max-w-md mx-auto leading-relaxed">
                    Saat Anda menjawab keliru di Node latihan mana pun, kata
                    tersebut akan tercatat otomatis di sini dan diujikan kembali
                    di Node 7 (Muraja&apos;ah Spiral).
                  </p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3">
                  {activeWeakWords.map((word) => (
                    <div
                      key={word.id}
                      className="editorial-card p-4 flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <span className="px-2 py-0.5 rounded-full bg-[#fdf2f1] border border-[#eab7b2] text-[10px] font-bold text-[#b42318]">
                          Keliru {word.mistakes}×
                        </span>
                        <p className="text-sm font-bold text-[#1f2421] pt-0.5">
                          {word.meaning}
                        </p>
                        <p className="text-xs text-[#5c6660]">
                          {word.transliteration}
                        </p>
                        <p className="text-xs text-[#5c6660] leading-relaxed">
                          {word.grammarNote}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <p
                          className="font-arabic-compact text-2xl font-bold text-[#1b4332]"
                          dir="rtl"
                        >
                          {word.arabic}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            playArabicAudio({
                              text: word.arabic,
                              muted: progress.audioMuted,
                            })
                          }
                          aria-label={`Putar ${word.transliteration}`}
                          className="p-2 rounded-xl bg-[#f6f1e6] border border-[#d6ccb8] text-[#1b4332] cursor-pointer hover:border-[#1b4332]"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Mastered Weak Words History */}
            {masteredWeakWords.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#1b4332]">
                  Sudah Dikuasai Kembali ({masteredWeakWords.length})
                </h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {masteredWeakWords.map((word) => (
                    <div
                      key={word.id}
                      className="p-4 rounded-2xl bg-[#eaf3ee] border border-[#a8c9b8] flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#122e22]">
                          {word.meaning}
                        </p>
                        <p className="text-xs text-[#1b4332]">
                          {word.transliteration}
                        </p>
                      </div>
                      <p
                        className="font-arabic-compact text-xl font-bold text-[#1b4332]"
                        dir="rtl"
                      >
                        {word.arabic}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
