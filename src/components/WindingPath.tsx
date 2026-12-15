"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Play,
  BookOpen,
  Headphones,
  Sparkles,
  PenTool,
  Mic,
  Award,
  Check,
  Lock,
  Flag,
  ChevronRight,
  ChevronDown,
  RotateCcw,
  ShieldCheck,
  Unlock,
  FileText,
} from "lucide-react";
import { SECTIONS, TOTAL_CURRICULUM_STATS } from "@/data/sections";
import { SECTION_1_UNITS } from "@/data/section1-units";
import { SECTION_2_UNITS } from "@/data/section2-units";
import { SECTION_3_UNITS } from "@/data/section3-units";
import { getCheckpointContent, getUnitContent } from "@/data/registry";
import { useProgress } from "@/context/ProgressContext";
import {
  CheckpointExamContent,
  NodeType,
  UnitGuidebook,
  UnitNodeDefinition,
  UnitSyllabus,
} from "@/types/curriculum";
import { GuidebookModal } from "@/components/GuidebookModal";
import { SyllabusPreviewModal } from "@/components/SyllabusPreviewModal";
import { CheckpointExamModal } from "@/components/Checkpoint1Modal";

const NODE_OFFSETS = [0, -42, -60, -20, 32, 56, 8];

function getNodeIcon(type: NodeType) {
  switch (type) {
    case "video_istima":
      return Play;
    case "vocab_wordbank":
      return Headphones;
    case "video_kaidah_guidebook":
      return BookOpen;
    case "grammar_pattern":
      return Sparkles;
    case "kitabah":
      return PenTool;
    case "story_kalam":
      return Mic;
    case "spiral_unit_test":
      return Award;
  }
}

