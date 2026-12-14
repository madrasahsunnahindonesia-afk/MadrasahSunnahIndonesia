"use client";

import React, { useState } from "react";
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
  RotateCcw,
  ShieldCheck,
  FileText,
} from "lucide-react";
import { SECTIONS, TOTAL_CURRICULUM_STATS } from "@/data/sections";
import { SECTION_1_UNITS } from "@/data/section1-units";
import { getUnitContent } from "@/data/registry";
import { useProgress } from "@/context/ProgressContext";
import { NodeType, UnitNodeDefinition, UnitSyllabus } from "@/types/curriculum";
import { GuidebookModal } from "@/components/GuidebookModal";
import { SyllabusPreviewModal } from "@/components/SyllabusPreviewModal";

const NODE_OFFSETS = [0, -44, -64, -22, 34, 60, 10];
const UNIT_PREVIEW_OFFSETS = [0, 42, -36, 28, -44, 34, 0, -40, 36, -28, 44, -34, 24, 0];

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
    isNodeCompleted,
    isNodeUnlocked,
    getCompletedNodeCount,
    setActiveSectionId,
    toggleAdminPreview,
  } = useProgress();

  const [selectedNode, setSelectedNode] = useState<UnitNodeDefinition | null>(
    null
  );
  const [guidebookOpen, setGuidebookOpen] = useState(false);
  const [previewUnit, setPreviewUnit] = useState<UnitSyllabus | null>(null);

  const activeSection =
    SECTIONS.find((s) => s.id === progress.activeSectionId) ?? SECTIONS[0];
  const unit1Content = getUnitContent("u01");
  const u1CompletedCount = getCompletedNodeCount("u01");
  const activeWeakCount = progress.weakWords.filter(
    (w) => !w.masteredInReview
  ).length;

  // Determine the current active (first incomplete unlocked) node in Unit 1
  const currentActiveNodeId =
    unit1Content?.nodes.find(
      (n) => isNodeUnlocked("u01", n.nodeNumber) && !isNodeCompleted(n.id)
    )?.id ?? unit1Content?.nodes[0]?.id;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-10">
      {/* Section Tabs Bar (Quick switch A1–B2) */}
      <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-1">
        {SECTIONS.map((sec) => {
          const isCurrent = sec.id === activeSection.id;
          return (
            <button
              key={sec.id}
              id={`section-tab-${sec.code.toLowerCase()}`}
              type="button"
              onClick={() => setActiveSectionId(sec.id)}
              className={`px-3.5 py-2 rounded-xl border-[1.5px] text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer flex items-center gap-2 ${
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
              {sec.status === "preview" && (
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded ${
                    isCurrent
                      ? "bg-[#9a4e1c] text-[#fcfaf5]"
                      : "bg-[#f6f1e6] text-[#5c6660]"
                  }`}
                >
                  Pratinjau
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Section 2–4 Preview Roadmap */}
      {activeSection.status === "preview" ? (
        <div className="space-y-6 animate-editorial-enter">
          <div className="editorial-card p-6 sm:p-8 bg-[#ffffff]">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f9efe6] border border-[#dfbfa6] text-xs font-bold text-[#9a4e1c]">
                  <span>Pratinjau Kurikulum · Level {activeSection.code}</span>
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
                <p className="text-sm font-bold text-[#9a4e1c] mt-1">
                  Tuntaskan Checkpoint Section {activeSection.id - 1} (≥80%)
                </p>
              </div>
            </div>

            <div className="mt-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#5c6660] mb-3">
                Contoh Silabus Awal {activeSection.shortLabel}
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
                onClick={() => setActiveSectionId(1)}
                className="btn-primary px-5 py-2.5 text-sm"
              >
                Kembali ke Section 1 (A1 Fondasi)
              </button>
              <Link
                href="/huruf"
                className="btn-secondary px-4 py-2.5 text-sm inline-flex items-center gap-2"
              >
                <PenTool className="w-4 h-4 text-[#1b4332]" />
                <span>
                  Coba Lab Kitabah{" "}
                  {activeSection.code === "A2" ? "Keyboard Arab A2" : "Ta'bir B1–B2"}
                </span>
              </Link>
            </div>
          </div>
        </div>
      ) : (
        /* SECTION 1 (A1 FONDASI) — WINDING PATH + COMPANION COLUMN */
        <div className="grid xl:grid-cols-[1fr_310px] gap-8 items-start">
          {/* Main Winding Path Column */}
          <div className="space-y-8">
            {/* Section 1 Intro Strip */}
            <div className="flex items-end justify-between gap-4 border-b border-[#e6dfd0] pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#9a4e1c]">
                  Section 1 dari {TOTAL_CURRICULUM_STATS.sections} · 14 Unit + 2
                  Checkpoint
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold text-[#1f2421] mt-1">
                  Jalur Fondasi A1
                </h1>
              </div>
              <p
                className="font-arabic-compact text-2xl sm:text-3xl font-bold text-[#1b4332] hidden sm:block"
                dir="rtl"
              >
                الْمُسْتَوَى الأَسَاسِيّ
              </p>
            </div>

            {/* UNIT 1 — FULL PLAYABLE 7-NODE WINDING PATH */}
            {unit1Content && (
              <section aria-labelledby="unit-1-heading" className="space-y-6">
                {/* Unit 1 Header Banner */}
                <div className="rounded-2xl bg-[#1b4332] text-[#fcfaf5] border-[1.5px] border-[#122e22] p-5 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#f6f1e6]/80">
                        <span>Unit 1 · Level A1</span>
                        <span>•</span>
                        <span>{u1CompletedCount}/7 Node Selesai</span>
                      </div>
                      <h2
                        id="unit-1-heading"
                        className="text-xl sm:text-2xl font-bold mt-1"
                      >
                        {unit1Content.indonesianTitle}
                      </h2>
                      <p
                        className="font-arabic-compact text-2xl sm:text-3xl text-[#f6f1e6] font-bold mt-1 text-right sm:text-left"
                        dir="rtl"
                      >
                        {unit1Content.arabicTitle}
                      </p>
                    </div>
                    <button
                      id="unit-1-guidebook-btn"
                      type="button"
                      onClick={() => setGuidebookOpen(true)}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#fcfaf5] text-[#1b4332] border-[1.5px] border-[#122e22] border-b-[3.5px] font-bold text-sm hover:bg-[#f6f1e6] transition-colors cursor-pointer shrink-0"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>Guidebook</span>
                    </button>
                  </div>
                  {/* Progress bar inside banner */}
                  <div className="mt-4 h-2 rounded-full bg-[#122e22] overflow-hidden">
                    <div
                      className="h-full bg-[#f6f1e6] rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.round((u1CompletedCount / 7) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Winding Path of 7 Nodes */}
                <div className="relative py-4 flex flex-col items-center">
                  {/* Vertical Subtle Guide Spine */}
                  <div
                    aria-hidden="true"
                    className="absolute top-10 bottom-10 w-[2px] border-l-2 border-dashed border-[#d6ccb8]"
                  />

                  <div className="w-full flex flex-col items-center gap-6 relative z-10">
                    {unit1Content.nodes.map((node, index) => {
                      const unlocked = isNodeUnlocked("u01", node.nodeNumber);
                      const completed = isNodeCompleted(node.id);
                      const isCurrent = node.id === currentActiveNodeId;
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
                            style={{ transform: `translateX(${offset}px)` }}
                          >
                            {/* Floating MULAI indicator on active node */}
                            {isCurrent && !completed && (
                              <div className="mb-2 px-3 py-1 rounded-lg bg-[#ffffff] border-[1.5px] border-[#1b4332] text-[11px] font-bold uppercase tracking-wider text-[#1b4332] animate-gentle-bob">
                                Mulai
                              </div>
                            )}

                            {/* Node Circle */}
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
                              aria-label={`Node ${node.nodeNumber}: ${node.title}`}
                            >
                              {completed ? (
                                <Check className="w-7 h-7" strokeWidth={2.8} />
                              ) : unlocked ? (
                                <Icon className="w-7 h-7" strokeWidth={2.1} />
                              ) : (
                                <Lock className="w-6 h-6" strokeWidth={2} />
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

                            {/* Compact label beneath circle */}
                            <div className="mt-2 text-center max-w-[190px]">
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

                          {/* Expandable Editorial Launch Card when clicked */}
                          {isSelected && (
                            <div className="mt-3 w-full max-w-md editorial-card p-4 sm:p-5 bg-[#ffffff] animate-editorial-enter">
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#9a4e1c]">
                                    Node {node.nodeNumber} dari 7 ·{" "}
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
                                  Estimasi ~{node.estimatedMinutes} menit ·{" "}
                                  {node.steps.length} layar
                                </span>
                                {unlocked ? (
                                  <Link
                                    id={`start-node-${node.id}`}
                                    href={`/belajar/u01/${node.id}`}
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
                                    Selesaikan Node {node.nodeNumber - 1} dulu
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
              </section>
            )}

            {/* UNITS 2 – 14 + CHECKPOINT 1 & CHECKPOINT 2 */}
            <div className="space-y-6">
              {SECTION_1_UNITS.slice(1).map((unit, idx) => {
                const unlocked = isUnitUnlocked(unit.id);
                const offset = UNIT_PREVIEW_OFFSETS[idx + 1] ?? 0;

                return (
                  <React.Fragment key={unit.id}>
                    <section className="space-y-4">
                      {/* Editorial Unit Divider Bar */}
                      <div className="flex items-center gap-3">
                        <div className="h-[1.5px] flex-1 bg-[#e6dfd0]" />
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#5c6660]">
                          Unit {unit.unitNumber} · Level {unit.level}
                        </span>
                        <div className="h-[1.5px] flex-1 bg-[#e6dfd0]" />
                      </div>

                      {/* Clickable Winding Unit Node Card */}
                      <div className="flex justify-center">
                        <button
                          id={`unit-preview-btn-${unit.id}`}
                          type="button"
                          onClick={() => setPreviewUnit(unit)}
                          style={{
                            transform: `translateX(${Math.round(offset * 0.55)}px)`,
                          }}
                          className={`w-full max-w-md text-left rounded-2xl border-[1.5px] border-b-[4px] p-4 sm:p-5 transition-colors cursor-pointer ${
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
                              7 Node · 2 Video AI · Kitabah Wajib
                            </span>
                            <span className="font-semibold text-[#1b4332] inline-flex items-center gap-1">
                              <span>Lihat Silabus</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        </button>
                      </div>
                    </section>

                    {/* Checkpoint Gate Card after Unit 7 and Unit 14 */}
                    {unit.checkpointAfter && (
                      <div
                        id={`checkpoint-${unit.checkpointAfter.checkpointNumber}`}
                        className="my-6 rounded-2xl bg-[#f6f1e6] border-[1.5px] border-[#9a4e1c] p-5 sm:p-6"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-start gap-3.5">
                            <div className="w-12 h-12 rounded-xl bg-[#9a4e1c] border border-[#723813] text-[#fcfaf5] flex items-center justify-center shrink-0">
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
          </div>

          {/* Clean Editorial Companion Rail (Desktop XL) */}
          <aside className="hidden xl:block space-y-4 sticky top-24">
            {/* Unit 1 Quick Progress */}
            <div className="editorial-card p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#5c6660]">
                Target Unit Berjalan
              </p>
              <h2 className="text-base font-bold text-[#1f2421] mt-1">
                Unit 1 · Sapaan &amp; Perkenalan
              </h2>
              <div className="mt-3 flex items-center justify-between text-xs font-semibold">
                <span className="text-[#5c6660]">Ketuntasan Node</span>
                <span className="text-[#1b4332]">{u1CompletedCount} / 7</span>
              </div>
              <div className="mt-1.5 h-2.5 rounded-full bg-[#f6f1e6] border border-[#d6ccb8] overflow-hidden">
                <div
                  className="h-full bg-[#1b4332] rounded-full transition-all"
                  style={{ width: `${(u1CompletedCount / 7) * 100}%` }}
                />
              </div>
              {currentActiveNodeId && (
                <Link
                  href={`/belajar/u01/${currentActiveNodeId}`}
                  className="mt-4 w-full btn-primary py-2.5 text-sm flex items-center justify-center gap-1.5"
                >
                  <span>Lanjutkan Belajar</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              )}
            </div>

            {/* Weak Words Muraja'ah Card */}
            <div className="editorial-card p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-[#9a4e1c]">
                  Muraja&apos;ah Spiral
                </p>
                <RotateCcw className="w-4 h-4 text-[#9a4e1c]" />
              </div>
              <p className="text-sm font-bold text-[#1f2421] mt-1.5">
                {activeWeakCount > 0
                  ? `${activeWeakCount} Kata Perlu Diulang`
                  : "Belum Ada Kata Lemah"}
              </p>
              <p className="text-xs text-[#5c6660] mt-1 leading-relaxed">
                Kesalahan selama sesi otomatis masuk ke daftar Weak Words dan
                muncul kembali di Node 7 &amp; menu Muraja&apos;ah.
              </p>
              <Link
                href="/murajaah"
                className="mt-3.5 w-full btn-secondary py-2 text-xs flex items-center justify-center"
              >
                Buka Latihan Muraja&apos;ah
              </Link>
            </div>

            {/* Quick Admin Preview Toggle for Testing */}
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
                Buka kunci seluruh 7 Node &amp; Unit untuk pengujian langsung
                tanpa menunggu ketuntasan bertahap.
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* Modals */}
      {guidebookOpen && unit1Content && (
        <GuidebookModal
          guidebook={unit1Content.guidebook}
          onClose={() => setGuidebookOpen(false)}
        />
      )}

      {previewUnit && (
        <SyllabusPreviewModal
          unit={previewUnit}
          isUnlocked={isUnitUnlocked(previewUnit.id)}
          onClose={() => setPreviewUnit(null)}
        />
      )}
    </div>
  );
}
