"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Flame,
  Star,
  Heart,
  ShieldCheck,
  Volume2,
  VolumeX,
  Database,
  RotateCcw,
  CheckCircle2,
  Award,
  BookOpen,
  Lock,
  Headphones,
  Mic,
  PenTool,
  Download,
  Upload,
  Printer,
  Unlock,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useProgress } from "@/context/ProgressContext";
import { TOTAL_CURRICULUM_STATS } from "@/data/sections";
import { SECTION_1_UNITS } from "@/data/section1-units";
import { SECTION_2_UNITS } from "@/data/section2-units";
import { SECTION_3_UNITS } from "@/data/section3-units";

type ProfileSectionScope = "all" | 1 | 2 | 3;

const ACTIVE_SECTION_1_UNITS = SECTION_1_UNITS.filter((u) => u.hasFullContent);
const ACTIVE_SECTION_2_UNITS = SECTION_2_UNITS.filter((u) => u.hasFullContent);
const ACTIVE_SECTION_3_UNITS = SECTION_3_UNITS.filter((u) => u.hasFullContent);
const ALL_ACTIVE_UNITS = [
  ...ACTIVE_SECTION_1_UNITS,
  ...ACTIVE_SECTION_2_UNITS,
  ...ACTIVE_SECTION_3_UNITS,
];

