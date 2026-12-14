let audioCtx: AudioContext | null = null;
let currentHtmlAudio: HTMLAudioElement | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextCtor) return null;
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume();
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  gainPeak: number,
  type: OscillatorType = "triangle"
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** Gentle warm editorial two-note chime for correct answers (Web Audio API) */
export function playCorrectSound(muted: boolean) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 523.25, 0, 0.18, 0.12, "triangle"); // C5
  playTone(ctx, 659.25, 0.09, 0.26, 0.13, "sine"); // E5
}

/** Soft muted wooden low pulse for incorrect answers */
export function playWrongSound(muted: boolean) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 240, 0, 0.16, 0.11, "sine");
  playTone(ctx, 196, 0.1, 0.22, 0.1, "sine");
}

/** Pleasant ascending warm chord for lesson / unit completion */
export function playCompleteSound(muted: boolean) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 523.25, 0.0, 0.22, 0.11, "triangle"); // C5
  playTone(ctx, 659.25, 0.1, 0.22, 0.11, "triangle"); // E5
  playTone(ctx, 783.99, 0.2, 0.26, 0.12, "triangle"); // G5
  playTone(ctx, 1046.5, 0.32, 0.42, 0.13, "sine"); // C6
}

/** Subtle paper tap for tile selection */
export function playTapSound(muted: boolean) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 420, 0, 0.05, 0.05, "sine");
}

export function stopArabicAudio() {
  if (currentHtmlAudio) {
    currentHtmlAudio.pause();
    currentHtmlAudio.currentTime = 0;
    currentHtmlAudio = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export interface SpeakArabicOptions {
  text: string;
  audioUrl?: string;
  slow?: boolean;
  muted?: boolean;
  onStart?: () => void;
  onEnd?: () => void;
}

/**
 * Plays an external Arabic audio file when `audioUrl` is supplied,
 * seamlessly falling back to `window.speechSynthesis` (`ar-SA`)
 * with normal (1.0x) and slow/turtle (0.6x) playback modes.
 */
export function playArabicAudio({
  text,
  audioUrl,
  slow = false,
  muted = false,
  onStart,
  onEnd,
}: SpeakArabicOptions): void {
  if (typeof window === "undefined") {
    onEnd?.();
    return;
  }

  stopArabicAudio();

  if (muted) {
    onStart?.();
    setTimeout(() => onEnd?.(), 350);
    return;
  }

  const speakWithSynthesis = () => {
    if (!("speechSynthesis" in window)) {
      onStart?.();
      setTimeout(() => onEnd?.(), 600);
      return;
    }

    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "ar-SA";
      utterance.rate = slow ? 0.75 : 1.0;
      utterance.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const arabicVoice =
        voices.find((v) => v.lang.toLowerCase() === "ar-sa") ??
        voices.find((v) => v.lang.toLowerCase().startsWith("ar"));
      if (arabicVoice) {
        utterance.voice = arabicVoice;
      }

      let finished = false;
      const done = () => {
        if (!finished) {
          finished = true;
          onEnd?.();
        }
      };

      utterance.onstart = () => onStart?.();
      utterance.onend = done;
      utterance.onerror = done;

      onStart?.();
      window.speechSynthesis.speak(utterance);

      // Safety fallback in headless / voice-less browsers so UI never stays stuck in "playing"
      setTimeout(done, slow ? 6500 : 4500);
    } catch {
      onEnd?.();
    }
  };

  if (audioUrl) {
    const audio = new Audio(audioUrl);
    audio.playbackRate = slow ? 0.75 : 1.0;
    currentHtmlAudio = audio;
    audio.onplay = () => onStart?.();
    audio.onended = () => {
      currentHtmlAudio = null;
      onEnd?.();
    };
    audio.onerror = () => {
      currentHtmlAudio = null;
      speakWithSynthesis();
    };
    audio.play().catch(() => {
      currentHtmlAudio = null;
      speakWithSynthesis();
    });
    return;
  }

  speakWithSynthesis();
}

/**
 * Strips Arabic diacritics (harakat/tashkeel), punctuation, and normalizes
 * Alef/Ta' Marbuthah forms for forgiving comparison in Voice Shadowing & typing-imla.
 */
export function normalizeArabic(input: string): string {
  return input
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[؟?!.,،؛:"'«»\-ـ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Checks whether a user-typed Arabic string includes diacritic marks (harakat). */
export function hasArabicHarakat(input: string): boolean {
  return /[\u064B-\u0652\u0670]/.test(input);
}
