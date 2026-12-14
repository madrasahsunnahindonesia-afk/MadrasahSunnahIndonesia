"use client";

import React, { useMemo, useState } from "react";
import {
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Eye,
  Keyboard,
  Lightbulb,
  ListChecks,
} from "lucide-react";
import { CefrLevel, TabirGrammarRuleCheck } from "@/types/curriculum";
import { ArabicKeyboard } from "@/components/lesson/ArabicKeyboard";
import { normalizeArabic, playArabicAudio, playTapSound } from "@/lib/audio";

interface TabirChecklistEvalItem {
  id: string;
  label: string;
  met: boolean;
  matchedToken?: string;
}

interface CheckTabirResult {
  provider: "gemini-api" | "local-fallback";
  passed: boolean;
  score: number;
  wordCount: number;
  sentenceCount: number;
  matchedKeywords: string[];
  checklistResults?: TabirChecklistEvalItem[];
  imla: string;
  nahwuSharf: string;
  fushaSuggestion: string;
}

interface TabirEditorProps {
  topicArabic: string;
  prompt: string;
  guidelines: string[];
  badge?: string;
  minWords?: number;
  minSentences?: number;
  promptHints?: Array<{
    arabic: string;
    meaning: string;
  }>;
  targetKeywords?: string[];
  grammarChecklist?: TabirGrammarRuleCheck[];
  sampleReference?: string;
  level?: CefrLevel;
  audioMuted?: boolean;
  onReviewed?: (score: number, passed: boolean) => void;
}

function countSentencesClient(raw: string): number {
  const cleaned = raw.trim();
  if (!cleaned) return 0;
  const parts = cleaned
    .split(/[.؟!\n]+/)
    .map((s) => s.trim())
    .filter((s) => /[\u0600-\u06FF]/.test(s));
  if (parts.length > 0) return parts.length;
  const commaParts = cleaned
    .split(/[،,]+/)
    .map((s) => s.trim())
    .filter((s) => /[\u0600-\u06FF]/.test(s));
  return commaParts.length;
}

