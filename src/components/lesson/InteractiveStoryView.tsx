"use client";

import React, { useMemo, useState } from "react";
import {
  Volume2,
  Languages,
  BookOpen,
  Turtle,
  Sparkles,
  Lock,
  Layers,
} from "lucide-react";
import {
  InteractiveStoryStep,
  StoryClauseAnalysis,
  StoryParagraph,
  StoryWordToken,
} from "@/types/curriculum";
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

function getClausePalette(roleType?: StoryClauseAnalysis["roleType"]) {
  switch (roleType) {
    case "khabar":
      return {
        inlineBg: "bg-[#eaf3ee] text-[#122e22] border-[#1b4332]",
        chipActive: "bg-[#1b4332] text-[#fcfaf5] border-[#122e22]",
        chipIdle:
          "bg-[#eaf3ee] text-[#1b4332] border-[#a8c9b8] hover:border-[#1b4332]",
        badge: "bg-[#1b4332] text-[#fcfaf5]",
        panel: "bg-[#eaf3ee] border-[#1b4332]",
      };
    case "naat":
      return {
        inlineBg: "bg-[#f9efe6] text-[#5e2d0d] border-[#9a4e1c]",
        chipActive: "bg-[#9a4e1c] text-[#fcfaf5] border-[#723813]",
        chipIdle:
          "bg-[#f9efe6] text-[#9a4e1c] border-[#dfbfa6] hover:border-[#9a4e1c]",
        badge: "bg-[#9a4e1c] text-[#fcfaf5]",
        panel: "bg-[#f9efe6] border-[#9a4e1c]",
      };
    case "hal":
      return {
        inlineBg: "bg-[#f3f0e0] text-[#4a4218] border-[#7d6f2a]",
        chipActive: "bg-[#665b22] text-[#fcfaf5] border-[#4a4218]",
        chipIdle:
          "bg-[#f3f0e0] text-[#544b1b] border-[#d3c894] hover:border-[#665b22]",
        badge: "bg-[#665b22] text-[#fcfaf5]",
        panel: "bg-[#f3f0e0] border-[#7d6f2a]",
      };
    default:
      return {
        inlineBg: "bg-[#f6f1e6] text-[#1f2421] border-[#1b4332]",
        chipActive: "bg-[#1b4332] text-[#fcfaf5] border-[#122e22]",
        chipIdle:
          "bg-[#f6f1e6] text-[#1f2421] border-[#d6ccb8] hover:border-[#1b4332]",
        badge: "bg-[#1b4332] text-[#fcfaf5]",
        panel: "bg-[#f6f1e6] border-[#1b4332]",
      };
  }
}

