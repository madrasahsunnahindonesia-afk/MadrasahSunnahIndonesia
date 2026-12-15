"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  X,
  Heart,
  Volume2,
  VolumeX,
  Turtle,
  CheckCircle2,
  XCircle,
  Award,
  RotateCcw,
  ArrowRight,
  Unlock,
  Flag,
} from "lucide-react";
import {
  LessonStep,
  MultipleChoiceStep,
  UnitContent,
  UnitNodeDefinition,
} from "@/types/curriculum";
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
import { VideoDialogView } from "@/components/lesson/VideoDialogView";
import { GrammarGuidebookView } from "@/components/lesson/GrammarGuidebookView";
import { LetterTracingCanvas } from "@/components/lesson/LetterTracingCanvas";
import { ArabicKeyboard } from "@/components/lesson/ArabicKeyboard";
import { TabirEditor } from "@/components/lesson/TabirEditor";
import { HarakatSelector } from "@/components/lesson/HarakatSelector";
import { InteractiveStoryView } from "@/components/lesson/InteractiveStoryView";
import { VoiceShadowingView } from "@/components/lesson/VoiceShadowingView";

const ALL_CURRICULUM_UNITS = [
  ...SECTION_1_UNITS,
  ...SECTION_2_UNITS,
  ...SECTION_3_UNITS,
];

function getSpellingErrorLabel(
  category?: ArabicSpellingErrorCategory
): string | undefined {
  switch (category) {
    case "alif_fariqah":
      return "Detektor Ejaan: Alif Fariqah (وا)";
    case "nun_afal_khamsah":
      return "Detektor Ejaan: Al-Af'al al-Khamsah (Buang ن)";
    case "hamzah":
      return "Detektor Ejaan: Hamzah (أ / إ / آ / ا)";
    case "ta_marbuthah":
      return "Detektor Ejaan: Ta' Marbuthah (ة) vs Maftuhah (ت)";
    case "madd":
      return "Detektor Ejaan: Huruf Mad (ا / و / ي)";
    default:
      return undefined;
  }
}

interface LessonEngineProps {
  unit: UnitContent;
  node: UnitNodeDefinition;
}

type FeedbackState = {
  status: "idle" | "correct" | "wrong";
  xpGain: number;
  grammarNote: string;
  spellingBadge?: string;
  correctAnswerDisplay?: string;
  correctAnswerIsArabic?: boolean;
};

/** Deterministic Fisher-Yates shuffle based on string seed (safe for SSR/hydration) */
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

