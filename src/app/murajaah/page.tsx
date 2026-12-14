"use client";

import React, { useMemo, useState } from "react";
import {
  RotateCcw,
  Volume2,
  Turtle,
  CheckCircle2,
  Sparkles,
  Heart,
  XCircle,
  BookOpen,
  Search,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useProgress } from "@/context/ProgressContext";
import {
  getAllGlossaryEntries,
  getUnitWeakWordSeeds,
} from "@/data/registry";
import { SECTION_1_UNITS } from "@/data/section1-units";
import { SECTION_2_UNITS } from "@/data/section2-units";
import { SECTION_3_UNITS } from "@/data/section3-units";
import {
  normalizeArabic,
  playArabicAudio,
  playCompleteSound,
  playCorrectSound,
  playWrongSound,
} from "@/lib/audio";
import { WeakWordSeed } from "@/types/curriculum";

interface DrillCard extends WeakWordSeed {
  sourceTag: "weak" | "spiral";
}

type SectionScope = "all" | 1 | 2 | 3;

const ALL_PLAYABLE_UNITS = [
  ...SECTION_1_UNITS.filter((u) => u.hasFullContent),
  ...SECTION_2_UNITS.filter((u) => u.hasFullContent),
  ...SECTION_3_UNITS.filter((u) => u.hasFullContent),
];

function getUnitSectionId(unitId: string): number {
  const found = ALL_PLAYABLE_UNITS.find((u) => u.id === unitId);
  if (found) return found.sectionId;
  const num = Number(unitId.replace("u", ""));
  if (num >= 29) return 3;
  if (num >= 15) return 2;
  return 1;
}

function getUnitLabel(unitId: string): string {
  const num = Number(unitId.replace("u", ""));
  return Number.isFinite(num) && num > 0 ? `Unit ${num}` : "Unit 1";
}

function matchesSearchQuery(
  query: string,
  arabic: string,
  indonesian: string,
  transliteration: string,
  extra?: string
): boolean {
  const trimmed = query.trim();
  if (!trimmed) return true;
  const lower = trimmed.toLowerCase();
  const normQuery = normalizeArabic(trimmed);

  if (indonesian.toLowerCase().includes(lower)) return true;
  if (transliteration.toLowerCase().includes(lower)) return true;
  if (extra && extra.toLowerCase().includes(lower)) return true;
  if (normQuery && normalizeArabic(arabic).includes(normQuery)) return true;
  if (arabic.includes(trimmed)) return true;
  return false;
}

