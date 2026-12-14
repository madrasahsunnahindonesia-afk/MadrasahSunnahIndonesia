"use client";

import React from "react";
import { Delete, Volume2, Turtle } from "lucide-react";
import { playArabicAudio, playTapSound } from "@/lib/audio";

const HAMZAH_QUICK_ROW = [
  { char: "أ", label: "Hamzah Qatha' Atas (أ)" },
  { char: "إ", label: "Hamzah Qatha' Bawah (إ)" },
  { char: "آ", label: "Alif Madd (آ)" },
  { char: "ء", label: "Hamzah Satr (ء)" },
  { char: "ؤ", label: "Hamzah di atas Wawu (ؤ)" },
  { char: "ئ", label: "Hamzah di atas Ya' (ئ)" },
];

const TA_PAIR_ROW = [
  { char: "ة", label: "Ta' Marbuthah (ة)", short: "ة" },
  { char: "ت", label: "Ta' Maftuhah (ت)", short: "ت" },
];

const KEYBOARD_ROWS: string[][] = [
  ["ض", "ص", "ث", "ق", "ف", "غ", "ع", "ه", "خ", "ح", "ج", "د"],
  ["ش", "س", "ي", "ب", "ل", "ا", "ت", "ن", "م", "ك", "ط"],
  ["ئ", "ء", "ؤ", "ر", "لا", "ى", "ة", "و", "ز", "ظ", "ذ"],
];

const HARAKAT_ROW = [
  { char: "َ", label: "Fathah" },
  { char: "ِ", label: "Kasrah" },
  { char: "ُ", label: "Dammah" },
  { char: "ْ", label: "Sukun" },
  { char: "ّ", label: "Syaddah" },
  { char: "ً", label: "Fathatain" },
  { char: "ٌ", label: "Dammatain" },
  { char: "ٍ", label: "Kasratain" },
];

export interface ArabicKeyboardProps {
  value: string;
  onChange: (next: string) => void;
  audioText?: string;
  audioUrl?: string;
  indonesianHint?: string;
  hideHints?: boolean;
  hideInput?: boolean;
  showPunctuation?: boolean;
  strictSpelling?: boolean;
  audioMuted?: boolean;
  disabled?: boolean;
  inputId?: string;
}

const PUNCTUATION_KEYS = [
  { char: ".", label: "Titik" },
  { char: "،", label: "Koma Arab" },
  { char: "؟", label: "Tanya Arab" },
  { char: "\n", label: "Baris Baru" },
];

/**
 * Reusable on-screen Arabic Keyboard component with Level A2 quick-access bar
 * for Hamzah variants (أ إ آ ء ؤ ئ) & Ta' Marbuthah vs Maftuhah (ة vs ت),
 * core harakat, full Hijaiyah layout, and 1x / 0.75x audio playback controls.
 */
