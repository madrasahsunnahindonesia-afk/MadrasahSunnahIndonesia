"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  X,
  Volume2,
  Turtle,
  CheckCircle2,
  XCircle,
  Award,
  RotateCcw,
  Unlock,
  Flag,
  Printer,
  BookOpen,
  Star,
  Sparkles,
} from "lucide-react";
import { CheckpointExamContent, LessonStep } from "@/types/curriculum";
import { SECTION_1_UNITS } from "@/data/section1-units";
import { SECTION_2_UNITS } from "@/data/section2-units";
import { SECTION_3_UNITS } from "@/data/section3-units";
import { useProgress } from "@/context/ProgressContext";
import {
  playArabicAudio,
  playCompleteSound,
  playCorrectSound,
  playTapSound,
  playWrongSound,
  stopArabicAudio,
} from "@/lib/audio";
import {
  ArabicSpellingErrorCategory,
  evaluateArabicImla,
} from "@/lib/arabic-validator";
import { ArabicKeyboard } from "@/components/lesson/ArabicKeyboard";
import { TabirEditor } from "@/components/lesson/TabirEditor";
import { HarakatSelector } from "@/components/lesson/HarakatSelector";
import { VoiceShadowingView } from "@/components/lesson/VoiceShadowingView";

const ALL_UNITS = [...SECTION_1_UNITS, ...SECTION_2_UNITS, ...SECTION_3_UNITS];

function getSpellingBadgeLabel(
  cat?: ArabicSpellingErrorCategory
): string | undefined {
  if (cat === "alif_fariqah") return "Detektor Ejaan: Alif Fariqah (وا)";
  if (cat === "nun_afal_khamsah")
    return "Detektor Ejaan: Al-Af'al al-Khamsah (Buang ن)";
  if (cat === "hamzah") return "Detektor Ejaan: Hamzah (أ / إ / آ / ا)";
  if (cat === "ta_marbuthah") return "Detektor Ejaan: ة vs ت";
  if (cat === "madd") return "Detektor Ejaan: Huruf Mad (ا / و / ي)";
  return undefined;
}

interface CheckpointExamModalProps {
  exam: CheckpointExamContent;
  onClose: () => void;
  onOpenSection2?: () => void;
  onOpenSection3?: () => void;
  onOpenSection4?: () => void;
}

function deterministicShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function CheckpointExamModal({
  exam,
  onClose,
  onOpenSection2,
  onOpenSection3,
  onOpenSection4,
}: CheckpointExamModalProps) {
  const { progress, isUnitCompleted, completeCheckpoint, recordMistake } =
    useProgress();

  const [stepIdx, setStepIdx] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [selectedWordIndices, setSelectedWordIndices] = useState<number[]>([]);
  const [keyboardInput, setKeyboardInput] = useState("");
  const [tabirReviewed, setTabirReviewed] = useState(false);
  const [tabirPassed, setTabirPassed] = useState(false);
  const [tabirScore, setTabirScore] = useState(0);
  const [speechPassed, setSpeechPassed] = useState(false);
  const [speechSkipped, setSpeechSkipped] = useState(false);

  const [feedback, setFeedback] = useState<{
    status: "idle" | "correct" | "wrong";
    note: string;
    spellingBadge?: string;
    correctDisplay?: string;
    isArabic?: boolean;
  }>({ status: "idle", note: "" });

  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const currentStep: LessonStep | undefined = exam.steps[stepIdx];

  useEffect(() => {
    return () => stopArabicAudio();
  }, []);

  const wordBankPool = useMemo(() => {
    if (!currentStep || currentStep.kind !== "word_bank") return [];
    return deterministicShuffle(
      [...currentStep.correctTokens, ...currentStep.distractorTokens],
      currentStep.id
    );
  }, [currentStep]);

  const completedSection1Units = useMemo(
    () => SECTION_1_UNITS.filter((u) => isUnitCompleted(u.id)).length,
    [isUnitCompleted]
  );

  const completedSection2Units = useMemo(
    () => SECTION_2_UNITS.filter((u) => isUnitCompleted(u.id)).length,
    [isUnitCompleted]
  );

  const completedSection3Units = useMemo(
    () => SECTION_3_UNITS.filter((u) => isUnitCompleted(u.id)).length,
    [isUnitCompleted]
  );

  const unlockedUnitMeta = useMemo(
    () =>
      exam.unlocksUnitId
        ? ALL_UNITS.find((u) => u.id === exam.unlocksUnitId) ?? null
        : null,
    [exam.unlocksUnitId]
  );

  const resetStep = () => {
    stopArabicAudio();
    setSelectedOptionId(null);
    setSelectedWordIndices([]);
    setKeyboardInput("");
    setTabirReviewed(false);
    setTabirPassed(false);
    setTabirScore(0);
    setSpeechPassed(false);
    setSpeechSkipped(false);
    setFeedback({ status: "idle", note: "" });
  };

  const canCheck = useMemo(() => {
    if (!currentStep) return false;
    switch (currentStep.kind) {
      case "multiple_choice":
      case "letter_joining":
      case "harakat-selector":
        return Boolean(selectedOptionId);
      case "word_bank":
        return selectedWordIndices.length > 0;
      case "typing-imla":
      case "arabic_keyboard":
        return keyboardInput.trim().length > 0;
      case "tabir_editor":
        return tabirReviewed;
      case "voice_shadowing":
        return speechPassed;
      default:
        return true;
    }
  }, [
    currentStep,
    selectedOptionId,
    selectedWordIndices,
    keyboardInput,
    tabirReviewed,
    speechPassed,
  ]);

  const handleCheck = () => {
    if (!currentStep || feedback.status !== "idle") return;

    let isCorrect = false;
    let note = "";
    let spellingBadge: string | undefined;
    let correctDisplay: string | undefined;
    let isArabic = false;

    switch (currentStep.kind) {
      case "multiple_choice": {
        isCorrect = selectedOptionId === currentStep.correctOptionId;
        note = currentStep.grammarNote;
        const right = currentStep.options.find(
          (o) => o.id === currentStep.correctOptionId
        );
        correctDisplay = right?.arabic ?? right?.label;
        isArabic = Boolean(right?.arabic);
        if (!isCorrect && currentStep.weakWordRef) {
          recordMistake(currentStep.weakWordRef);
        }
        break;
      }
      case "harakat-selector": {
        isCorrect = selectedOptionId === currentStep.correctOptionId;
        note = currentStep.grammarNote;
        const right = currentStep.options.find(
          (o) => o.id === currentStep.correctOptionId
        );
        correctDisplay = right
          ? `${right.resultingWord} (${right.label})`
          : undefined;
        isArabic = true;
        if (!isCorrect && currentStep.weakWordRef) {
          recordMistake(currentStep.weakWordRef);
        }
        break;
      }
      case "letter_joining": {
        const right = currentStep.options.find((o) => o.isCorrect);
        isCorrect = selectedOptionId === right?.id;
        note = currentStep.grammarNote;
        correctDisplay = currentStep.targetWord;
        isArabic = true;
        break;
      }
      case "word_bank": {
        const chosen = selectedWordIndices.map((i) => wordBankPool[i]);
        isCorrect =
          chosen.length === currentStep.correctTokens.length &&
          chosen.every((t, i) => t === currentStep.correctTokens[i]);
        note = currentStep.grammarNote;
        correctDisplay = currentStep.correctTokens.join(" ");
        isArabic = true;
        break;
      }
      case "typing-imla":
      case "arabic_keyboard": {
        const evalRes = evaluateArabicImla({
          input: keyboardInput,
          expectedArabic: currentStep.expectedArabic,
          acceptableAnswers: currentStep.acceptableAnswers,
          strictSpelling: currentStep.strictSpelling,
          grammarNote: currentStep.grammarNote,
        });
        isCorrect = evalRes.isCorrect;
        note = evalRes.feedbackNote;
        spellingBadge = getSpellingBadgeLabel(evalRes.errorCategory);
        correctDisplay = currentStep.expectedArabic;
        isArabic = true;
        break;
      }
      case "tabir_editor": {
        isCorrect = tabirPassed;
        note = tabirPassed
          ? `Skor Ta'bir: ${tabirScore}/100 (Lulus ≥70). ${currentStep.grammarNote}`
          : `Skor Ta'bir Anda ${tabirScore}/100 (belum mencapai 70). Perkaya kalimat Arab sesuai kaidah level target.`;
        break;
      }
      case "voice_shadowing": {
        isCorrect = speechPassed;
        note = speechSkipped
          ? `Mode senyap digunakan. ${currentStep.grammarNote}`
          : currentStep.grammarNote;
        break;
      }
    }

    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      playCorrectSound(progress.audioMuted);
      setFeedback({ status: "correct", note });
    } else {
      playWrongSound(progress.audioMuted);
      setFeedback({
        status: "wrong",
        note,
        spellingBadge,
        correctDisplay,
        isArabic,
      });
    }
  };

  const handleNext = () => {
    if (stepIdx + 1 < exam.steps.length) {
      resetStep();
      setStepIdx((i) => i + 1);
      return;
    }

    // Finalize Checkpoint
    const scorePct = Math.round((correctCount / exam.steps.length) * 100);
    const passed = scorePct >= exam.passThresholdPercent;
    setFinished(true);

    if (passed) {
      playCompleteSound(progress.audioMuted);
      completeCheckpoint({
        checkpointId: exam.id,
        xpEarned: exam.xpReward,
        scorePercent: scorePct,
        badgeId: exam.badgeId,
        badgeTitle: exam.badgeTitle,
        badgeArabic: exam.badgeArabic,
        unlockNextUnitId: exam.unlocksUnitId,
        unlockNextSectionId: exam.unlocksSectionId,
      });
    } else {
      playWrongSound(progress.audioMuted);
    }
  };

  const handleRestart = () => {
    resetStep();
    setStepIdx(0);
    setCorrectCount(0);
    setFinished(false);
  };

  const handlePrintSummary = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const scorePct = Math.round((correctCount / exam.steps.length) * 100);
  const passed = scorePct >= exam.passThresholdPercent;
  const progressPct = finished
    ? 100
    : Math.round(
        ((stepIdx + (feedback.status !== "idle" ? 1 : 0)) / exam.steps.length) *
          100
      );

  const isGraduationCelebration = Boolean(exam.isSectionGraduation && passed);
  const isB1Graduation =
    exam.graduationLevel === "B1" || exam.unlocksSectionId === 4;
  const isA2Graduation =
    !isB1Graduation &&
    (exam.graduationLevel === "A2" || exam.unlocksSectionId === 3);

  const displayUnitsMastered = isB1Graduation
    ? Math.max(
        completedSection1Units + completedSection2Units + completedSection3Units,
        42
      )
    : isA2Graduation
      ? Math.max(completedSection1Units + completedSection2Units, 28)
      : Math.max(completedSection1Units, 14);
  const displayUnitsDenominator = isB1Graduation
    ? 42
    : isA2Graduation
      ? 28
      : 14;
  const displayVocabText =
    exam.estimatedVocabLabel ?? `~${exam.estimatedVocabMastered ?? 210}+`;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1f2421]/60 flex items-center justify-center p-2 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkpoint-exam-title"
    >
      <div className="w-full max-w-3xl bg-[#fcfaf5] border-[1.5px] border-[#d6ccb8] rounded-2xl max-h-[94vh] flex flex-col overflow-hidden animate-editorial-enter">
        {/* Top Exam Header */}
        <div className="no-print px-4 sm:px-6 py-4 bg-[#f6f1e6] border-b-[1.5px] border-[#d6ccb8] flex items-center gap-3">
          <button
            id="close-checkpoint-modal-btn"
            type="button"
            onClick={() => {
              stopArabicAudio();
              onClose();
            }}
            aria-label={`Tutup ${exam.title}`}
            className="p-2 rounded-xl bg-[#ffffff] border border-[#d6ccb8] text-[#5c6660] hover:text-[#1f2421] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span
                id="checkpoint-exam-title"
                className="text-xs font-bold uppercase tracking-wider text-[#9a4e1c] truncate"
              >
                {exam.title} · Tanpa Hint
              </span>
              <span className="text-xs font-bold text-[#1f2421] tabular-nums shrink-0">
                {finished
                  ? `${exam.steps.length}/${exam.steps.length}`
                  : `${stepIdx + 1}/${exam.steps.length}`}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-[#ffffff] border border-[#d6ccb8] overflow-hidden">
              <div
                className="h-full bg-[#9a4e1c] rounded-full transition-all duration-300"
                style={{ width: `${Math.max(5, progressPct)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Scrollable Exam Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {finished ? (
            isGraduationCelebration ? (
              /* SECTION 1 (A1), SECTION 2 (A2), OR SECTION 3 (B1) GRADUATION CELEBRATION */
              <div className="py-2 max-w-xl mx-auto space-y-5 animate-editorial-enter">
                <div
                  id={
                    isB1Graduation
                      ? "section-3-graduation-sheet"
                      : isA2Graduation
                        ? "section-2-graduation-sheet"
                        : "section-1-graduation-sheet"
                  }
                  className="print-certificate-sheet editorial-card p-6 sm:p-8 bg-[#ffffff] border-2 border-[#1b4332] text-center space-y-5"
                >
                  <div className="flex items-center justify-between border-b border-[#e6dfd0] pb-3 text-left">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-[#1b4332] text-[#fcfaf5] flex items-center justify-center font-arabic-compact font-bold">
                        ل
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#1f2421]">
                          Lisan · Pembelajaran Arab Mandiri
                        </p>
                        <p className="text-[10px] text-[#5c6660] uppercase tracking-wider">
                          {isB1Graduation
                            ? "Ringkasan Kelulusan Level B1"
                            : isA2Graduation
                              ? "Ringkasan Kelulusan Level A2"
                              : "Ringkasan Kelulusan Level A1"}
                        </p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[#eaf3ee] border border-[#1b4332] text-[11px] font-bold text-[#1b4332]">
                      Skor Ujian {scorePct}%
                    </span>
                  </div>

                  <div className="w-20 h-20 mx-auto rounded-2xl bg-[#eaf3ee] border-2 border-[#1b4332] text-[#1b4332] flex items-center justify-center">
                    <Award className="w-10 h-10" />
                  </div>

                  <div>
                    <p
                      className="font-arabic-compact text-3xl sm:text-4xl font-bold text-[#1b4332]"
                      dir="rtl"
                    >
                      {isB1Graduation
                        ? "مَبْرُوكٌ! أَتْمَمْتَ الْمُسْتَوَى الثَّالِثَ"
                        : isA2Graduation
                          ? "مَبْرُوكٌ! أَتْمَمْتَ الْمُسْتَوَى الثَّانِي"
                          : "مَبْرُوكٌ! أَتْمَمْتَ الْمُسْتَوَى الْأَوَّلَ"}
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold text-[#1f2421] mt-2">
                      {isB1Graduation
                        ? "Lulus Section 3 (Level B1)!"
                        : isA2Graduation
                          ? "Lulus Section 2 (Level A2)!"
                          : "Lulus Section 1 (Level A1)!"}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#5c6660] mt-1.5 leading-relaxed">
                      {isB1Graduation ? (
                        <>
                          Anda telah menuntaskan seluruh 42 Unit A1–B1 (Istima&apos;,
                          Qira&apos;ah Harakat Parsial &amp; Analisis Kalimat,
                          Pemilih Harakat Akhir, Esai Pendek Fusha, serta Kalam)
                          lintas Unit 29 hingga Unit 42 dengan hasil{" "}
                          <strong>
                            {correctCount}/{exam.steps.length} benar ({scorePct}
                            %)
                          </strong>
                          .
                        </>
                      ) : isA2Graduation ? (
                        <>
                          Anda telah menuntaskan seluruh 28 Unit A1–A2 (Istima&apos;,
                          Qira&apos;ah ber-Jadzr, Kitabah Imla&apos; &amp;
                          Ta&apos;bir, serta Kalam) lintas Unit 15 hingga Unit 28
                          dengan hasil{" "}
                          <strong>
                            {correctCount}/{exam.steps.length} benar ({scorePct}
                            %)
                          </strong>
                          .
                        </>
                      ) : (
                        <>
                          Anda telah menuntaskan seluruh kompetensi fondasi
                          Bahasa Arab Fusha (Istima&apos;, Qira&apos;ah,
                          Kitabah, dan Kalam) lintas Unit 1 hingga Unit 14
                          dengan hasil{" "}
                          <strong>
                            {correctCount}/{exam.steps.length} benar ({scorePct}
                            %)
                          </strong>
                          .
                        </>
                      )}
                    </p>
                  </div>

                  {/* Achievement Badge Card */}
                  <div className="p-4 rounded-2xl bg-[#f9efe6] border-[1.5px] border-[#9a4e1c] flex items-center justify-between gap-3 text-left">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-[#9a4e1c] text-[#fcfaf5] flex items-center justify-center shrink-0">
                        <Sparkles className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#9a4e1c]">
                          Lencana Kelulusan (+{exam.xpReward} XP)
                        </span>
                        <p className="text-base font-bold text-[#1f2421]">
                          Lencana {exam.badgeTitle}
                        </p>
                      </div>
                    </div>
                    <p
                      className="font-arabic-compact text-base sm:text-lg font-bold text-[#9a4e1c] text-right"
                      dir="rtl"
                    >
                      {exam.badgeArabic}
                    </p>
                  </div>

                  {/* 3 Graduation KPI Cards */}
                  <div className="grid grid-cols-3 gap-2.5 text-left">
                    <div className="p-3.5 rounded-xl bg-[#fcfaf5] border border-[#d6ccb8]">
                      <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#9a4e1c]">
                        <Star className="w-3 h-3" />
                        <span>Total XP</span>
                      </div>
                      <p className="text-xl font-bold text-[#1f2421] mt-1 tabular-nums">
                        {progress.xp}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#fcfaf5] border border-[#d6ccb8]">
                      <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#1b4332]">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>
                          {isB1Graduation
                            ? "Unit A1–B1"
                            : isA2Graduation
                              ? "Unit A1–A2"
                              : "Unit Tuntas"}
                        </span>
                      </div>
                      <p className="text-xl font-bold text-[#1b4332] mt-1 tabular-nums">
                        {displayUnitsMastered}/{displayUnitsDenominator}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#fcfaf5] border border-[#d6ccb8]">
                      <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#1b4332]">
                        <BookOpen className="w-3 h-3" />
                        <span>Kosakata</span>
                      </div>
                      <p className="text-lg sm:text-xl font-bold text-[#1f2421] mt-1 tabular-nums">
                        {displayVocabText}
                      </p>
                    </div>
                  </div>

                  {/* Next Section Unlocked Confirmation */}
                  <div className="p-4 rounded-2xl bg-[#1b4332] text-[#fcfaf5] text-left flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-[#122e22] flex items-center justify-center shrink-0">
                      <Unlock className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#f6f1e6]/80">
                        Kenaikan Level Terbuka Otomatis
                      </p>
                      <p className="text-sm font-bold">
                        {isB1Graduation
                          ? 'Section 4 (Level B2 · Kemahiran & Teks Gundul) kini berstatus "Terbuka · Siap Dimulai"!'
                          : isA2Graduation
                            ? 'Section 3 (Level B1 · Narasi) kini berstatus "Terbuka · Siap Dimulai"!'
                            : 'Section 2 (Level A2 · Harian) kini berstatus "Terbuka · Siap Dimulai"!'}
                      </p>
                    </div>
                  </div>

                  <p className="text-[11px] text-[#5c6660] pt-1">
                    Dicatat pada{" "}
                    {new Date().toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}{" "}
                    · Sistem Mastery Unlock 100% Mandiri
                  </p>
                </div>

                {/* Action Buttons (Hidden in print) */}
                <div className="no-print flex flex-col sm:flex-row gap-2.5">
                  <button
                    id={
                      isB1Graduation
                        ? "print-b1-certificate-btn"
                        : isA2Graduation
                          ? "print-a2-certificate-btn"
                          : "print-a1-certificate-btn"
                    }
                    type="button"
                    onClick={handlePrintSummary}
                    className="flex-1 btn-secondary py-3 text-sm inline-flex items-center justify-center gap-2"
                  >
                    <Printer className="w-4 h-4 text-[#1b4332]" />
                    <span>Cetak / Simpan Ringkasan</span>
                  </button>
                  {isB1Graduation && onOpenSection4 ? (
                    <button
                      id="graduation-open-section4-btn"
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenSection4();
                      }}
                      className="flex-1 btn-primary py-3 text-sm"
                    >
                      Lihat Section 4 (Level B2)
                    </button>
                  ) : isA2Graduation && onOpenSection3 ? (
                    <button
                      id="graduation-open-section3-btn"
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenSection3();
                      }}
                      className="flex-1 btn-primary py-3 text-sm"
                    >
                      Lihat Section 3 (Level B1)
                    </button>
                  ) : !isA2Graduation && !isB1Graduation && onOpenSection2 ? (
                    <button
                      id="graduation-open-section2-btn"
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenSection2();
                      }}
                      className="flex-1 btn-primary py-3 text-sm"
                    >
                      Lihat Section 2 (Level A2)
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onClose}
                      className="flex-1 btn-primary py-3 text-sm"
                    >
                      Kembali ke Jalur Belajar
                    </button>
                  )}
                </div>
              </div>
            ) : (
              /* STANDARD CHECKPOINT PASS OR FAIL SCREEN */
              <div className="py-4 max-w-lg mx-auto text-center space-y-5 animate-editorial-enter">
                <div
                  className={`w-20 h-20 mx-auto rounded-2xl border-2 flex items-center justify-center ${
                    passed
                      ? "bg-[#eaf3ee] border-[#1b4332] text-[#1b4332]"
                      : "bg-[#fdf2f1] border-[#b42318] text-[#b42318]"
                  }`}
                >
                  {passed ? (
                    <Award className="w-10 h-10" />
                  ) : (
                    <RotateCcw className="w-9 h-9" />
                  )}
                </div>

                <div>
                  <p
                    className="font-arabic-compact text-3xl font-bold text-[#1b4332]"
                    dir="rtl"
                  >
                    {passed
                      ? exam.checkpointNumber === 5
                        ? "مَبْرُوكٌ! أَتْمَمْتَ نِصْفَ الْمُسْتَوَى الثَّالِثِ"
                        : exam.checkpointNumber === 3
                          ? "مَبْرُوكٌ! أَتْمَمْتَ نِصْفَ الْمُسْتَوَى الثَّانِي"
                          : "مَبْرُوكٌ! أَتْمَمْتَ النِّصْفَ الْأَوَّلَ"
                      : "حَاوِلْ مَرَّةً أُخْرَى"}
                  </p>
                  <h2 className="text-2xl font-bold text-[#1f2421] mt-2">
                    {passed
                      ? `Lulus Checkpoint ${exam.checkpointNumber}!`
                      : `Skor Belum Mencapai ${exam.passThresholdPercent}%`}
                  </h2>
                  <p className="text-sm text-[#5c6660] mt-1">
                    Skor akhir Anda: <strong>{scorePct}%</strong> ({correctCount}
                    /{exam.steps.length} benar). Syarat kelulusan minimal{" "}
                    {exam.passThresholdPercent}%.
                  </p>
                </div>

                {passed && (
                  <div className="space-y-3 text-left">
                    <div className="p-4 rounded-2xl bg-[#f9efe6] border-[1.5px] border-[#9a4e1c] flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-xl bg-[#9a4e1c] text-[#fcfaf5] flex items-center justify-center shrink-0">
                        <Flag className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#9a4e1c]">
                          Lencana Baru Diraih (+{exam.xpReward} XP)
                        </span>
                        <p className="text-base font-bold text-[#1f2421]">
                          {exam.badgeTitle}
                        </p>
                        <p
                          className="font-arabic-compact text-sm font-bold text-[#9a4e1c]"
                          dir="rtl"
                        >
                          {exam.badgeArabic}
                        </p>
                      </div>
                    </div>

                    {unlockedUnitMeta && (
                      <div className="p-4 rounded-2xl bg-[#1b4332] text-[#fcfaf5] flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-[#122e22] flex items-center justify-center shrink-0">
                          <Unlock className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#f6f1e6]/80">
                            Akses Paruh Kedua Terbuka
                          </p>
                          <p className="text-sm font-bold">
                            Unit {unlockedUnitMeta.unitNumber} (
                            {unlockedUnitMeta.arabicTitle} —{" "}
                            {unlockedUnitMeta.indonesianTitle}) kini terbuka di
                            Jalur Belajar!
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  {!passed && (
                    <button
                      type="button"
                      onClick={handleRestart}
                      className="flex-1 btn-terracotta py-3 text-sm inline-flex items-center justify-center gap-2"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Ulangi Checkpoint {exam.checkpointNumber}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 btn-primary py-3 text-sm"
                  >
                    Kembali ke Peta Jalur Belajar
                  </button>
                </div>
              </div>
            )
          ) : (
            currentStep && (
              <div
                key={currentStep.id}
                className="space-y-5 animate-editorial-enter"
              >
                {/* Multiple Choice */}
                {currentStep.kind === "multiple_choice" && (
                  <>
                    <div>
                      {currentStep.badge && (
                        <span className="inline-block px-2.5 py-1 rounded-lg bg-[#f9efe6] border border-[#dfbfa6] text-xs font-bold text-[#9a4e1c]">
                          {currentStep.badge}
                        </span>
                      )}
                      <h2 className="text-lg sm:text-xl font-bold text-[#1f2421] mt-2">
                        {currentStep.prompt}
                      </h2>
                    </div>

                    {(currentStep.arabicPrompt ||
                      currentStep.showAudioControls) && (
                      <div className="editorial-card p-5 flex flex-col items-center gap-3.5 text-center">
                        {currentStep.arabicPrompt && (
                          <p
                            className="font-arabic text-2xl sm:text-3xl font-bold text-[#1b4332]"
                            dir="rtl"
                          >
                            {currentStep.arabicPrompt}
                          </p>
                        )}
                        {currentStep.showAudioControls &&
                          currentStep.audioText && (
                            <div className="flex flex-wrap justify-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  playArabicAudio({
                                    text: currentStep.audioText!,
                                    slow: false,
                                    muted: progress.audioMuted,
                                  })
                                }
                                className="btn-primary px-4 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5"
                              >
                                <Volume2 className="w-4 h-4" />
                                <span>Normal (1x)</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  playArabicAudio({
                                    text: currentStep.audioText!,
                                    slow: true,
                                    muted: progress.audioMuted,
                                  })
                                }
                                className="btn-secondary px-3.5 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5"
                              >
                                <Turtle className="w-4 h-4 text-[#1b4332]" />
                                <span>Lambat (0.75x)</span>
                              </button>
                            </div>
                          )}
                      </div>
                    )}

                    <div className="grid sm:grid-cols-2 gap-2.5">
                      {currentStep.options.map((opt, idx) => {
                        const sel = selectedOptionId === opt.id;
                        let st: "correct" | "wrong" | undefined;
                        if (feedback.status !== "idle") {
                          if (opt.id === currentStep.correctOptionId)
                            st = "correct";
                          else if (sel) st = "wrong";
                        }
                        return (
                          <button
                            key={opt.id}
                            id={`cp-opt-${opt.id}`}
                            type="button"
                            disabled={feedback.status !== "idle"}
                            data-selected={sel ? "true" : "false"}
                            data-state={st}
                            onClick={() => {
                              playTapSound(progress.audioMuted);
                              setSelectedOptionId(opt.id);
                            }}
                            className="choice-tile p-3.5 text-left flex items-center gap-3"
                          >
                            <span className="w-6 h-6 rounded-lg bg-[#f6f1e6] border border-[#d6ccb8] text-xs font-bold text-[#5c6660] flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <div className="flex-1 min-w-0">
                              {opt.arabic ? (
                                <p
                                  className="font-arabic-compact text-xl font-bold text-[#1f2421] text-right"
                                  dir="rtl"
                                >
                                  {opt.arabic}
                                </p>
                              ) : (
                                <p className="text-sm font-semibold text-[#1f2421]">
                                  {opt.label}
                                </p>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {/* Harakat Selector (Final Harakat / I'rab Selection — B1 → B2) */}
                {currentStep.kind === "harakat-selector" && (
                  <HarakatSelector
                    step={currentStep}
                    selectedOptionId={selectedOptionId}
                    checkedState={feedback.status}
                    audioMuted={progress.audioMuted}
                    idPrefix="cp-harakat"
                    onSelectOption={setSelectedOptionId}
                  />
                )}

                {/* Letter Joining */}
                {currentStep.kind === "letter_joining" && (
                  <>
                    <div>
                      <span className="inline-block px-2.5 py-1 rounded-lg bg-[#f9efe6] border border-[#dfbfa6] text-xs font-bold text-[#9a4e1c]">
                        Kitabah · Sambung Huruf
                      </span>
                      <h2 className="text-lg sm:text-xl font-bold text-[#1f2421] mt-2">
                        {currentStep.prompt}
                      </h2>
                    </div>

                    <div
                      className="editorial-card p-5 flex items-center justify-center flex-wrap gap-2"
                      dir="rtl"
                    >
                      {currentStep.isolatedLetters.map((letter, idx) => (
                        <React.Fragment key={`${letter}-${idx}`}>
                          <span className="w-14 h-14 rounded-2xl bg-[#f6f1e6] border-[1.5px] border-[#d6ccb8] font-arabic-compact text-3xl font-bold text-[#1b4332] flex items-center justify-center">
                            {letter}
                          </span>
                          {idx < currentStep.isolatedLetters.length - 1 && (
                            <span className="text-base font-bold text-[#9a4e1c]">
                              +
                            </span>
                          )}
                        </React.Fragment>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-2.5" dir="rtl">
                      {currentStep.options.map((opt) => {
                        const sel = selectedOptionId === opt.id;
                        let st: "correct" | "wrong" | undefined;
                        if (feedback.status !== "idle") {
                          if (opt.isCorrect) st = "correct";
                          else if (sel) st = "wrong";
                        }
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={feedback.status !== "idle"}
                            data-selected={sel ? "true" : "false"}
                            data-state={st}
                            onClick={() => {
                              playTapSound(progress.audioMuted);
                              setSelectedOptionId(opt.id);
                            }}
                            className="choice-tile py-4 px-3 text-center"
                          >
                            <span className="font-arabic-compact text-3xl font-bold text-[#1f2421]">
                              {opt.arabic}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {/* Typing Imla' with ArabicKeyboard */}
                {(currentStep.kind === "typing-imla" ||
                  currentStep.kind === "arabic_keyboard") && (
                  <>
                    <div>
                      {currentStep.badge && (
                        <span className="inline-block px-2.5 py-1 rounded-lg bg-[#f9efe6] border border-[#dfbfa6] text-xs font-bold text-[#9a4e1c]">
                          {currentStep.badge}
                        </span>
                      )}
                      <h2 className="text-lg sm:text-xl font-bold text-[#1f2421] mt-2">
                        {currentStep.prompt}
                      </h2>
                    </div>
                    <ArabicKeyboard
                      inputId="checkpoint-imla-input"
                      value={keyboardInput}
                      onChange={setKeyboardInput}
                      audioText={currentStep.audioText}
                      hideHints={currentStep.hideHints}
                      strictSpelling={currentStep.strictSpelling}
                      audioMuted={progress.audioMuted}
                      disabled={feedback.status !== "idle"}
                    />
                  </>
                )}

                {/* Ta'bir Editor (e.g., Checkpoint 4 A2 & Checkpoint 5 B1) */}
                {currentStep.kind === "tabir_editor" && (
                  <TabirEditor
                    topicArabic={currentStep.topicArabic}
                    prompt={currentStep.prompt}
                    guidelines={currentStep.guidelines}
                    badge={currentStep.badge}
                    minWords={currentStep.minWords}
                    minSentences={currentStep.minSentences}
                    promptHints={currentStep.promptHints}
                    targetKeywords={currentStep.targetKeywords}
                    grammarChecklist={currentStep.grammarChecklist}
                    sampleReference={currentStep.sampleReference}
                    level={currentStep.level ?? "A2"}
                    audioMuted={progress.audioMuted}
                    onReviewed={(score, ok) => {
                      setTabirReviewed(score > 0);
                      setTabirScore(score);
                      setTabirPassed(ok);
                    }}
                  />
                )}

                {/* Word Bank RTL */}
                {currentStep.kind === "word_bank" && (
                  <>
                    <div>
                      {currentStep.badge && (
                        <span className="inline-block px-2.5 py-1 rounded-lg bg-[#f9efe6] border border-[#dfbfa6] text-xs font-bold text-[#9a4e1c]">
                          {currentStep.badge}
                        </span>
                      )}
                      <h2 className="text-lg sm:text-xl font-bold text-[#1f2421] mt-2">
                        {currentStep.prompt}
                      </h2>
                    </div>
                    <div className="editorial-card p-4">
                      <p className="text-base font-bold text-[#1f2421]">
                        &ldquo;{currentStep.sourceSentence}&rdquo;
                      </p>
                    </div>
                    <div
                      dir="rtl"
                      className="min-h-[72px] p-3 rounded-2xl bg-[#ffffff] border-[1.5px] border-dashed border-[#bfb299] flex flex-wrap items-center gap-2"
                    >
                      {selectedWordIndices.length === 0 ? (
                        <span className="text-xs text-[#7c857f] mx-auto">
                          Susun blok kata Arab dari kanan ke kiri...
                        </span>
                      ) : (
                        selectedWordIndices.map((poolIdx, orderIdx) => (
                          <button
                            key={`cp-placed-${orderIdx}-${poolIdx}`}
                            type="button"
                            disabled={feedback.status !== "idle"}
                            onClick={() =>
                              setSelectedWordIndices((prev) =>
                                prev.filter((_, i) => i !== orderIdx)
                              )
                            }
                            className="choice-tile px-3.5 py-1.5 font-arabic-compact text-xl font-bold text-[#1b4332] bg-[#eaf3ee] border-[#1b4332]"
                          >
                            {wordBankPool[poolIdx]}
                          </button>
                        ))
                      )}
                    </div>
                    <div
                      className="p-3.5 rounded-2xl bg-[#f6f1e6] border border-[#d6ccb8] flex flex-wrap justify-center gap-2"
                      dir="rtl"
                    >
                      {wordBankPool.map((tok, poolIdx) => {
                        const used = selectedWordIndices.includes(poolIdx);
                        return (
                          <button
                            key={`cp-bank-${poolIdx}`}
                            type="button"
                            disabled={used || feedback.status !== "idle"}
                            onClick={() => {
                              playTapSound(progress.audioMuted);
                              setSelectedWordIndices((prev) => [
                                ...prev,
                                poolIdx,
                              ]);
                            }}
                            className={`choice-tile px-3.5 py-1.5 font-arabic-compact text-xl font-bold ${
                              used
                                ? "opacity-25 cursor-default"
                                : "text-[#1f2421]"
                            }`}
                          >
                            {tok}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {/* Voice Shadowing */}
                {currentStep.kind === "voice_shadowing" && (
                  <VoiceShadowingView
                    step={currentStep}
                    audioMuted={progress.audioMuted}
                    onSpeechEvaluated={(ok, skipped) => {
                      setSpeechPassed(ok);
                      setSpeechSkipped(Boolean(skipped));
                    }}
                  />
                )}
              </div>
            )
          )}
        </div>

        {/* Sticky Modal Footer Action / Feedback */}
        {!finished && (
          <div className="no-print shrink-0">
            {feedback.status === "idle" ? (
              <div className="px-4 sm:px-6 py-4 bg-[#f6f1e6] border-t-[1.5px] border-[#d6ccb8] flex items-center justify-between gap-3">
                <p className="text-xs text-[#5c6660] hidden sm:block">
                  Ujian 4 Maharah · Skor lulus ≥ {exam.passThresholdPercent}%
                </p>
                <button
                  id="checkpoint-check-btn"
                  type="button"
                  disabled={!canCheck}
                  onClick={handleCheck}
                  className="w-full sm:w-auto sm:min-w-[160px] btn-terracotta px-7 py-3 text-sm uppercase tracking-wider"
                >
                  Periksa
                </button>
              </div>
            ) : (
              <div
                className={`px-4 sm:px-6 py-4 border-t-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  feedback.status === "correct"
                    ? "bg-[#eaf3ee] border-[#1b4332]"
                    : "bg-[#fdf2f1] border-[#b42318]"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {feedback.status === "correct" ? (
                    <CheckCircle2 className="w-6 h-6 text-[#1b4332] shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-6 h-6 text-[#b42318] shrink-0 mt-0.5" />
                  )}
                  <div className="text-xs sm:text-sm space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p
                        className={`font-bold ${
                          feedback.status === "correct"
                            ? "text-[#122e22]"
                            : "text-[#b42318]"
                        }`}
                      >
                        {feedback.status === "correct"
                          ? "Mumtaz! Jawaban Tepat"
                          : "Kurang Tepat"}
                      </p>
                      {feedback.status === "wrong" && feedback.spellingBadge && (
                        <span
                          id="cp-spelling-detector-badge"
                          className="px-2 py-0.5 rounded-full bg-[#ffffff] border border-[#eab7b2] text-[10px] font-bold text-[#9a4e1c]"
                        >
                          {feedback.spellingBadge}
                        </span>
                      )}
                    </div>
                    {feedback.status === "wrong" && feedback.correctDisplay && (
                      <p className="text-[#1f2421]">
                        Jawaban benar:{" "}
                        <strong
                          className={
                            feedback.isArabic
                              ? "font-arabic-compact text-lg text-[#1b4332]"
                              : "text-[#1b4332]"
                          }
                          dir={feedback.isArabic ? "rtl" : "ltr"}
                        >
                          {feedback.correctDisplay}
                        </strong>
                      </p>
                    )}
                    <p className="text-[#1f2421]/90">{feedback.note}</p>
                  </div>
                </div>
                <button
                  id="checkpoint-next-btn"
                  type="button"
                  onClick={handleNext}
                  className={`w-full sm:w-auto sm:min-w-[150px] px-6 py-3 text-sm uppercase tracking-wider shrink-0 ${
                    feedback.status === "correct" ? "btn-primary" : "btn-danger"
                  }`}
                >
                  {stepIdx + 1 < exam.steps.length
                    ? "Lanjutkan"
                    : "Lihat Hasil"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/** Backwards-compatible export alias */
export const Checkpoint1Modal = CheckpointExamModal;
