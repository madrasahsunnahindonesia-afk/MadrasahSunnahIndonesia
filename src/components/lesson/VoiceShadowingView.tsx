"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  Mic,
  MicOff,
  Volume2,
  Turtle,
  CheckCircle2,
  VolumeX,
} from "lucide-react";
import { VoiceShadowingStep } from "@/types/curriculum";
import { normalizeArabic, playArabicAudio } from "@/lib/audio";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  results: {
    0: SpeechRecognitionResultLike;
  };
}
interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface VoiceShadowingViewProps {
  step: VoiceShadowingStep;
  audioMuted: boolean;
  onSpeechEvaluated: (passed: boolean, skippedByNoMic?: boolean) => void;
}

const subscribeNoop = () => () => {};
function getSpeechSupportSnapshot(): boolean {
  if (typeof window === "undefined") return true;
  const w = window as unknown as {
    SpeechRecognition?: unknown;
    webkitSpeechRecognition?: unknown;
  };
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function VoiceShadowingView({
  step,
  audioMuted,
  onSpeechEvaluated,
}: VoiceShadowingViewProps) {
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState<string>("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [matched, setMatched] = useState(false);
  const [cantSpeakMode, setCantSpeakMode] = useState(false);
  const speechSupported = useSyncExternalStore(
    subscribeNoop,
    getSpeechSupportSnapshot,
    () => true
  );

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore stop errors
      }
    };
  }, []);

  const evaluateTranscript = (spokenText: string) => {
    const normalizedSpoken = normalizeArabic(spokenText);
    const normalizedTarget = normalizeArabic(step.arabicPhrase);

    const isMatch =
      normalizedSpoken.length > 0 &&
      (normalizedTarget.includes(normalizedSpoken) ||
        normalizedSpoken.includes(normalizedTarget) ||
        step.acceptableNormalized.some((acc) => {
          const normAcc = normalizeArabic(acc);
          return (
            normalizedSpoken.includes(normAcc) ||
            normAcc.includes(normalizedSpoken)
          );
        }));

    setTranscript(spokenText);
    if (isMatch) {
      setMatched(true);
      setStatusMessage("Pelafalan terdeteksi jelas! Tekan PERIKSA untuk lanjut.");
      onSpeechEvaluated(true, false);
    } else {
      setMatched(false);
      setStatusMessage(
        "Suara terdeteksi, coba ulangi lebih jelas atau gunakan opsi 'Tidak bisa bicara sekarang'."
      );
      onSpeechEvaluated(false, false);
    }
  };

  const handleToggleMic = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRec =
      (
        window as unknown as {
          SpeechRecognition?: new () => SpeechRecognitionInstanceLike;
          webkitSpeechRecognition?: new () => SpeechRecognitionInstanceLike;
        }
      ).SpeechRecognition ||
      (
        window as unknown as {
          webkitSpeechRecognition?: new () => SpeechRecognitionInstanceLike;
        }
      ).webkitSpeechRecognition;

    if (!SpeechRec) {
      setStatusMessage(
        "Peramban Anda belum mendukung Web Speech API Arab. Gunakan tombol 'Tidak bisa bicara sekarang' di bawah."
      );
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = "ar-SA";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      recognitionRef.current = rec;

      rec.onstart = () => {
        setIsListening(true);
        setStatusMessage("Mendengarkan... silakan ucapkan frasa Arab di atas.");
      };
      rec.onresult = (event) => {
        const spoken = event.results[0]?.[0]?.transcript ?? "";
        evaluateTranscript(spoken);
      };
      rec.onerror = (event) => {
        setIsListening(false);
        if (event.error === "not-allowed") {
          setStatusMessage(
            "Izin mikrofon ditolak. Anda bisa klik 'Tidak bisa bicara sekarang' untuk melanjutkan."
          );
        } else {
          setStatusMessage(
            "Tidak terdengar suara yang jelas. Coba tekan mikrofon lagi atau klik 'Tidak bisa bicara sekarang'."
          );
        }
      };
      rec.onend = () => {
        setIsListening(false);
      };
      rec.start();
    } catch {
      setStatusMessage(
        "Mikrofon tidak tersedia di perangkat ini. Klik 'Tidak bisa bicara sekarang' untuk lanjut."
      );
    }
  };

  const handleCantSpeakNow = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore
    }
    setIsListening(false);
    setCantSpeakMode(true);
    setMatched(true);
    setStatusMessage(
      "Mode senyap aktif — tantangan bicara dilewati tanpa mengurangi nyawa. Tekan PERIKSA untuk melanjutkan."
    );
    onSpeechEvaluated(true, true);
  };

  return (
    <div className="space-y-5 animate-editorial-enter">
      <div>
        <span className="inline-block px-2.5 py-1 rounded-lg bg-[#f9efe6] border border-[#dfbfa6] text-xs font-bold text-[#9a4e1c]">
          Maharah Kalam · Voice Shadowing
        </span>
        <h1 className="text-xl sm:text-2xl font-bold text-[#1f2421] mt-2">
          {step.prompt}
        </h1>
      </div>

      {/* Phrase Card */}
      <div className="editorial-card p-6 text-center space-y-4">
        <p
          className="font-arabic text-3xl sm:text-4xl font-bold text-[#1b4332]"
          dir="rtl"
        >
          {step.arabicPhrase}
        </p>
        {!step.hideHints && (
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-[#9a4e1c]">
              {step.transliteration}
            </p>
            <p className="text-sm text-[#5c6660]">{step.indonesianMeaning}</p>
          </div>
        )}

        {/* Listen Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={() =>
              playArabicAudio({
                text: step.arabicPhrase,
                audioUrl: step.audioUrl,
                slow: false,
                muted: audioMuted,
              })
            }
            className="btn-secondary px-4 py-2 text-xs sm:text-sm inline-flex items-center gap-2"
          >
            <Volume2 className="w-4 h-4 text-[#1b4332]" />
            <span>Normal (1x)</span>
          </button>
          <button
            type="button"
            onClick={() =>
              playArabicAudio({
                text: step.arabicPhrase,
                audioUrl: step.audioUrl,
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
      </div>

      {/* Microphone Control Box */}
      <div className="editorial-card p-5 bg-[#f6f1e6] flex flex-col items-center text-center gap-4">
        {!cantSpeakMode ? (
          <>
            <button
              id="voice-shadowing-mic-btn"
              type="button"
              onClick={handleToggleMic}
              className={`w-20 h-20 rounded-full border-2 border-b-[5px] flex items-center justify-center transition-colors cursor-pointer ${
                isListening
                  ? "bg-[#b42318] border-[#891911] text-[#fcfaf5]"
                  : matched
                    ? "bg-[#1b4332] border-[#122e22] text-[#fcfaf5]"
                    : "bg-[#ffffff] border-[#1b4332] text-[#1b4332] hover:bg-[#eaf3ee]"
              }`}
              aria-label={isListening ? "Hentikan rekaman" : "Mulai bicara"}
            >
              {isListening ? (
                <MicOff className="w-8 h-8" />
              ) : matched ? (
                <CheckCircle2 className="w-8 h-8" />
              ) : (
                <Mic className="w-8 h-8" />
              )}
            </button>

            <div className="space-y-1">
              <p className="text-sm font-bold text-[#1f2421]">
                {isListening
                  ? "Sedang Merekam Suara Arab (ar-SA)..."
                  : matched
                    ? "Berhasil! Pelafalan Tercatat"
                    : "Tekan Mikrofon & Tirukan Frasa di Atas"}
              </p>
              {transcript && (
                <p
                  className="font-arabic-compact text-lg font-bold text-[#1b4332]"
                  dir="rtl"
                >
                  Terdeteksi: {transcript}
                </p>
              )}
              {statusMessage && (
                <p className="text-xs text-[#5c6660] max-w-md">
                  {statusMessage}
                </p>
              )}
              {!speechSupported && !statusMessage && (
                <p className="text-xs text-[#9a4e1c] max-w-md">
                  Peramban ini tidak menyediakan Speech Recognition bawaan.
                  Silakan gunakan opsi di bawah.
                </p>
              )}
            </div>
          </>
        ) : (
          <div className="py-2 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#eaf3ee] border border-[#a8c9b8] text-xs font-bold text-[#1b4332]">
              <VolumeX className="w-4 h-4" />
              <span>Latihan Bicara Dilewati (Mode Senyap)</span>
            </div>
            <p className="text-xs text-[#5c6660] max-w-md">{statusMessage}</p>
          </div>
        )}

        {/* Mandatory "Tidak bisa bicara sekarang" button */}
        {!cantSpeakMode && !matched && (
          <button
            id="cant-speak-now-btn"
            type="button"
            onClick={handleCantSpeakNow}
            className="text-xs font-bold uppercase tracking-wider text-[#5c6660] hover:text-[#1b4332] underline underline-offset-4 cursor-pointer pt-1"
          >
            Tidak bisa bicara sekarang
          </button>
        )}
      </div>
    </div>
  );
}