export function ArabicKeyboard({
  value,
  onChange,
  audioText,
  audioUrl,
  indonesianHint,
  hideHints = false,
  hideInput = false,
  showPunctuation = false,
  strictSpelling = false,
  audioMuted = false,
  disabled = false,
  inputId = "arabic-imla-input",
}: ArabicKeyboardProps) {
  const appendChar = (ch: string) => {
    if (disabled) return;
    playTapSound(audioMuted);
    onChange(value + ch);
  };

  const handleBackspace = () => {
    if (disabled || !value) return;
    playTapSound(audioMuted);
    onChange(value.slice(0, -1));
  };

  return (
    <div className="space-y-4">
      {/* Audio Dictation Bar */}
      {audioText && (
        <div className="editorial-card p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                playArabicAudio({
                  text: audioText,
                  audioUrl,
                  slow: false,
                  muted: audioMuted,
                })
              }
              className="btn-primary px-4 py-2 text-xs sm:text-sm inline-flex items-center gap-2"
            >
              <Volume2 className="w-4 h-4" />
              <span>Normal (1x)</span>
            </button>
            <button
              type="button"
              onClick={() =>
                playArabicAudio({
                  text: audioText,
                  audioUrl,
                  slow: true,
                  muted: audioMuted,
                })
              }
              className="btn-secondary px-3.5 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5"
              title="Putar lambat 0.75x (mode kura-kura)"
            >
              <Turtle className="w-4 h-4 text-[#1b4332]" />
              <span>Lambat (0.75x)</span>
            </button>
          </div>
          {indonesianHint && !hideHints && (
            <span className="text-xs sm:text-sm text-[#5c6660]">
              Petunjuk:{" "}
              <strong className="text-[#1f2421]">{indonesianHint}</strong>
            </span>
          )}
        </div>
      )}

      {/* RTL Input Display */}
      {!hideInput && (
        <div className="editorial-card p-4 bg-[#ffffff]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <label
              htmlFor={inputId}
              className="text-[11px] font-bold uppercase tracking-wider text-[#5c6660]"
            >
              Ketik Jawaban Arab (Keyboard Virtual / Fisik)
            </label>
            <span
              className={`text-[11px] font-semibold ${
                strictSpelling ? "text-[#9a4e1c]" : "text-[#5c6660]"
              }`}
            >
              {strictSpelling
                ? "Mode Imla' A2 · Perhatikan Hamzah (أ/إ/آ), ة vs ت & Mad"
                : "Harakat opsional · Ejaan tetap dinilai"}
            </span>
          </div>
          <input
            id={inputId}
            type="text"
            dir="rtl"
            disabled={disabled}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="اُكْتُبْ هُنَا..."
            className="w-full font-arabic-compact text-2xl sm:text-3xl font-bold text-[#1b4332] bg-[#fcfaf5] border-[1.5px] border-[#d6ccb8] focus:border-[#1b4332] focus:outline-none rounded-xl px-4 py-3 text-right"
          />
        </div>
      )}

      {/* On-Screen Virtual Arabic Keyboard */}
      <div
        className="editorial-card p-2.5 sm:p-4 bg-[#f6f1e6] space-y-2.5"
        aria-label="Keyboard Arab Virtual"
      >
        {/* Level A2 Quick-Access Strip: Hamzah Variants (أ إ آ ء ؤ ئ) & ة vs ت */}
        <div
          id="keyboard-a2-quickbar"
          className="p-2 rounded-xl bg-[#fcfaf5] border border-[#d6ccb8] flex flex-wrap items-center justify-center gap-2"
        >
          <div className="flex items-center gap-1 flex-wrap justify-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#9a4e1c] mr-1">
              Hamzah:
            </span>
            <div className="flex items-center gap-1" dir="rtl">
              {HAMZAH_QUICK_ROW.map((h) => (
                <button
                  key={h.char}
                  type="button"
                  disabled={disabled}
                  title={h.label}
                  aria-label={h.label}
                  onClick={() => appendChar(h.char)}
                  className="min-w-[34px] sm:min-w-[38px] h-9 px-2 rounded-lg bg-[#f9efe6] border border-[#dfbfa6] border-b-2 text-lg font-arabic-compact font-bold text-[#9a4e1c] hover:bg-[#ffffff] hover:border-[#9a4e1c] cursor-pointer disabled:opacity-50"
                >
                  {h.char}
                </button>
              ))}
            </div>
          </div>

          <span className="hidden sm:inline-block h-6 w-[1.5px] bg-[#d6ccb8]" />

          <div className="flex items-center gap-1 flex-wrap justify-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#1b4332] mr-1">
              ة vs ت:
            </span>
            <div className="flex items-center gap-1" dir="rtl">
              {TA_PAIR_ROW.map((t) => (
                <button
                  key={t.char}
                  type="button"
                  disabled={disabled}
                  title={t.label}
                  aria-label={t.label}
                  onClick={() => appendChar(t.char)}
                  className="min-w-[38px] h-9 px-2.5 rounded-lg bg-[#eaf3ee] border border-[#a8c9b8] border-b-2 text-lg font-arabic-compact font-bold text-[#1b4332] hover:bg-[#ffffff] hover:border-[#1b4332] cursor-pointer disabled:opacity-50"
                >
                  {t.short}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Harakat Helper Row */}
        <div className="flex flex-wrap justify-center gap-1 sm:gap-1.5" dir="rtl">
          {HARAKAT_ROW.map((h) => (
            <button
              key={h.label}
              type="button"
              disabled={disabled}
              title={h.label}
              onClick={() => appendChar(h.char)}
              className="min-w-[34px] sm:min-w-[38px] h-8 px-2 rounded-lg bg-[#f9efe6] border border-[#dfbfa6] border-b-2 text-base font-arabic-compact font-bold text-[#9a4e1c] hover:bg-[#ffffff] cursor-pointer disabled:opacity-50"
            >
              {`ـ${h.char}`}
            </button>
          ))}
        </div>

        {/* Standard 3 Arabic Rows */}
        {KEYBOARD_ROWS.map((row, rowIdx) => (
          <div
            key={rowIdx}
            className="flex flex-wrap justify-center gap-1 sm:gap-1.5"
            dir="rtl"
          >
            {row.map((keyChar) => (
              <button
                key={keyChar}
                type="button"
                disabled={disabled}
                onClick={() => appendChar(keyChar)}
                className="min-w-[28px] sm:min-w-[40px] h-10 sm:h-11 px-1.5 rounded-lg bg-[#ffffff] border border-[#d6ccb8] border-b-[3px] font-arabic-compact text-lg sm:text-xl font-bold text-[#1f2421] hover:bg-[#eaf3ee] hover:border-[#1b4332] active:translate-y-[1px] cursor-pointer disabled:opacity-50"
              >
                {keyChar}
              </button>
            ))}
          </div>
        ))}

        {/* Optional Punctuation Row for Ta'bir Composition */}
        {showPunctuation && (
          <div className="flex flex-wrap items-center justify-center gap-1.5 pt-0.5">
            {PUNCTUATION_KEYS.map((pk) => (
              <button
                key={pk.label}
                type="button"
                disabled={disabled}
                onClick={() => appendChar(pk.char)}
                className="px-3 h-8 rounded-lg bg-[#eaf3ee] border border-[#a8c9b8] text-xs font-bold text-[#1b4332] hover:bg-[#ffffff] cursor-pointer disabled:opacity-50"
              >
                {pk.char === "\n" ? "↵ Baris Baru" : `${pk.char} ${pk.label}`}
              </button>
            ))}
          </div>
        )}

        {/* Space + Backspace + Clear */}
        <div className="flex items-center justify-center gap-2 pt-1">
          <button
            type="button"
            disabled={disabled}
            onClick={() => onChange("")}
            className="px-3.5 h-10 rounded-lg bg-[#ffffff] border border-[#d6ccb8] border-b-[3px] text-xs font-bold text-[#5c6660] hover:text-[#b42318] cursor-pointer disabled:opacity-50"
          >
            Bersihkan
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => appendChar(" ")}
            className="flex-1 max-w-[240px] h-10 rounded-lg bg-[#ffffff] border border-[#d6ccb8] border-b-[3px] text-xs font-bold text-[#1f2421] hover:bg-[#eaf3ee] cursor-pointer disabled:opacity-50"
          >
            Spasi (مَسَافَة)
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={handleBackspace}
            aria-label="Hapus satu huruf"
            className="px-4 h-10 rounded-lg bg-[#ffffff] border border-[#d6ccb8] border-b-[3px] text-[#b42318] hover:bg-[#fdf2f1] inline-flex items-center gap-1 text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <Delete className="w-4 h-4" />
            <span>Hapus</span>
          </button>
        </div>
      </div>
    </div>
  );
}