export function TabirEditor({
  topicArabic,
  prompt,
  guidelines,
  badge,
  minWords = 8,
  minSentences = 3,
  promptHints,
  targetKeywords,
  grammarChecklist,
  sampleReference,
  level = "A1",
  audioMuted = false,
  onReviewed,
}: TabirEditorProps) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CheckTabirResult | null>(null);
  const [showSample, setShowSample] = useState(false);
  const [showKeyboard, setShowKeyboard] = useState(false);

  const { wordCount, sentenceCount, liveChecklist } = useMemo(() => {
    const trimmed = text.trim();
    const norm = trimmed ? normalizeArabic(trimmed) : "";
    const arabicWords = trimmed
      ? trimmed.split(/\s+/).filter((w) => /[\u0600-\u06FF]/.test(w))
      : [];

    const live = grammarChecklist?.map((rule) => {
      const matched = norm
        ? rule.patterns.find((p) => {
            const np = normalizeArabic(p);
            return np.length > 0 && norm.includes(np);
          })
        : undefined;
      return {
        id: rule.id,
        label: rule.label,
        description: rule.description,
        met: Boolean(matched),
      };
    });

    return {
      wordCount: arabicWords.length,
      sentenceCount: trimmed ? countSentencesClient(trimmed) : 0,
      liveChecklist: live,
    };
  }, [text, grammarChecklist]);

  const handleTextChange = (next: string) => {
    setText(next);
    if (!next.trim()) {
      setResult(null);
      onReviewed?.(0, false);
    }
  };

  const handleInsertHint = (arabicPhrase: string) => {
    playTapSound(audioMuted);
    playArabicAudio({ text: arabicPhrase, muted: audioMuted });
    setText((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return arabicPhrase;
      const needsSeparator = !/[.؟!\n،\s]$/.test(prev);
      return needsSeparator
        ? `${prev} ${arabicPhrase}`
        : `${prev}${arabicPhrase}`;
    });
  };

  const handleSubmitReview = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/check-tabir", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          prompt,
          topicArabic,
          targetKeywords,
          grammarChecklist,
          minWords,
          minSentences,
          level,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal memproses koreksi tulisan.");
      } else {
        const typed = data as CheckTabirResult;
        setResult(typed);
        onReviewed?.(typed.score, typed.passed);
      }
    } catch {
      setError(
        "Koneksi ke API koreksi (/api/check-tabir) gagal. Silakan coba lagi."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="editorial-card p-5 space-y-4">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="max-w-xl">
            <span className="px-2.5 py-0.5 rounded-full bg-[#f9efe6] border border-[#dfbfa6] text-[11px] font-bold text-[#9a4e1c]">
              {badge ?? `Kitabah Level ${level} · Editor Ta'bir & Korektor AI`}
            </span>
            <h3 className="text-base sm:text-lg font-bold text-[#1f2421] mt-2 leading-snug">
              {prompt}
            </h3>
          </div>
          <p
            className="font-arabic-compact text-xl sm:text-2xl font-bold text-[#1b4332]"
            dir="rtl"
          >
            {topicArabic}
          </p>
        </div>

        {/* Guidelines */}
        <ul className="space-y-1.5 text-xs text-[#5c6660]">
          {guidelines.map((g) => (
            <li key={g} className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1b4332] mt-1.5 shrink-0" />
              <span>{g}</span>
            </li>
          ))}
        </ul>

        {/* Live Unit Grammar Pattern Checklist (B1–B2 Mini Paragraph Targets) */}
        {liveChecklist && liveChecklist.length > 0 && (
          <div
            id="tabir-grammar-checklist"
            className="p-3.5 rounded-xl bg-[#fcfaf5] border-[1.5px] border-[#d6ccb8] space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1b4332]">
                <ListChecks className="w-3.5 h-3.5" />
                <span>Checklist Pola Kaidah Target ({level})</span>
              </span>
              <span className="text-[11px] font-bold text-[#9a4e1c] tabular-nums">
                {liveChecklist.filter((c) => c.met).length}/
                {liveChecklist.length} terpenuhi
              </span>
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              {liveChecklist.map((item) => (
                <div
                  key={item.id}
                  data-met={item.met ? "true" : "false"}
                  className={`px-3 py-2 rounded-lg border text-xs flex items-start gap-2 transition-colors ${
                    item.met
                      ? "bg-[#eaf3ee] border-[#1b4332] text-[#122e22]"
                      : "bg-[#ffffff] border-[#e6dfd0] text-[#5c6660]"
                  }`}
                >
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      item.met ? "text-[#1b4332]" : "text-[#bfb299]"
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="font-bold leading-snug">{item.label}</p>
                    {item.description && (
                      <p className="text-[11px] opacity-85 mt-0.5">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Optional Clickable Prompt Hints */}
        {promptHints && promptHints.length > 0 && (
          <div className="p-3.5 rounded-xl bg-[#f6f1e6] border border-[#d6ccb8] space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5c6660]">
              <Lightbulb className="w-3.5 h-3.5 text-[#9a4e1c]" />
              <span>Kata Bantu Opsional (Klik untuk sisipkan ke editor)</span>
            </div>
            <div className="flex flex-wrap gap-2" dir="rtl">
              {promptHints.map((hint) => (
                <button
                  key={hint.arabic}
                  type="button"
                  onClick={() => handleInsertHint(hint.arabic)}
                  className="px-3 py-1.5 rounded-xl bg-[#ffffff] border border-[#d6ccb8] hover:border-[#1b4332] hover:bg-[#eaf3ee] transition-colors cursor-pointer text-right"
                >
                  <span className="font-arabic-compact text-base font-bold text-[#1b4332] block">
                    {hint.arabic}
                  </span>
                  <span
                    dir="ltr"
                    className="text-[10px] font-medium text-[#5c6660] block"
                  >
                    {hint.meaning}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* RTL Noto Naskh Arabic Textarea */}
        <div>
          <textarea
            id="tabir-paragraph-editor"
            dir="rtl"
            rows={minSentences >= 4 ? 6 : 5}
            value={text}
            onChange={(e) => handleTextChange(e.target.value)}
            placeholder={
              minSentences >= 4
                ? "اُكْتُبْ فَقْرَةً قَصِيرَةً (٤–٥ جُمَلٍ) بِاللُّغَةِ الْعَرَبِيَّةِ الْفُصْحَى هُنَا..."
                : "اُكْتُبْ ثَلَاثَ جُمَلٍ قَصِيرَةٍ بِاللُّغَةِ الْعَرَبِيَّةِ الْفُصْحَى هُنَا..."
            }
            className="w-full font-arabic text-xl sm:text-2xl text-[#1f2421] bg-[#fcfaf5] border-[1.5px] border-[#d6ccb8] focus:border-[#1b4332] focus:outline-none rounded-xl p-4 text-right leading-[2.2]"
          />

          {/* Live Counters & Action Controls */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-lg bg-[#f6f1e6] border border-[#d6ccb8] text-[#5c6660]">
                Kata Arab:{" "}
                <strong
                  className={
                    wordCount >= minWords ? "text-[#1b4332]" : "text-[#9a4e1c]"
                  }
                >
                  {wordCount}
                </strong>
                /{minWords}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#f6f1e6] border border-[#d6ccb8] text-[#5c6660]">
                Kalimat:{" "}
                <strong
                  className={
                    sentenceCount >= minSentences
                      ? "text-[#1b4332]"
                      : "text-[#9a4e1c]"
                  }
                >
                  {sentenceCount}
                </strong>
                /{minSentences}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                id="tabir-toggle-keyboard-btn"
                type="button"
                onClick={() => setShowKeyboard((v) => !v)}
                className={`px-3 py-2 rounded-xl border-[1.5px] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  showKeyboard
                    ? "bg-[#1b4332] border-[#122e22] text-[#fcfaf5]"
                    : "bg-[#ffffff] border-[#d6ccb8] text-[#1f2421] hover:border-[#1b4332]"
                }`}
              >
                <Keyboard className="w-3.5 h-3.5" />
                <span>
                  {showKeyboard ? "Tutup Keyboard Arab" : "Keyboard Arab"}
                </span>
              </button>

              {sampleReference && (
                <button
                  id="tabir-toggle-sample-btn"
                  type="button"
                  onClick={() => setShowSample((v) => !v)}
                  className="px-3 py-2 rounded-xl border border-[#d6ccb8] bg-[#ffffff] text-xs font-semibold text-[#1b4332] inline-flex items-center gap-1 hover:border-[#1b4332] cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{showSample ? "Tutup Contoh" : "Contoh Fusha"}</span>
                </button>
              )}

              <button
                id="tabir-review-submit-btn"
                type="button"
                disabled={loading || text.trim().length === 0}
                onClick={handleSubmitReview}
                className="btn-primary px-4 py-2 text-xs inline-flex items-center gap-1.5"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Mengoreksi...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Periksa Tulisan (Korektor AI)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Toggleable On-Screen Arabic Keyboard */}
        {showKeyboard && (
          <div className="animate-editorial-enter pt-1">
            <ArabicKeyboard
              value={text}
              onChange={handleTextChange}
              hideInput
              showPunctuation
              audioMuted={audioMuted}
            />
          </div>
        )}

        {/* Expandable Sample Reference */}
        {showSample && sampleReference && (
          <div className="p-3.5 rounded-xl bg-[#f6f1e6] border border-[#d6ccb8]">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5c6660] mb-1">
              Contoh Referensi Fusha (Klik untuk salin ke editor)
            </p>
            <button
              id="tabir-copy-sample-btn"
              type="button"
              onClick={() => handleTextChange(sampleReference)}
              className="w-full text-right font-arabic text-lg sm:text-xl text-[#1b4332] hover:underline cursor-pointer leading-loose"
              dir="rtl"
            >
              {sampleReference}
            </button>
          </div>
        )}

        {error && (
          <p className="text-xs font-semibold text-[#b42318]">{error}</p>
        )}
      </div>

      {/* 3-Block Structured AI Feedback Card */}
      {result && (
        <div
          id="tabir-feedback-card"
          className={`editorial-card p-5 space-y-3.5 animate-editorial-enter ${
            result.passed
              ? "bg-[#eaf3ee] border-[#1b4332]"
              : "bg-[#f9efe6] border-[#9a4e1c]"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[#122e22]">
              {result.passed ? (
                <CheckCircle2 className="w-5 h-5 text-[#1b4332] shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-[#9a4e1c] shrink-0" />
              )}
              <span>
                {result.passed
                  ? `Layak Lanjut! (${result.sentenceCount} kalimat · ${result.wordCount} kata Arab)`
                  : `Perlu Dilengkapi (${result.sentenceCount} kalimat · ${result.wordCount} kata Arab)`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-[#ffffff] border border-[#d6ccb8] text-[11px] font-semibold text-[#5c6660]">
                {result.provider === "gemini-api"
                  ? "Gemini AI"
                  : "Evaluator Lokal"}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold text-[#fcfaf5] ${
                  result.passed ? "bg-[#1b4332]" : "bg-[#9a4e1c]"
                }`}
              >
                Skor {result.score}/100 {result.passed ? "· Lulus" : "· Min 70"}
              </span>
            </div>
          </div>

          {result.checklistResults && result.checklistResults.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {result.checklistResults.map((c) => (
                <span
                  key={c.id}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                    c.met
                      ? "bg-[#ffffff] border-[#1b4332] text-[#1b4332]"
                      : "bg-[#ffffff] border-[#dfbfa6] text-[#9a4e1c]"
                  }`}
                >
                  {c.met ? "✓" : "○"} {c.label}
                </span>
              ))}
            </div>
          )}

          <div className="grid sm:grid-cols-3 gap-2.5">
            <div className="p-3.5 rounded-xl bg-[#ffffff] border border-[#d6ccb8]">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#1b4332]">
                1. Ejaan (Imla&apos;)
              </p>
              <p className="text-xs text-[#1f2421] mt-1.5 leading-relaxed">
                {result.imla}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#ffffff] border border-[#d6ccb8]">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#1b4332]">
                2. Tata Bahasa (Nahwu-Sharf)
              </p>
              <p className="text-xs text-[#1f2421] mt-1.5 leading-relaxed">
                {result.nahwuSharf}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#ffffff] border border-[#d6ccb8]">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#9a4e1c]">
                3. Saran Kalimat Fusha Natural
              </p>
              <p className="text-xs text-[#1f2421] mt-1.5 leading-relaxed">
                {result.fushaSuggestion}
              </p>
            </div>
          </div>

          {!result.passed && (
            <p className="text-xs font-medium text-[#9a4e1c]">
              Tambahkan beberapa kalimat/kata Arab lagi lalu klik{" "}
              <strong>Periksa Tulisan</strong> hingga skor mencapai ≥70 agar
              tombol PERIKSA aktif.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
