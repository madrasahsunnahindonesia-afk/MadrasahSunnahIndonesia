"use client";

import React, { useState } from "react";
import { Sparkles, Loader2, CheckCircle2, Eye } from "lucide-react";

interface TabirReviewResult {
  provider: string;
  level: string;
  wordCount: number;
  overallScore: number;
  dimensions: {
    imla: string;
    irab: string;
    uslub: string;
  };
  suggestion: string;
}

interface TabirEditorProps {
  topicArabic: string;
  prompt: string;
  guidelines: string[];
  minWords?: number;
  sampleReference?: string;
  level?: "B1" | "B2";
  onReviewed?: (score: number) => void;
}

export function TabirEditor({
  topicArabic,
  prompt,
  guidelines,
  minWords = 8,
  sampleReference,
  level = "B1",
  onReviewed,
}: TabirEditorProps) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TabirReviewResult | null>(null);
  const [showSample, setShowSample] = useState(false);

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  const handleSubmitReview = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/kitabah/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, level, topic: topicArabic }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal memproses koreksi.");
      } else {
        setResult(data as TabirReviewResult);
        onReviewed?.(data.overallScore);
      }
    } catch {
      setError("Koneksi ke API koreksi gagal. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="editorial-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#f9efe6] border border-[#dfbfa6] text-[11px] font-bold text-[#9a4e1c]">
              Kitabah Level {level} · Ta&apos;bir &amp; API Hook AI
            </span>
            <h3 className="text-base sm:text-lg font-bold text-[#1f2421] mt-2">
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

        <ul className="mt-3 space-y-1.5 text-xs text-[#5c6660]">
          {guidelines.map((g) => (
            <li key={g} className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1b4332] mt-1.5 shrink-0" />
              <span>{g}</span>
            </li>
          ))}
        </ul>

        <div className="mt-4">
          <textarea
            id="tabir-paragraph-editor"
            dir="rtl"
            rows={5}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="اُكْتُبْ فِقْرَةً قَصِيرَةً بِاللُّغَةِ الْعَرَبِيَّةِ الْفُصْحَى هُنَا..."
            className="w-full font-arabic text-xl text-[#1f2421] bg-[#fcfaf5] border-[1.5px] border-[#d6ccb8] focus:border-[#1b4332] focus:outline-none rounded-xl p-4 text-right leading-loose"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#5c6660]">
              Jumlah kata:{" "}
              <strong
                className={
                  wordCount >= minWords ? "text-[#1b4332]" : "text-[#9a4e1c]"
                }
              >
                {wordCount}
              </strong>{" "}
              / target minimal {minWords} kata
            </span>
            <div className="flex items-center gap-2">
              {sampleReference && (
                <button
                  type="button"
                  onClick={() => setShowSample((v) => !v)}
                  className="text-xs font-semibold text-[#1b4332] inline-flex items-center gap-1 hover:underline cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{showSample ? "Tutup Contoh" : "Lihat Contoh Fusha"}</span>
                </button>
              )}
              <button
                id="tabir-review-submit-btn"
                type="button"
                disabled={loading || wordCount === 0}
                onClick={handleSubmitReview}
                className="btn-primary px-4 py-2 text-xs inline-flex items-center gap-1.5"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Menganalisis...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Koreksi Imla&apos;, I&apos;rab &amp; Uslub</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {showSample && sampleReference && (
          <div className="mt-3 p-3.5 rounded-xl bg-[#f6f1e6] border border-[#d6ccb8]">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5c6660] mb-1">
              Contoh Referensi Fusha (Klik untuk salin ke editor)
            </p>
            <button
              type="button"
              onClick={() => setText(sampleReference)}
              className="w-full text-right font-arabic text-lg text-[#1b4332] hover:underline cursor-pointer"
              dir="rtl"
            >
              {sampleReference}
            </button>
          </div>
        )}

        {error && (
          <p className="mt-3 text-xs font-semibold text-[#b42318]">{error}</p>
        )}
      </div>

      {/* Structured AI Hook Feedback Card */}
      {result && (
        <div className="editorial-card p-5 bg-[#eaf3ee] border-[#1b4332] space-y-3 animate-editorial-enter">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[#122e22]">
              <CheckCircle2 className="w-5 h-5 text-[#1b4332]" />
              <span>Laporan Koreksi Ta&apos;bir ({result.wordCount} kata)</span>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#1b4332] text-[#fcfaf5] text-xs font-bold">
              Skor {result.overallScore}/100
            </span>
          </div>

          <div className="grid sm:grid-cols-3 gap-2.5">
            <div className="p-3 rounded-xl bg-[#ffffff] border border-[#a8c9b8]">
              <p className="text-[11px] font-bold uppercase text-[#1b4332]">
                1. Imla&apos; (Ejaan)
              </p>
              <p className="text-xs text-[#1f2421] mt-1 leading-relaxed">
                {result.dimensions.imla}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#ffffff] border border-[#a8c9b8]">
              <p className="text-[11px] font-bold uppercase text-[#1b4332]">
                2. I&apos;rab (Sintaksis)
              </p>
              <p className="text-xs text-[#1f2421] mt-1 leading-relaxed">
                {result.dimensions.irab}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#ffffff] border border-[#a8c9b8]">
              <p className="text-[11px] font-bold uppercase text-[#1b4332]">
                3. Uslub Fusha
              </p>
              <p className="text-xs text-[#1f2421] mt-1 leading-relaxed">
                {result.dimensions.uslub}
              </p>
            </div>
          </div>

          <p className="text-[11px] text-[#5c6660]">
            Endpoint: <code className="font-mono">POST /api/kitabah/review</code>{" "}
            ({result.provider}) — {result.suggestion}
          </p>
        </div>
      )}
    </div>
  );
}