export default function ProfilPage() {
  const {
    progress,
    getCompletedNodeCount,
    isUnitCompleted,
    isSectionUnlocked,
    hasBadge,
    toggleAdminPreview,
    toggleAudioMute,
    refillHearts,
    importProgressJson,
    resetProgress,
  } = useProgress();

  const [sectionScope, setSectionScope] = useState<ProfileSectionScope>("all");
  const [confirmReset, setConfirmReset] = useState(false);
  const [backupNotice, setBackupNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const scopedUnits = useMemo(() => {
    if (sectionScope === 1) return ACTIVE_SECTION_1_UNITS;
    if (sectionScope === 2) return ACTIVE_SECTION_2_UNITS;
    if (sectionScope === 3) return ACTIVE_SECTION_3_UNITS;
    return ALL_ACTIVE_UNITS;
  }, [sectionScope]);

  const totalScopedNodes = scopedUnits.length * 7;

  // Separate Section 1 (A1: X/14), Section 2 (A2: Y/14), & Section 3 (B1: Z/14) progress bars
  const section1Stats = useMemo(() => {
    const unitsDone = ACTIVE_SECTION_1_UNITS.filter((u) =>
      isUnitCompleted(u.id)
    ).length;
    const nodesDone = ACTIVE_SECTION_1_UNITS.reduce(
      (sum, u) => sum + getCompletedNodeCount(u.id),
      0
    );
    const totalNodes = ACTIVE_SECTION_1_UNITS.length * 7;
    return {
      unitsDone,
      totalUnits: ACTIVE_SECTION_1_UNITS.length,
      nodesDone,
      totalNodes,
      pct: Math.round((nodesDone / Math.max(1, totalNodes)) * 100),
    };
  }, [getCompletedNodeCount, isUnitCompleted]);

  const section2Stats = useMemo(() => {
    const unitsDone = ACTIVE_SECTION_2_UNITS.filter((u) =>
      isUnitCompleted(u.id)
    ).length;
    const nodesDone = ACTIVE_SECTION_2_UNITS.reduce(
      (sum, u) => sum + getCompletedNodeCount(u.id),
      0
    );
    const totalNodes = ACTIVE_SECTION_2_UNITS.length * 7;
    return {
      unitsDone,
      totalUnits: ACTIVE_SECTION_2_UNITS.length,
      nodesDone,
      totalNodes,
      pct: Math.round((nodesDone / Math.max(1, totalNodes)) * 100),
    };
  }, [getCompletedNodeCount, isUnitCompleted]);

  const section3Stats = useMemo(() => {
    const unitsDone = ACTIVE_SECTION_3_UNITS.filter((u) =>
      isUnitCompleted(u.id)
    ).length;
    const nodesDone = ACTIVE_SECTION_3_UNITS.reduce(
      (sum, u) => sum + getCompletedNodeCount(u.id),
      0
    );
    const activeNodes = ACTIVE_SECTION_3_UNITS.length * 7;
    const fullSectionNodes = SECTION_3_UNITS.length * 7;
    return {
      unitsDone,
      totalUnits: SECTION_3_UNITS.length,
      activeUnits: ACTIVE_SECTION_3_UNITS.length,
      nodesDone,
      activeNodes,
      totalNodes: fullSectionNodes,
      pct: Math.round((nodesDone / Math.max(1, fullSectionNodes)) * 100),
    };
  }, [getCompletedNodeCount, isUnitCompleted]);

  const { completedUnitsCount, completedScopedNodes, maharahMetrics } =
    useMemo(() => {
      let totalNodes = 0;
      let unitsDone = 0;

      let istimaDone = 0;
      let qiraahDone = 0;
      let kitabahDone = 0;
      let kalamDone = 0;

      for (const u of scopedUnits) {
        const nDone = getCompletedNodeCount(u.id);
        totalNodes += nDone;
        if (isUnitCompleted(u.id)) unitsDone += 1;

        const has = (num: number) =>
          Boolean(progress.completedNodes[`${u.id}-n${num}`]);
        if (has(1)) istimaDone += 1;
        if (has(2)) istimaDone += 1;

        if (has(3)) qiraahDone += 1;
        if (has(4)) qiraahDone += 1;
        if (has(6)) qiraahDone += 1;

        if (has(5)) kitabahDone += 1;
        if (has(7)) kitabahDone += 1;

        if (has(6)) kalamDone += 1;
        if (has(7)) kalamDone += 1;
      }

      const istimaMax = Math.max(1, scopedUnits.length * 2);
      const qiraahMax = Math.max(1, scopedUnits.length * 3);
      const kitabahMax = Math.max(1, scopedUnits.length * 2);
      const kalamMax = Math.max(1, scopedUnits.length * 2);

      return {
        completedUnitsCount: unitsDone,
        completedScopedNodes: totalNodes,
        maharahMetrics: [
          {
            id: "istima",
            label: "Istima'",
            subtitle: "Menyimak Dialog & Audio",
            arabic: "الِاسْتِمَاعُ",
            done: istimaDone,
            total: istimaMax,
            pct: Math.round((istimaDone / istimaMax) * 100),
            icon: Headphones,
            accent: "bg-[#1b4332]",
            badgeBg: "bg-[#eaf3ee] text-[#1b4332]",
          },
          {
            id: "kalam",
            label: "Kalam",
            subtitle: "Shadowing & Ujian Lisan",
            arabic: "الْكَلَامُ",
            done: kalamDone,
            total: kalamMax,
            pct: Math.round((kalamDone / kalamMax) * 100),
            icon: Mic,
            accent: "bg-[#9a4e1c]",
            badgeBg: "bg-[#f9efe6] text-[#9a4e1c]",
          },
          {
            id: "qiraah",
            label: "Qira'ah",
            subtitle: "Kaidah, Pola, Story & Jadzr",
            arabic: "الْقِرَاءَةُ",
            done: qiraahDone,
            total: qiraahMax,
            pct: Math.round((qiraahDone / qiraahMax) * 100),
            icon: BookOpen,
            accent: "bg-[#1b4332]",
            badgeBg: "bg-[#eaf3ee] text-[#1b4332]",
          },
          {
            id: "kitabah",
            label: "Kitabah",
            subtitle: "Tracing, Imla' A2 & Ta'bir",
            arabic: "الْكِتَابَةُ",
            done: kitabahDone,
            total: kitabahMax,
            pct: Math.round((kitabahDone / kitabahMax) * 100),
            icon: PenTool,
            accent: "bg-[#9a4e1c]",
            badgeBg: "bg-[#f9efe6] text-[#9a4e1c]",
          },
        ],
      };
    }, [
      scopedUnits,
      progress.completedNodes,
      getCompletedNodeCount,
      isUnitCompleted,
    ]);

  const scopePct = Math.round(
    (completedScopedNodes / Math.max(1, totalScopedNodes)) * 100
  );

  const scopeTitle =
    sectionScope === "all"
      ? "Semua Section Aktif (A1–B1 · Unit 1–42)"
      : sectionScope === 1
        ? "Section 1 · Level A1 (Unit 1–14)"
        : sectionScope === 2
          ? "Section 2 · Level A2 Lengkap (Unit 15–28)"
          : "Section 3 · Level B1 Lengkap (Unit 29–42)";

  const cp1Badge = progress.earnedBadges.find(
    (b) => b.id === "fondasi-paruh-1"
  );
  const cp2Badge = progress.earnedBadges.find((b) => b.id === "fondasi-a1");
  const cp3Badge = progress.earnedBadges.find(
    (b) => b.id === "dasar-a2-paruh-1"
  );
  const cp4Badge = progress.earnedBadges.find((b) => b.id === "dasar-a2");
  const cp5Badge = progress.earnedBadges.find(
    (b) => b.id === "menengah-b1-paruh-1"
  );
  const cp6Badge = progress.earnedBadges.find((b) => b.id === "menengah-b1");
  const section2Unlocked = isSectionUnlocked(2);
  const section3Unlocked = isSectionUnlocked(3);
  const section4Unlocked = isSectionUnlocked(4);

  const handleExportProgress = () => {
    try {
      const payload = JSON.stringify(
        {
          app: "lisan-arab-mandiri",
          exportedAt: new Date().toISOString(),
          version: 7,
          progress,
        },
        null,
        2
      );
      const blob = new Blob([payload], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const today = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `lisan-arab-progres-${today}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setBackupNotice({
        type: "success",
        text: `File backup lisan-arab-progres-${today}.json berhasil diunduh.`,
      });
    } catch {
      setBackupNotice({
        type: "error",
        text: "Gagal mengekspor file progres JSON.",
      });
    }
  };

  const handleImportFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const raw = await file.text();
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const inner =
        parsed &&
        typeof parsed === "object" &&
        "progress" in parsed &&
        parsed.progress &&
        typeof parsed.progress === "object"
          ? JSON.stringify(parsed.progress)
          : raw;

      const res = importProgressJson(inner);
      if (res.ok) {
        setBackupNotice({
          type: "success",
          text: `Progres dari "${file.name}" berhasil dipulihkan!`,
        });
      } else {
        setBackupNotice({
          type: "error",
          text: res.message || "Gagal mengimpor file progres.",
        });
      }
    } catch {
      setBackupNotice({
        type: "error",
        text: "File yang dipilih bukan JSON progres Lisan yang valid.",
      });
    } finally {
      e.target.value = "";
    }
  };

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 pb-12 space-y-6">
        {/* Header */}
        <div className="no-print flex flex-wrap items-end justify-between gap-4 border-b border-[#e6dfd0] pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#9a4e1c]">
              Analitik 4 Maharah Multi-Section, Lencana &amp; Pengaturan
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1f2421] mt-1">
              Profil &amp; Progres Belajar
            </h1>
          </div>
          <p
            className="font-arabic-compact text-3xl font-bold text-[#1b4332]"
            dir="rtl"
          >
            التَّقَدُّمُ وَالْإِعْدَادَاتُ
          </p>
        </div>

        {/* Multi-Section Scope Selector */}
        <div className="no-print flex flex-wrap items-center gap-2">
          {[
            { id: "all" as const, label: "Semua (A1–B1 · 42 Unit)" },
            { id: 1 as const, label: "Section 1 · A1 (Unit 1–14)" },
            { id: 2 as const, label: "Section 2 · A2 (Unit 15–28)" },
            { id: 3 as const, label: "Section 3 · B1 (Unit 29–42)" },
          ].map((tab) => {
            const active = sectionScope === tab.id;
            return (
              <button
                key={String(tab.id)}
                id={`profil-section-${tab.id}`}
                type="button"
                onClick={() => setSectionScope(tab.id)}
                className={`px-3.5 py-2 rounded-xl border-[1.5px] text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                  active
                    ? "bg-[#1b4332] border-[#122e22] text-[#fcfaf5]"
                    : "bg-[#ffffff] border-[#d6ccb8] text-[#5c6660] hover:border-[#1b4332] hover:text-[#1f2421]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Core Stats Strip */}
        <div className="no-print grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="editorial-card p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#9a4e1c]">
              <Flame className="w-4 h-4 fill-[#9a4e1c]" />
              <span>Daily Streak</span>
            </div>
            <p className="text-2xl font-bold text-[#1f2421] mt-1.5 tabular-nums">
              {progress.streak} hari
            </p>
          </div>
          <div className="editorial-card p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#9a4e1c]">
              <Star className="w-4 h-4 fill-[#9a4e1c]" />
              <span>Total XP</span>
            </div>
            <p className="text-2xl font-bold text-[#1f2421] mt-1.5 tabular-nums">
              {progress.xp} XP
            </p>
          </div>
          <div className="editorial-card p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#1b4332]">
              <CheckCircle2 className="w-4 h-4" />
              <span>Node Tuntas</span>
            </div>
            <p className="text-2xl font-bold text-[#1f2421] mt-1.5 tabular-nums">
              {completedScopedNodes}
              <span className="text-sm font-medium text-[#5c6660]">
                {" "}
                / {totalScopedNodes}
              </span>
            </p>
          </div>
          <div className="editorial-card p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#1b4332]">
              <BookOpen className="w-4 h-4" />
              <span>Unit Tuntas</span>
            </div>
            <p className="text-2xl font-bold text-[#1f2421] mt-1.5 tabular-nums">
              {completedUnitsCount}
              <span className="text-sm font-medium text-[#5c6660]">
                {" "}
                / {scopedUnits.length} Unit
              </span>
            </p>
          </div>
        </div>

        {/* Separate Section 1 (A1: X/14), Section 2 (A2: Y/14), & Section 3 (B1: Z/14) Progress Bars */}
        <section
          id="section-breakdown-bars"
          className="print-certificate-sheet editorial-card p-5 sm:p-6 space-y-5 bg-[#ffffff]"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#9a4e1c]">
                Ringkasan Kemajuan Per Section (A1, A2 &amp; B1)
              </p>
              <h2 className="text-lg sm:text-xl font-bold text-[#1f2421] mt-0.5">
                {section1Stats.unitsDone +
                  section2Stats.unitsDone +
                  section3Stats.unitsDone}{" "}
                / 42 Unit Aktif Tuntas ·{" "}
                {section1Stats.nodesDone +
                  section2Stats.nodesDone +
                  section3Stats.nodesDone}{" "}
                / 294 Node
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {section2Unlocked && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#eaf3ee] border border-[#1b4332] text-xs font-bold text-[#1b4332]">
                  <Unlock className="w-3.5 h-3.5" />
                  Section 2 (A2) Aktif
                </span>
              )}
              {section3Unlocked && (
                <span
                  id="profil-section3-unlocked-pill"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#eaf3ee] border border-[#1b4332] text-xs font-bold text-[#1b4332]"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  Section 3 (B1) Aktif
                </span>
              )}
              {section4Unlocked && (
                <span
                  id="profil-section4-unlocked-pill"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1b4332] text-[#fcfaf5] text-xs font-bold"
                >
                  <Award className="w-3.5 h-3.5" />
                  Section 4 (B2) Siap Dimulai
                </span>
              )}
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            {/* Section 1 (A1) Bar */}
            <div
              id="progress-bar-section-1"
              className="p-4 rounded-2xl bg-[#fcfaf5] border-[1.5px] border-[#d6ccb8] space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#1b4332]">
                    Section 1 · A1 (Fondasi)
                  </span>
                  <p className="text-sm font-bold text-[#1f2421] mt-0.5 tabular-nums">
                    {section1Stats.unitsDone} / {section1Stats.totalUnits} Unit
                    · {section1Stats.nodesDone}/{section1Stats.totalNodes} Node
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-[#1b4332] text-[#fcfaf5] text-xs font-bold tabular-nums shrink-0">
                  {section1Stats.pct}%
                </span>
              </div>
              <div className="h-3 rounded-full bg-[#f6f1e6] border border-[#d6ccb8] overflow-hidden">
                <div
                  className="h-full bg-[#1b4332] rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(2, section1Stats.pct)}%` }}
                />
              </div>
              <p className="text-[11px] text-[#5c6660]">
                Unit 1–14 · {cp2Badge ? "Lulus Fondasi A1 ✓" : "Target: Checkpoint 2"}
              </p>
            </div>

            {/* Section 2 (A2) Bar */}
            <div
              id="progress-bar-section-2"
              className="p-4 rounded-2xl bg-[#fcfaf5] border-[1.5px] border-[#d6ccb8] space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#9a4e1c]">
                    Section 2 · A2 (Harian)
                  </span>
                  <p className="text-sm font-bold text-[#1f2421] mt-0.5 tabular-nums">
                    {section2Stats.unitsDone} / {section2Stats.totalUnits} Unit
                    · {section2Stats.nodesDone}/{section2Stats.totalNodes} Node
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-[#9a4e1c] text-[#fcfaf5] text-xs font-bold tabular-nums shrink-0">
                  {section2Stats.pct}%
                </span>
              </div>
              <div className="h-3 rounded-full bg-[#f6f1e6] border border-[#d6ccb8] overflow-hidden">
                <div
                  className="h-full bg-[#9a4e1c] rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(2, section2Stats.pct)}%` }}
                />
              </div>
              <p className="text-[11px] text-[#5c6660]">
                Unit 15–28 · {cp4Badge ? "Lulus Dasar A2 ✓" : "Target: Checkpoint 4"}
              </p>
            </div>

            {/* Section 3 (B1) Bar */}
            <div
              id="progress-bar-section-3"
              className="p-4 rounded-2xl bg-[#fcfaf5] border-[1.5px] border-[#d6ccb8] space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#1b4332]">
                    Section 3 · B1 (Narasi)
                  </span>
                  <p className="text-sm font-bold text-[#1f2421] mt-0.5 tabular-nums">
                    {section3Stats.unitsDone} / {section3Stats.totalUnits} Unit
                    · {section3Stats.nodesDone}/{section3Stats.totalNodes} Node
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-[#1b4332] text-[#fcfaf5] text-xs font-bold tabular-nums shrink-0">
                  {section3Stats.pct}%
                </span>
              </div>
              <div className="h-3 rounded-full bg-[#f6f1e6] border border-[#d6ccb8] overflow-hidden">
                <div
                  className="h-full bg-[#1b4332] rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(2, section3Stats.pct)}%` }}
                />
              </div>
              <p className="text-[11px] text-[#5c6660]">
                Unit 29–42 ·{" "}
                {cp6Badge
                  ? "Lulus Menengah B1 ✓"
                  : cp5Badge
                    ? "Lulus B1 P1 · Target: CP 6"
                    : "Target: Checkpoint 6"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5c6660] pt-1 border-t border-[#e6dfd0]">
            <span>
              Total kurikulum penuh: {TOTAL_CURRICULUM_STATS.totalUnits} Unit (4
              Section A1–B2) · Aktif sekarang: 42 Unit (294 Node)
            </span>
            {(cp2Badge || cp4Badge || cp5Badge || cp6Badge) && (
              <button
                type="button"
                onClick={() => window.print()}
                className="no-print inline-flex items-center gap-1.5 font-bold text-[#1b4332] hover:underline cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak Ringkasan Pencapaian</span>
              </button>
            )}
          </div>
        </section>

        {/* 4 Kartu Penguasaan Maharah (Dihitung Nyata Sesuai Section Dipilih) */}
        <section
          id="maharah-analytics-section"
          className="editorial-card p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#1f2421]">
                Analitik Penguasaan 4 Maharah ({scopeTitle})
              </h2>
              <p className="text-xs text-[#5c6660] mt-0.5">
                Dihitung otomatis dari ketuntasan Node Istima&apos;, Kalam,
                Qira&apos;ah, dan Kitabah pada cakupan Section yang dipilih.
              </p>
            </div>
            <span className="text-xs font-bold text-[#1b4332]">
              Akurasi Cakupan: {scopePct}%
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            {maharahMetrics.map((m) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.id}
                  id={`maharah-card-${m.id}`}
                  className="p-4 rounded-2xl bg-[#fcfaf5] border-[1.5px] border-[#d6ccb8] space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${m.badgeBg}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#1f2421]">
                          {m.label}
                        </p>
                        <p className="text-[11px] text-[#5c6660]">
                          {m.subtitle}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className="font-arabic-compact text-base font-bold text-[#1b4332]"
                        dir="rtl"
                      >
                        {m.arabic}
                      </p>
                      <p className="text-xs font-bold text-[#1f2421] tabular-nums">
                        {m.pct}%
                      </p>
                    </div>
                  </div>

                  <div className="h-2.5 rounded-full bg-[#f6f1e6] border border-[#d6ccb8] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${m.accent}`}
                      style={{ width: `${m.pct}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-[#5c6660]">
                    <span>Node kompetensi tuntas</span>
                    <strong className="text-[#1f2421] tabular-nums">
                      {m.done} / {m.total}
                    </strong>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Lencana Pencapaian Checkpoint (CP1–CP6 Aktif Penuh) */}
        <section className="editorial-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#1f2421]">
              Lencana Pencapaian Checkpoint (A1, A2 &amp; B1)
            </h2>
            <span className="text-xs font-bold text-[#9a4e1c]">
              {progress.earnedBadges.length} / 6 Aktif Diraih
            </span>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {/* CP1 */}
            <div
              id="badge-card-cp1"
              className={`p-4 rounded-2xl border-[1.5px] flex items-center gap-3.5 ${
                hasBadge("fondasi-paruh-1")
                  ? "bg-[#f9efe6] border-[#9a4e1c]"
                  : "bg-[#fcfaf5] border-[#d6ccb8]"
              }`}
            >
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                  hasBadge("fondasi-paruh-1")
                    ? "bg-[#9a4e1c] text-[#fcfaf5]"
                    : "bg-[#f6f1e6] text-[#7c857f]"
                }`}
              >
                {hasBadge("fondasi-paruh-1") ? (
                  <Award className="w-6 h-6" />
                ) : (
                  <Lock className="w-5 h-5" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#1f2421]">
                  Fondasi Paruh 1 (CP 1)
                </p>
                <p
                  className="font-arabic-compact text-sm font-bold text-[#9a4e1c]"
                  dir="rtl"
                >
                  أَسَاسُ النِّصْفِ الْأَوَّلِ
                </p>
                <p className="text-xs text-[#5c6660] mt-0.5">
                  {cp1Badge
                    ? `Lulus Checkpoint 1 (${cp1Badge.scorePercent}%)`
                    : "Lulus Checkpoint 1 (≥80%) setelah Unit 7"}
                </p>
              </div>
            </div>

            {/* CP2 */}
            <div
              id="badge-card-cp2"
              className={`p-4 rounded-2xl border-[1.5px] flex items-center gap-3.5 ${
                hasBadge("fondasi-a1")
                  ? "bg-[#eaf3ee] border-[#1b4332]"
                  : "bg-[#fcfaf5] border-[#d6ccb8]"
              }`}
            >
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                  hasBadge("fondasi-a1")
                    ? "bg-[#1b4332] text-[#fcfaf5]"
                    : "bg-[#f6f1e6] text-[#7c857f]"
                }`}
              >
                {hasBadge("fondasi-a1") ? (
                  <Award className="w-6 h-6" />
                ) : (
                  <Lock className="w-5 h-5" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#1f2421]">
                  Fondasi A1 (CP 2)
                </p>
                <p
                  className="font-arabic-compact text-sm font-bold text-[#1b4332]"
                  dir="rtl"
                >
                  إِتْقَانُ الْمُسْتَوَى الْأَسَاسِيِّ
                </p>
                <p className="text-xs text-[#5c6660] mt-0.5">
                  {cp2Badge
                    ? `Lulus Checkpoint 2 (${cp2Badge.scorePercent}%) · Section 2 Terbuka!`
                    : "Lulus Checkpoint 2 (≥80%) setelah Unit 14"}
                </p>
              </div>
            </div>

            {/* CP3 */}
            <div
              id="badge-card-cp3"
              className={`p-4 rounded-2xl border-[1.5px] flex items-center gap-3.5 ${
                hasBadge("dasar-a2-paruh-1")
                  ? "bg-[#f9efe6] border-[#9a4e1c]"
                  : "bg-[#fcfaf5] border-[#d6ccb8]"
              }`}
            >
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                  hasBadge("dasar-a2-paruh-1")
                    ? "bg-[#9a4e1c] text-[#fcfaf5]"
                    : "bg-[#f6f1e6] text-[#7c857f]"
                }`}
              >
                {hasBadge("dasar-a2-paruh-1") ? (
                  <Award className="w-6 h-6" />
                ) : (
                  <Lock className="w-5 h-5" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#1f2421]">
                  Dasar A2 Paruh 1 (CP 3)
                </p>
                <p
                  className="font-arabic-compact text-sm font-bold text-[#9a4e1c]"
                  dir="rtl"
                >
                  أَسَاسُ الْمُسْتَوَى الثَّانِي
                </p>
                <p className="text-xs text-[#5c6660] mt-0.5">
                  {cp3Badge
                    ? `Lulus Checkpoint 3 (${cp3Badge.scorePercent}%) · Unit 22 Terbuka!`
                    : "Lulus Checkpoint 3 (≥80%) setelah Unit 21"}
                </p>
              </div>
            </div>

            {/* CP4 Active Graduation Badge */}
            <div
              id="badge-card-cp4"
              className={`p-4 rounded-2xl border-[1.5px] flex items-center gap-3.5 ${
                hasBadge("dasar-a2")
                  ? "bg-[#eaf3ee] border-[#1b4332]"
                  : "bg-[#fcfaf5] border-[#d6ccb8]"
              }`}
            >
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                  hasBadge("dasar-a2")
                    ? "bg-[#1b4332] text-[#fcfaf5]"
                    : "bg-[#f6f1e6] text-[#7c857f]"
                }`}
              >
                {hasBadge("dasar-a2") ? (
                  <Award className="w-6 h-6" />
                ) : (
                  <Lock className="w-5 h-5" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#1f2421]">
                  Dasar A2 (CP 4)
                </p>
                <p
                  className="font-arabic-compact text-sm font-bold text-[#1b4332]"
                  dir="rtl"
                >
                  إِتْقَانُ الْمُسْتَوَى الثَّانِي (A2)
                </p>
                <p className="text-xs text-[#5c6660] mt-0.5">
                  {cp4Badge
                    ? `Lulus Checkpoint 4 (${cp4Badge.scorePercent}%) · Section 3 (B1) Terbuka!`
                    : "Lulus Checkpoint 4 (≥80%) setelah Unit 28"}
                </p>
              </div>
            </div>

            {/* CP5 Active Badge */}
            <div
              id="badge-card-cp5"
              className={`p-4 rounded-2xl border-[1.5px] flex items-center gap-3.5 ${
                hasBadge("menengah-b1-paruh-1")
                  ? "bg-[#f9efe6] border-[#9a4e1c]"
                  : "bg-[#fcfaf5] border-[#d6ccb8]"
              }`}
            >
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                  hasBadge("menengah-b1-paruh-1")
                    ? "bg-[#9a4e1c] text-[#fcfaf5]"
                    : "bg-[#f6f1e6] text-[#7c857f]"
                }`}
              >
                {hasBadge("menengah-b1-paruh-1") ? (
                  <Award className="w-6 h-6" />
                ) : (
                  <Lock className="w-5 h-5" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#1f2421]">
                  Menengah B1 Paruh 1 (CP 5)
                </p>
                <p
                  className="font-arabic-compact text-sm font-bold text-[#9a4e1c]"
                  dir="rtl"
                >
                  أَسَاسُ الْمُسْتَوَى الثَّالِثِ (B1)
                </p>
                <p className="text-xs text-[#5c6660] mt-0.5">
                  {cp5Badge
                    ? `Lulus Checkpoint 5 (${cp5Badge.scorePercent}%) · Unit 36 Terbuka!`
                    : "Lulus Checkpoint 5 (≥80%) setelah Unit 35"}
                </p>
              </div>
            </div>

            {/* CP6 Active Graduation Badge */}
            <div
              id="badge-card-cp6"
              className={`p-4 rounded-2xl border-[1.5px] flex items-center gap-3.5 ${
                hasBadge("menengah-b1")
                  ? "bg-[#eaf3ee] border-[#1b4332]"
                  : "bg-[#fcfaf5] border-[#d6ccb8]"
              }`}
            >
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                  hasBadge("menengah-b1")
                    ? "bg-[#1b4332] text-[#fcfaf5]"
                    : "bg-[#f6f1e6] text-[#7c857f]"
                }`}
              >
                {hasBadge("menengah-b1") ? (
                  <Award className="w-6 h-6" />
                ) : (
                  <Lock className="w-5 h-5" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#1f2421]">
                  Menengah B1 (CP 6)
                </p>
                <p
                  className="font-arabic-compact text-sm font-bold text-[#1b4332]"
                  dir="rtl"
                >
                  إِتْقَانُ الْمُسْتَوَى الثَّالِثِ (B1)
                </p>
                <p className="text-xs text-[#5c6660] mt-0.5">
                  {cp6Badge
                    ? `Lulus Checkpoint 6 (${cp6Badge.scorePercent}%) · Section 4 (B2) Siap Dimulai!`
                    : "Lulus Checkpoint 6 (≥80%) setelah Unit 42"}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Ketuntasan Unit Sesuai Section Terpilih */}
        <section className="no-print editorial-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#1f2421]">
              Ketuntasan Unit ({scopeTitle})
            </h2>
            <span className="text-xs font-bold text-[#1b4332]">
              {completedUnitsCount}/{scopedUnits.length} Unit · {scopePct}%
            </span>
          </div>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {scopedUnits.map((u) => {
              const count = getCompletedNodeCount(u.id);
              const done = isUnitCompleted(u.id);
              return (
                <div
                  key={u.id}
                  className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                    done
                      ? "bg-[#eaf3ee] border-[#a8c9b8]"
                      : "bg-[#fcfaf5] border-[#d6ccb8]"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#9a4e1c]">
                      {u.level} · Unit {u.unitNumber} · {count}/7 Node
                    </p>
                    <p className="text-sm font-bold text-[#1f2421] truncate">
                      {u.indonesianTitle}
                    </p>
                  </div>
                  <p
                    className="font-arabic-compact text-lg font-bold text-[#1b4332] shrink-0"
                    dir="rtl"
                  >
                    {u.arabicTitle}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Pengaturan, Backup JSON & Mode Pratinjau Admin */}
        <section className="no-print editorial-card p-5 sm:p-6 space-y-5">
          <h2 className="text-base font-bold text-[#1f2421]">
            Pengaturan, Backup Progres &amp; Pengujian Kurikulum
          </h2>

          {/* Mode Pratinjau Admin Toggle */}
          <div className="p-4 rounded-2xl bg-[#f9efe6] border-[1.5px] border-[#dfbfa6] flex items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#9a4e1c] text-[#fcfaf5] flex items-center justify-center shrink-0 mt-0.5">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#1f2421]">
                  Mode Pratinjau Admin
                </p>
                <p className="text-xs text-[#5c6660] mt-0.5 leading-relaxed">
                  Membuka seluruh Section 1–3 (Unit 1–42 · 294 Node), Checkpoint
                  1–6, serta nyawa tak terbatas untuk pengujian langsung.
                </p>
              </div>
            </div>
            <button
              id="admin-preview-toggle"
              type="button"
              role="switch"
              aria-checked={progress.adminPreviewMode}
              onClick={toggleAdminPreview}
              className={`w-14 h-8 rounded-full transition-colors p-1 cursor-pointer border-[1.5px] shrink-0 ${
                progress.adminPreviewMode
                  ? "bg-[#1b4332] border-[#122e22]"
                  : "bg-[#ffffff] border-[#d6ccb8]"
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full transition-transform ${
                  progress.adminPreviewMode
                    ? "translate-x-6 bg-[#fcfaf5]"
                    : "translate-x-0 bg-[#7c857f]"
                }`}
              />
            </button>
          </div>

          {/* Export / Import Progres (JSON) */}
          <div className="p-4 rounded-2xl bg-[#f6f1e6] border-[1.5px] border-[#d6ccb8] space-y-3">
            <div className="flex items-start gap-3">
              <Database className="w-5 h-5 text-[#1b4332] shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-[#1f2421]">
                  Backup &amp; Pulihkan Progres (JSON)
                </p>
                <p className="text-xs text-[#5c6660] mt-0.5 leading-relaxed">
                  Unduh seluruh XP, streak, 294 Node A1–B1, lencana, dan Weak
                  Words ke file JSON (tetap 100% kompatibel dengan backup
                  Section 1–3 sebelumnya).
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                id="export-progress-btn"
                type="button"
                onClick={handleExportProgress}
                className="btn-primary px-4 py-2 text-xs inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Progres (JSON)</span>
              </button>

              <input
                ref={fileInputRef}
                id="import-progress-input"
                type="file"
                accept="application/json,.json"
                onChange={handleImportFileChange}
                className="hidden"
              />
              <button
                id="import-progress-btn"
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-secondary px-4 py-2 text-xs inline-flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5 text-[#1b4332]" />
                <span>Import Progres (JSON)</span>
              </button>
            </div>

            {backupNotice && (
              <p
                id="backup-status-msg"
                className={`text-xs font-semibold ${
                  backupNotice.type === "success"
                    ? "text-[#1b4332]"
                    : "text-[#b42318]"
                }`}
              >
                {backupNotice.text}
              </p>
            )}
          </div>

          {/* Audio Effects Toggle */}
          <div className="flex items-center justify-between gap-4 py-2 border-b border-[#e6dfd0]">
            <div className="flex items-center gap-3">
              {progress.audioMuted ? (
                <VolumeX className="w-5 h-5 text-[#5c6660]" />
              ) : (
                <Volume2 className="w-5 h-5 text-[#1b4332]" />
              )}
              <div>
                <p className="text-sm font-semibold text-[#1f2421]">
                  Efek Suara &amp; Audio Arab
                </p>
                <p className="text-xs text-[#5c6660]">
                  Web Audio API feedback lembut + pelafalan Arab 1x &amp; 0.75x.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={toggleAudioMute}
              className="btn-secondary px-3.5 py-2 text-xs"
            >
              {progress.audioMuted ? "Aktifkan Suara" : "Bisukan"}
            </button>
          </div>

          {/* Refill Hearts */}
          <div className="flex items-center justify-between gap-4 py-2 border-b border-[#e6dfd0]">
            <div className="flex items-center gap-3">
              <Heart className="w-5 h-5 text-[#b42318] fill-[#b42318]" />
              <div>
                <p className="text-sm font-semibold text-[#1f2421]">
                  Nyawa Latihan ({progress.hearts}/{progress.maxHearts})
                </p>
                <p className="text-xs text-[#5c6660]">
                  Pulihkan nyawa penuh kapan saja secara mandiri.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={refillHearts}
              className="btn-secondary px-3.5 py-2 text-xs"
            >
              Isi Penuh (5 ♥)
            </button>
          </div>

          {/* Reset Progress */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div className="flex items-center gap-3">
              <RotateCcw className="w-5 h-5 text-[#b42318]" />
              <div>
                <p className="text-sm font-semibold text-[#1f2421]">
                  Reset Progres Lokal
                </p>
                <p className="text-xs text-[#5c6660]">
                  Menghapus XP, streak, node selesai, lencana, dan daftar Weak
                  Words.
                </p>
              </div>
            </div>
            {confirmReset ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="btn-secondary px-3 py-1.5 text-xs"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetProgress();
                    setConfirmReset(false);
                  }}
                  className="btn-danger px-3.5 py-1.5 text-xs"
                >
                  Ya, Hapus Semua
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="px-3.5 py-2 rounded-xl border border-[#eab7b2] bg-[#fdf2f1] text-xs font-bold text-[#b42318] hover:bg-[#fbe5e3] cursor-pointer"
              >
                Reset Progres
              </button>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