export default function MurajaahPage() {
  const { progress, markWeakWordMastered, addBonusXp, refillHearts } =
    useProgress();

  const [sectionScope, setSectionScope] = useState<SectionScope>("all");
  const [selectedUnitFilter, setSelectedUnitFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showAllGlossary, setShowAllGlossary] = useState(false);

  const [inDrill, setInDrill] = useState(false);
  const [drillDeck, setDrillDeck] = useState<DrillCard[]>([]);
  const [drillIdx, setDrillIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [checked, setChecked] = useState<"idle" | "correct" | "wrong">("idle");
  const [drillDone, setDrillDone] = useState(false);
  const [drillXp, setDrillXp] = useState(0);
  const [drillCorrectCount, setDrillCorrectCount] = useState(0);

  const scopedPlayableUnits = useMemo(() => {
    if (sectionScope === "all") return ALL_PLAYABLE_UNITS;
    return ALL_PLAYABLE_UNITS.filter((u) => u.sectionId === sectionScope);
  }, [sectionScope]);

  const unitFilters = useMemo(
    () => [
      {
        id: "all",
        label:
          sectionScope === "all"
            ? "Semua Unit (1–35)"
            : sectionScope === 1
              ? "Semua Unit A1 (1–14)"
              : sectionScope === 2
                ? "Semua Unit A2 (15–28)"
                : "Semua Unit B1 (29–35)",
      },
      ...scopedPlayableUnits.map((u) => ({
        id: u.id,
        label: `Unit ${u.unitNumber}`,
      })),
    ],
    [sectionScope, scopedPlayableUnits]
  );

  const allActiveWeak = useMemo(
    () => progress.weakWords.filter((w) => !w.masteredInReview),
    [progress.weakWords]
  );

  const sectionActiveWeak = useMemo(() => {
    if (sectionScope === "all") return allActiveWeak;
    return allActiveWeak.filter(
      (w) => getUnitSectionId(w.unitId) === sectionScope
    );
  }, [allActiveWeak, sectionScope]);

  const filteredActiveWeak = useMemo(() => {
    const byUnit =
      selectedUnitFilter === "all"
        ? sectionActiveWeak
        : sectionActiveWeak.filter((w) => w.unitId === selectedUnitFilter);
    return byUnit.filter((w) =>
      matchesSearchQuery(
        searchQuery,
        w.arabic,
        w.meaning,
        w.transliteration,
        w.grammarNote
      )
    );
  }, [sectionActiveWeak, selectedUnitFilter, searchQuery]);

  const filteredMasteredWeak = useMemo(() => {
    const mastered = progress.weakWords.filter((w) => w.masteredInReview);
    const bySec =
      sectionScope === "all"
        ? mastered
        : mastered.filter((w) => getUnitSectionId(w.unitId) === sectionScope);
    const byUnit =
      selectedUnitFilter === "all"
        ? bySec
        : bySec.filter((w) => w.unitId === selectedUnitFilter);
    return byUnit.filter((w) =>
      matchesSearchQuery(
        searchQuery,
        w.arabic,
        w.meaning,
        w.transliteration,
        w.grammarNote
      )
    );
  }, [progress.weakWords, sectionScope, selectedUnitFilter, searchQuery]);

  const allGlossary = useMemo(
    () =>
      getAllGlossaryEntries(
        selectedUnitFilter === "all" ? undefined : selectedUnitFilter,
        sectionScope === "all" ? undefined : sectionScope
      ),
    [selectedUnitFilter, sectionScope]
  );

  const filteredGlossary = useMemo(() => {
    return allGlossary.filter((entry) =>
      matchesSearchQuery(
        searchQuery,
        entry.arabic,
        entry.indonesian,
        entry.transliteration,
        `${entry.unitTitle} ${entry.note}`
      )
    );
  }, [allGlossary, searchQuery]);

  const visibleGlossary =
    searchQuery.trim() || showAllGlossary
      ? filteredGlossary
      : filteredGlossary.slice(0, 12);

  const countByUnit = useMemo(() => {
    const counts: Record<string, number> = { all: sectionActiveWeak.length };
    for (const w of sectionActiveWeak) {
      counts[w.unitId] = (counts[w.unitId] ?? 0) + 1;
    }
    return counts;
  }, [sectionActiveWeak]);

  const countBySection = useMemo(() => {
    const s1 = allActiveWeak.filter((w) => getUnitSectionId(w.unitId) === 1).length;
    const s2 = allActiveWeak.filter((w) => getUnitSectionId(w.unitId) === 2).length;
    const s3 = allActiveWeak.filter((w) => getUnitSectionId(w.unitId) === 3).length;
    return { all: allActiveWeak.length, s1, s2, s3 };
  }, [allActiveWeak]);

  const currentCard = drillDeck[drillIdx];

  const currentOptions = useMemo(() => {
    if (!currentCard) return [];
    const all = [
      currentCard.meaning,
      ...currentCard.distractorMeanings.slice(0, 3),
    ];
    return [...all].sort((a, b) => a.localeCompare(b));
  }, [currentCard]);

  const handleSelectSection = (nextScope: SectionScope) => {
    setSectionScope(nextScope);
    setSelectedUnitFilter("all");
    setShowAllGlossary(false);
  };

  /**
   * Builds a 5–8 question mixed review quiz automatically prioritizing
   * Weak Words within the active Section/Unit filter and topping up
   * with spiral seeds from the matching Section(s).
   */
  const startWeakWordsQuiz = () => {
    const chosen: DrillCard[] = [];
    const seenIds = new Set<string>();

    const unitActiveWeak =
      selectedUnitFilter === "all"
        ? sectionActiveWeak
        : sectionActiveWeak.filter((w) => w.unitId === selectedUnitFilter);

    const prioritizedWeak =
      unitActiveWeak.length > 0 ? unitActiveWeak : sectionActiveWeak;

    for (const w of prioritizedWeak) {
      if (chosen.length >= 8) break;
      if (!seenIds.has(w.id)) {
        seenIds.add(w.id);
        chosen.push({ ...w, sourceTag: "weak" });
      }
    }

    const targetMin = 6;
    if (chosen.length < targetMin) {
      const secArg = sectionScope === "all" ? undefined : sectionScope;
      const unitSeeds = getUnitWeakWordSeeds(
        selectedUnitFilter === "all" ? undefined : selectedUnitFilter,
        secArg
      );
      const sectionSeeds =
        unitSeeds.length < targetMin
          ? getUnitWeakWordSeeds(undefined, secArg)
          : unitSeeds;
      const allFallback =
        sectionSeeds.length < targetMin ? getUnitWeakWordSeeds() : sectionSeeds;

      for (const seed of [...unitSeeds, ...sectionSeeds, ...allFallback]) {
        if (chosen.length >= targetMin) break;
        if (!seenIds.has(seed.id)) {
          seenIds.add(seed.id);
          chosen.push({ ...seed, sourceTag: "spiral" });
        }
      }
    }

    setDrillDeck(chosen);
    setInDrill(true);
    setDrillIdx(0);
    setSelectedAnswer(null);
    setChecked("idle");
    setDrillDone(false);
    setDrillXp(0);
    setDrillCorrectCount(0);
  };

  const handleCheck = () => {
    if (!currentCard || !selectedAnswer) return;
    const isCorrect = selectedAnswer === currentCard.meaning;
    setChecked(isCorrect ? "correct" : "wrong");
    if (isCorrect) {
      playCorrectSound(progress.audioMuted);
      setDrillXp((x) => x + 10);
      setDrillCorrectCount((c) => c + 1);
      if (allActiveWeak.some((w) => w.id === currentCard.id)) {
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
      addBonusXp(Math.max(15, drillXp));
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
              Retensi Spaced &amp; Muraja&apos;ah Multi-Section (A1, A2 &amp; B1)
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1f2421] mt-1">
              Muraja&apos;ah &amp; Bank Kosakata
            </h1>
            <p className="text-sm text-[#5c6660] mt-1">
              Saring berdasarkan Section 1 (A1), Section 2 (A2), atau Section 3
              (B1), cari kosakata Arab/Indonesia Unit 1–35, atau latih kesalahan
              Anda.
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
                Skor Anda:{" "}
                <strong className="text-[#1b4332]">
                  {drillCorrectCount}/{drillDeck.length} benar
                </strong>{" "}
                · memperoleh{" "}
                <strong className="text-[#9a4e1c]">
                  +{Math.max(15, drillXp)} XP
                </strong>{" "}
                dan nyawa dipulihkan penuh (5/5 ♥).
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
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#9a4e1c]">
                      Soal {drillIdx + 1} dari {drillDeck.length}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#f6f1e6] border border-[#d6ccb8] text-[11px] font-bold text-[#1b4332]">
                      {getUnitLabel(currentCard.unitId)}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                        currentCard.sourceTag === "weak"
                          ? "bg-[#fdf2f1] border-[#eab7b2] text-[#b42318]"
                          : "bg-[#eaf3ee] border-[#a8c9b8] text-[#1b4332]"
                      }`}
                    >
                      {currentCard.sourceTag === "weak"
                        ? "Kesalahan Saya"
                        : "Spiral Review"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInDrill(false)}
                    className="text-xs font-semibold text-[#5c6660] hover:text-[#1f2421] cursor-pointer"
                  >
                    Tutup Sesi
                  </button>
                </div>

                {/* Progress Bar */}
                <div className="h-2.5 rounded-full bg-[#f6f1e6] border border-[#d6ccb8] overflow-hidden">
                  <div
                    className="h-full bg-[#1b4332] rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.round(
                        ((drillIdx + (checked !== "idle" ? 1 : 0)) /
                          Math.max(1, drillDeck.length)) *
                          100
                      )}%`,
                    }}
                  />
                </div>

                <div className="p-6 rounded-2xl bg-[#fcfaf5] border border-[#d6ccb8] text-center space-y-3">
                  <p
                    className="font-arabic text-3xl sm:text-4xl font-bold text-[#1b4332]"
                    dir="rtl"
                  >
                    {currentCard.arabic}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        playArabicAudio({
                          text: currentCard.arabic,
                          slow: false,
                          muted: progress.audioMuted,
                        })
                      }
                      className="btn-secondary px-4 py-2 text-xs inline-flex items-center gap-1.5"
                    >
                      <Volume2 className="w-4 h-4 text-[#1b4332]" />
                      <span>Normal (1x)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        playArabicAudio({
                          text: currentCard.arabic,
                          slow: true,
                          muted: progress.audioMuted,
                        })
                      }
                      className="btn-secondary px-3.5 py-2 text-xs inline-flex items-center gap-1.5"
                    >
                      <Turtle className="w-4 h-4 text-[#1b4332]" />
                      <span>Lambat (0.75x)</span>
                    </button>
                  </div>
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
                      id="murajaah-check-btn"
                      type="button"
                      disabled={!selectedAnswer}
                      onClick={handleCheck}
                      className="btn-primary px-6 py-2.5 text-sm uppercase tracking-wider"
                    >
                      Periksa
                    </button>
                  ) : (
                    <button
                      id="murajaah-next-btn"
                      type="button"
                      onClick={handleNext}
                      className="btn-primary px-6 py-2.5 text-sm uppercase tracking-wider"
                    >
                      {drillIdx + 1 < drillDeck.length
                        ? "Lanjutkan"
                        : "Selesaikan"}
                    </button>
                  )}
                </div>
              </div>
            )
          )
        ) : (
          <>
            {/* Multi-Section Selector (Semua / Section 1 A1 / Section 2 A2 / Section 3 B1) */}
            <div className="flex flex-wrap items-center gap-2">
              {[
                {
                  id: "all" as const,
                  label: "Semua Section (A1–B1)",
                  count: countBySection.all,
                },
                {
                  id: 1 as const,
                  label: "Section 1 · A1 (Unit 1–14)",
                  count: countBySection.s1,
                },
                {
                  id: 2 as const,
                  label: "Section 2 · A2 (Unit 15–28)",
                  count: countBySection.s2,
                },
                {
                  id: 3 as const,
                  label: "Section 3 · B1 (Unit 29–35)",
                  count: countBySection.s3,
                },
              ].map((tab) => {
                const active = sectionScope === tab.id;
                return (
                  <button
                    key={String(tab.id)}
                    id={`murajaah-section-${tab.id}`}
                    type="button"
                    onClick={() => handleSelectSection(tab.id)}
                    className={`px-3.5 py-2 rounded-xl border-[1.5px] text-xs sm:text-sm font-bold transition-colors cursor-pointer inline-flex items-center gap-2 ${
                      active
                        ? "bg-[#9a4e1c] border-[#723813] text-[#fcfaf5]"
                        : "bg-[#ffffff] border-[#d6ccb8] text-[#5c6660] hover:border-[#9a4e1c] hover:text-[#1f2421]"
                    }`}
                  >
                    <span>{tab.label}</span>
                    {tab.count > 0 && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                          active
                            ? "bg-[#723813] text-[#fcfaf5]"
                            : "bg-[#f9efe6] text-[#9a4e1c]"
                        }`}
                      >
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* CTA Hero Banner */}
            <div className="editorial-card p-5 sm:p-6 bg-[#f6f1e6] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1b4332]">
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {sectionActiveWeak.length > 0
                      ? `${sectionActiveWeak.length} Kata Lemah Siap Dilatih`
                      : `Sesi Kuis Otomatis 6 Soal (${
                          sectionScope === "all"
                            ? "Section 1–3"
                            : `Section ${sectionScope}`
                        })`}
                  </span>
                </div>
                <p className="text-sm text-[#5c6660]">
                  Menyusun kuis 5–8 soal otomatis dari kesalahan Anda pada
                  cakupan Section/Unit terpilih sekaligus memulihkan 5{" "}
                  <Heart className="w-3.5 h-3.5 inline text-[#b42318] fill-[#b42318]" />
                  .
                </p>
              </div>
              <button
                id="start-weak-words-quiz-btn"
                type="button"
                onClick={startWeakWordsQuiz}
                className="btn-primary px-5 py-3 text-sm inline-flex items-center justify-center gap-2 shrink-0"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Latih Kesalahan Saya (Weak Words)</span>
              </button>
            </div>

            {/* Live Search Bar (Arabic & Indonesian) */}
            <div className="relative">
              <Search className="w-4 h-4 text-[#5c6660] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="murajaah-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kosakata Arab (dengan/tanpa harakat) atau arti Indonesia... mis. apartemen, شفاء, peradaban, waktu"
                className="w-full pl-10 pr-10 py-3 rounded-2xl bg-[#ffffff] border-[1.5px] border-[#d6ccb8] focus:border-[#1b4332] focus:outline-none text-sm text-[#1f2421] placeholder:text-[#7c857f]"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Hapus pencarian"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-[#5c6660] hover:text-[#1f2421] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Filter per Unit (dynamic by Section) */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {unitFilters.map((uf) => {
                const active = selectedUnitFilter === uf.id;
                const count = countByUnit[uf.id] ?? 0;
                return (
                  <button
                    key={uf.id}
                    id={`murajaah-filter-${uf.id}`}
                    type="button"
                    onClick={() => {
                      setSelectedUnitFilter(uf.id);
                      setShowAllGlossary(false);
                    }}
                    className={`px-3 py-2 rounded-xl border-[1.5px] text-xs font-bold whitespace-nowrap transition-colors cursor-pointer inline-flex items-center gap-1.5 shrink-0 ${
                      active
                        ? "bg-[#1b4332] border-[#122e22] text-[#fcfaf5]"
                        : "bg-[#ffffff] border-[#d6ccb8] text-[#5c6660] hover:border-[#1b4332] hover:text-[#1f2421]"
                    }`}
                  >
                    <span>{uf.label}</span>
                    {count > 0 && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                          active
                            ? "bg-[#9a4e1c] text-[#fcfaf5]"
                            : "bg-[#f9efe6] text-[#9a4e1c]"
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Active Weak Words List */}
            <section className="space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#5c6660]">
                Perlu Perhatian Khusus ({filteredActiveWeak.length})
              </h2>

              {filteredActiveWeak.length === 0 ? (
                <div className="editorial-card p-6 text-center space-y-2">
                  <BookOpen className="w-8 h-8 mx-auto text-[#1b4332]" />
                  <p className="text-sm font-bold text-[#1f2421]">
                    {searchQuery.trim()
                      ? `Tidak ada catatan kesalahan yang cocok dengan "${searchQuery}".`
                      : selectedUnitFilter === "all"
                        ? "Belum ada catatan kesalahan aktif pada cakupan ini."
                        : `Tidak ada kesalahan aktif pada ${getUnitLabel(selectedUnitFilter)}.`}
                  </p>
                  <p className="text-xs text-[#5c6660] max-w-md mx-auto leading-relaxed">
                    Saat Anda menjawab keliru di Unit 1–35 maupun Checkpoint
                    1–5, kata tersebut otomatis tercatat di sini. Gunakan Bank
                    Kosakata di bawah untuk muraja&apos;ah mandiri kapan saja.
                  </p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3">
                  {filteredActiveWeak.map((word) => (
                    <div
                      key={word.id}
                      className="editorial-card p-4 flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-2 py-0.5 rounded-full bg-[#fdf2f1] border border-[#eab7b2] text-[10px] font-bold text-[#b42318]">
                            Keliru {word.mistakes}×
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-[#f6f1e6] border border-[#d6ccb8] text-[10px] font-bold text-[#1b4332]">
                            S{getUnitSectionId(word.unitId)} ·{" "}
                            {getUnitLabel(word.unitId)}
                          </span>
                        </div>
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
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              playArabicAudio({
                                text: word.arabic,
                                slow: false,
                                muted: progress.audioMuted,
                              })
                            }
                            aria-label={`Putar normal ${word.transliteration}`}
                            title="Normal (1x)"
                            className="p-2 rounded-xl bg-[#f6f1e6] border border-[#d6ccb8] text-[#1b4332] cursor-pointer hover:border-[#1b4332]"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              playArabicAudio({
                                text: word.arabic,
                                slow: true,
                                muted: progress.audioMuted,
                              })
                            }
                            aria-label={`Putar lambat ${word.transliteration}`}
                            title="Lambat (0.75x)"
                            className="p-2 rounded-xl bg-[#f6f1e6] border border-[#d6ccb8] text-[#5c6660] cursor-pointer hover:border-[#1b4332] hover:text-[#1b4332]"
                          >
                            <Turtle className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Mastered Weak Words History */}
            {filteredMasteredWeak.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#1b4332]">
                  Sudah Dikuasai Kembali ({filteredMasteredWeak.length})
                </h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {filteredMasteredWeak.map((word) => (
                    <div
                      key={word.id}
                      className="p-4 rounded-2xl bg-[#eaf3ee] border border-[#a8c9b8] flex items-center justify-between gap-3"
                    >
                      <div>
                        <span className="text-[10px] font-bold uppercase text-[#1b4332]">
                          S{getUnitSectionId(word.unitId)} ·{" "}
                          {getUnitLabel(word.unitId)}
                        </span>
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

            {/* Searchable Multi-Section Glossary */}
            <section className="space-y-3 pt-2 border-t border-[#e6dfd0]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#5c6660]">
                  Bank Kosakata &amp; Frasa Inti{" "}
                  {selectedUnitFilter !== "all"
                    ? getUnitLabel(selectedUnitFilter)
                    : sectionScope === "all"
                      ? "Section 1–3 (Unit 1–35)"
                      : sectionScope === 1
                        ? "Section 1 · A1 (Unit 1–14)"
                        : sectionScope === 2
                          ? "Section 2 · A2 (Unit 15–28)"
                          : "Section 3 · B1 (Unit 29–35)"}{" "}
                  ({filteredGlossary.length})
                </h2>
                {searchQuery.trim() && (
                  <span className="text-xs font-semibold text-[#1b4332]">
                    Hasil pencarian untuk &ldquo;{searchQuery}&rdquo;
                  </span>
                )}
              </div>

              {filteredGlossary.length === 0 ? (
                <div className="editorial-card p-6 text-center text-sm text-[#5c6660]">
                  Tidak ada kosakata yang cocok dengan kata kunci &ldquo;
                  {searchQuery}&rdquo;. Coba kata lain seperti{" "}
                  <strong>apartemen</strong>, <strong>peradaban</strong>,{" "}
                  <strong>ulama</strong>, <strong>وقت</strong>, atau{" "}
                  <strong>صادق</strong>.
                </div>
              ) : (
                <>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {visibleGlossary.map((entry) => (
                      <div
                        key={entry.id}
                        className="editorial-card p-4 flex flex-col justify-between gap-2.5 bg-[#ffffff]"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <span className="px-2 py-0.5 rounded-full bg-[#f6f1e6] border border-[#d6ccb8] text-[10px] font-bold text-[#9a4e1c] shrink-0">
                            {entry.sectionId === 3
                              ? "B1"
                              : entry.sectionId === 2
                                ? "A2"
                                : "A1"}{" "}
                            · U{entry.unitNumber} · {entry.unitTitle}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                playArabicAudio({
                                  text: entry.arabic,
                                  slow: false,
                                  muted: progress.audioMuted,
                                })
                              }
                              aria-label={`Putar normal ${entry.transliteration}`}
                              title="Normal (1x)"
                              className="p-1.5 rounded-lg bg-[#f6f1e6] border border-[#d6ccb8] text-[#1b4332] cursor-pointer hover:border-[#1b4332]"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                playArabicAudio({
                                  text: entry.arabic,
                                  slow: true,
                                  muted: progress.audioMuted,
                                })
                              }
                              aria-label={`Putar lambat ${entry.transliteration}`}
                              title="Lambat (0.75x)"
                              className="p-1.5 rounded-lg bg-[#f6f1e6] border border-[#d6ccb8] text-[#5c6660] cursor-pointer hover:border-[#1b4332] hover:text-[#1b4332]"
                            >
                              <Turtle className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <p
                          className="font-arabic-compact text-xl sm:text-2xl font-bold text-[#1b4332] text-right"
                          dir="rtl"
                        >
                          {entry.arabic}
                        </p>

                        <div className="space-y-0.5">
                          <p className="text-sm font-bold text-[#1f2421]">
                            {entry.indonesian}
                          </p>
                          <p className="text-xs text-[#5c6660]">
                            {entry.transliteration}
                          </p>
                          <p className="text-[11px] text-[#5c6660] pt-1 border-t border-[#e6dfd0]">
                            {entry.note}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {!searchQuery.trim() && filteredGlossary.length > 12 && (
                    <div className="text-center pt-1">
                      <button
                        type="button"
                        onClick={() => setShowAllGlossary((v) => !v)}
                        className="btn-secondary px-5 py-2.5 text-xs"
                      >
                        {showAllGlossary
                          ? "Tampilkan Lebih Ringkas"
                          : `Tampilkan Seluruh ${filteredGlossary.length} Frasa Inti`}
                      </button>
                    </div>
                  )}
                </>
              )}
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}