export function WindingPath() {
  const {
    progress,
    isUnitUnlocked,
    isUnitCompleted,
    isSectionUnlocked,
    isNodeCompleted,
    isNodeUnlocked,
    isCheckpointUnlocked,
    isCheckpointCompleted,
    hasBadge,
    getCompletedNodeCount,
    setActiveSectionId,
    toggleAdminPreview,
  } = useProgress();

  const [selectedNode, setSelectedNode] = useState<UnitNodeDefinition | null>(
    null
  );
  const [activeGuidebook, setActiveGuidebook] = useState<UnitGuidebook | null>(
    null
  );
  const [previewUnit, setPreviewUnit] = useState<UnitSyllabus | null>(null);
  const [activeCheckpointExam, setActiveCheckpointExam] =
    useState<CheckpointExamContent | null>(null);

  const [manualExpanded, setManualExpanded] = useState<Record<string, boolean>>(
    {}
  );

  const activeSection =
    SECTIONS.find((s) => s.id === progress.activeSectionId) ?? SECTIONS[0];

  const sectionUnits = useMemo(() => {
    if (activeSection.id === 1) return SECTION_1_UNITS;
    if (activeSection.id === 2) return SECTION_2_UNITS;
    if (activeSection.id === 3) return SECTION_3_UNITS;
    return [];
  }, [activeSection.id]);

  const playableUnits = useMemo(
    () => sectionUnits.filter((u) => u.hasFullContent),
    [sectionUnits]
  );
  const upcomingUnits = useMemo(
    () => sectionUnits.filter((u) => !u.hasFullContent),
    [sectionUnits]
  );

  const currentSectionUnlocked = isSectionUnlocked(activeSection.id);

  const currentActiveUnitSyllabus =
    playableUnits.find(
      (u) => isUnitUnlocked(u.id) && !isUnitCompleted(u.id)
    ) ??
    playableUnits[0] ??
    SECTION_1_UNITS[0];

  const currentActiveUnitContent = getUnitContent(currentActiveUnitSyllabus.id);
  const currentActiveNode =
    currentActiveUnitContent?.nodes.find(
      (n) =>
        isNodeUnlocked(currentActiveUnitSyllabus.id, n.nodeNumber) &&
        !isNodeCompleted(n.id)
    ) ?? currentActiveUnitContent?.nodes[0];

  const totalPlayableNodes = Math.max(1, playableUnits.length * 7);
  const totalPlayableNodesDone = playableUnits.reduce(
    (sum, u) => sum + getCompletedNodeCount(u.id),
    0
  );
  const completedUnitsCount = playableUnits.filter((u) =>
    isUnitCompleted(u.id)
  ).length;
  const activeWeakCount = progress.weakWords.filter(
    (w) => !w.masteredInReview
  ).length;

  const checkpoint1Exam = getCheckpointContent("cp01");
  const checkpoint2Exam = getCheckpointContent("cp02");
  const checkpoint3Exam = getCheckpointContent("cp03");
  const checkpoint4Exam = getCheckpointContent("cp04");
  const checkpoint5Exam = getCheckpointContent("cp05");
  const checkpoint6Exam = getCheckpointContent("cp06");

  const cp1Unlocked = isCheckpointUnlocked("cp01");
  const cp1Completed = isCheckpointCompleted("cp01");
  const hasCp1Badge = hasBadge("fondasi-paruh-1");

  const cp2Unlocked = isCheckpointUnlocked("cp02");
  const cp2Completed = isCheckpointCompleted("cp02");
  const hasCp2Badge = hasBadge("fondasi-a1");

  const cp3Unlocked = isCheckpointUnlocked("cp03");
  const cp3Completed = isCheckpointCompleted("cp03");
  const hasCp3Badge = hasBadge("dasar-a2-paruh-1");

  const cp4Unlocked = isCheckpointUnlocked("cp04");
  const cp4Completed = isCheckpointCompleted("cp04");
  const hasCp4Badge = hasBadge("dasar-a2");

  const cp5Unlocked = isCheckpointUnlocked("cp05");
  const cp5Completed = isCheckpointCompleted("cp05");
  const hasCp5Badge = hasBadge("menengah-b1-paruh-1");

  const cp6Unlocked = isCheckpointUnlocked("cp06");
  const cp6Completed = isCheckpointCompleted("cp06");
  const hasCp6Badge = hasBadge("menengah-b1");

  const isUnitExpanded = (unitId: string) => {
    if (unitId in manualExpanded) return manualExpanded[unitId];
    return unitId === currentActiveUnitSyllabus.id;
  };

  const toggleUnitExpanded = (unitId: string) => {
    setManualExpanded((prev) => ({
      ...prev,
      [unitId]: !isUnitExpanded(unitId),
    }));
  };

  const jumpToUnit = (unitId: string) => {
    setManualExpanded((prev) => ({ ...prev, [unitId]: true }));
    const el = document.getElementById(`unit-section-${unitId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const jumpToElement = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-10">
      {/* Section Tabs Bar (Quick switch A1–B2) */}
      <div className="no-print mb-6 flex items-center gap-2 overflow-x-auto pb-1">
        {SECTIONS.map((sec) => {
          const isCurrent = sec.id === activeSection.id;
          const secUnlocked = isSectionUnlocked(sec.id);
          const isPreview = sec.status === "preview";
          const isB2Ready = sec.id === 4 && isPreview && secUnlocked;
          return (
            <button
              key={sec.id}
              id={`section-tab-${sec.code.toLowerCase()}`}
              type="button"
              onClick={() => {
                setActiveSectionId(sec.id);
                setSelectedNode(null);
              }}
              className={`px-3.5 py-2 rounded-xl border-[1.5px] text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer flex items-center gap-2 shrink-0 ${
                isCurrent
                  ? "bg-[#1b4332] text-[#fcfaf5] border-[#122e22]"
                  : "bg-[#ffffff] text-[#5c6660] border-[#d6ccb8] hover:border-[#1b4332] hover:text-[#1f2421]"
              }`}
            >
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                  isCurrent
                    ? "bg-[#122e22] text-[#fcfaf5]"
                    : "bg-[#f6f1e6] text-[#1b4332]"
                }`}
              >
                {sec.code}
              </span>
              <span>{sec.shortLabel.replace(`${sec.code} `, "")}</span>
              {!isPreview && (sec.id === 2 || sec.id === 3) && (
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded font-bold inline-flex items-center gap-1 ${
                    secUnlocked
                      ? isCurrent
                        ? "bg-[#fcfaf5] text-[#1b4332]"
                        : "bg-[#eaf3ee] text-[#1b4332] border border-[#a8c9b8]"
                      : isCurrent
                        ? "bg-[#9a4e1c] text-[#fcfaf5]"
                        : "bg-[#f9efe6] text-[#9a4e1c]"
                  }`}
                >
                  {!secUnlocked && <Lock className="w-2.5 h-2.5" />}
                  {secUnlocked ? "Aktif · 14 Unit" : "Terkunci"}
                </span>
              )}
              {isPreview && (
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded font-bold inline-flex items-center gap-1 ${
                    isB2Ready
                      ? isCurrent
                        ? "bg-[#fcfaf5] text-[#1b4332]"
                        : "bg-[#eaf3ee] text-[#1b4332] border border-[#a8c9b8]"
                      : isCurrent
                        ? "bg-[#9a4e1c] text-[#fcfaf5]"
                        : "bg-[#f6f1e6] text-[#5c6660]"
                  }`}
                >
                  {isB2Ready && <Unlock className="w-2.5 h-2.5" />}
                  {isB2Ready ? "Terbuka · Siap Dimulai" : "Pratinjau"}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* SECTION 4 PREVIEW ROADMAP (Level B2 · Teks Gundul) */}
      {activeSection.status === "preview" ? (
        <div className="space-y-6 animate-editorial-enter">
          {activeSection.id === 4 && currentSectionUnlocked && (
            <div
              id="section-4-unlocked-banner"
              className="p-4 sm:p-5 rounded-2xl bg-[#eaf3ee] border-[1.5px] border-[#1b4332] flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#1b4332] text-[#fcfaf5] flex items-center justify-center shrink-0">
                  <Unlock className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#122e22]">
                    Section 4 (Level B2 · Kemahiran &amp; Teks Gundul) — Terbuka!
                  </p>
                  <p className="text-xs text-[#1b4332] mt-0.5 leading-relaxed">
                    Selamat atas kelulusan Checkpoint 6 (Lencana Menengah B1)!
                    Pratinjau silabus Level B2 kini siap dimulai pada pembaruan
                    kurikulum berikutnya.
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#1b4332] text-[#fcfaf5] text-xs font-bold">
                Lulus Menengah B1 ✓
              </span>
            </div>
          )}

          <div className="editorial-card p-6 sm:p-8 bg-[#ffffff]">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <div
                  className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-bold ${
                    activeSection.id === 4 && currentSectionUnlocked
                      ? "bg-[#eaf3ee] border-[#1b4332] text-[#1b4332]"
                      : "bg-[#f9efe6] border-[#dfbfa6] text-[#9a4e1c]"
                  }`}
                >
                  <span>
                    {activeSection.id === 4 && currentSectionUnlocked
                      ? "Terbuka · Siap Dimulai · Level B2"
                      : `Pratinjau Kurikulum · Level ${activeSection.code}`}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-[#1f2421] mt-3">
                  {activeSection.title}
                </h1>
                <p className="text-sm sm:text-base text-[#5c6660] mt-2 max-w-2xl leading-relaxed">
                  {activeSection.description}
                </p>
              </div>
              <p
                className="font-arabic-compact text-3xl sm:text-4xl font-bold text-[#1b4332] text-right shrink-0"
                dir="rtl"
              >
                {activeSection.arabicTitle}
              </p>
            </div>

            <div className="mt-6 grid sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-xl bg-[#f6f1e6] border border-[#d6ccb8]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5c6660]">
                  Cakupan Level
                </p>
                <p className="text-base font-bold text-[#1f2421] mt-1">
                  {activeSection.unitCount} Unit ·{" "}
                  {activeSection.checkpointCount} Checkpoint
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#f6f1e6] border border-[#d6ccb8]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5c6660]">
                  Maharah Kitabah Wajib
                </p>
                <p className="text-sm font-bold text-[#1b4332] mt-1">
                  {activeSection.kitabahSummary}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#f6f1e6] border border-[#d6ccb8]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5c6660]">
                  Syarat Buka Kunci
                </p>
                <p
                  className={`text-sm font-bold mt-1 ${
                    activeSection.id === 4 && currentSectionUnlocked
                      ? "text-[#1b4332]"
                      : "text-[#9a4e1c]"
                  }`}
                >
                  {activeSection.id === 4 && currentSectionUnlocked
                    ? "Tuntas · Lulus Checkpoint 6 (Menengah B1 ✓)"
                    : `Tuntaskan Checkpoint Section ${activeSection.id - 1} (≥80%)`}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#5c6660] mb-3">
                Silabus Awal {activeSection.shortLabel}
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {activeSection.previewUnits.map((u) => (
                  <div
                    key={u.unitNumber}
                    className="p-4 rounded-xl bg-[#fcfaf5] border border-[#d6ccb8] flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold text-[#9a4e1c]">
                        Unit {u.unitNumber}
                      </span>
                      <span
                        className="font-arabic-compact text-lg font-bold text-[#1b4332]"
                        dir="rtl"
                      >
                        {u.arabicTitle}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#1f2421]">
                        {u.indonesianTitle}
                      </p>
                      <p className="text-xs text-[#5c6660] mt-1">{u.focus}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#e6dfd0] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setActiveSectionId(3)}
                className="btn-primary px-5 py-2.5 text-sm"
              >
                Buka Section 3 (B1 Narasi)
              </button>
              <Link
                href="/huruf"
                className="btn-secondary px-4 py-2.5 text-sm inline-flex items-center gap-2"
              >
                <PenTool className="w-4 h-4 text-[#1b4332]" />
                <span>Coba Lab Ta&apos;bir B1–B2</span>
              </Link>
            </div>
          </div>
        </div>
      ) : (
        /* ACTIVE WINDING PATH: SECTION 1 (A1: U1–14), SECTION 2 (A2: U15–28), & SECTION 3 (B1: U29–42) */
        <div className="grid xl:grid-cols-[1fr_310px] gap-8 items-start min-w-0">
          {/* Main Winding Path Column */}
          <div className="space-y-6 min-w-0 w-full">
            {/* Section Intro Strip */}
            <div className="flex items-end justify-between gap-4 border-b border-[#e6dfd0] pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#9a4e1c]">
                  {activeSection.id === 1
                    ? `Section 1 dari ${TOTAL_CURRICULUM_STATS.sections} · 14 Unit Aktif Penuh (98 Node) + 2 Checkpoint`
                    : activeSection.id === 2
                      ? `Section 2 dari ${TOTAL_CURRICULUM_STATS.sections} · 14 Unit Aktif Penuh (98 Node) + 2 Checkpoint (CP3 & CP4)`
                      : `Section 3 dari ${TOTAL_CURRICULUM_STATS.sections} · 14 Unit Aktif Penuh (98 Node) + 2 Checkpoint (CP5 & CP6)`}
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold text-[#1f2421] mt-1">
                  {activeSection.id === 1
                    ? "Jalur Fondasi A1 Lengkap"
                    : activeSection.id === 2
                      ? "Jalur Harian A2 Lengkap (Unit 15–28)"
                      : "Jalur Narasi & Opini B1 Lengkap (Unit 29–42)"}
                </h1>
              </div>
              <p
                className="font-arabic-compact text-2xl sm:text-3xl font-bold text-[#1b4332] hidden sm:block"
                dir="rtl"
              >
                {activeSection.arabicTitle}
              </p>
            </div>

            {/* Section 2 Lock / Unlock Status Banner */}
            {activeSection.id === 2 && !currentSectionUnlocked && (
              <div
                id="section-2-locked-banner"
                className="editorial-card p-5 bg-[#f9efe6] border-[#9a4e1c] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#9a4e1c] text-[#fcfaf5] flex items-center justify-center shrink-0 mt-0.5">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#1f2421]">
                      Section 2 (Level A2) Terkunci — Mastery Unlock
                    </p>
                    <p className="text-xs text-[#5c6660] mt-0.5 leading-relaxed">
                      Lulus <strong>Checkpoint 2</strong> (≥80%) di akhir
                      Section 1 untuk membuka Unit 15–28 secara otomatis, atau
                      aktifkan <strong>Mode Pratinjau Admin</strong> untuk
                      pengujian langsung. Anda tetap bisa membaca seluruh
                      Guidebook Unit 15–28 sekarang.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveSectionId(1)}
                    className="btn-secondary px-3.5 py-2 text-xs"
                  >
                    Ke Section 1
                  </button>
                  <button
                    id="section-2-enable-admin-btn"
                    type="button"
                    onClick={toggleAdminPreview}
                    className="btn-terracotta px-3.5 py-2 text-xs"
                  >
                    Aktifkan Mode Admin
                  </button>
                </div>
              </div>
            )}

            {activeSection.id === 2 && currentSectionUnlocked && (
              <div
                id="section-2-unlocked-badge"
                className="p-4 rounded-2xl bg-[#eaf3ee] border-[1.5px] border-[#1b4332] flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-[#122e22]">
                  <Unlock className="w-4 h-4 text-[#1b4332] shrink-0" />
                  <span>
                    Section 2 (Level A2 · Unit 15–28) Aktif Penuh — Keyboard A2
                    (Hamzah, ة/ت, Alif Fariqah) + Popover Akar Kata (Jadzr)!
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#1b4332] text-[#fcfaf5] text-[10px] font-bold">
                  {hasCp4Badge
                    ? "Lulus Dasar A2 ✓"
                    : progress.adminPreviewMode
                      ? "Mode Admin Aktif"
                      : "Lulus Fondasi A1 ✓"}
                </span>
              </div>
            )}

            {/* Section 3 (Level B1) Lock / Unlock Status Banner */}
            {activeSection.id === 3 && !currentSectionUnlocked && (
              <div
                id="section-3-locked-banner"
                className="editorial-card p-5 bg-[#f9efe6] border-[#9a4e1c] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#9a4e1c] text-[#fcfaf5] flex items-center justify-center shrink-0 mt-0.5">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#1f2421]">
                      Section 3 (Level B1 · Narasi &amp; Opini) Terkunci — Mastery Unlock
                    </p>
                    <p className="text-xs text-[#5c6660] mt-0.5 leading-relaxed">
                      Lulus <strong>Checkpoint 4</strong> (≥80%) di akhir
                      Section 2 untuk membuka Unit 29–42 secara otomatis, atau
                      aktifkan <strong>Mode Pratinjau Admin</strong> untuk
                      pengujian langsung. Anda tetap bisa membaca seluruh
                      Guidebook Unit 29–42 sekarang.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveSectionId(2)}
                    className="btn-secondary px-3.5 py-2 text-xs"
                  >
                    Ke Section 2
                  </button>
                  <button
                    id="section-3-enable-admin-btn"
                    type="button"
                    onClick={toggleAdminPreview}
                    className="btn-terracotta px-3.5 py-2 text-xs"
                  >
                    Aktifkan Mode Admin
                  </button>
                </div>
              </div>
            )}

            {activeSection.id === 3 && currentSectionUnlocked && (
              <div
                id="section-3-unlocked-badge"
                className="p-4 rounded-2xl bg-[#eaf3ee] border-[1.5px] border-[#1b4332] flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-[#122e22]">
                  <Unlock className="w-4 h-4 text-[#1b4332] shrink-0" />
                  <span>
                    Section 3 (Level B1 · Unit 29–42) Aktif Penuh — Harakat
                    Parsial ↔ Penuh · Harakat Selector I&apos;rab · Mode Analisis
                    Kalimat!
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#1b4332] text-[#fcfaf5] text-[10px] font-bold">
                  {hasCp6Badge
                    ? "Lulus Menengah B1 ✓"
                    : hasCp5Badge
                      ? "Lulus B1 Paruh 1 ✓"
                      : progress.adminPreviewMode
                        ? "Mode Admin Aktif"
                        : "Lulus Dasar A2 ✓"}
                </span>
              </div>
            )}

            {/* Quick Unit & Checkpoint Jump Strip */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {sectionUnits.map((u) => {
                const unlocked = isUnitUnlocked(u.id);
                const done = isUnitCompleted(u.id);
                const isActive =
                  u.hasFullContent && u.id === currentActiveUnitSyllabus.id;
                return (
                  <React.Fragment key={u.id}>
                    <button
                      id={`jump-unit-${u.id}`}
                      type="button"
                      onClick={() =>
                        u.hasFullContent
                          ? jumpToUnit(u.id)
                          : jumpToElement(`unit-preview-section-${u.id}`)
                      }
                      className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold whitespace-nowrap transition-colors cursor-pointer inline-flex items-center gap-1 shrink-0 ${
                        done
                          ? "bg-[#eaf3ee] border-[#1b4332] text-[#1b4332]"
                          : isActive
                            ? "bg-[#1b4332] border-[#122e22] text-[#fcfaf5]"
                            : unlocked && u.hasFullContent
                              ? "bg-[#ffffff] border-[#1b4332] text-[#1b4332]"
                              : "bg-[#f6f1e6] border-[#d6ccb8] text-[#5c6660] hover:border-[#1b4332]"
                      }`}
                    >
                      {done && <Check className="w-3 h-3" />}
                      <span>U{u.unitNumber}</span>
                    </button>

                    {u.checkpointAfter && (
                      <button
                        id={`jump-checkpoint-${u.checkpointAfter.checkpointNumber}`}
                        type="button"
                        onClick={() =>
                          jumpToElement(
                            `checkpoint-${u.checkpointAfter!.checkpointNumber}`
                          )
                        }
                        className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold whitespace-nowrap cursor-pointer inline-flex items-center gap-1 shrink-0 ${
                          isCheckpointCompleted(u.checkpointAfter.id)
                            ? "bg-[#eaf3ee] border-[#1b4332] text-[#1b4332]"
                            : isCheckpointUnlocked(u.checkpointAfter.id) &&
                                getCheckpointContent(u.checkpointAfter.id)
                              ? "bg-[#9a4e1c] border-[#723813] text-[#fcfaf5]"
                              : "bg-[#f6f1e6] border-[#d6ccb8] text-[#5c6660]"
                        }`}
                      >
                        <Flag className="w-3 h-3" />
                        <span>CP{u.checkpointAfter.checkpointNumber}</span>
                      </button>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* PLAYABLE UNITS (7 NODES EACH) + ACTIVE CHECKPOINTS */}
            <div className="space-y-6">
              {playableUnits.map((syllabus) => {
                const content = getUnitContent(syllabus.id);
                if (!content) return null;

                const unitUnlocked = isUnitUnlocked(syllabus.id);
                const unitDone = isUnitCompleted(syllabus.id);
                const completedCount = getCompletedNodeCount(syllabus.id);
                const expanded = isUnitExpanded(syllabus.id);
                const activeNodeInUnit = content.nodes.find(
                  (n) =>
                    isNodeUnlocked(syllabus.id, n.nodeNumber) &&
                    !isNodeCompleted(n.id)
                );

                const checkpointMeta = syllabus.checkpointAfter;
                const checkpointExam = checkpointMeta
                  ? getCheckpointContent(checkpointMeta.id)
                  : null;
                const cpUnlocked = checkpointMeta
                  ? isCheckpointUnlocked(checkpointMeta.id)
                  : false;
                const cpCompleted = checkpointMeta
                  ? isCheckpointCompleted(checkpointMeta.id)
                  : false;
                const cpBadgeEarned = checkpointMeta?.badgeId
                  ? hasBadge(checkpointMeta.badgeId)
                  : false;

                return (
                  <section
                    key={syllabus.id}
                    id={`unit-section-${syllabus.id}`}
                    aria-labelledby={`unit-${syllabus.unitNumber}-heading`}
                    className="space-y-4 scroll-mt-20"
                  >
                    {/* Unit Editorial Header Banner */}
                    <div
                      className={`rounded-2xl border-[1.5px] p-5 sm:p-6 transition-colors ${
                        unitUnlocked
                          ? "bg-[#1b4332] text-[#fcfaf5] border-[#122e22]"
                          : "bg-[#f6f1e6] text-[#1f2421] border-[#d6ccb8]"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="min-w-0">
                          <div
                            className={`flex items-center gap-2 flex-wrap text-xs font-bold uppercase tracking-wider ${
                              unitUnlocked
                                ? "text-[#f6f1e6]/80"
                                : "text-[#9a4e1c]"
                            }`}
                          >
                            <span>
                              Unit {syllabus.unitNumber} · Level {syllabus.level}
                            </span>
                            <span>•</span>
                            <span>{completedCount}/7 Node Selesai</span>
                            {unitDone && (
                              <span className="px-2 py-0.5 rounded-full bg-[#fcfaf5] text-[#1b4332] text-[10px]">
                                Tuntas
                              </span>
                            )}
                            {!unitUnlocked && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ffffff] text-[#5c6660] border border-[#d6ccb8] text-[10px]">
                                <Lock className="w-2.5 h-2.5" />
                                Terkunci
                              </span>
                            )}
                          </div>
                          <h2
                            id={`unit-${syllabus.unitNumber}-heading`}
                            className="text-xl sm:text-2xl font-bold mt-1"
                          >
                            {content.indonesianTitle}
                          </h2>
                          <p
                            className={`font-arabic-compact text-2xl sm:text-3xl font-bold mt-1 text-right sm:text-left ${
                              unitUnlocked ? "text-[#f6f1e6]" : "text-[#1b4332]"
                            }`}
                            dir="rtl"
                          >
                            {content.arabicTitle}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            id={`unit-${syllabus.unitNumber}-guidebook-btn`}
                            type="button"
                            onClick={() => setActiveGuidebook(content.guidebook)}
                            className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border-[1.5px] border-b-[3.5px] font-bold text-xs sm:text-sm transition-colors cursor-pointer ${
                              unitUnlocked
                                ? "bg-[#fcfaf5] text-[#1b4332] border-[#122e22] hover:bg-[#f6f1e6]"
                                : "bg-[#ffffff] text-[#1b4332] border-[#d6ccb8] hover:border-[#1b4332]"
                            }`}
                          >
                            <BookOpen className="w-4 h-4" />
                            <span>Guidebook</span>
                          </button>

                          <button
                            id={`unit-${syllabus.unitNumber}-expand-btn`}
                            type="button"
                            onClick={() => toggleUnitExpanded(syllabus.id)}
                            aria-expanded={expanded}
                            className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border-[1.5px] font-bold text-xs sm:text-sm transition-colors cursor-pointer ${
                              unitUnlocked
                                ? "bg-[#122e22] text-[#fcfaf5] border-[#0d2219] hover:bg-[#0d2219]"
                                : "bg-[#ffffff] text-[#1f2421] border-[#d6ccb8] hover:border-[#1b4332]"
                            }`}
                          >
                            <span>{expanded ? "Ringkas" : "Buka 7 Node"}</span>
                            <ChevronDown
                              className={`w-4 h-4 transition-transform ${
                                expanded ? "rotate-180" : ""
                              }`}
                            />
                          </button>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div
                        className={`mt-4 h-2 rounded-full overflow-hidden ${
                          unitUnlocked ? "bg-[#122e22]" : "bg-[#e6dfd0]"
                        }`}
                      >
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            unitUnlocked ? "bg-[#f6f1e6]" : "bg-[#1b4332]"
                          }`}
                          style={{
                            width: `${Math.round((completedCount / 7) * 100)}%`,
                          }}
                        />
                      </div>

                      {/* Compact 7-Node Mini-Strip when collapsed */}
                      {!expanded && (
                        <div className="mt-4 pt-3.5 border-t border-current/15 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {content.nodes.map((node) => {
                              const nDone = isNodeCompleted(node.id);
                              const nOpen = isNodeUnlocked(
                                syllabus.id,
                                node.nodeNumber
                              );
                              return (
                                <button
                                  key={node.id}
                                  type="button"
                                  onClick={() => {
                                    setManualExpanded((p) => ({
                                      ...p,
                                      [syllabus.id]: true,
                                    }));
                                    setSelectedNode(node);
                                  }}
                                  title={`Node ${node.nodeNumber}: ${node.title}`}
                                  className={`w-8 h-8 rounded-full text-xs font-bold border-[1.5px] flex items-center justify-center cursor-pointer transition-colors ${
                                    nDone
                                      ? "bg-[#fcfaf5] text-[#1b4332] border-[#1b4332]"
                                      : nOpen
                                        ? "bg-[#9a4e1c] text-[#fcfaf5] border-[#723813]"
                                        : unitUnlocked
                                          ? "bg-[#122e22] text-[#f6f1e6]/60 border-[#0d2219]"
                                          : "bg-[#ffffff] text-[#7c857f] border-[#d6ccb8]"
                                  }`}
                                >
                                  {nDone ? (
                                    <Check className="w-3.5 h-3.5" />
                                  ) : (
                                    node.nodeNumber
                                  )}
                                </button>
                              );
                            })}
                          </div>
                          <span
                            className={`text-xs ${
                              unitUnlocked
                                ? "text-[#f6f1e6]/80"
                                : "text-[#5c6660]"
                            }`}
                          >
                            {syllabus.microGrammar}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Expanded Winding Path of 7 Nodes */}
                    {expanded && (
                      <div className="relative py-4 flex flex-col items-center animate-editorial-enter">
                        <div
                          aria-hidden="true"
                          className="absolute top-10 bottom-10 w-[2px] border-l-2 border-dashed border-[#d6ccb8]"
                        />

                        <div className="w-full flex flex-col items-center gap-6 relative z-10">
                          {content.nodes.map((node, index) => {
                            const unlocked = isNodeUnlocked(
                              syllabus.id,
                              node.nodeNumber
                            );
                            const completed = isNodeCompleted(node.id);
                            const isCurrent =
                              activeNodeInUnit?.id === node.id &&
                              syllabus.id === currentActiveUnitSyllabus.id;
                            const isSelected = selectedNode?.id === node.id;
                            const isTerracottaNode =
                              node.type === "video_istima" ||
                              node.type === "video_kaidah_guidebook" ||
                              node.type === "spiral_unit_test";
                            const Icon = getNodeIcon(node.type);
                            const offset = NODE_OFFSETS[index] ?? 0;

                            let nodeClasses =
                              "bg-[#f6f1e6] border-[#d6ccb8] text-[#7c857f]";
                            if (completed) {
                              nodeClasses =
                                "bg-[#1b4332] border-[#122e22] text-[#fcfaf5]";
                            } else if (unlocked && isTerracottaNode) {
                              nodeClasses =
                                "bg-[#9a4e1c] border-[#723813] text-[#fcfaf5]";
                            } else if (unlocked) {
                              nodeClasses =
                                "bg-[#1b4332] border-[#122e22] text-[#fcfaf5]";
                            }

                            return (
                              <div
                                key={node.id}
                                className="w-full flex flex-col items-center"
                              >
                                <div
                                  className="flex flex-col items-center relative"
                                  style={{
                                    transform: `translateX(${offset}px)`,
                                  }}
                                >
                                  {isCurrent && !completed && (
                                    <div className="mb-2 px-3 py-1 rounded-lg bg-[#ffffff] border-[1.5px] border-[#1b4332] text-[11px] font-bold uppercase tracking-wider text-[#1b4332] animate-gentle-bob">
                                      Mulai
                                    </div>
                                  )}

                                  <button
                                    id={`path-node-${node.id}`}
                                    type="button"
                                    onClick={() =>
                                      setSelectedNode(isSelected ? null : node)
                                    }
                                    className={`relative w-[76px] h-[76px] path-node-btn flex flex-col items-center justify-center ${nodeClasses} ${
                                      isCurrent
                                        ? "ring-4 ring-[#eaf3ee] ring-offset-2 ring-offset-[#fcfaf5]"
                                        : ""
                                    }`}
                                    aria-label={`Unit ${syllabus.unitNumber} Node ${node.nodeNumber}: ${node.title}`}
                                  >
                                    {completed ? (
                                      <Check
                                        className="w-7 h-7"
                                        strokeWidth={2.8}
                                      />
                                    ) : unlocked ? (
                                      <Icon
                                        className="w-7 h-7"
                                        strokeWidth={2.1}
                                      />
                                    ) : (
                                      <Lock
                                        className="w-6 h-6"
                                        strokeWidth={2}
                                      />
                                    )}
                                    <span
                                      className={`absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center border-[1.5px] ${
                                        completed
                                          ? "bg-[#fcfaf5] text-[#1b4332] border-[#1b4332]"
                                          : unlocked
                                            ? "bg-[#fcfaf5] text-[#9a4e1c] border-[#9a4e1c]"
                                            : "bg-[#fcfaf5] text-[#5c6660] border-[#d6ccb8]"
                                      }`}
                                    >
                                      {node.nodeNumber}
                                    </span>
                                  </button>

                                  <div className="mt-2 text-center max-w-[200px]">
                                    <p
                                      className={`text-xs font-bold leading-snug ${
                                        unlocked
                                          ? "text-[#1f2421]"
                                          : "text-[#7c857f]"
                                      }`}
                                    >
                                      {node.title}
                                    </p>
                                    <p className="text-[11px] text-[#5c6660]">
                                      {node.maharahLabel}
                                    </p>
                                  </div>
                                </div>

                                {/* Expandable Launch Card */}
                                {isSelected && (
                                  <div className="mt-3 w-full max-w-md editorial-card p-4 sm:p-5 bg-[#ffffff] animate-editorial-enter">
                                    <div className="flex items-start justify-between gap-3">
                                      <div>
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#9a4e1c]">
                                          Unit {syllabus.unitNumber} · Node{" "}
                                          {node.nodeNumber}/7 ·{" "}
                                          {node.maharahLabel}
                                        </span>
                                        <h3 className="text-base font-bold text-[#1f2421] mt-0.5">
                                          {node.title}
                                        </h3>
                                        <p
                                          className="font-arabic-compact text-lg font-bold text-[#1b4332] text-right mt-0.5"
                                          dir="rtl"
                                        >
                                          {node.arabicTitle}
                                        </p>
                                      </div>
                                      <span className="px-2.5 py-1 rounded-lg bg-[#f9efe6] border border-[#dfbfa6] text-xs font-bold text-[#9a4e1c] shrink-0">
                                        +{node.xpReward} XP
                                      </span>
                                    </div>
                                    <p className="text-xs sm:text-sm text-[#5c6660] mt-2 leading-relaxed">
                                      {node.shortDescription}
                                    </p>
                                    <div className="mt-4 flex items-center justify-between gap-3">
                                      <span className="text-xs text-[#5c6660]">
                                        Estimasi ~{node.estimatedMinutes} menit
                                        · {node.steps.length} layar
                                      </span>
                                      {unlocked ? (
                                        <Link
                                          id={`start-node-${node.id}`}
                                          href={`/belajar/${syllabus.id}/${node.id}`}
                                          className={`${
                                            isTerracottaNode
                                              ? "btn-terracotta"
                                              : "btn-primary"
                                          } px-5 py-2.5 text-sm inline-flex items-center gap-1.5`}
                                        >
                                          <span>
                                            {completed
                                              ? "Ulangi Sesi"
                                              : "Mulai Sesi"}
                                          </span>
                                          <ChevronRight className="w-4 h-4" />
                                        </Link>
                                      ) : (
                                        <span className="px-3.5 py-2 rounded-xl bg-[#f6f1e6] border border-[#d6ccb8] text-xs font-semibold text-[#5c6660] inline-flex items-center gap-1.5">
                                          <Lock className="w-3.5 h-3.5" />
                                          {!unitUnlocked
                                            ? syllabus.unitNumber === 8
                                              ? "Lulus Checkpoint 1"
                                              : syllabus.unitNumber === 15
                                                ? "Lulus Checkpoint 2"
                                                : syllabus.unitNumber === 22
                                                  ? "Lulus Checkpoint 3"
                                                  : syllabus.unitNumber === 29
                                                    ? "Lulus Checkpoint 4"
                                                    : syllabus.unitNumber === 36
                                                      ? "Lulus Checkpoint 5"
                                                      : `Tuntaskan Unit ${syllabus.unitNumber - 1}`
                                            : `Selesaikan Node ${node.nodeNumber - 1}`}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* ACTIVE CHECKPOINT GATE CARDS (CP1 after U7, CP2 after U14, CP3 after U21) */}
                    {checkpointMeta && checkpointExam && (
                      <div
                        id={`checkpoint-${checkpointMeta.checkpointNumber}`}
                        className={`my-6 rounded-2xl border-[1.5px] p-5 sm:p-6 transition-colors scroll-mt-24 ${
                          cpCompleted
                            ? "bg-[#eaf3ee] border-[#1b4332]"
                            : cpUnlocked
                              ? "bg-[#f9efe6] border-[#9a4e1c]"
                              : "bg-[#f6f1e6] border-[#d6ccb8]"
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                          <div className="flex items-start gap-3.5">
                            <div
                              className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${
                                cpCompleted
                                  ? "bg-[#1b4332] border-[#122e22] text-[#fcfaf5]"
                                  : cpUnlocked
                                    ? "bg-[#9a4e1c] border-[#723813] text-[#fcfaf5]"
                                    : "bg-[#ffffff] border-[#d6ccb8] text-[#7c857f]"
                              }`}
                            >
                              {cpCompleted ? (
                                <Award className="w-6 h-6" />
                              ) : cpUnlocked ? (
                                <Flag className="w-6 h-6" />
                              ) : (
                                <Lock className="w-5 h-5" />
                              )}
                            </div>
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-[#9a4e1c]">
                                  {checkpointMeta.unitsCovered}
                                </span>
                                {cpBadgeEarned && checkpointMeta.badgeTitle && (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#1b4332] text-[#fcfaf5] text-[10px] font-bold">
                                    <Award className="w-3 h-3" />
                                    Lencana: {checkpointMeta.badgeTitle}
                                  </span>
                                )}
                              </div>
                              <h3 className="text-base sm:text-lg font-bold text-[#1f2421] mt-0.5">
                                {checkpointMeta.title}
                              </h3>
                              <p className="text-xs sm:text-sm text-[#5c6660] mt-1 leading-relaxed">
                                {checkpointMeta.description}
                              </p>
                            </div>
                          </div>
                          <p
                            className="font-arabic-compact text-xl font-bold text-[#9a4e1c] text-right shrink-0"
                            dir="rtl"
                          >
                            {checkpointMeta.arabicTitle}
                          </p>
                        </div>

                        <div className="mt-4 pt-4 border-t border-[#d6ccb8] flex flex-wrap items-center justify-between gap-3">
                          <span className="text-xs font-semibold text-[#5c6660]">
                            {checkpointExam.steps.length} Soal Campuran · 4
                            Maharah Tanpa Hint · Lulus ≥
                            {checkpointExam.passThresholdPercent}%
                          </span>
                          {cpUnlocked ? (
                            <button
                              id={`start-checkpoint-${checkpointMeta.checkpointNumber}-btn`}
                              type="button"
                              onClick={() =>
                                setActiveCheckpointExam(checkpointExam)
                              }
                              className={`${
                                cpCompleted ? "btn-primary" : "btn-terracotta"
                              } px-5 py-2.5 text-sm inline-flex items-center gap-1.5`}
                            >
                              <Flag className="w-4 h-4" />
                              <span>
                                {cpCompleted
                                  ? `Ulangi Checkpoint ${checkpointMeta.checkpointNumber}`
                                  : `Mulai Ujian Checkpoint ${checkpointMeta.checkpointNumber}`}
                              </span>
                            </button>
                          ) : (
                            <span className="px-3.5 py-2 rounded-xl bg-[#ffffff] border border-[#d6ccb8] text-xs font-semibold text-[#5c6660] inline-flex items-center gap-1.5">
                              <Lock className="w-3.5 h-3.5" />
                              Tuntaskan Unit {syllabus.unitNumber} untuk membuka
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </section>
                );
              })}
            </div>

            {/* UPCOMING SYLLABUS PREVIEW UNITS (e.g., Section 2 Units 22–28 + Checkpoint 4) */}
            {upcomingUnits.length > 0 && (
              <div className="space-y-6 pt-2">
                {upcomingUnits.map((unit, idx) => {
                  const unlocked = isUnitUnlocked(unit.id);

                  return (
                    <React.Fragment key={unit.id}>
                      <section
                        id={`unit-preview-section-${unit.id}`}
                        className="space-y-4 scroll-mt-20"
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-[1.5px] flex-1 bg-[#e6dfd0]" />
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#5c6660]">
                            Unit {unit.unitNumber} · Level {unit.level}
                          </span>
                          <div className="h-[1.5px] flex-1 bg-[#e6dfd0]" />
                        </div>

                        <div className="flex justify-center">
                          <button
                            id={`unit-preview-btn-${unit.id}`}
                            type="button"
                            onClick={() => setPreviewUnit(unit)}
                            className={`w-full max-w-md text-left rounded-2xl border-[1.5px] border-b-[4px] p-4 sm:p-5 transition-colors cursor-pointer ${
                              idx % 2 === 1
                                ? "sm:translate-x-5"
                                : "sm:-translate-x-4"
                            } ${
                              unlocked
                                ? "bg-[#ffffff] border-[#1b4332] hover:bg-[#eaf3ee]/50"
                                : "bg-[#ffffff] border-[#d6ccb8] hover:bg-[#f6f1e6]"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                <div
                                  className={`w-12 h-12 rounded-full border-[1.5px] border-b-[4px] flex items-center justify-center shrink-0 ${
                                    unlocked
                                      ? "bg-[#1b4332] border-[#122e22] text-[#fcfaf5]"
                                      : "bg-[#f6f1e6] border-[#d6ccb8] text-[#7c857f]"
                                  }`}
                                >
                                  {unlocked ? (
                                    <FileText className="w-5 h-5" />
                                  ) : (
                                    <Lock className="w-5 h-5" />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-bold text-[#9a4e1c]">
                                      Unit {unit.unitNumber}
                                    </span>
                                    {unlocked && (
                                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#eaf3ee] text-[#1b4332] border border-[#a8c9b8]">
                                        Terbuka!
                                      </span>
                                    )}
                                  </div>
                                  <h3 className="text-base font-bold text-[#1f2421] truncate">
                                    {unit.indonesianTitle}
                                  </h3>
                                  <p className="text-xs text-[#5c6660] mt-0.5 line-clamp-1">
                                    {unit.microGrammar}
                                  </p>
                                </div>
                              </div>
                              <p
                                className="font-arabic-compact text-xl font-bold text-[#1b4332] shrink-0 text-right"
                                dir="rtl"
                              >
                                {unit.arabicTitle}
                              </p>
                            </div>

                            <div className="mt-3 pt-2.5 border-t border-[#e6dfd0] flex items-center justify-between text-xs">
                              <span className="text-[#5c6660]">
                                7 Node · Pratinjau Paruh 2 {unit.level}
                              </span>
                              <span className="font-semibold text-[#1b4332] inline-flex items-center gap-1">
                                <span>Lihat Silabus</span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </span>
                            </div>
                          </button>
                        </div>
                      </section>

                      {unit.checkpointAfter && (
                        <div
                          id={`checkpoint-${unit.checkpointAfter.checkpointNumber}`}
                          className="my-6 rounded-2xl bg-[#f6f1e6] border-[1.5px] border-[#d6ccb8] p-5 sm:p-6 scroll-mt-24"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-start gap-3.5">
                              <div className="w-12 h-12 rounded-xl bg-[#ffffff] border border-[#d6ccb8] text-[#7c857f] flex items-center justify-center shrink-0">
                                <Flag className="w-6 h-6" />
                              </div>
                              <div>
                                <span className="text-[11px] font-bold uppercase tracking-wider text-[#9a4e1c]">
                                  {unit.checkpointAfter.unitsCovered}
                                </span>
                                <h3 className="text-base sm:text-lg font-bold text-[#1f2421]">
                                  {unit.checkpointAfter.title}
                                </h3>
                                <p className="text-xs sm:text-sm text-[#5c6660] mt-1 leading-relaxed">
                                  {unit.checkpointAfter.description}
                                </p>
                              </div>
                            </div>
                            <p
                              className="font-arabic-compact text-xl font-bold text-[#9a4e1c] text-right shrink-0"
                              dir="rtl"
                            >
                              {unit.checkpointAfter.arabicTitle}
                            </p>
                          </div>
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            )}
          </div>

          {/* Clean Editorial Companion Rail (Desktop XL) */}
          <aside className="no-print hidden xl:block space-y-4 sticky top-24">
            {/* Active Section Progress */}
            <div className="editorial-card p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#5c6660]">
                {activeSection.id === 1
                  ? "Progres Section 1 (Level A1)"
                  : activeSection.id === 2
                    ? "Progres Section 2 (Level A2)"
                    : "Progres Section 3 (Level B1)"}
              </p>
              <h2 className="text-base font-bold text-[#1f2421] mt-1">
                Unit {currentActiveUnitSyllabus.unitNumber} ·{" "}
                {currentActiveUnitSyllabus.indonesianTitle}
              </h2>
              <div className="mt-3 flex items-center justify-between text-xs font-semibold">
                <span className="text-[#5c6660]">
                  {completedUnitsCount}/{playableUnits.length} Unit · Node
                  Selesai
                </span>
                <span className="text-[#1b4332]">
                  {totalPlayableNodesDone} / {totalPlayableNodes}
                </span>
              </div>
              <div className="mt-1.5 h-2.5 rounded-full bg-[#f6f1e6] border border-[#d6ccb8] overflow-hidden">
                <div
                  className="h-full bg-[#1b4332] rounded-full transition-all"
                  style={{
                    width: `${Math.round(
                      (totalPlayableNodesDone / totalPlayableNodes) * 100
                    )}%`,
                  }}
                />
              </div>
              {currentActiveNode &&
                isUnitUnlocked(currentActiveUnitSyllabus.id) && (
                  <Link
                    href={`/belajar/${currentActiveUnitSyllabus.id}/${currentActiveNode.id}`}
                    className="mt-4 w-full btn-primary py-2.5 text-sm flex items-center justify-center gap-1.5"
                  >
                    <span>Lanjutkan Belajar</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                )}
            </div>

            {/* Checkpoint Quick Card (adapts to Section 1, Section 2, vs Section 3) */}
            {activeSection.id === 1 ? (
              <div className="editorial-card p-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#9a4e1c]">
                    Ujian Checkpoint A1
                  </p>
                  <Award className="w-4 h-4 text-[#9a4e1c]" />
                </div>

                <div className="p-3 rounded-xl bg-[#fcfaf5] border border-[#d6ccb8] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#1f2421]">
                      CP 1 · Unit 1–7
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        hasCp1Badge
                          ? "bg-[#eaf3ee] text-[#1b4332]"
                          : cp1Unlocked
                            ? "bg-[#f9efe6] text-[#9a4e1c]"
                            : "bg-[#f6f1e6] text-[#5c6660]"
                      }`}
                    >
                      {hasCp1Badge
                        ? "Fondasi Paruh 1 ✓"
                        : cp1Unlocked
                          ? "Terbuka"
                          : "Terkunci"}
                    </span>
                  </div>
                  {cp1Unlocked && checkpoint1Exam && (
                    <button
                      type="button"
                      onClick={() => setActiveCheckpointExam(checkpoint1Exam)}
                      className="w-full btn-secondary py-1.5 text-xs"
                    >
                      {cp1Completed
                        ? "Ulangi Checkpoint 1"
                        : "Mulai Checkpoint 1"}
                    </button>
                  )}
                </div>

                <div className="p-3 rounded-xl bg-[#fcfaf5] border border-[#d6ccb8] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#1f2421]">
                      CP 2 · Kelulusan A1
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        hasCp2Badge
                          ? "bg-[#1b4332] text-[#fcfaf5]"
                          : cp2Unlocked
                            ? "bg-[#f9efe6] text-[#9a4e1c]"
                            : "bg-[#f6f1e6] text-[#5c6660]"
                      }`}
                    >
                      {hasCp2Badge
                        ? "Fondasi A1 ✓"
                        : cp2Unlocked
                          ? "Terbuka"
                          : "Terkunci"}
                    </span>
                  </div>
                  {cp2Unlocked && checkpoint2Exam && (
                    <button
                      type="button"
                      onClick={() => setActiveCheckpointExam(checkpoint2Exam)}
                      className="w-full btn-terracotta py-1.5 text-xs"
                    >
                      {cp2Completed
                        ? "Ulangi Checkpoint 2"
                        : "Mulai Checkpoint 2"}
                    </button>
                  )}
                </div>
              </div>
            ) : activeSection.id === 2 ? (
              <div className="editorial-card p-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#9a4e1c]">
                    Ujian Checkpoint A2
                  </p>
                  <Award className="w-4 h-4 text-[#9a4e1c]" />
                </div>

                <div className="p-3 rounded-xl bg-[#fcfaf5] border border-[#d6ccb8] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#1f2421]">
                      CP 3 · Unit 15–21
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        hasCp3Badge
                          ? "bg-[#eaf3ee] text-[#1b4332]"
                          : cp3Unlocked
                            ? "bg-[#f9efe6] text-[#9a4e1c]"
                            : "bg-[#f6f1e6] text-[#5c6660]"
                      }`}
                    >
                      {hasCp3Badge
                        ? "Dasar A2 P1 ✓"
                        : cp3Unlocked
                          ? "Terbuka"
                          : "Terkunci"}
                    </span>
                  </div>
                  {cp3Unlocked && checkpoint3Exam && (
                    <button
                      type="button"
                      onClick={() => setActiveCheckpointExam(checkpoint3Exam)}
                      className="w-full btn-secondary py-1.5 text-xs"
                    >
                      {cp3Completed
                        ? "Ulangi Checkpoint 3"
                        : "Mulai Checkpoint 3"}
                    </button>
                  )}
                </div>

                <div className="p-3 rounded-xl bg-[#fcfaf5] border border-[#d6ccb8] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#1f2421]">
                      CP 4 · Kelulusan A2
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        hasCp4Badge
                          ? "bg-[#1b4332] text-[#fcfaf5]"
                          : cp4Unlocked
                            ? "bg-[#f9efe6] text-[#9a4e1c]"
                            : "bg-[#f6f1e6] text-[#5c6660]"
                      }`}
                    >
                      {hasCp4Badge
                        ? "Dasar A2 ✓"
                        : cp4Unlocked
                          ? "Terbuka"
                          : "Terkunci"}
                    </span>
                  </div>
                  {cp4Unlocked && checkpoint4Exam && (
                    <button
                      id="rail-start-checkpoint-4-btn"
                      type="button"
                      onClick={() => setActiveCheckpointExam(checkpoint4Exam)}
                      className="w-full btn-terracotta py-1.5 text-xs"
                    >
                      {cp4Completed
                        ? "Ulangi Checkpoint 4"
                        : "Mulai Checkpoint 4"}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="editorial-card p-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#9a4e1c]">
                    Ujian Checkpoint B1
                  </p>
                  <Award className="w-4 h-4 text-[#9a4e1c]" />
                </div>

                <div className="p-3 rounded-xl bg-[#fcfaf5] border border-[#d6ccb8] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#1f2421]">
                      CP 5 · Unit 29–35
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        hasCp5Badge
                          ? "bg-[#eaf3ee] text-[#1b4332]"
                          : cp5Unlocked
                            ? "bg-[#f9efe6] text-[#9a4e1c]"
                            : "bg-[#f6f1e6] text-[#5c6660]"
                      }`}
                    >
                      {hasCp5Badge
                        ? "Menengah B1 P1 ✓"
                        : cp5Unlocked
                          ? "Terbuka"
                          : "Terkunci"}
                    </span>
                  </div>
                  {cp5Unlocked && checkpoint5Exam && (
                    <button
                      id="rail-start-checkpoint-5-btn"
                      type="button"
                      onClick={() => setActiveCheckpointExam(checkpoint5Exam)}
                      className="w-full btn-secondary py-1.5 text-xs"
                    >
                      {cp5Completed
                        ? "Ulangi Checkpoint 5"
                        : "Mulai Checkpoint 5"}
                    </button>
                  )}
                </div>

                <div className="p-3 rounded-xl bg-[#fcfaf5] border border-[#d6ccb8] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#1f2421]">
                      CP 6 · Kelulusan B1
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        hasCp6Badge
                          ? "bg-[#1b4332] text-[#fcfaf5]"
                          : cp6Unlocked
                            ? "bg-[#f9efe6] text-[#9a4e1c]"
                            : "bg-[#f6f1e6] text-[#5c6660]"
                      }`}
                    >
                      {hasCp6Badge
                        ? "Menengah B1 ✓"
                        : cp6Unlocked
                          ? "Terbuka"
                          : "Terkunci"}
                    </span>
                  </div>
                  {cp6Unlocked && checkpoint6Exam && (
                    <button
                      id="rail-start-checkpoint-6-btn"
                      type="button"
                      onClick={() => setActiveCheckpointExam(checkpoint6Exam)}
                      className="w-full btn-terracotta py-1.5 text-xs"
                    >
                      {cp6Completed
                        ? "Ulangi Checkpoint 6"
                        : "Mulai Checkpoint 6"}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Weak Words Muraja'ah Card */}
            <div className="editorial-card p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-[#9a4e1c]">
                  Muraja&apos;ah Multi-Section
                </p>
                <RotateCcw className="w-4 h-4 text-[#9a4e1c]" />
              </div>
              <p className="text-sm font-bold text-[#1f2421] mt-1.5">
                {activeWeakCount > 0
                  ? `${activeWeakCount} Kata Perlu Diulang`
                  : "Daftar Kata Lemah Bersih"}
              </p>
              <p className="text-xs text-[#5c6660] mt-1 leading-relaxed">
                Saring per Section 1 (A1), Section 2 (A2), atau Section 3 (B1)
                &amp; cari kosakata Arab/Indonesia Unit 1–42.
              </p>
              <Link
                href="/murajaah"
                className="mt-3.5 w-full btn-secondary py-2 text-xs flex items-center justify-center"
              >
                Buka Latihan Muraja&apos;ah
              </Link>
            </div>

            {/* Quick Admin Preview Toggle */}
            <div className="p-4 rounded-2xl bg-[#f6f1e6] border-[1.5px] border-[#d6ccb8]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#1b4332]" />
                  <span className="text-xs font-bold text-[#1f2421]">
                    Mode Pratinjau Admin
                  </span>
                </div>
                <button
                  id="quick-admin-preview-toggle"
                  type="button"
                  role="switch"
                  aria-checked={progress.adminPreviewMode}
                  onClick={toggleAdminPreview}
                  className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer border ${
                    progress.adminPreviewMode
                      ? "bg-[#1b4332] border-[#122e22]"
                      : "bg-[#ffffff] border-[#d6ccb8]"
                  }`}
                >
                  <span
                    className={`block w-4 h-4 rounded-full transition-transform ${
                      progress.adminPreviewMode
                        ? "translate-x-5 bg-[#fcfaf5]"
                        : "translate-x-0 bg-[#7c857f]"
                    }`}
                  />
                </button>
              </div>
              <p className="text-[11px] text-[#5c6660] mt-1.5 leading-relaxed">
                Buka seluruh Section 1–3 (Unit 1–42 · 294 Node) serta Checkpoint
                1–6 untuk pengujian langsung.
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* Modals */}
      {activeGuidebook && (
        <GuidebookModal
          guidebook={activeGuidebook}
          onClose={() => setActiveGuidebook(null)}
        />
      )}

      {previewUnit && (
        <SyllabusPreviewModal
          unit={previewUnit}
          isUnlocked={isUnitUnlocked(previewUnit.id)}
          onClose={() => setPreviewUnit(null)}
        />
      )}

      {activeCheckpointExam && (
        <CheckpointExamModal
          exam={activeCheckpointExam}
          onClose={() => setActiveCheckpointExam(null)}
          onOpenSection2={() => setActiveSectionId(2)}
          onOpenSection3={() => setActiveSectionId(3)}
          onOpenSection4={() => setActiveSectionId(4)}
        />
      )}
    </div>
  );
}
