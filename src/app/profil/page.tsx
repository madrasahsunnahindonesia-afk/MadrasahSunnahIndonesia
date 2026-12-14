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
  Headphones,
  BookOpen,
  PenTool,
  Mic,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useProgress } from "@/context/ProgressContext";
import { TOTAL_CURRICULUM_STATS } from "@/data/sections";

export default function ProfilPage() {
  const {
    progress,
    getCompletedNodeCount,
    isNodeCompleted,
    toggleAdminPreview,
    toggleAudioMute,
    refillHearts,
    resetProgress,
  } = useProgress();

  const [confirmReset, setConfirmReset] = useState(false);

  const u1Done = getCompletedNodeCount("u01");
  const totalCompletedNodes = Object.keys(progress.completedNodes).length;

  const maharahTracks = [
    {
      name: "Istima' (Menyimak)",
      icon: Headphones,
      done: isNodeCompleted("u01-n1") && isNodeCompleted("u01-n2"),
      detail: "Node 1 Video AI #1 & Node 2 Audio Kosakata",
    },
    {
      name: "Qira'ah & Kaidah",
      icon: BookOpen,
      done: isNodeCompleted("u01-n3") && isNodeCompleted("u01-n4"),
      detail: "Node 3 Guidebook & Node 4 Pola Nahwu-Sharf",
    },
    {
      name: "Kitabah (Menulis)",
      icon: PenTool,
      done: isNodeCompleted("u01-n5"),
      detail: "Node 5 Kanvas Tracing ا ب ت ث س ص & Sambung Kata",
    },
    {
      name: "Kalam (Berbicara)",
      icon: Mic,
      done: isNodeCompleted("u01-n6"),
      detail: "Node 6 Story Interaktif & Voice Shadowing",
    },
  ];

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 pb-12 space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e6dfd0] pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#9a4e1c]">
              Rekam Jejak &amp; Pengaturan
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
              <span className="text-sm font-medium text-[#5c6660]"> / 7 U1</span>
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

        {/* 4 Maharah Breakdown */}
        <section className="editorial-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#1f2421]">
              Keseimbangan 4 Maharah · Unit 1
            </h2>
            <span className="text-xs font-bold text-[#1b4332]">
              {Math.round((u1Done / 7) * 100)}% Selesai
            </span>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {maharahTracks.map((m) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.name}
                  className={`p-3.5 rounded-xl border flex items-start gap-3 ${
                    m.done
                      ? "bg-[#eaf3ee] border-[#a8c9b8]"
                      : "bg-[#fcfaf5] border-[#d6ccb8]"
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      m.done
                        ? "bg-[#1b4332] text-[#fcfaf5]"
                        : "bg-[#f6f1e6] text-[#5c6660]"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-[#1f2421]">
                        {m.name}
                      </p>
                      {m.done && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#1b4332] text-[#fcfaf5]">
                          Tuntas
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#5c6660] mt-0.5">{m.detail}</p>
                  </div>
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
                  Membuka seluruh 7 Node Unit 1 dan seluruh pratinjau Unit
                  (serta nyawa tak terbatas) agar Anda dapat menguji semua alur
                  latihan secara langsung.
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
                  Web Audio API feedback lembut + pelafalan Arab (ar-SA).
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
              Seluruh progres XP, streak, node selesai, dan Weak Words disimpan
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
                Mengembalikan XP, streak, node selesai, dan kata lemah ke awal.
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
