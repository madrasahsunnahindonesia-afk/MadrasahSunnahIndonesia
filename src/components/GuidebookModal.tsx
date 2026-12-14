"use client";

import React, { useState } from "react";
import { X, Volume2, BookOpen, PenTool, Sparkles } from "lucide-react";
import { UnitGuidebook } from "@/types/curriculum";
import { playArabicAudio } from "@/lib/audio";
import { useProgress } from "@/context/ProgressContext";

interface GuidebookModalProps {
  guidebook: UnitGuidebook;
  onClose: () => void;
}

export function GuidebookModal({ guidebook, onClose }: GuidebookModalProps) {
  const { progress } = useProgress();
  const [playingPhrase, setPlayingPhrase] = useState<string | null>(null);

  const handleSpeak = (text: string) => {
    playArabicAudio({
      text,
      muted: progress.audioMuted,
      onStart: () => setPlayingPhrase(text),
      onEnd: () => setPlayingPhrase(null),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1f2421]/50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guidebook-modal-title"
    >
      <div className="w-full max-w-2xl bg-[#fcfaf5] border-[1.5px] border-[#d6ccb8] rounded-2xl max-h-[90vh] flex flex-col animate-editorial-enter overflow-hidden">
        {/* Header */}
        <div className="bg-[#1b4332] text-[#fcfaf5] px-5 sm:px-7 py-5 flex items-start justify-between gap-4 border-b border-[#122e22]">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#f6f1e6]/80">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Guidebook 1 Halaman</span>
            </div>
            <h2
              id="guidebook-modal-title"
              className="text-lg sm:text-xl font-bold mt-1"
            >
              {guidebook.indonesianTitle}
            </h2>
            <p
              className="font-arabic-compact text-2xl sm:text-3xl text-[#f6f1e6] mt-1 text-right"
              dir="rtl"
            >
              {guidebook.arabicTitle}
            </p>
          </div>
          <button
            id="close-guidebook-btn"
            type="button"
            onClick={onClose}
            aria-label="Tutup Guidebook"
            className="p-2 rounded-xl bg-[#122e22] text-[#fcfaf5] hover:bg-[#0d2219] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto p-5 sm:p-7 space-y-6">
          <p className="text-sm text-[#5c6660] leading-relaxed">
            {guidebook.overview}
          </p>

          {/* Section 1: Frasa Inti */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#1b4332]">
                1. Frasa Salam &amp; Perkenalan Inti
              </h3>
              <span className="text-xs text-[#5c6660]">
                Klik ikon suara untuk menyimak
              </span>
            </div>
            <div className="divide-y divide-[#e6dfd0] editorial-card overflow-hidden">
              {guidebook.phrases.map((p) => {
                const isPlaying = playingPhrase === p.arabic;
                return (
                  <div
                    key={p.arabic}
                    className="p-3.5 sm:px-4 flex items-center justify-between gap-3 hover:bg-[#fcfaf5]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => handleSpeak(p.arabic)}
                        aria-label={`Putar audio ${p.transliteration}`}
                        className={`w-9 h-9 rounded-xl border-[1.5px] flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                          isPlaying
                            ? "bg-[#1b4332] border-[#122e22] text-[#fcfaf5]"
                            : "bg-[#f6f1e6] border-[#d6ccb8] text-[#1b4332] hover:border-[#1b4332]"
                        }`}
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1f2421]">
                          {p.indonesian}
                        </p>
                        <p className="text-xs text-[#5c6660]">
                          {p.transliteration} · {p.usage}
                        </p>
                      </div>
                    </div>
                    <p
                      className="font-arabic text-xl sm:text-2xl text-[#1b4332] font-semibold shrink-0 text-right"
                      dir="rtl"
                    >
                      {p.arabic}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Section 2: Grammar Spotlight */}
          <section className="editorial-card p-5 bg-[#ffffff]">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9a4e1c] mb-1.5">
              <Sparkles className="w-4 h-4" />
              <span>Bedah Kaidah Mikro (Nahwu-Sharf)</span>
            </div>
            <h3 className="text-base font-bold text-[#1f2421]">
              {guidebook.grammarSpotlight.title}
            </h3>
            <p className="text-sm text-[#5c6660] mt-2 leading-relaxed">
              {guidebook.grammarSpotlight.explanation}
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-[#f6f1e6] border-y border-[#d6ccb8]">
                    <th className="text-left py-2.5 px-3 text-xs font-bold text-[#5c6660]">
                      Makna
                    </th>
                    <th className="text-right py-2.5 px-3 text-xs font-bold text-[#1b4332]">
                      {guidebook.grammarSpotlight.colLeftHeader ??
                        "Laki-laki (Mudzakkar · ـكَ)"}
                    </th>
                    <th className="text-right py-2.5 px-3 text-xs font-bold text-[#9a4e1c]">
                      {guidebook.grammarSpotlight.colRightHeader ??
                        "Perempuan (Mu'annats · ـكِ)"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e6dfd0]">
                  {guidebook.grammarSpotlight.rows.map((row) => (
                    <tr key={row.label}>
                      <td className="py-3 px-3 text-xs sm:text-sm font-medium text-[#1f2421]">
                        {row.label}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <span
                          className="font-arabic-compact text-xl text-[#1b4332] font-bold block"
                          dir="rtl"
                        >
                          {row.masculine}
                        </span>
                        <span className="text-[11px] text-[#5c6660]">
                          {row.masculineMeaning}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <span
                          className="font-arabic-compact text-xl text-[#9a4e1c] font-bold block"
                          dir="rtl"
                        >
                          {row.feminine}
                        </span>
                        <span className="text-[11px] text-[#5c6660]">
                          {row.feminineMeaning}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 p-3.5 rounded-xl bg-[#eaf3ee] border border-[#a8c9b8] text-xs sm:text-sm text-[#122e22] leading-relaxed">
              <strong>Tips Ingat Cepat:</strong>{" "}
              {guidebook.grammarSpotlight.memoryTip}
            </div>
          </section>

          {/* Section 3: Kitabah Focus & Cultural Note */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-[#f6f1e6] border border-[#d6ccb8]">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1b4332]">
                <PenTool className="w-3.5 h-3.5" />
                <span>{guidebook.kitabahFocus.title}</span>
              </div>
              <div className="flex flex-wrap justify-end gap-2 mt-3" dir="rtl">
                {guidebook.kitabahFocus.letters.map((ch) => (
                  <span
                    key={ch}
                    className="min-w-[40px] h-10 px-2.5 rounded-xl bg-[#ffffff] border border-[#d6ccb8] font-arabic-compact text-xl sm:text-2xl font-bold text-[#1f2421] flex items-center justify-center"
                  >
                    {ch}
                  </span>
                ))}
              </div>
              <p
                className="font-arabic-compact text-lg font-bold text-[#9a4e1c] mt-3 text-right"
                dir="rtl"
              >
                {guidebook.kitabahFocus.joinExample}
              </p>
              <p className="text-xs text-[#5c6660] mt-1.5 leading-relaxed">
                {guidebook.kitabahFocus.note}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#f9efe6] border border-[#dfbfa6]">
              <p className="text-xs font-bold uppercase tracking-wider text-[#9a4e1c]">
                Catatan Fusha &amp; Harakat
              </p>
              <p className="text-xs sm:text-sm text-[#1f2421] mt-2 leading-relaxed">
                {guidebook.culturalNote}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-7 py-4 bg-[#f6f1e6] border-t border-[#d6ccb8] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="btn-primary px-6 py-2.5 text-sm"
          >
            Tutup &amp; Kembali Belajar
          </button>
        </div>
      </div>
    </div>
  );
}
