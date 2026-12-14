"use client";

import React, { useMemo, useState } from "react";
import { Volume2, Languages, BookOpen, Turtle, Sparkles, Lock } from "lucide-react";
import { InteractiveStoryStep, StoryWordToken } from "@/types/curriculum";
import { playArabicAudio } from "@/lib/audio";

interface InteractiveStoryViewProps {
  step: InteractiveStoryStep;
  audioMuted: boolean;
  selectedOptionId: string | null;
  checkedState: "idle" | "correct" | "wrong";
  onSelectOption: (optionId: string) => void;
  /** When true (e.g. Unit Test or Checkpoint), the "Bantuan Harakat Penuh" toggle is disabled */
  isExamMode?: boolean;
}

export function InteractiveStoryView({
  step,
  audioMuted,
  selectedOptionId,
  checkedState,
  onSelectOption,
  isExamMode = false,
}: InteractiveStoryViewProps) {
  const [inspectedWord, setInspectedWord] = useState<StoryWordToken | null>(
    null
  );
  const [showAllTranslations, setShowAllTranslations] = useState(false);
  const [showFullHarakat, setShowFullHarakat] = useState(false);

  const hasDualHarakat = useMemo(
    () =>
      step.paragraphs.some(
        (p) =>
          Boolean(p.textPartial && p.textFull) ||
          p.words.some((w) => Boolean(w.arabicFull))
      ),
    [step.paragraphs]
  );

  const hasMorphologyMeta = useMemo(
    () =>
      step.paragraphs.some((p) =>
        p.words.some((w) => Boolean(w.root || w.wazan || w.pos))
      ),
    [step.paragraphs]
  );

  const toggleDisabled = Boolean(isExamMode || step.disableFullHarakatToggle);
  const effectiveFullHarakat = !toggleDisabled && showFullHarakat;

  const handleInspectWord = (word: StoryWordToken) => {
    setInspectedWord(word);
    playArabicAudio({
      text: word.arabicFull ?? word.arabic,
      muted: audioMuted,
    });
  };

  return (
    <div className="space-y-5 animate-editorial-enter">
      {/* Story Header */}
      <div className="editorial-card overflow-hidden bg-[#ffffff]">
        <div className="grid sm:grid-cols-[200px_1fr] items-stretch">
          <div className="aspect-[16/10] sm:aspect-auto bg-[#f6f1e6] border-b sm:border-b-0 sm:border-r border-[#d6ccb8]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={step.posterImage}
              alt={step.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-4 sm:p-5 flex flex-col justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#9a4e1c]">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Story Interaktif · Qira&apos;ah</span>
              </div>
              <h1 className="text-lg sm:text-xl font-bold text-[#1f2421] mt-1">
                {step.title}
              </h1>
              <p
                className="font-arabic-compact text-xl sm:text-2xl font-bold text-[#1b4332] text-right"
                dir="rtl"
              >
                {step.arabicTitle}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#e6dfd0]">
              <p className="text-xs text-[#5c6660]">{step.contextNote}</p>
              <div className="flex flex-wrap items-center gap-1.5">
                {hasDualHarakat && (
                  toggleDisabled ? (
                    <span
                      id="full-harakat-disabled-badge"
                      className="px-2.5 py-1.5 rounded-lg bg-[#f6f1e6] border border-[#d6ccb8] text-[11px] font-semibold text-[#5c6660] inline-flex items-center gap-1"
                    >
                      <Lock className="w-3 h-3 text-[#9a4e1c]" />
                      <span>Mode Ujian · Harakat Parsial</span>
                    </span>
                  ) : (
                    <button
                      id="toggle-full-harakat-btn"
                      type="button"
                      aria-pressed={effectiveFullHarakat}
                      onClick={() => setShowFullHarakat((v) => !v)}
                      className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                        effectiveFullHarakat
                          ? "bg-[#1b4332] border-[#122e22] text-[#fcfaf5]"
                          : "bg-[#f9efe6] border-[#dfbfa6] text-[#9a4e1c] hover:border-[#9a4e1c]"
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>
                        {effectiveFullHarakat
                          ? "Kembali ke Harakat Parsial"
                          : "Bantuan Harakat Penuh"}
                      </span>
                    </button>
                  )
                )}
                <button
                  type="button"
                  onClick={() => setShowAllTranslations((v) => !v)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#f6f1e6] border border-[#d6ccb8] text-[11px] font-semibold text-[#1f2421] inline-flex items-center gap-1 cursor-pointer hover:border-[#1b4332]"
                >
                  <Languages className="w-3.5 h-3.5 text-[#1b4332]" />
                  <span>
                    {showAllTranslations
                      ? "Sembunyi Terjemahan"
                      : "Tampil Terjemahan"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Partial Harakat Notice (Unit 14, Unit 28 & Section 3 B1) */}
      {step.partialHarakatNote && (
        <div
          id="partial-harakat-banner"
          className="p-3.5 rounded-2xl bg-[#eaf3ee] border-[1.5px] border-[#1b4332] flex items-start gap-2.5 text-xs sm:text-sm text-[#122e22]"
        >
          <span className="px-2 py-0.5 rounded-md bg-[#1b4332] text-[#fcfaf5] text-[10px] font-bold uppercase tracking-wider shrink-0 mt-0.5">
            {effectiveFullHarakat ? "Harakat Penuh" : "Harakat Parsial"}
          </span>
          <p className="leading-relaxed">{step.partialHarakatNote}</p>
        </div>
      )}

      {/* Word Inspection Bar (Appears when any Arabic word is clicked) */}
      <div
        id="story-word-popover"
        className={`p-4 rounded-2xl border-[1.5px] transition-colors ${
          inspectedWord
            ? "bg-[#f9efe6] border-[#9a4e1c]"
            : "bg-[#f6f1e6] border-[#d6ccb8]"
        }`}
      >
        {inspectedWord ? (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    playArabicAudio({
                      text: inspectedWord.arabicFull ?? inspectedWord.arabic,
                      slow: false,
                      muted: audioMuted,
                    })
                  }
                  aria-label="Putar kata kecepatan normal 1x"
                  title="Normal (1x)"
                  className="px-2.5 h-9 rounded-xl bg-[#9a4e1c] border border-[#723813] text-[#fcfaf5] flex items-center gap-1 text-xs font-bold cursor-pointer shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>1x</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    playArabicAudio({
                      text: inspectedWord.arabicFull ?? inspectedWord.arabic,
                      slow: true,
                      muted: audioMuted,
                    })
                  }
                  aria-label="Putar kata kecepatan lambat 0.75x"
                  title="Lambat (0.75x)"
                  className="px-2.5 h-9 rounded-xl bg-[#ffffff] border border-[#dfbfa6] text-[#9a4e1c] flex items-center gap-1 text-xs font-bold cursor-pointer shrink-0 hover:border-[#9a4e1c]"
                >
                  <Turtle className="w-4 h-4" />
                  <span>0.75x</span>
                </button>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm sm:text-base font-bold text-[#1f2421]">
                      {inspectedWord.meaning}
                    </span>
                    {inspectedWord.grammarTag && (
                      <span className="px-2 py-0.5 rounded-full bg-[#ffffff] border border-[#dfbfa6] text-[11px] font-semibold text-[#9a4e1c]">
                        {inspectedWord.grammarTag}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#5c6660]">
                    Pelafalan: {inspectedWord.transliteration}
                  </p>
                </div>
              </div>
              <span
                className="font-arabic-compact text-2xl sm:text-3xl font-bold text-[#1b4332]"
                dir="rtl"
              >
                {inspectedWord.arabicFull ?? inspectedWord.arabic}
              </span>
            </div>

            {(inspectedWord.root || inspectedWord.wazan || inspectedWord.pos) && (
              <div
                id="story-word-morphology-row"
                className="pt-2.5 border-t border-[#e7cbb4] flex flex-wrap items-center gap-2"
              >
                {inspectedWord.root && (
                  <span
                    id="story-word-root"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#eaf3ee] border border-[#1b4332] text-xs font-bold text-[#122e22]"
                  >
                    <span className="text-[10px] uppercase tracking-wider text-[#1b4332]">
                      Akar Kata (Jadzr):
                    </span>
                    <span
                      className="font-arabic-compact text-base font-bold text-[#1b4332]"
                      dir="rtl"
                    >
                      {inspectedWord.root}
                    </span>
                  </span>
                )}
                {inspectedWord.wazan && (
                  <span
                    id="story-word-wazan"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#ffffff] border border-[#9a4e1c] text-xs font-bold text-[#9a4e1c]"
                  >
                    <span className="text-[10px] uppercase tracking-wider text-[#9a4e1c]">
                      Wazan:
                    </span>
                    <span
                      className="font-arabic-compact text-base font-bold text-[#9a4e1c]"
                      dir="rtl"
                    >
                      {inspectedWord.wazan}
                    </span>
                  </span>
                )}
                {inspectedWord.pos && (
                  <span
                    id="story-word-pos"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#ffffff] border border-[#d6ccb8] text-xs font-semibold text-[#1f2421]"
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#5c6660]">
                      Jenis Kata:
                    </span>
                    <span className="text-[#9a4e1c] font-bold">
                      {inspectedWord.pos}
                    </span>
                  </span>
                )}
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs sm:text-sm text-[#5c6660] text-center">
            {hasMorphologyMeta
              ? "Sentuh atau klik kata Arab mana saja di bawah untuk melihat arti, akar 3 huruf (Jadzr), wazan, jenis kata, dan audio (1x / 0.75x)."
              : "Sentuh atau klik kata Arab mana saja di bawah untuk melihat arti, kaidah, dan mendengarkan audionya (1x / 0.75x)."}
          </p>
        )}
      </div>

      {/* Story Dialogue Paragraphs with Clickable Word Tokens */}
      <div className="editorial-card p-4 sm:p-5 space-y-4">
        {step.paragraphs.map((para) => {
          const audioSource = para.textFull ?? para.fullArabic;
          return (
            <div
              key={para.id}
              className="p-3.5 rounded-xl bg-[#fcfaf5] border border-[#e6dfd0] space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#9a4e1c]">
                  {para.speaker ?? "Narasi"}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      playArabicAudio({
                        text: audioSource,
                        slow: false,
                        muted: audioMuted,
                      })
                    }
                    className="px-2.5 py-1 rounded-lg bg-[#ffffff] border border-[#d6ccb8] text-[11px] font-semibold text-[#1b4332] inline-flex items-center gap-1 cursor-pointer hover:border-[#1b4332]"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Normal (1x)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      playArabicAudio({
                        text: audioSource,
                        slow: true,
                        muted: audioMuted,
                      })
                    }
                    className="px-2.5 py-1 rounded-lg bg-[#ffffff] border border-[#d6ccb8] text-[11px] font-semibold text-[#5c6660] inline-flex items-center gap-1 cursor-pointer hover:border-[#1b4332] hover:text-[#1b4332]"
                    title="Putar lambat 0.75x (mode kura-kura)"
                  >
                    <Turtle className="w-3.5 h-3.5" />
                    <span>Lambat (0.75x)</span>
                  </button>
                </div>
              </div>

              {para.words.length > 0 ? (
                <div className="flex flex-wrap gap-x-2 gap-y-1.5" dir="rtl">
                  {para.words.map((word, wIdx) => {
                    const isInspected =
                      inspectedWord?.arabic === word.arabic &&
                      inspectedWord?.meaning === word.meaning;
                    const displayedArabic =
                      effectiveFullHarakat && word.arabicFull
                        ? word.arabicFull
                        : word.arabic;
                    return (
                      <button
                        key={`${para.id}-${wIdx}`}
                        type="button"
                        onClick={() => handleInspectWord(word)}
                        className={`font-arabic-compact text-xl sm:text-2xl font-semibold px-2 py-0.5 rounded-lg border-b-2 border-dotted transition-colors cursor-pointer ${
                          isInspected
                            ? "bg-[#eaf3ee] text-[#1b4332] border-[#1b4332]"
                            : "text-[#1f2421] border-[#bfb299] hover:bg-[#f6f1e6] hover:border-[#1b4332]"
                        }`}
                      >
                        {displayedArabic}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p
                  className="font-arabic text-xl sm:text-2xl font-semibold text-[#1f2421] leading-loose text-right"
                  dir="rtl"
                >
                  {effectiveFullHarakat
                    ? para.textFull ?? para.fullArabic
                    : para.textPartial ?? para.fullArabic}
                </p>
              )}

              {showAllTranslations && (
                <p className="text-xs sm:text-sm text-[#5c6660] pt-1 border-t border-[#e6dfd0]">
                  {para.fullIndonesian}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Story Comprehension Check */}
      <div className="editorial-card p-4 sm:p-5 space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-[#1b4332]">
          Cek Pemahaman Bacaan
        </p>
        <p className="text-sm sm:text-base font-bold text-[#1f2421]">
          {step.comprehensionQuestion.prompt}
        </p>
        <div className="grid gap-2.5">
          {step.comprehensionQuestion.options.map((opt) => {
            const selected = selectedOptionId === opt.id;
            let stateAttr: "correct" | "wrong" | undefined;
            if (checkedState !== "idle") {
              if (opt.id === step.comprehensionQuestion.correctOptionId) {
                stateAttr = "correct";
              } else if (selected) {
                stateAttr = "wrong";
              }
            }
            return (
              <button
                key={opt.id}
                type="button"
                disabled={checkedState !== "idle"}
                data-selected={selected ? "true" : "false"}
                data-state={stateAttr}
                onClick={() => onSelectOption(opt.id)}
                className="choice-tile w-full text-left px-4 py-3 text-sm font-semibold text-[#1f2421]"
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
