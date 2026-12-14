"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Map,
  PenTool,
  RotateCcw,
  User,
  Flame,
  Star,
  Heart,
  Volume2,
  VolumeX,
  ShieldCheck,
  ChevronDown,
  BookOpen,
} from "lucide-react";
import { useProgress } from "@/context/ProgressContext";
import { SECTIONS } from "@/data/sections";

const NAV_ITEMS = [
  { href: "/", label: "Jalur Belajar", shortLabel: "Belajar", icon: Map },
  { href: "/huruf", label: "Huruf & Khat", shortLabel: "Huruf", icon: PenTool },
  {
    href: "/murajaah",
    label: "Muraja'ah",
    shortLabel: "Muraja'ah",
    icon: RotateCcw,
  },
  {
    href: "/profil",
    label: "Profil/Progres",
    shortLabel: "Profil",
    icon: User,
  },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    progress,
    isSectionUnlocked,
    toggleAudioMute,
    setActiveSectionId,
    refillHearts,
  } = useProgress();
  const [sectionMenuOpen, setSectionMenuOpen] = useState(false);
  const [heartTipOpen, setHeartTipOpen] = useState(false);

  const activeSection =
    SECTIONS.find((s) => s.id === progress.activeSectionId) ?? SECTIONS[0];
  const activeWeakCount = progress.weakWords.filter(
    (w) => !w.masteredInReview
  ).length;

  return (
    <div className="min-h-screen bg-[#fcfaf5] text-[#1f2421] flex flex-col lg:flex-row">
      {/* Desktop Clean Editorial Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-[#f6f1e6] border-r-[1.5px] border-[#d6ccb8] z-30">
        <div className="px-6 pt-6 pb-5 border-b border-[#e6dfd0]">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-[#1b4332] border border-[#122e22] flex items-center justify-center shrink-0">
              <span
                className="font-arabic-compact text-[#fcfaf5] text-xl font-bold leading-none -mt-0.5"
                dir="rtl"
              >
                ل
              </span>
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-bold tracking-tight text-[#1f2421]">
                  Lisan
                </span>
                <span
                  className="font-arabic-compact text-base text-[#1b4332] font-semibold"
                  dir="rtl"
                >
                  لِسَان
                </span>
              </div>
              <p className="text-[11px] text-[#5c6660] font-medium tracking-wide uppercase">
                Arab Mandiri · A1–B2
              </p>
            </div>
          </Link>
        </div>

        <nav
          aria-label="Navigasi Utama"
          className="flex-1 px-3 py-5 space-y-1.5"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                id={`nav-desktop-${item.href === "/" ? "home" : item.href.slice(1)}`}
                className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-semibold transition-colors border-[1.5px] ${
                  isActive
                    ? "bg-[#ffffff] text-[#1b4332] border-[#1b4332]"
                    : "border-transparent text-[#5c6660] hover:bg-[#fcfaf5] hover:text-[#1f2421]"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`w-5 h-5 ${
                      isActive ? "text-[#1b4332]" : "text-[#5c6660]"
                    }`}
                    strokeWidth={isActive ? 2.2 : 1.8}
                  />
                  <span>{item.label}</span>
                </span>
                {item.href === "/murajaah" && activeWeakCount > 0 && (
                  <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-[#f9efe6] text-[#9a4e1c] border border-[#dfbfa6]">
                    {activeWeakCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#e6dfd0] space-y-3">
          {progress.adminPreviewMode && (
            <Link
              href="/profil"
              className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f9efe6] border border-[#dfbfa6] text-xs font-semibold text-[#9a4e1c]"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Mode Pratinjau Admin Aktif</span>
            </Link>
          )}
          <div className="px-3 py-2.5 rounded-xl bg-[#fcfaf5] border border-[#d6ccb8]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1b4332]">
              <BookOpen className="w-3.5 h-3.5" />
              <span>100% Self-Paced</span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-[#5c6660]">
              Tanpa pertemuan live &amp; tanpa tenggat kalender. Progres terbuka
              lewat ketuntasan level.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen min-w-0 overflow-x-clip">
        {/* Sticky Editorial Top Bar */}
        <header className="no-print sticky top-0 z-20 bg-[#fcfaf5] border-b-[1.5px] border-[#d6ccb8]">
          <div className="max-w-5xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
            {/* Left: Mobile Brand + Section Selector */}
            <div className="flex items-center gap-2 min-w-0 shrink-0">
              <Link
                href="/"
                className="lg:hidden w-8 h-8 rounded-lg bg-[#1b4332] flex items-center justify-center shrink-0"
                aria-label="Lisan Beranda"
              >
                <span
                  className="font-arabic-compact text-[#fcfaf5] text-base font-bold leading-none"
                  dir="rtl"
                >
                  ل
                </span>
              </Link>

              {/* Section Selector Dropdown */}
              <div className="relative">
                <button
                  id="section-selector-btn"
                  type="button"
                  onClick={() => setSectionMenuOpen((o) => !o)}
                  className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#ffffff] border-[1.5px] border-[#d6ccb8] hover:border-[#1b4332] transition-colors text-left cursor-pointer"
                >
                  <span className="px-1.5 py-0.5 text-[11px] font-bold rounded bg-[#eaf3ee] text-[#1b4332]">
                    {activeSection.code}
                  </span>
                  <span className="hidden sm:inline text-sm font-semibold text-[#1f2421] truncate max-w-[180px]">
                    {activeSection.shortLabel}
                  </span>
                  <ChevronDown className="w-4 h-4 text-[#5c6660] shrink-0" />
                </button>

                {sectionMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-30"
                      onClick={() => setSectionMenuOpen(false)}
                    />
                    <div className="absolute left-0 mt-2 w-72 sm:w-80 editorial-card p-2 z-40">
                      <p className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5c6660]">
                        Pilih Section Kurikulum (56 Unit)
                      </p>
                      <div className="space-y-1">
                        {SECTIONS.map((sec) => {
                          const selected = sec.id === activeSection.id;
                          const secUnlocked = isSectionUnlocked(sec.id);
                          const isB2Ready =
                            sec.id === 4 && sec.status === "preview" && secUnlocked;
                          const statusLabel = isB2Ready
                            ? "TERBUKA"
                            : sec.status === "preview"
                              ? "PRATINJAU"
                              : secUnlocked
                                ? "AKTIF"
                                : "TERKUNCI";
                          return (
                            <button
                              key={sec.id}
                              id={`select-section-${sec.code.toLowerCase()}`}
                              type="button"
                              onClick={() => {
                                setActiveSectionId(sec.id);
                                setSectionMenuOpen(false);
                              }}
                              className={`w-full text-left px-3 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                                selected
                                  ? "bg-[#eaf3ee] border-[#1b4332]"
                                  : "bg-[#ffffff] border-transparent hover:bg-[#f6f1e6]"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-bold text-[#1f2421]">
                                  {sec.title}
                                </span>
                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                    (sec.status === "active" && secUnlocked) ||
                                    isB2Ready
                                      ? "bg-[#1b4332] text-[#fcfaf5]"
                                      : sec.status === "active"
                                        ? "bg-[#f9efe6] text-[#9a4e1c] border border-[#dfbfa6]"
                                        : "bg-[#f6f1e6] text-[#5c6660] border border-[#d6ccb8]"
                                  }`}
                                >
                                  {statusLabel}
                                </span>
                              </div>
                              <p
                                className="font-arabic-compact text-sm text-[#1b4332] mt-0.5 text-right"
                                dir="rtl"
                              >
                                {sec.arabicTitle}
                              </p>
                              <p className="text-[11px] text-[#5c6660] mt-0.5 line-clamp-1">
                                {sec.unitCount} Unit · {sec.checkpointCount}{" "}
                                Checkpoint
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Right: Streak, XP, Hearts, Audio Mute */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              <div
                title="Daily Streak Belajar"
                className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-xl bg-[#f6f1e6] border border-[#d6ccb8]"
              >
                <Flame
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#9a4e1c]"
                  fill="#9a4e1c"
                  strokeWidth={1.8}
                />
                <span className="text-xs sm:text-sm font-bold text-[#1f2421] tabular-nums">
                  {progress.streak}
                </span>
              </div>

              <div
                title="Total Poin XP"
                className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-xl bg-[#f9efe6] border border-[#dfbfa6]"
              >
                <Star
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#9a4e1c]"
                  fill="#9a4e1c"
                  strokeWidth={1.8}
                />
                <span className="text-xs sm:text-sm font-bold text-[#9a4e1c] tabular-nums">
                  {progress.xp}
                </span>
              </div>

              <div className="relative">
                <button
                  id="hearts-indicator-btn"
                  type="button"
                  onClick={() => setHeartTipOpen((o) => !o)}
                  title="Nyawa / Hati Sesi Latihan"
                  className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-xl bg-[#fdf2f1] border border-[#eab7b2] cursor-pointer"
                >
                  <Heart
                    className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#b42318]"
                    fill="#b42318"
                    strokeWidth={1.8}
                  />
                  <span className="text-xs sm:text-sm font-bold text-[#b42318] tabular-nums">
                    {progress.adminPreviewMode ? "∞" : progress.hearts}
                  </span>
                </button>

                {heartTipOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-30"
                      onClick={() => setHeartTipOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-64 editorial-card p-3.5 z-40">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-bold text-[#1f2421]">
                          Nyawa Belajar ({progress.hearts}/{progress.maxHearts})
                        </span>
                        <div className="flex gap-0.5">
                          {Array.from({ length: progress.maxHearts }).map(
                            (_, idx) => (
                              <Heart
                                key={idx}
                                className={`w-3.5 h-3.5 ${
                                  idx < progress.hearts
                                    ? "text-[#b42318] fill-[#b42318]"
                                    : "text-[#d6ccb8]"
                                }`}
                              />
                            )
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-[#5c6660] leading-relaxed">
                        Setiap jawaban keliru mengurangi 1 nyawa. Selesaikan
                        Muraja&apos;ah atau pulihkan nyawa untuk berlatih terus.
                      </p>
                      {progress.hearts < progress.maxHearts && (
                        <button
                          type="button"
                          onClick={() => {
                            refillHearts();
                            setHeartTipOpen(false);
                          }}
                          className="mt-2.5 w-full btn-primary py-2 text-xs"
                        >
                          Pulihkan 5 Nyawa
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>

              <button
                id="audio-mute-toggle"
                type="button"
                onClick={toggleAudioMute}
                aria-label={
                  progress.audioMuted ? "Aktifkan suara" : "Bisukan suara"
                }
                title={
                  progress.audioMuted
                    ? "Suara dibisukan (klik untuk aktifkan)"
                    : "Efek suara aktif (klik untuk bisukan)"
                }
                className={`p-2 rounded-xl border-[1.5px] transition-colors cursor-pointer ${
                  progress.audioMuted
                    ? "bg-[#f6f1e6] border-[#d6ccb8] text-[#5c6660]"
                    : "bg-[#ffffff] border-[#d6ccb8] text-[#1b4332] hover:border-[#1b4332]"
                }`}
              >
                {progress.audioMuted ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Main Scrollable Page Body */}
        <main className="flex-1 pb-24 lg:pb-12">{children}</main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navigasi Mobile"
        className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#fcfaf5] border-t-[1.5px] border-[#d6ccb8]"
      >
        <div className="grid grid-cols-4 max-w-lg mx-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                id={`nav-mobile-${item.href === "/" ? "home" : item.href.slice(1)}`}
                className={`relative flex flex-col items-center justify-center py-2.5 px-1 text-[11px] font-semibold transition-colors ${
                  isActive ? "text-[#1b4332]" : "text-[#5c6660]"
                }`}
              >
                {isActive && (
                  <span className="absolute top-0 inset-x-5 h-[3px] rounded-b bg-[#1b4332]" />
                )}
                <div className="relative">
                  <Icon
                    className="w-5 h-5"
                    strokeWidth={isActive ? 2.3 : 1.8}
                  />
                  {item.href === "/murajaah" && activeWeakCount > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#9a4e1c] text-[#fcfaf5] text-[10px] font-bold flex items-center justify-center">
                      {activeWeakCount}
                    </span>
                  )}
                </div>
                <span className="mt-1">{item.shortLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
