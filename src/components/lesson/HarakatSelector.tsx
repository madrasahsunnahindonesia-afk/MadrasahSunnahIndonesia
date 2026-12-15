"use client";

import React from "react";
import { Volume2, Turtle, Sparkles } from "lucide-react";
import { HarakatSelectorStep } from "@/types/curriculum";
import { playArabicAudio, playTapSound } from "@/lib/audio";

interface HarakatSelectorProps {
  step: HarakatSelectorStep;
  selectedOptionId: string | null;
  checkedState: "idle" | "correct" | "wrong";
  audioMuted: boolean;
  onSelectOption: (optionId: string) => void;
  /** Optional prefix for option button IDs (e.g. "cp-harakat" vs "harakat") */
  idPrefix?: string;
}

export function HarakatSelector({
  step,
  selectedOptionId,
  checkedState,
  audioMuted,
  onSelectOption,
  idPrefix = "harakat",
}: HarakatSelectorProps) {
  const selectedOpt = step.options.find((o) => o.id === selectedOptionId) ?? null;
  const correctOpt = step.options.find((o) => o.id === step.correctOptionId) ?? null;

  const displayedTargetWord =
    checkedState !== "idle" && correctOpt
      ? selectedOpt?.resultingWord ?? step.targetWordBare
      : selectedOpt
        ? selectedOpt.resultingWord
        : step.targetWordBare;

  let targetPillClass =
    "bg-[#f9efe6] border-2 border-dashed border-[#9a4e1c] text-[#9a4e1c]";
  if (checkedState === "correct") {
    targetPillClass =
      "bg-[#eaf3ee] border-2 border-[#1b4332] text-[#1b4332]";
  } else if (checkedState === "wrong") {
    targetPillClass =
      "bg-[#fdf2f1] border-2 border-[#b42318] text-[#b42318]";
  } else if (selectedOpt) {
    targetPillClass =
      "bg-[#eaf3ee] border-2 border-[#1b4332] text-[#1b4332]";
  }

  return (
    <div className="space-y-6 animate-editorial-enter">
      {/* Header Prompt */}
      <div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#f9efe6] border border-[#dfbfa6] text-xs font-bold text-[#9a4e1c]">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{step.badge ?? "Pemilih Harakat Akhir · I'rab B1 → B2"}</span>
        </span>
        <h2 className="text-xl sm:text-2xl font-bold text-[#1f2421] mt-2 leading-snug">
          {step.prompt}
        </h2>
      </div>

      {/* Sentence Display Card with Highlighted Target Word */}
      <div
        id={`${idPrefix}-sentence-card`}
        className="editorial-card p-5 sm:p-6 bg-[#ffffff] space-y-4 text-center"
      >
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#5c6660]">
          Tentukan Harakat / Tanda I&apos;rab Kata yang Disorot
        </p>

        <div
          dir="rtl"
          className="font-arabic text-2xl sm:text-3xl font-bold text-[#1f2421] leading-loose flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2"
        >
          {step.sentenceBefore && <span>{step.sentenceBefore}</span>}
          <span
            id={`${idPrefix}-target-word`}
            className={`inline-flex items-center gap-1 px-3.5 py-1 rounded-xl transition-colors ${targetPillClass}`}
          >
            <span>{displayedTargetWord}</span>
            {!selectedOpt && checkedState === "idle" && (
              <span
                aria-hidden="true"
                className="text-xs font-sans font-bold px-1.5 py-0.5 rounded bg-[#9a4e1c] text-[#fcfaf5] leading-none"
              >
                ؟
              </span>
            )}
          </span>
          {step.sentenceAfter && <span>{step.sentenceAfter}</span>}
        </div>

        {step.targetTranslation && !step.hideHints && (
          <p className="text-xs sm:text-sm text-[#5c6660] pt-2 border-t border-[#e6dfd0]">
            Arti kalimat:{" "}
            <strong className="text-[#1f2421]">
              &ldquo;{step.targetTranslation}&rdquo;
            </strong>
          </p>
        )}

        {step.audioText && !step.hideHints && (
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() =>
                playArabicAudio({
                  text: step.audioText!,
                  slow: false,
                  muted: audioMuted,
                })
              }
              className="btn-secondary px-3.5 py-2 text-xs inline-flex items-center gap-1.5"
            >
              <Volume2 className="w-4 h-4 text-[#1b4332]" />
              <span>Dengar Kalimat (1x)</span>
            </button>
            <button
              type="button"
              onClick={() =>
                playArabicAudio({
                  text: step.audioText!,
                  slow: true,
                  muted: audioMuted,
                })
              }
              className="btn-secondary px-3 py-2 text-xs inline-flex items-center gap-1.5"
            >
              <Turtle className="w-4 h-4 text-[#1b4332]" />
              <span>Lambat (0.75x)</span>
            </button>
          </div>
        )}
      </div>

      {/* Harakat / I'rab Selector Tiles */}
      <div className="grid sm:grid-cols-2 gap-3">
        {step.options.map((opt, idx) => {
          const isSelected = selectedOptionId === opt.id;
          let stateAttr: "correct" | "wrong" | undefined;
          if (checkedState !== "idle") {
            if (opt.id === step.correctOptionId) stateAttr = "correct";
            else if (isSelected) stateAttr = "wrong";
          }

          return (
            <button
              key={opt.id}
              id={`${idPrefix}-opt-${opt.id}`}
              type="button"
              disabled={checkedState !== "idle"}
              data-selected={isSelected ? "true" : "false"}
              data-state={stateAttr}
              onClick={() => {
                playTapSound(audioMuted);
                onSelectOption(opt.id);
              }}
              className="choice-tile p-4 text-left flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="min-w-[44px] h-11 px-2 rounded-xl bg-[#f6f1e6] border border-[#d6ccb8] font-arabic-compact text-lg font-bold text-[#9a4e1c] flex items-center justify-center shrink-0">
                  {opt.markSymbol}
                </span>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#5c6660]">
                    Pilihan {idx + 1}
                  </span>
                  <p className="text-xs sm:text-sm font-bold text-[#1f2421] leading-snug">
                    {opt.label}
                  </p>
                </div>
              </div>
              <span
                className="font-arabic-compact text-2xl font-bold text-[#1b4332] shrink-0"
                dir="rtl"
              >
                {opt.resultingWord}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