export function LessonEngine({ unit, node }: LessonEngineProps) {
  const router = useRouter();
  const {
    progress,
    hydrated,
    completeNode,
    recordMistake,
    markWeakWordMastered,
    deductHeart,
    refillHearts,
    toggleAudioMute,
  } = useProgress();

  // Build steps dynamically: for Node 7 (spiral_unit_test), prepend up to 2 active Weak Words!
  const { activeSteps, weakWordStepMap } = useMemo(() => {
    const map: Record<string, string> = {};
    if (node.type !== "spiral_unit_test") {
      return { activeSteps: node.steps, weakWordStepMap: map };
    }

    const activeWeak = progress.weakWords
      .filter((w) => !w.masteredInReview)
      .slice(0, 2);

    const spiralSteps: MultipleChoiceStep[] = activeWeak.map((w, idx) => {
      const stepId = `spiral-weak-${w.id}`;
      map[stepId] = w.id;
      const rawOptions = [
        { id: "correct", label: w.meaning },
        ...w.distractorMeanings.slice(0, 3).map((d, di) => ({
          id: `d-${di}`,
          label: d,
        })),
      ];
      return {
        kind: "multiple_choice",
        id: stepId,
        maharah: "istima",
        badge: `Muraja'ah Spiral ${idx + 1}/${activeWeak.length} · Kata Lemah Anda`,
        prompt:
          "Ulangi kata yang pernah keliru sebelumnya — pilih arti yang tepat:",
        arabicPrompt: w.arabic,
        audioText: w.arabic,
        showAudioControls: true,
        options: deterministicShuffle(rawOptions, stepId),
        correctOptionId: "correct",
        grammarNote: w.grammarNote,
        weakWordRef: w,
      };
    });

    return {
      activeSteps: [...spiralSteps, ...node.steps],
      weakWordStepMap: map,
    };
    // Lock step list once hydrated so answering a weak word doesn't shift indices mid-session
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [node.id, hydrated]);

  const [stepIndex, setStepIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [selectedWordIndices, setSelectedWordIndices] = useState<number[]>([]);
  const [tracingReady, setTracingReady] = useState(false);
  const [keyboardInput, setKeyboardInput] = useState("");
  const [tabirReady, setTabirReady] = useState(false);
  const [speechPassed, setSpeechPassed] = useState(false);
  const [speechSkipped, setSpeechSkipped] = useState(false);

  const [feedback, setFeedback] = useState<FeedbackState>({
    status: "idle",
    xpGain: 0,
    grammarNote: "",
  });

  const [scoredTotal, setScoredTotal] = useState(0);
  const [scoredCorrect, setScoredCorrect] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [testPassed, setTestPassed] = useState(true);

  const currentStep: LessonStep | undefined = activeSteps[stepIndex];

  const resetPerStepState = () => {
    stopArabicAudio();
    setSelectedOptionId(null);
    setSelectedWordIndices([]);
    setTracingReady(false);
    setKeyboardInput("");
    setTabirReady(false);
    setSpeechPassed(false);
    setSpeechSkipped(false);
    setFeedback({ status: "idle", xpGain: 0, grammarNote: "" });
  };

  useEffect(() => {
    return () => stopArabicAudio();
  }, []);

  // Shuffled word bank tokens for current word_bank step
  const wordBankPool = useMemo(() => {
    if (!currentStep || currentStep.kind !== "word_bank") return [];
    const combined = [
      ...currentStep.correctTokens,
      ...currentStep.distractorTokens,
    ];
    return deterministicShuffle(combined, currentStep.id);
  }, [currentStep]);

  const isInfoOnlyStep =
    currentStep?.kind === "video_dialog" ||
    currentStep?.kind === "grammar_guidebook";

  const canPressCheck = useMemo(() => {
    if (!currentStep) return false;
    switch (currentStep.kind) {
      case "video_dialog":
      case "grammar_guidebook":
        return true;
      case "multiple_choice":
      case "letter_joining":
      case "harakat-selector":
      case "interactive_story":
        return Boolean(selectedOptionId);
      case "word_bank":
        return selectedWordIndices.length > 0;
      case "letter_tracing":
        return tracingReady;
      case "typing-imla":
      case "arabic_keyboard":
        return keyboardInput.trim().length > 0;
      case "tabir_editor":
        return tabirReady;
      case "voice_shadowing":
        return speechPassed;
    }
  }, [
    currentStep,
    selectedOptionId,
    selectedWordIndices,
    tracingReady,
    keyboardInput,
    tabirReady,
    speechPassed,
  ]);

  const handleCheck = () => {
    if (!currentStep || feedback.status !== "idle") return;

    if (isInfoOnlyStep) {
      handleContinue();
      return;
    }

    let isCorrect = false;
    let grammarNote = "";
    let spellingBadge: string | undefined;
    let correctAnswerDisplay: string | undefined;
    let correctAnswerIsArabic = false;
    let xpGain = 10;

    switch (currentStep.kind) {
      case "multiple_choice": {
        isCorrect = selectedOptionId === currentStep.correctOptionId;
        grammarNote = currentStep.grammarNote;
        const rightOpt = currentStep.options.find(
          (o) => o.id === currentStep.correctOptionId
        );
        correctAnswerDisplay = rightOpt?.arabic
          ? `${rightOpt.arabic} — ${rightOpt.label}`
          : rightOpt?.label;
        correctAnswerIsArabic = Boolean(rightOpt?.arabic);

        if (!isCorrect && currentStep.weakWordRef) {
          recordMistake(currentStep.weakWordRef);
        }
        if (isCorrect && weakWordStepMap[currentStep.id]) {
          markWeakWordMastered(weakWordStepMap[currentStep.id]);
        }
        break;
      }

      case "harakat-selector": {
        isCorrect = selectedOptionId === currentStep.correctOptionId;
        grammarNote = currentStep.grammarNote;
        const rightOpt = currentStep.options.find(
          (o) => o.id === currentStep.correctOptionId
        );
        correctAnswerDisplay = rightOpt
          ? `${rightOpt.resultingWord} (${rightOpt.label})`
          : undefined;
        correctAnswerIsArabic = true;
        xpGain = 15;
        if (!isCorrect && currentStep.weakWordRef) {
          recordMistake(currentStep.weakWordRef);
        }
        break;
      }

      case "word_bank": {
        const chosen = selectedWordIndices.map((i) => wordBankPool[i]);
        isCorrect =
          chosen.length === currentStep.correctTokens.length &&
          chosen.every((tok, idx) => tok === currentStep.correctTokens[idx]);
        grammarNote = currentStep.grammarNote;
        correctAnswerDisplay = currentStep.correctTokens.join(" ");
        correctAnswerIsArabic = true;
        xpGain = 15;
        if (!isCorrect && currentStep.weakWordRef) {
          recordMistake(currentStep.weakWordRef);
        }
        break;
      }

      case "letter_tracing": {
        isCorrect = tracingReady;
        grammarNote = currentStep.grammarNote;
        xpGain = 10;
        break;
      }

      case "letter_joining": {
        const rightOpt = currentStep.options.find((o) => o.isCorrect);
        isCorrect = selectedOptionId === rightOpt?.id;
        grammarNote = currentStep.grammarNote;
        correctAnswerDisplay = currentStep.targetWord;
        correctAnswerIsArabic = true;
        xpGain = 15;
        if (!isCorrect && currentStep.weakWordRef) {
          recordMistake(currentStep.weakWordRef);
        }
        break;
      }

      case "typing-imla":
      case "arabic_keyboard": {
        const evalResult = evaluateArabicImla({
          input: keyboardInput,
          expectedArabic: currentStep.expectedArabic,
          acceptableAnswers: currentStep.acceptableAnswers,
          strictSpelling: currentStep.strictSpelling,
          grammarNote: currentStep.grammarNote,
        });
        isCorrect = evalResult.isCorrect;
        grammarNote = evalResult.feedbackNote;
        spellingBadge = getSpellingErrorLabel(evalResult.errorCategory);
        correctAnswerDisplay = currentStep.expectedArabic;
        correctAnswerIsArabic = true;
        xpGain = 15;
        if (!isCorrect && currentStep.weakWordRef) {
          recordMistake(currentStep.weakWordRef);
        }
        break;
      }

      case "tabir_editor": {
        isCorrect = tabirReady;
        grammarNote = currentStep.grammarNote;
        xpGain = 20;
        break;
      }

      case "interactive_story": {
        isCorrect =
          selectedOptionId === currentStep.comprehensionQuestion.correctOptionId;
        grammarNote = currentStep.comprehensionQuestion.grammarNote;
        const rightOpt = currentStep.comprehensionQuestion.options.find(
          (o) => o.id === currentStep.comprehensionQuestion.correctOptionId
        );
        correctAnswerDisplay = rightOpt?.label;
        xpGain = 15;
        break;
      }

      case "voice_shadowing": {
        isCorrect = speechPassed;
        grammarNote = speechSkipped
          ? `Mode senyap digunakan. Catatan pelafalan: ${currentStep.grammarNote}`
          : currentStep.grammarNote;
        xpGain = speechSkipped ? 5 : 15;
        break;
      }
    }

    setScoredTotal((t) => t + 1);

    if (isCorrect) {
      setScoredCorrect((c) => c + 1);
      setSessionXp((x) => x + xpGain);
      playCorrectSound(progress.audioMuted);
      setFeedback({
        status: "correct",
        xpGain,
        grammarNote,
      });
    } else {
      deductHeart();
      playWrongSound(progress.audioMuted);
      setFeedback({
        status: "wrong",
        xpGain: 0,
        grammarNote,
        spellingBadge,
        correctAnswerDisplay,
        correctAnswerIsArabic,
      });
    }
  };

  // Next unit metadata when passing Unit Test:
  // Unit 1..6 -> Unit 2..7; Unit 7 -> CP1; Unit 8..13 -> Unit 9..14; Unit 14 -> CP2;
  // Unit 15..20 -> Unit 16..21; Unit 21 -> CP3; Unit 22..27 -> Unit 23..28; Unit 28 -> CP4;
  // Unit 29..34 -> Unit 30..35; Unit 35 -> CP5; Unit 36..41 -> Unit 37..42; Unit 42 -> CP6.
  const isCheckpointGateUnit =
    unit.unitNumber === 7 ||
    unit.unitNumber === 14 ||
    unit.unitNumber === 21 ||
    unit.unitNumber === 28 ||
    unit.unitNumber === 35 ||
    unit.unitNumber === 42;
  const nextUnitMeta =
    unit.unitNumber >= 1 && unit.unitNumber <= 41 && !isCheckpointGateUnit
      ? ALL_CURRICULUM_UNITS.find((u) => u.unitNumber === unit.unitNumber + 1) ??
        null
      : null;

  const handleContinue = () => {
    stopArabicAudio();
    if (stepIndex + 1 < activeSteps.length) {
      resetPerStepState();
      setStepIndex((i) => i + 1);
      return;
    }

    // Finish session
    const finalTotal = Math.max(1, scoredTotal);
    const finalAccuracy = Math.round((scoredCorrect / finalTotal) * 100);
    const threshold = node.passThresholdPercent ?? 0;
    const passed = finalAccuracy >= threshold;

    setTestPassed(passed);
    setCompleted(true);

    if (passed) {
      playCompleteSound(progress.audioMuted);
      const totalAwardedXp = Math.max(node.xpReward, sessionXp);
      const unlockNextUnitId =
        node.type === "spiral_unit_test" && nextUnitMeta
          ? nextUnitMeta.id
          : undefined;

      completeNode({
        unitId: unit.unitId,
        nodeId: node.id,
        xpEarned: totalAwardedXp,
        scorePercent: finalAccuracy,
        unlockNextUnitId,
      });
    } else {
      playWrongSound(progress.audioMuted);
    }
  };

  const handleRetrySession = () => {
    resetPerStepState();
    setStepIndex(0);
    setScoredTotal(0);
    setScoredCorrect(0);
    setSessionXp(0);
    setCompleted(false);
    setTestPassed(true);
    if (progress.hearts === 0) {
      refillHearts();
    }
  };

  const progressPercent = completed
    ? 100
    : Math.round(
        ((stepIndex + (feedback.status !== "idle" ? 1 : 0)) /
          Math.max(1, activeSteps.length)) *
          100
      );

  // Out of Hearts Guard Screen
  if (!completed && !progress.adminPreviewMode && progress.hearts <= 0) {
    return (
      <div className="min-h-screen bg-[#fcfaf5] flex items-center justify-center p-5">
        <div className="w-full max-w-md editorial-card p-7 text-center space-y-4 animate-editorial-enter">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#fdf2f1] border border-[#eab7b2] flex items-center justify-center">
            <Heart className="w-8 h-8 text-[#b42318]" />
          </div>
          <h1 className="text-xl font-bold text-[#1f2421]">
            Nyawa Latihan Habis
          </h1>
          <p className="text-sm text-[#5c6660] leading-relaxed">
            Jangan khawatir — belajar mandiri berarti Anda bebas mengulang kapan
            saja. Pulihkan 5 nyawa Anda atau ulangi kata lemah di menu
            Muraja&apos;ah.
          </p>
          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={refillHearts}
              className="w-full btn-primary py-3 text-sm"
            >
              Pulihkan 5 Nyawa &amp; Lanjut
            </button>
            <Link
              href="/murajaah"
              className="w-full btn-secondary py-2.5 text-sm block text-center"
            >
              Buka Muraja&apos;ah Kata Lemah
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Session Complete Summary Screen
  if (completed) {
    const finalAccuracy =
      scoredTotal > 0 ? Math.round((scoredCorrect / scoredTotal) * 100) : 100;
    const totalAwardedXp = testPassed
      ? Math.max(node.xpReward, sessionXp)
      : 0;
    const isUnitTest = node.type === "spiral_unit_test";
    const unlocksCheckpoint1 = isUnitTest && unit.unitNumber === 7;
    const unlocksCheckpoint2 = isUnitTest && unit.unitNumber === 14;
    const unlocksCheckpoint3 = isUnitTest && unit.unitNumber === 21;
    const unlocksCheckpoint4 = isUnitTest && unit.unitNumber === 28;
    const unlocksCheckpoint5 = isUnitTest && unit.unitNumber === 35;
    const unlocksCheckpoint6 = isUnitTest && unit.unitNumber === 42;

    return (
      <div className="min-h-screen bg-[#fcfaf5] flex items-center justify-center p-5">
        <div className="w-full max-w-lg editorial-card p-6 sm:p-8 text-center space-y-6 animate-editorial-enter">
          <div
            className={`w-20 h-20 mx-auto rounded-2xl border-2 flex items-center justify-center ${
              testPassed
                ? "bg-[#eaf3ee] border-[#1b4332] text-[#1b4332]"
                : "bg-[#fdf2f1] border-[#b42318] text-[#b42318]"
            }`}
          >
            {testPassed ? (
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
              {testPassed ? "مُمْتَازٌ جِدًّا!" : "حَاوِلْ مَرَّةً أُخْرَى"}
            </p>
            <h1 className="text-2xl font-bold text-[#1f2421] mt-2">
              {testPassed
                ? isUnitTest
                  ? `Lulus Ujian Unit ${unit.unitNumber}!`
                  : `Unit ${unit.unitNumber} · Node ${node.nodeNumber} Selesai!`
                : "Belum Mencapai Skor 80%"}
            </h1>
            <p className="text-sm text-[#5c6660] mt-1.5">
              {testPassed
                ? node.title
                : `Anda memperoleh ${finalAccuracy}%. Capai minimal 80% untuk menuntaskan Unit ${unit.unitNumber} dan membuka tahap berikutnya.`}
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-xl bg-[#f9efe6] border border-[#dfbfa6]">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#9a4e1c]">
                Poin XP Diperoleh
              </p>
              <p className="text-2xl font-bold text-[#9a4e1c] mt-1">
                +{totalAwardedXp} XP
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#eaf3ee] border border-[#a8c9b8]">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#1b4332]">
                Akurasi Sesi
              </p>
              <p className="text-2xl font-bold text-[#1b4332] mt-1">
                {finalAccuracy}%
              </p>
            </div>
          </div>

          {/* Mastery Unlock Banner */}
          {testPassed && isUnitTest && nextUnitMeta && (
            <div className="p-4 rounded-xl bg-[#1b4332] text-[#fcfaf5] text-left flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#122e22] flex items-center justify-center shrink-0">
                <Unlock className="w-5 h-5 text-[#f6f1e6]" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#f6f1e6]/80">
                  Mastery Unlock Berhasil
                </p>
                <p className="text-sm font-bold mt-0.5">
                  Unit {nextUnitMeta.unitNumber} ({nextUnitMeta.arabicTitle} —{" "}
                  {nextUnitMeta.indonesianTitle}) kini terbuka!
                </p>
              </div>
            </div>
          )}

          {testPassed && unlocksCheckpoint1 && (
            <div className="p-4 rounded-xl bg-[#9a4e1c] text-[#fcfaf5] text-left flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#723813] flex items-center justify-center shrink-0">
                <Flag className="w-5 h-5 text-[#fcfaf5]" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#f9efe6]">
                  Paruh Pertama Section 1 Tuntas!
                </p>
                <p className="text-sm font-bold mt-0.5">
                  Checkpoint 1 (Ujian Paruh Section 1 · 10 Soal 4 Maharah) kini
                  terbuka di Peta Jalur Belajar!
                </p>
              </div>
            </div>
          )}

          {testPassed && unlocksCheckpoint2 && (
            <div className="p-4 rounded-xl bg-[#9a4e1c] text-[#fcfaf5] text-left flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#723813] flex items-center justify-center shrink-0">
                <Flag className="w-5 h-5 text-[#fcfaf5]" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#f9efe6]">
                  Seluruh 14 Unit Section 1 (A1) Tuntas!
                </p>
                <p className="text-sm font-bold mt-0.5">
                  Checkpoint 2 (Ujian Kenaikan ke Section 2 · 12 Soal 4 Maharah)
                  kini terbuka di Peta Jalur Belajar!
                </p>
              </div>
            </div>
          )}

          {testPassed && unlocksCheckpoint3 && (
            <div className="p-4 rounded-xl bg-[#9a4e1c] text-[#fcfaf5] text-left flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#723813] flex items-center justify-center shrink-0">
                <Flag className="w-5 h-5 text-[#fcfaf5]" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#f9efe6]">
                  Paruh Pertama Section 2 (A2) Tuntas!
                </p>
                <p className="text-sm font-bold mt-0.5">
                  Checkpoint 3 (Ujian Paruh Section 2 · 10 Soal 4 Maharah) kini
                  terbuka di Peta Jalur Belajar!
                </p>
              </div>
            </div>
          )}

          {testPassed && unlocksCheckpoint4 && (
            <div className="p-4 rounded-xl bg-[#9a4e1c] text-[#fcfaf5] text-left flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#723813] flex items-center justify-center shrink-0">
                <Flag className="w-5 h-5 text-[#fcfaf5]" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#f9efe6]">
                  Seluruh 14 Unit Section 2 (A2) Tuntas!
                </p>
                <p className="text-sm font-bold mt-0.5">
                  Checkpoint 4 (Ujian Kenaikan ke Section 3 Level B1 · 12 Soal +
                  Ta&apos;bir) kini terbuka di Peta Jalur Belajar!
                </p>
              </div>
            </div>
          )}

          {testPassed && unlocksCheckpoint5 && (
            <div className="p-4 rounded-xl bg-[#9a4e1c] text-[#fcfaf5] text-left flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#723813] flex items-center justify-center shrink-0">
                <Flag className="w-5 h-5 text-[#fcfaf5]" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#f9efe6]">
                  Paruh Pertama Section 3 (B1) Tuntas!
                </p>
                <p className="text-sm font-bold mt-0.5">
                  Checkpoint 5 (Ujian Paruh Section 3 · 10 Soal + Paragraf Mini)
                  kini terbuka di Peta Jalur Belajar!
                </p>
              </div>
            </div>
          )}

          {testPassed && unlocksCheckpoint6 && (
            <div className="p-4 rounded-xl bg-[#9a4e1c] text-[#fcfaf5] text-left flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#723813] flex items-center justify-center shrink-0">
                <Flag className="w-5 h-5 text-[#fcfaf5]" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#f9efe6]">
                  Seluruh 14 Unit Section 3 (B1) Tuntas!
                </p>
                <p className="text-sm font-bold mt-0.5">
                  Checkpoint 6 (Ujian Kenaikan ke Section 4 Level B2 · 12 Soal +
                  Harakat Selector &amp; Esai Pendek) kini terbuka di Peta Jalur
                  Belajar!
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            {!testPassed && (
              <button
                type="button"
                onClick={handleRetrySession}
                className="flex-1 btn-terracotta py-3 text-sm inline-flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Ulangi Ujian</span>
              </button>
            )}
            <button
              id="finish-lesson-return-btn"
              type="button"
              onClick={() => router.push("/")}
              className="flex-1 btn-primary py-3 text-sm inline-flex items-center justify-center gap-2"
            >
              <span>Kembali ke Jalur Belajar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fcfaf5] flex flex-col">
      {/* Focused Duolingo-style Top Progress Bar */}
      <header className="sticky top-0 z-20 bg-[#fcfaf5] border-b-[1.5px] border-[#d6ccb8]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-3 sm:gap-4">
          <Link
            href="/"
            id="lesson-exit-btn"
            aria-label="Keluar sesi dan kembali ke Jalur Belajar"
            className="p-2 rounded-xl border border-[#d6ccb8] bg-[#ffffff] text-[#5c6660] hover:text-[#1f2421] hover:border-[#1f2421] transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </Link>

          {/* Animated Progress Bar */}
          <div className="flex-1 h-3.5 rounded-full bg-[#f6f1e6] border border-[#d6ccb8] overflow-hidden">
            <div
              className="h-full bg-[#1b4332] rounded-full transition-all duration-300 ease-out"
              style={{ width: `${Math.max(4, progressPercent)}%` }}
            />
          </div>

          <span className="text-xs font-bold text-[#5c6660] tabular-nums shrink-0">
            {stepIndex + 1}/{activeSteps.length}
          </span>

          {/* Hearts */}
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#fdf2f1] border border-[#eab7b2] shrink-0">
            <Heart className="w-4 h-4 text-[#b42318] fill-[#b42318]" />
            <span className="text-xs font-bold text-[#b42318] tabular-nums">
              {progress.adminPreviewMode ? "∞" : progress.hearts}
            </span>
          </div>

          {/* Mute Toggle */}
          <button
            type="button"
            onClick={toggleAudioMute}
            aria-label={progress.audioMuted ? "Aktifkan suara" : "Bisukan suara"}
            className="p-2 rounded-xl border border-[#d6ccb8] bg-[#ffffff] text-[#1b4332] cursor-pointer shrink-0"
          >
            {progress.audioMuted ? (
              <VolumeX className="w-4 h-4 text-[#5c6660]" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </header>

      {/* Main Single-Screen Question Canvas */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-36 sm:pb-44">
        {currentStep && (
          <div key={currentStep.id}>
            {/* 1. VIDEO DIALOG (Node 1) */}
            {currentStep.kind === "video_dialog" && (
              <VideoDialogView
                step={currentStep}
                audioMuted={progress.audioMuted}
                onWatchedEnough={() => {}}
              />
            )}

            {/* 2. GRAMMAR GUIDEBOOK (Node 3) */}
            {currentStep.kind === "grammar_guidebook" && (
              <GrammarGuidebookView
                step={currentStep}
                audioMuted={progress.audioMuted}
                onReady={() => {}}
              />
            )}

            {/* 3. MULTIPLE CHOICE (Audio / Grammar / Qira'ah / Weak Words) */}
            {currentStep.kind === "multiple_choice" && (
              <div className="space-y-6 animate-editorial-enter">
                <div>
                  {currentStep.badge && (
                    <span className="inline-block px-2.5 py-1 rounded-lg bg-[#f9efe6] border border-[#dfbfa6] text-xs font-bold text-[#9a4e1c]">
                      {currentStep.badge}
                    </span>
                  )}
                  <h1 className="text-xl sm:text-2xl font-bold text-[#1f2421] mt-2 leading-snug">
                    {currentStep.prompt}
                  </h1>
                </div>

                {/* Arabic Prompt & Audio Controls */}
                {(currentStep.arabicPrompt || currentStep.showAudioControls) && (
                  <div className="editorial-card p-5 bg-[#ffffff] flex flex-col items-center text-center gap-4">
                    {currentStep.arabicPrompt && (
                      <p
                        className="font-arabic text-3xl sm:text-4xl font-bold text-[#1b4332]"
                        dir="rtl"
                      >
                        {currentStep.arabicPrompt}
                      </p>
                    )}

                    {currentStep.showAudioControls && currentStep.audioText && (
                      <div className="flex flex-wrap items-center justify-center gap-2.5">
                        <button
                          id="mc-play-normal-btn"
                          type="button"
                          onClick={() =>
                            playArabicAudio({
                              text: currentStep.audioText!,
                              audioUrl: currentStep.audioUrl,
                              slow: false,
                              muted: progress.audioMuted,
                            })
                          }
                          className="btn-primary px-4 py-2.5 text-xs sm:text-sm inline-flex items-center gap-2"
                        >
                          <Volume2 className="w-4 h-4" />
                          <span>Normal (1x)</span>
                        </button>
                        <button
                          id="mc-play-slow-btn"
                          type="button"
                          onClick={() =>
                            playArabicAudio({
                              text: currentStep.audioText!,
                              audioUrl: currentStep.audioUrl,
                              slow: true,
                              muted: progress.audioMuted,
                            })
                          }
                          className="btn-secondary px-3.5 py-2.5 text-xs sm:text-sm inline-flex items-center gap-1.5"
                          title="Kecepatan lambat 0.75x (mode kura-kura)"
                        >
                          <Turtle className="w-4 h-4 text-[#1b4332]" />
                          <span>Lambat (0.75x)</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Options List */}
                <div className="grid sm:grid-cols-2 gap-3">
                  {currentStep.options.map((opt, idx) => {
                    const isSelected = selectedOptionId === opt.id;
                    let stateAttr: "correct" | "wrong" | undefined;
                    if (feedback.status !== "idle") {
                      if (opt.id === currentStep.correctOptionId) {
                        stateAttr = "correct";
                      } else if (isSelected) {
                        stateAttr = "wrong";
                      }
                    }

                    return (
                      <button
                        key={opt.id}
                        id={`mc-option-${opt.id}`}
                        type="button"
                        disabled={feedback.status !== "idle"}
                        data-selected={isSelected ? "true" : "false"}
                        data-state={stateAttr}
                        onClick={() => {
                          playTapSound(progress.audioMuted);
                          setSelectedOptionId(opt.id);
                          if (opt.arabic) {
                            playArabicAudio({
                              text: opt.arabic,
                              muted: progress.audioMuted,
                            });
                          }
                        }}
                        className="choice-tile p-4 text-left flex items-center justify-between gap-3"
                      >
                        <div className="flex items-start gap-3 min-w-0 w-full">
                          <span className="w-6 h-6 rounded-lg bg-[#f6f1e6] border border-[#d6ccb8] text-xs font-bold text-[#5c6660] flex items-center justify-center shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            {opt.arabic ? (
                              <>
                                <p
                                  className="font-arabic-compact text-xl sm:text-2xl font-bold text-[#1f2421] text-right"
                                  dir="rtl"
                                >
                                  {opt.arabic}
                                </p>
                                {!currentStep.hideHints && (
                                  <p className="text-xs text-[#5c6660] mt-0.5">
                                    {opt.label}
                                  </p>
                                )}
                              </>
                            ) : (
                              <p className="text-sm sm:text-base font-semibold text-[#1f2421]">
                                {opt.label}
                              </p>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 4. WORD BANK RTL (Node 2, 4, 7) */}
            {currentStep.kind === "word_bank" && (
              <div className="space-y-6 animate-editorial-enter">
                <div>
                  {currentStep.badge && (
                    <span className="inline-block px-2.5 py-1 rounded-lg bg-[#f9efe6] border border-[#dfbfa6] text-xs font-bold text-[#9a4e1c]">
                      {currentStep.badge}
                    </span>
                  )}
                  <h1 className="text-xl sm:text-2xl font-bold text-[#1f2421] mt-2">
                    {currentStep.prompt}
                  </h1>
                </div>

                {/* Source Prompt */}
                <div className="editorial-card p-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#5c6660]">
                      Kalimat Target
                    </p>
                    <p className="text-lg sm:text-xl font-bold text-[#1f2421] mt-1">
                      &ldquo;{currentStep.sourceSentence}&rdquo;
                    </p>
                  </div>
                  {currentStep.audioText && !currentStep.hideHints && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          playArabicAudio({
                            text: currentStep.audioText!,
                            slow: false,
                            muted: progress.audioMuted,
                          })
                        }
                        className="btn-secondary px-3 py-2 text-xs inline-flex items-center gap-1.5"
                      >
                        <Volume2 className="w-4 h-4 text-[#1b4332]" />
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
                        className="btn-secondary px-3 py-2 text-xs inline-flex items-center gap-1.5"
                        title="Putar lambat 0.75x"
                      >
                        <Turtle className="w-4 h-4 text-[#1b4332]" />
                        <span>0.75x</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* RTL Answer Construction Tray */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-[#5c6660]">
                    <span>Susunan Kalimat Anda (Kanan → Kiri / RTL)</span>
                    {selectedWordIndices.length > 0 &&
                      feedback.status === "idle" && (
                        <button
                          type="button"
                          onClick={() => setSelectedWordIndices([])}
                          className="font-semibold text-[#b42318] hover:underline cursor-pointer"
                        >
                          Ulangi Susunan
                        </button>
                      )}
                  </div>
                  <div
                    id="word-bank-answer-tray"
                    dir="rtl"
                    className="min-h-[82px] p-3.5 rounded-2xl bg-[#ffffff] border-[1.5px] border-dashed border-[#bfb299] flex flex-wrap items-center gap-2.5"
                  >
                    {selectedWordIndices.length === 0 ? (
                      <span className="text-xs sm:text-sm text-[#7c857f] mx-auto">
                        Klik blok kata Arab di bawah untuk menyusun kalimat dari
                        kanan ke kiri...
                      </span>
                    ) : (
                      selectedWordIndices.map((poolIdx, orderIdx) => (
                        <button
                          key={`placed-${orderIdx}-${poolIdx}`}
                          type="button"
                          disabled={feedback.status !== "idle"}
                          onClick={() => {
                            playTapSound(progress.audioMuted);
                            setSelectedWordIndices((prev) =>
                              prev.filter((_, i) => i !== orderIdx)
                            );
                          }}
                          className="choice-tile px-4 py-2 font-arabic-compact text-xl sm:text-2xl font-bold text-[#1b4332] bg-[#eaf3ee] border-[#1b4332]"
                        >
                          {wordBankPool[poolIdx]}
                        </button>
                      ))
                    )}
                  </div>
                </div>

                {/* Word Bank Source Tiles */}
                <div
                  className="p-4 rounded-2xl bg-[#f6f1e6] border border-[#d6ccb8] flex flex-wrap justify-center gap-2.5"
                  dir="rtl"
                >
                  {wordBankPool.map((tok, poolIdx) => {
                    const used = selectedWordIndices.includes(poolIdx);
                    return (
                      <button
                        key={`bank-${poolIdx}-${tok}`}
                        id={`word-tile-${poolIdx}`}
                        type="button"
                        disabled={used || feedback.status !== "idle"}
                        onClick={() => {
                          playTapSound(progress.audioMuted);
                          playArabicAudio({
                            text: tok,
                            muted: progress.audioMuted,
                          });
                          setSelectedWordIndices((prev) => [...prev, poolIdx]);
                        }}
                        className={`choice-tile px-4 py-2 font-arabic-compact text-xl sm:text-2xl font-bold transition-opacity ${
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
              </div>
            )}

            {/* 5. LETTER / NUMERAL TRACING (Node 5 Kitabah Level A1) */}
            {currentStep.kind === "letter_tracing" && (
              <div className="space-y-4 animate-editorial-enter">
                <div>
                  <span className="inline-block px-2.5 py-1 rounded-lg bg-[#f9efe6] border border-[#dfbfa6] text-xs font-bold text-[#9a4e1c]">
                    {currentStep.isNumeral
                      ? "Maharah Kitabah · Tracing Angka Arab"
                      : "Maharah Kitabah · Tracing Level A1"}
                  </span>
                  <h1 className="text-xl sm:text-2xl font-bold text-[#1f2421] mt-2">
                    {currentStep.prompt}
                  </h1>
                </div>

                <LetterTracingCanvas
                  arabicChar={currentStep.arabicChar}
                  name={currentStep.name}
                  soundHint={currentStep.soundHint}
                  strokeGuide={currentStep.strokeGuide}
                  isNumeral={currentStep.isNumeral}
                  numeralValue={currentStep.numeralValue}
                  forms={currentStep.forms}
                  exampleWord={currentStep.exampleWord}
                  audioMuted={progress.audioMuted}
                  onStrokeProgress={setTracingReady}
                />
              </div>
            )}

            {/* 6. LETTER JOINING QUIZ (Node 5 & Node 7 Kitabah Level A1) */}
            {currentStep.kind === "letter_joining" && (
              <div className="space-y-6 animate-editorial-enter">
                <div>
                  <span className="inline-block px-2.5 py-1 rounded-lg bg-[#f9efe6] border border-[#dfbfa6] text-xs font-bold text-[#9a4e1c]">
                    Maharah Kitabah · Kuis Sambung Huruf
                  </span>
                  <h1 className="text-xl sm:text-2xl font-bold text-[#1f2421] mt-2">
                    {currentStep.prompt}
                  </h1>
                </div>

                {/* Isolated Letters Display (RTL!) */}
                <div className="editorial-card p-6 text-center space-y-3">
                  <div
                    className="flex items-center justify-center flex-wrap gap-2 sm:gap-3"
                    dir="rtl"
                  >
                    {currentStep.isolatedLetters.map((letter, idx) => (
                      <React.Fragment key={`${letter}-${idx}`}>
                        <span className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#f6f1e6] border-[1.5px] border-[#d6ccb8] font-arabic-compact text-3xl sm:text-4xl font-bold text-[#1b4332] flex items-center justify-center">
                          {letter}
                        </span>
                        {idx < currentStep.isolatedLetters.length - 1 && (
                          <span className="text-lg font-bold text-[#9a4e1c]">
                            +
                          </span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                  {!currentStep.hideHints && (
                    <p className="text-sm text-[#5c6660]">
                      Makna kata target:{" "}
                      <strong className="text-[#1f2421]">
                        {currentStep.meaning}
                      </strong>
                    </p>
                  )}
                </div>

                {/* Joining Options */}
                <div className="grid grid-cols-2 gap-3" dir="rtl">
                  {currentStep.options.map((opt) => {
                    const isSelected = selectedOptionId === opt.id;
                    let stateAttr: "correct" | "wrong" | undefined;
                    if (feedback.status !== "idle") {
                      if (opt.isCorrect) stateAttr = "correct";
                      else if (isSelected) stateAttr = "wrong";
                    }

                    return (
                      <button
                        key={opt.id}
                        id={`join-option-${opt.id}`}
                        type="button"
                        disabled={feedback.status !== "idle"}
                        data-selected={isSelected ? "true" : "false"}
                        data-state={stateAttr}
                        onClick={() => {
                          playTapSound(progress.audioMuted);
                          setSelectedOptionId(opt.id);
                        }}
                        className="choice-tile py-5 px-4 text-center"
                      >
                        <span className="font-arabic-compact text-3xl sm:text-4xl font-bold text-[#1f2421]">
                          {opt.arabic}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 7. TYPING IMLA / VIRTUAL ARABIC KEYBOARD (Unit 6, Unit 7 & A2) */}
            {(currentStep.kind === "typing-imla" ||
              currentStep.kind === "arabic_keyboard") && (
              <div className="space-y-4 animate-editorial-enter">
                <div>
                  <span className="inline-block px-2.5 py-1 rounded-lg bg-[#f9efe6] border border-[#dfbfa6] text-xs font-bold text-[#9a4e1c]">
                    {currentStep.badge ?? "Maharah Kitabah · Imla' Keyboard Arab"}
                  </span>
                  <h1 className="text-xl sm:text-2xl font-bold text-[#1f2421] mt-2">
                    {currentStep.prompt}
                  </h1>
                </div>
                <ArabicKeyboard
                  value={keyboardInput}
                  onChange={setKeyboardInput}
                  audioText={currentStep.audioText}
                  audioUrl={currentStep.audioUrl}
                  indonesianHint={currentStep.indonesianHint}
                  hideHints={currentStep.hideHints}
                  strictSpelling={currentStep.strictSpelling}
                  audioMuted={progress.audioMuted}
                  disabled={feedback.status !== "idle"}
                />
              </div>
            )}

            {/* 8. TA'BIR EDITOR (Unit 14 A1, A2 & Level B1–B2) */}
            {currentStep.kind === "tabir_editor" && (
              <TabirEditor
                badge={currentStep.badge}
                level={currentStep.level ?? unit.level}
                topicArabic={currentStep.topicArabic}
                prompt={currentStep.prompt}
                guidelines={currentStep.guidelines}
                minWords={currentStep.minWords}
                minSentences={currentStep.minSentences}
                promptHints={currentStep.promptHints}
                targetKeywords={currentStep.targetKeywords}
                grammarChecklist={currentStep.grammarChecklist}
                sampleReference={currentStep.sampleReference}
                audioMuted={progress.audioMuted}
                onReviewed={(_score, passed) => setTabirReady(passed)}
              />
            )}

            {/* 8.5. HARAKAT SELECTOR (Final Harakat / I'rab Selection — B1 → B2) */}
            {currentStep.kind === "harakat-selector" && (
              <HarakatSelector
                step={currentStep}
                selectedOptionId={selectedOptionId}
                checkedState={feedback.status}
                audioMuted={progress.audioMuted}
                idPrefix="harakat"
                onSelectOption={setSelectedOptionId}
              />
            )}

            {/* 9. INTERACTIVE STORY (Node 6 Qira'ah) */}
            {currentStep.kind === "interactive_story" && (
              <InteractiveStoryView
                step={currentStep}
                audioMuted={progress.audioMuted}
                selectedOptionId={selectedOptionId}
                checkedState={feedback.status}
                isExamMode={node.type === "spiral_unit_test"}
                onSelectOption={(id) => {
                  playTapSound(progress.audioMuted);
                  setSelectedOptionId(id);
                }}
              />
            )}

            {/* 10. VOICE SHADOWING (Node 6 Kalam) */}
            {currentStep.kind === "voice_shadowing" && (
              <VoiceShadowingView
                step={currentStep}
                audioMuted={progress.audioMuted}
                onSpeechEvaluated={(passed, skipped) => {
                  setSpeechPassed(passed);
                  setSpeechSkipped(Boolean(skipped));
                }}
              />
            )}
          </div>
        )}
      </main>

      {/* Fixed Bottom Action Bar / Editorial Feedback Drawer */}
      <footer className="fixed bottom-0 inset-x-0 z-30">
        {feedback.status === "idle" ? (
          <div className="bg-[#fcfaf5] border-t-[1.5px] border-[#d6ccb8]">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
              <p className="text-xs text-[#5c6660] hidden sm:block">
                Unit {unit.unitNumber} · {node.title} · {node.maharahLabel}
              </p>
              <button
                id="lesson-check-btn"
                type="button"
                disabled={!canPressCheck}
                onClick={handleCheck}
                className="w-full sm:w-auto sm:min-w-[180px] btn-primary px-8 py-3.5 text-sm uppercase tracking-wider"
              >
                {isInfoOnlyStep ? "Lanjut ke Latihan" : "Periksa"}
              </button>
            </div>
          </div>
        ) : (
          <div
            id="lesson-feedback-drawer"
            className={`border-t-2 animate-drawer-up ${
              feedback.status === "correct"
                ? "bg-[#eaf3ee] border-[#1b4332]"
                : "bg-[#fdf2f1] border-[#b42318]"
            }`}
          >
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                {feedback.status === "correct" ? (
                  <CheckCircle2 className="w-7 h-7 text-[#1b4332] shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-7 h-7 text-[#b42318] shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2
                      className={`text-base sm:text-lg font-bold ${
                        feedback.status === "correct"
                          ? "text-[#122e22]"
                          : "text-[#b42318]"
                      }`}
                    >
                      {feedback.status === "correct"
                        ? `Mumtaz! +${feedback.xpGain} XP`
                        : "Kurang Tepat"}
                    </h2>
                    {feedback.status === "wrong" && feedback.spellingBadge && (
                      <span
                        id="spelling-detector-badge"
                        className="px-2.5 py-0.5 rounded-full bg-[#ffffff] border border-[#eab7b2] text-[11px] font-bold text-[#9a4e1c]"
                      >
                        {feedback.spellingBadge}
                      </span>
                    )}
                  </div>

                  {feedback.status === "wrong" &&
                    feedback.correctAnswerDisplay && (
                      <p className="text-xs sm:text-sm text-[#1f2421]">
                        Jawaban benar:{" "}
                        <strong
                          className={
                            feedback.correctAnswerIsArabic
                              ? "font-arabic-compact text-lg text-[#1b4332] mx-1"
                              : "font-bold text-[#1b4332]"
                          }
                          dir={feedback.correctAnswerIsArabic ? "rtl" : "ltr"}
                        >
                          {feedback.correctAnswerDisplay}
                        </strong>
                      </p>
                    )}

                  <p className="text-xs sm:text-sm text-[#1f2421]/90 leading-relaxed">
                    {feedback.grammarNote}
                  </p>
                </div>
              </div>

              <button
                id="lesson-continue-btn"
                type="button"
                onClick={handleContinue}
                className={`w-full sm:w-auto sm:min-w-[170px] px-7 py-3.5 text-sm uppercase tracking-wider shrink-0 ${
                  feedback.status === "correct" ? "btn-primary" : "btn-danger"
                }`}
              >
                Lanjutkan
              </button>
            </div>
          </div>
        )}
      </footer>
    </div>
  );
}
