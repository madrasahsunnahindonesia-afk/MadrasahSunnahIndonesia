"use client";

import React, { useState } from "react";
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
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useProgress } from "@/context/ProgressContext";
import { TOTAL_CURRICULUM_STATS } from "@/data/sections";
import { SECTION_1_UNITS } from "@/data/section1-units";

export default function ProfilPage() {
  const {
    progress,
    getCompletedNodeCount,
    isUnitCompleted,
    hasBadge,
    toggleAdminPreview,
    toggleAudioMute,
    refillHearts,
    resetProgress,
  } = useProgress();

  const [confirmReset, setConfirmReset] = useState(false);

  const playableUnits = SECTION_1_UNITS.filter((u) => u.hasFullContent);
  const totalCompletedNodes = Object.keys(progress.completedNodes).length;
  const totalPlayableNodes = playableUnits.length * 7;
  const cp1Badge = progress.earnedBadges.find(
    (b) => b.id === "fondasi-paruh-1"
  );

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 pb-12 space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e6dfd0] pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#9a4e1c]">
              Rekam Jejak, Lencana &amp; Pengaturan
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

        {/* Core Stats Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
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
              {totalCompletedNodes}
              <span className="text-sm font-medium text-[#5c6660]">
                {" "}
                / {totalPlayableNodes}
              </span>
            </p>
          </div>
          <div className="editorial-card p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#1b4332]">
              <BookOpen className="w-4 h-4" />
              <span>Unit Terbuka</span>
            </div>
            <p className="text-2xl font-bold text-[#1f2421] mt-1.5 tabular-nums">
              {progress.adminPreviewMode
                ? TOTAL_CURRICULUM_STATS.totalUnits
                : progress.unlockedUnits.length}
              <span className="text-sm font-medium text-[#5c6660]">
                {" "}
                / {TOTAL_CURRICULUM_STATS.totalUnits}
              </span>
            </p>
          </div>
        </div>

        {/* Lencana Pencapaian (Fondasi Paruh 1) */}
        <section className="editorial-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#1f2421]">
              Lencana Pencapaian Checkpoint
            </h2>
            <span className="text-xs font-bold text-[#9a4e1c]">
              {progress.earnedBadges.length} Diraih
            </span>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div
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
                  Fondasi Paruh 1
                </p>
                <p
                  className="font-arabic-compact text-sm font-bold text-[#9a4e1c]"
                  dir="rtl"
                >
                  أَسَاسُ النِّصْفِ الْأَوَّلِ
                </p>
                <p className="text-xs text-[#5c6660] mt-0.5">
                  {cp1Badge
                    ? `Lulus Checkpoint 1 dengan skor ${cp1Badge.scorePercent}%`
                    : "Lulus ujian Checkpoint 1 (≥80%) setelah Unit 7"}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl border-[1.5px] bg-[#fcfaf5] border-[#d6ccb8] flex items-center gap-3.5 opacity-80">
              <div className="w-12 h-12 rounded-xl bg-[#f6f1e6] text-[#7c857f] flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#1f2421]">
                  Tuntas A1 Fondasi
                </p>
                <p
                  className="font-arabic-compact text-sm font-bold text-[#5c6660]"
                  dir="rtl"
                >
                  إِتْقَانُ الْمُسْتَوَى الْأَسَاسِيِّ
                </p>
                <p className="text-xs text-[#5c6660] mt-0.5">
                  Lulus Checkpoint 2 setelah Unit 14 (Tahap 3)
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Progres Unit 1–7 Paruh Pertama */}
        <section className="editorial-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#1f2421]">
              Ketuntasan Unit 1–7 (Section 1 · A1)
            </h2>
            <span className="text-xs font-bold text-[#1b4332]">
              {Math.round((totalCompletedNodes / totalPlayableNodes) * 100)}%
              Paruh 1
            </span>
          </div>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {playableUnits.map((u) => {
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
                      Unit {u.unitNumber} · {count}/7 Node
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

        {/* Pengaturan & Mode Pratinjau Admin */}
        <section className="editorial-card p-5 sm:p-6 space-y-5">
          <h2 className="text-base font-bold text-[#1f2421]">
            Pengaturan &amp; Pengujian Kurikulum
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
                  Membuka seluruh Unit 1–7 (49 Node), Checkpoint 1, serta nyawa
                  tak terbatas agar Anda dapat menguji seluruh alur secara
                  langsung.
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
              className="btn-secondary px-4 py-2 text-xs"
            >
              {progress.audioMuted ? "Aktifkan Suara" : "Bisukan Suara"}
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
                  Pulihkan nyawa penuh kapan saja untuk sesi belajar mandiri.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={progress.hearts >= progress.maxHearts}
              onClick={refillHearts}
              className="btn-secondary px-4 py-2 text-xs disabled:opacity-50"
            >
              Pulihkan Penuh
            </button>
          </div>

          {/* Storage Service Status */}
          <div className="p-3.5 rounded-xl bg-[#f6f1e6] border border-[#d6ccb8] flex items-start gap-3">
            <Database className="w-4 h-4 text-[#1b4332] shrink-0 mt-0.5" />
            <div className="text-xs text-[#5c6660] leading-relaxed">
              <strong className="text-[#1f2421]">
                Penyimpanan Lokal Aktif (Siap Migrasi Supabase):
              </strong>{" "}
              Progres Unit 1–7, Checkpoint 1, Lencana, dan Weak Words disimpan
              melalui abstraksi{" "}
              <code className="font-mono px-1 bg-[#ffffff] rounded border border-[#d6ccb8]">
                src/lib/storage.ts
              </code>
              .
            </div>
          </div>

          {/* Reset Progress */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#b42318]">
                Reset Seluruh Progres
              </p>
              <p className="text-xs text-[#5c6660]">
                Mengembalikan XP, streak, node selesai, lencana, dan kata lemah
                ke awal.
              </p>
            </div>
            {confirmReset ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="btn-secondary px-3.5 py-2 text-xs"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetProgress();
                    setConfirmReset(false);
                  }}
                  className="btn-danger px-4 py-2 text-xs"
                >
                  Ya, Reset Sekarang
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="btn-secondary px-4 py-2 text-xs text-[#b42318] inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Progres</span>
              </button>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