function renderParagraphWithClauses(
  para: StoryParagraph,
  useFullHarakat: boolean,
  selectedClause: StoryClauseAnalysis | null,
  onSelectClause: (clause: StoryClauseAnalysis) => void
) {
  const sourceText = useFullHarakat
    ? para.textFull ?? para.fullArabic
    : para.textPartial ?? para.fullArabic;
  const clauses = para.clauses ?? [];
  if (clauses.length === 0) {
    return (
      <p
        className="font-arabic text-xl sm:text-2xl font-semibold text-[#1f2421] leading-loose text-right"
        dir="rtl"
      >
        {sourceText}
      </p>
    );
  }

  // Locate non-overlapping clause ranges inside sourceText
  const matches: Array<{
    start: number;
    end: number;
    clause: StoryClauseAnalysis;
    matchedStr: string;
  }> = [];

  for (const clause of clauses) {
    const candidates = useFullHarakat
      ? [clause.text, clause.textPartial].filter(Boolean)
      : [clause.textPartial, clause.text].filter(Boolean);
    for (const cand of candidates as string[]) {
      const idx = sourceText.indexOf(cand);
      if (idx !== -1) {
        const overlaps = matches.some(
          (m) => !(idx + cand.length <= m.start || idx >= m.end)
        );
        if (!overlaps) {
          matches.push({
            start: idx,
            end: idx + cand.length,
            clause,
            matchedStr: cand,
          });
        }
        break;
      }
    }
  }

  matches.sort((a, b) => a.start - b.start);

  const segments: React.ReactNode[] = [];
  let cursor = 0;
  matches.forEach((m, idx) => {
    if (m.start > cursor) {
      segments.push(
        <span key={`plain-${idx}`}>{sourceText.slice(cursor, m.start)}</span>
      );
    }
    const palette = getClausePalette(m.clause.roleType);
    const isSelected = selectedClause?.text === m.clause.text;
    segments.push(
      <button
        key={`clause-${idx}`}
        type="button"
        onClick={() => onSelectClause(m.clause)}
        className={`inline px-2 py-0.5 mx-0.5 rounded-lg border-b-2 transition-colors cursor-pointer ${
          palette.inlineBg
        } ${isSelected ? "ring-2 ring-[#1b4332] ring-offset-1" : ""}`}
        title={`${m.clause.role} — Klik untuk penjelasan I'rab al-Jumlah`}
      >
        {m.matchedStr}
      </button>
    );
    cursor = m.end;
  });
  if (cursor < sourceText.length) {
    segments.push(<span key="plain-tail">{sourceText.slice(cursor)}</span>);
  }

  return (
    <div
      className="font-arabic text-xl sm:text-2xl font-semibold text-[#1f2421] leading-loose text-right"
      dir="rtl"
    >
      {segments}
    </div>
  );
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
  const [clauseAnalysisMode, setClauseAnalysisMode] = useState(false);
  const [selectedClause, setSelectedClause] =
    useState<StoryClauseAnalysis | null>(null);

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

  const hasClauseAnalysis = useMemo(
    () => step.paragraphs.some((p) => Boolean(p.clauses && p.clauses.length > 0)),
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

  const handleSelectClause = (clause: StoryClauseAnalysis) => {
    setSelectedClause(clause);
    playArabicAudio({
      text: clause.text,
      muted: audioMuted,
    });
  };

  const handleToggleClauseMode = () => {
    setClauseAnalysisMode((prev) => {
      const next = !prev;
      if (next && !selectedClause) {
        const firstClause = step.paragraphs.find(
          (p) => p.clauses && p.clauses.length > 0
        )?.clauses?.[0];
        if (firstClause) setSelectedClause(firstClause);
      }
      return next;
    });
  };

  const selectedClausePalette = getClausePalette(selectedClause?.roleType);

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
                {hasClauseAnalysis && !isExamMode && (
                  <button
                    id="toggle-clause-analysis-btn"
                    type="button"
                    aria-pressed={clauseAnalysisMode}
                    onClick={handleToggleClauseMode}
                    className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      clauseAnalysisMode
                        ? "bg-[#1b4332] border-[#122e22] text-[#fcfaf5]"
                        : "bg-[#eaf3ee] border-[#a8c9b8] text-[#1b4332] hover:border-[#1b4332]"
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>
                      {clauseAnalysisMode
                        ? "Tutup Analisis Kalimat"
                        : "Mode Analisis Kalimat"}
                    </span>
                  </button>
                )}

                {hasDualHarakat &&
                  (toggleDisabled ? (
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
                  ))}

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

      {/* Mode Analisis Kalimat (I'rab al-Jumlah) Panel — Active when clauseAnalysisMode is ON */}
      {clauseAnalysisMode && hasClauseAnalysis ? (
        <div
          id="clause-analysis-panel"
          className={`p-4 sm:p-5 rounded-2xl border-[1.5px] space-y-3 transition-colors ${selectedClausePalette.panel}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#1b4332]" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#1f2421]">
                Mode Analisis Kalimat · I&apos;rab al-Jumlah
              </span>
            </div>
            <div
              id="clause-analysis-legend"
              className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold"
            >
              <span className="px-2 py-0.5 rounded-full bg-[#1b4332] text-[#fcfaf5]">
                Khabar
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#9a4e1c] text-[#fcfaf5]">
                Na&apos;at
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#665b22] text-[#fcfaf5]">
                Hal
              </span>
            </div>
          </div>

          {selectedClause ? (
            <div className="p-3.5 rounded-xl bg-[#ffffff] border border-[#d6ccb8] space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  id="clause-role-badge"
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${selectedClausePalette.badge}`}
                >
                  {selectedClause.role}
                </span>
                <p
                  id="clause-arabic-text"
                  className="font-arabic-compact text-xl sm:text-2xl font-bold text-[#1b4332] text-right"
                  dir="rtl"
                >
                  {selectedClause.text}
                </p>
              </div>
              <p
                id="clause-explanation-text"
                className="text-xs sm:text-sm text-[#1f2421] leading-relaxed pt-1 border-t border-[#e6dfd0]"
              >
                {selectedClause.explanation}
              </p>
            </div>
          ) : (
            <p className="text-xs sm:text-sm text-[#5c6660]">
              Klik klausa yang disorot pada teks di bawah untuk melihat kedudukan
              kalimat (Khabar, Na&apos;at, atau Hal) dan penjelasannya.
            </p>
          )}
        </div>
      ) : (
        /* Word Inspection Bar (Appears when any Arabic word is clicked) */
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
      )}

      {/* Story Dialogue Paragraphs with Clickable Word Tokens or Clause Analysis */}
      <div className="editorial-card p-4 sm:p-5 space-y-4">
        {step.paragraphs.map((para) => {
          const audioSource = para.textFull ?? para.fullArabic;
          return (
            <div
              key={para.id}
              className="p-3.5 rounded-xl bg-[#fcfaf5] border border-[#e6dfd0] space-y-2.5"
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

              {clauseAnalysisMode && para.clauses && para.clauses.length > 0 ? (
                <div className="space-y-2.5">
                  {renderParagraphWithClauses(
                    para,
                    effectiveFullHarakat,
                    selectedClause,
                    handleSelectClause
                  )}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-[#e6dfd0]">
                    {para.clauses.map((cl, cIdx) => {
                      const pal = getClausePalette(cl.roleType);
                      const active = selectedClause?.text === cl.text;
                      return (
                        <button
                          key={`${para.id}-cl-${cIdx}`}
                          id={`clause-chip-${para.id}-${cIdx}`}
                          type="button"
                          onClick={() => handleSelectClause(cl)}
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                            active ? pal.chipActive : pal.chipIdle
                          }`}
                        >
                          <span>{cl.role}</span>
                          <span className="font-arabic-compact text-sm" dir="rtl">
                            ({cl.textPartial ?? cl.text})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : para.words.length > 0 ? (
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
