"use client";

import React, { useEffect, useState } from "react";
import { Play, Volume2, BookOpen, Sparkles } from "lucide-react";
import { GrammarGuidebookStep } from "@/types/curriculum";
import { playArabicAudio, stopArabicAudio } from "@/lib/audio";

interface GrammarGuidebookViewProps {
  step: GrammarGuidebookStep;
  audioMuted: boolean;
  onReady: () => void;
}

export function GrammarGuidebookView({
  step,
  audioMuted,
  onReady,
}: GrammarGuidebookViewProps) {
  const [activeLineIdx, setActiveLineIdx] = useState(0);

  useEffect(() => {
    onReady();
    return () => stopArabicAudio();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step.id]);

  const currentLine = step.videoLines[activeLineIdx] ?? step.videoLines[0];

  const handlePlayLine = (idx: number) => {
    setActiveLineIdx(idx);
    const line = step.videoLines[idx];
    if (!line) return;
    playArabicAudio({
      text: line.arabic,
      muted: audioMuted,
    });
  };

  return (
    <div className="space-y-5 animate-editorial-enter">
      <div>
        <span className="inline-block px-2.5 py-1 rounded-lg bg-[#f9efe6] border border-[#dfbfa6] text-xs font-bold text-[#9a4e1c]">
          {step.badge}
        </span>
        <div className="flex flex-wrap items-baseline justify-between gap-2 mt-2">
          <h1 className="text-xl sm:text-2xl font-bold text-[#1f2421]">
            {step.title}
          </h1>
          <p
            className="font-arabic-compact text-xl sm:text-2xl font-bold text-[#1b4332]"
            dir="rtl"
          >
            {step.arabicTitle}
          </p>
        </div>
      </div>

      {/* Video AI #2 Mini Explainer */}
      <div className="editorial-card overflow-hidden">
        <div className="relative aspect-[16/8] bg-[#f6f1e6] border-b border-[#d6ccb8]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={step.posterImage}
            alt={step.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-0 inset-x-0 bg-[#1f2421]/92 text-[#fcfaf5] px-4 py-3">
            <p
              className="font-arabic-compact text-lg sm:text-xl font-bold text-center"
              dir="rtl"
            >
              {currentLine.arabic}
            </p>
            <p className="text-xs text-center text-[#f6f1e6] mt-1">
              {currentLine.indonesian}
            </p>
          </div>
        </div>

        <div className="p-3.5 bg-[#f6f1e6] flex flex-wrap items-center gap-2">
          {step.videoLines.map((line, i) => (
            <button
              key={line.id}
              type="button"
              onClick={() => handlePlayLine(i)}
              className={`px-3 py-1.5 rounded-xl border-[1.5px] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                i === activeLineIdx
                  ? "bg-[#9a4e1c] border-[#723813] text-[#fcfaf5]"
                  : "bg-[#ffffff] border-[#d6ccb8] text-[#1f2421] hover:border-[#9a4e1c]"
              }`}
            >
              <Play className="w-3.5 h-3.5" />
              <span>Segmen {i + 1}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 1-Page Interactive Guidebook Summary */}
      <div className="editorial-card p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1b4332]">
          <BookOpen className="w-4 h-4" />
          <span>{step.ruleTitle}</span>
        </div>
        <p className="text-sm text-[#5c6660] leading-relaxed">
          {step.ruleSummary}
        </p>

        <div className="space-y-2.5">
          {step.comparisons.map((row) => (
            <div
              key={row.label}
              className="p-3.5 rounded-xl bg-[#fcfaf5] border border-[#d6ccb8] grid sm:grid-cols-[120px_1fr_1fr] gap-3 items-center"
            >
              <span className="text-xs font-bold uppercase tracking-wide text-[#5c6660]">
                {row.label}
              </span>

              <button
                type="button"
                onClick={() =>
                  playArabicAudio({ text: row.masculine, muted: audioMuted })
                }
                className="p-2.5 rounded-xl bg-[#eaf3ee] border border-[#a8c9b8] flex items-center justify-between gap-2 text-left cursor-pointer hover:border-[#1b4332]"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#1b4332] block">
                    {step.colLeftHeader ?? "Laki-laki (ـكَ)"}
                  </span>
                  <span className="text-xs text-[#122e22]">
                    {row.masculineMeaning}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className="font-arabic-compact text-xl font-bold text-[#1b4332]"
                    dir="rtl"
                  >
                    {row.masculine}
                  </span>
                  <Volume2 className="w-3.5 h-3.5 text-[#1b4332]" />
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  playArabicAudio({ text: row.feminine, muted: audioMuted })
                }
                className="p-2.5 rounded-xl bg-[#f9efe6] border border-[#dfbfa6] flex items-center justify-between gap-2 text-left cursor-pointer hover:border-[#9a4e1c]"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#9a4e1c] block">
                    {step.colRightHeader ?? "Perempuan (ـكِ)"}
                  </span>
                  <span className="text-xs text-[#723813]">
                    {row.feminineMeaning}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className="font-arabic-compact text-xl font-bold text-[#9a4e1c]"
                    dir="rtl"
                  >
                    {row.feminine}
                  </span>
                  <Volume2 className="w-3.5 h-3.5 text-[#9a4e1c]" />
                </div>
              </button>
            </div>
          ))}
        </div>

        <div className="p-3.5 rounded-xl bg-[#eaf3ee] border border-[#a8c9b8] flex items-start gap-2.5 text-xs sm:text-sm text-[#122e22]">
          <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-[#1b4332]" />
          <p>{step.keyTakeaway}</p>
        </div>
      </div>
    </div>
  );
}
