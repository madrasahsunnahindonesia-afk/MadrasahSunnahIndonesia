"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Languages,
  Volume2,
  Turtle,
} from "lucide-react";
import { VideoDialogStep } from "@/types/curriculum";
import { playArabicAudio, stopArabicAudio } from "@/lib/audio";

interface VideoDialogViewProps {
  step: VideoDialogStep;
  audioMuted: boolean;
  onWatchedEnough: () => void;
}

export function VideoDialogView({
  step,
  audioMuted,
  onWatchedEnough,
}: VideoDialogViewProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showTranslation, setShowTranslation] = useState(true);
  const [slowMode, setSlowMode] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentLine = step.dialogLines[activeIndex] ?? step.dialogLines[0];

  useEffect(() => {
    // Unlock continue button cleanly so self-paced user can also read line by line
    onWatchedEnough();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      stopArabicAudio();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step.id]);

  const playFromIndex = (idx: number, slow: boolean) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    const line = step.dialogLines[idx];
    if (!line) {
      setIsPlaying(false);
      return;
    }

    setActiveIndex(idx);
    setIsPlaying(true);

    playArabicAudio({
      text: line.arabic,
      audioUrl: line.audioUrl,
      slow,
      muted: audioMuted,
      onEnd: () => {
        timerRef.current = setTimeout(() => {
          if (idx + 1 < step.dialogLines.length) {
            playFromIndex(idx + 1, slow);
          } else {
            setIsPlaying(false);
          }
        }, 550);
      },
    });
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      if (timerRef.current) clearTimeout(timerRef.current);
      stopArabicAudio();
      setIsPlaying(false);
    } else {
      const startAt =
        activeIndex >= step.dialogLines.length - 1 ? 0 : activeIndex;
      playFromIndex(startAt, slowMode);
    }
  };

  const handleReplayLine = (idx: number) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setActiveIndex(idx);
    setIsPlaying(false);
    const line = step.dialogLines[idx];
    if (!line) return;
    playArabicAudio({
      text: line.arabic,
      audioUrl: line.audioUrl,
      slow: slowMode,
      muted: audioMuted,
    });
  };

  const progressPct =
    ((activeIndex + 1) / Math.max(1, step.dialogLines.length)) * 100;

  return (
    <div className="space-y-5 animate-editorial-enter">
      {/* Header */}
      <div>
        <span className="inline-block px-2.5 py-1 rounded-lg bg-[#f9efe6] border border-[#dfbfa6] text-xs font-bold text-[#9a4e1c]">
          {step.badge}
        </span>
        <h1 className="text-xl sm:text-2xl font-bold text-[#1f2421] mt-2">
          {step.title}
        </h1>
        <p className="text-sm text-[#5c6660] mt-1">{step.subtitle}</p>
      </div>

      {/* Video Player Frame */}
      <div className="editorial-card overflow-hidden bg-[#ffffff]">
        {step.videoUrl ? (
          <video
            src={step.videoUrl}
            poster={step.posterImage}
            controls
            className="w-full aspect-video bg-[#1f2421]"
          />
        ) : (
          <div className="relative aspect-video bg-[#f6f1e6] overflow-hidden border-b border-[#d6ccb8]">
            {/* Editorial Illustrated Scene */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={step.posterImage}
              alt={step.title}
              className="w-full h-full object-cover"
            />

            {/* Top Scene Bar */}
            <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-[#fcfaf5] border border-[#d6ccb8] text-[11px] font-bold text-[#1f2421]">
                Dialog {activeIndex + 1}/{step.dialogLines.length} ·{" "}
                {step.durationLabel}
              </span>
              <span
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold ${
                  currentLine.speakerRole === "female"
                    ? "bg-[#9a4e1c] border-[#723813] text-[#fcfaf5]"
                    : "bg-[#1b4332] border-[#122e22] text-[#fcfaf5]"
                }`}
              >
                Berbicara: {currentLine.speaker}
              </span>
            </div>

            {/* Clean Flat Subtitle Dock (No Glassmorphism!) */}
            <div className="absolute bottom-0 inset-x-0 bg-[#1f2421]/92 text-[#fcfaf5] px-4 sm:px-6 py-3 sm:py-4 border-t border-[#d6ccb8]/30">
              <p
                className="font-arabic-compact text-xl sm:text-2xl font-bold text-center text-[#fcfaf5]"
                dir="rtl"
              >
                {currentLine.arabic}
              </p>
              {showTranslation && (
                <p className="text-xs sm:text-sm text-center text-[#f6f1e6] mt-1">
                  {currentLine.indonesian}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Controls Bar */}
        <div className="p-3.5 sm:px-5 bg-[#f6f1e6] space-y-3">
          {/* Timeline bar */}
          <div className="flex items-center gap-1.5">
            {step.dialogLines.map((line, i) => (
              <button
                key={line.id}
                type="button"
                onClick={() => handleReplayLine(i)}
                aria-label={`Putar dialog baris ${i + 1}`}
                className={`h-2 flex-1 rounded-full transition-colors cursor-pointer ${
                  i <= activeIndex ? "bg-[#9a4e1c]" : "bg-[#d6ccb8]"
                }`}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                id="video-play-toggle-btn"
                type="button"
                onClick={handleTogglePlay}
                className="btn-terracotta px-4 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>Jeda</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Putar Dialog</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => playFromIndex(0, slowMode)}
                aria-label="Ulang dari awal"
                className="btn-secondary p-2"
                title="Ulang dari awal"
              >
                <RotateCcw className="w-4 h-4 text-[#5c6660]" />
              </button>

              <button
                id="video-slow-mode-btn"
                type="button"
                onClick={() => setSlowMode((s) => !s)}
                className={`px-3 py-2 rounded-xl border-[1.5px] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  slowMode
                    ? "bg-[#eaf3ee] border-[#1b4332] text-[#1b4332]"
                    : "bg-[#ffffff] border-[#d6ccb8] text-[#5c6660]"
                }`}
              >
                <Turtle className="w-4 h-4" />
                <span>{slowMode ? "Lambat (0.75x)" : "Normal (1x)"}</span>
              </button>
            </div>

            <button
              id="toggle-translation-btn"
              type="button"
              onClick={() => setShowTranslation((v) => !v)}
              className={`px-3 py-2 rounded-xl border-[1.5px] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                showTranslation
                  ? "bg-[#1b4332] border-[#122e22] text-[#fcfaf5]"
                  : "bg-[#ffffff] border-[#d6ccb8] text-[#5c6660]"
              }`}
            >
              <Languages className="w-4 h-4" />
              <span>
                Terjemahan ID: {showTranslation ? "Aktif" : "Sembunyi"}
              </span>
            </button>
          </div>
          <span className="sr-only">Progres video {Math.round(progressPct)}%</span>
        </div>
      </div>

      {/* Interactive Clickable Transcript */}
      <div className="editorial-card p-4 sm:p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-[#5c6660] mb-3">
          Transkrip Interaktif (Klik baris untuk menyimak ulang)
        </p>
        <div className="space-y-2">
          {step.dialogLines.map((line, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={line.id}
                type="button"
                onClick={() => handleReplayLine(idx)}
                className={`w-full text-left p-3 rounded-xl border-[1.5px] transition-colors flex items-start justify-between gap-3 cursor-pointer ${
                  isCurrent
                    ? "bg-[#f9efe6] border-[#9a4e1c]"
                    : "bg-[#fcfaf5] border-[#e6dfd0] hover:border-[#d6ccb8]"
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <span
                    className={`mt-0.5 p-1.5 rounded-lg border shrink-0 ${
                      isCurrent
                        ? "bg-[#9a4e1c] border-[#723813] text-[#fcfaf5]"
                        : "bg-[#ffffff] border-[#d6ccb8] text-[#1b4332]"
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </span>
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-[#9a4e1c]">
                      {line.speaker}
                    </span>
                    <p className="text-xs text-[#5c6660]">
                      {line.transliteration}
                    </p>
                    {showTranslation && (
                      <p className="text-xs sm:text-sm font-medium text-[#1f2421] mt-0.5">
                        {line.indonesian}
                      </p>
                    )}
                  </div>
                </div>
                <p
                  className="font-arabic-compact text-lg sm:text-xl font-bold text-[#1b4332] text-right shrink-0 max-w-[52%]"
                  dir="rtl"
                >
                  {line.arabic}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
