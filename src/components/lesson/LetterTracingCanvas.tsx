"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Eraser, Eye, EyeOff, Volume2, Turtle, CheckCircle2 } from "lucide-react";
import { LetterForms } from "@/types/curriculum";
import { playArabicAudio } from "@/lib/audio";

interface LetterTracingCanvasProps {
  arabicChar: string;
  name: string;
  soundHint: string;
  strokeGuide: string;
  isNumeral?: boolean;
  numeralValue?: number;
  forms: LetterForms;
  exampleWord: {
    arabic: string;
    transliteration: string;
    meaning: string;
  };
  audioMuted: boolean;
  onStrokeProgress?: (hasEnoughInk: boolean) => void;
}

export function LetterTracingCanvas({
  arabicChar,
  name,
  soundHint,
  strokeGuide,
  isNumeral = false,
  numeralValue,
  forms,
  exampleWord,
  audioMuted,
  onStrokeProgress,
}: LetterTracingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const pointsDrawnRef = useRef(0);
  const [showTemplate, setShowTemplate] = useState(true);
  const [strokeCount, setStrokeCount] = useState(0);
  const [inkReady, setInkReady] = useState(false);

  const drawGuideLayer = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      ctx.clearRect(0, 0, width, height);

      // Warm ivory paper background
      ctx.fillStyle = "#fcfaf5";
      ctx.fillRect(0, 0, width, height);

      // Calligraphic horizontal rule lines
      const topLine = height * 0.22;
      const midLine = height * 0.48;
      const baseLine = height * 0.68;
      const descLine = height * 0.86;

      ctx.save();
      // Dashed ascender & mid & descender
      ctx.strokeStyle = "#d6ccb8";
      ctx.lineWidth = 1.2;
      ctx.setLineDash([6, 6]);
      [topLine, midLine, descLine].forEach((y) => {
        ctx.beginPath();
        ctx.moveTo(20, y);
        ctx.lineTo(width - 20, y);
        ctx.stroke();
      });

      // Solid Terracotta Baseline (خط الأساس)
      ctx.setLineDash([]);
      ctx.strokeStyle = "#dfbfa6";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(20, baseLine);
      ctx.lineTo(width - 20, baseLine);
      ctx.stroke();

      // Label for baseline
      ctx.fillStyle = "#9a4e1c";
      ctx.font = "600 11px Inter, sans-serif";
      ctx.fillText("Garis Dasar (Baseline)", 24, baseLine - 6);

      // Faint template letter to trace
      if (showTemplate) {
        ctx.fillStyle = "rgba(27, 67, 50, 0.14)";
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.font = `700 ${Math.round(height * 0.62)}px "Noto Naskh Arabic", serif`;
        ctx.fillText(arabicChar, width / 2, baseLine - 6);
      }
      ctx.restore();
    },
    [arabicChar, showTemplate]
  );

  const resetCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawGuideLayer(ctx, canvas.width, canvas.height);
    pointsDrawnRef.current = 0;
    setStrokeCount(0);
    setInkReady(false);
    onStrokeProgress?.(false);
  }, [drawGuideLayer, onStrokeProgress]);

  useEffect(() => {
    resetCanvas();
  }, [arabicChar, showTemplate, resetCanvas]);

  const getPointerCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { x, y } = getPointerCoords(e);
    isDrawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = "#1b4332";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Draw dot on tap (important for Arabic nuqthah / dots!)
    ctx.lineTo(x + 0.5, y + 0.5);
    ctx.stroke();

    pointsDrawnRef.current += 2;
    setStrokeCount((c) => c + 1);
    if (pointsDrawnRef.current >= 8 && !inkReady) {
      setInkReady(true);
      onStrokeProgress?.(true);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { x, y } = getPointerCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();

    pointsDrawnRef.current += 1;
    if (pointsDrawnRef.current >= 8 && !inkReady) {
      setInkReady(true);
      onStrokeProgress?.(true);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const canvas = canvasRef.current;
    if (canvas && canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <div className="space-y-4">
      {/* Letter Identity Header */}
      <div className="editorial-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-[#eaf3ee] border-[1.5px] border-[#1b4332] flex items-center justify-center">
            <span
              className="font-arabic-compact text-4xl font-bold text-[#1b4332]"
              dir="rtl"
            >
              {arabicChar}
            </span>
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#1f2421]">
              {name}
            </h2>
            <p className="text-xs text-[#5c6660]">{soundHint}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              playArabicAudio({
                text: exampleWord.arabic,
                slow: false,
                muted: audioMuted,
              })
            }
            className="btn-secondary px-3 py-2 text-xs inline-flex items-center gap-1.5"
          >
            <Volume2 className="w-4 h-4 text-[#1b4332]" />
            <span>1x:</span>
            <span
              className="font-arabic-compact text-base font-bold text-[#1b4332]"
              dir="rtl"
            >
              {exampleWord.arabic}
            </span>
            <span className="text-[#5c6660]">({exampleWord.meaning})</span>
          </button>
          <button
            type="button"
            onClick={() =>
              playArabicAudio({
                text: exampleWord.arabic,
                slow: true,
                muted: audioMuted,
              })
            }
            className="btn-secondary px-2.5 py-2 text-xs inline-flex items-center gap-1"
            title="Putar lambat 0.75x"
          >
            <Turtle className="w-3.5 h-3.5 text-[#1b4332]" />
            <span>0.75x</span>
          </button>
        </div>
      </div>

      {/* Tracing Board */}
      <div className="editorial-card overflow-hidden">
        <div className="px-4 py-2.5 bg-[#f6f1e6] border-b border-[#d6ccb8] flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium text-[#5c6660]">
            {strokeGuide}
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowTemplate((v) => !v)}
              className="px-2.5 py-1.5 rounded-lg bg-[#ffffff] border border-[#d6ccb8] text-xs font-semibold text-[#1f2421] inline-flex items-center gap-1 cursor-pointer hover:border-[#1b4332]"
            >
              {showTemplate ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Sembunyi Pola</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>Tampil Pola</span>
                </>
              )}
            </button>
            <button
              id="tracing-clear-btn"
              type="button"
              onClick={resetCanvas}
              className="px-2.5 py-1.5 rounded-lg bg-[#ffffff] border border-[#d6ccb8] text-xs font-semibold text-[#b42318] inline-flex items-center gap-1 cursor-pointer hover:border-[#b42318]"
            >
              <Eraser className="w-3.5 h-3.5" />
              <span>Hapus</span>
            </button>
          </div>
        </div>

        <div className="relative bg-[#fcfaf5] p-3">
          <canvas
            id="arabic-tracing-canvas"
            ref={canvasRef}
            width={640}
            height={280}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="w-full h-[220px] sm:h-[260px] rounded-xl border-[1.5px] border-[#d6ccb8] touch-none cursor-crosshair block"
          />

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#5c6660]">
              {isNumeral
                ? `Tebalkan angka Arab ${arabicChar} memakai jari atau mouse (${strokeCount} goresan).`
                : `Tulis dari kanan ke kiri memakai jari atau mouse (${strokeCount} goresan).`}
            </span>
            {inkReady && (
              <span className="inline-flex items-center gap-1 font-bold text-[#1b4332]">
                <CheckCircle2 className="w-4 h-4" />
                Goresan tercatat
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 4 Positional Forms Strip OR Numeral Reference Strip */}
      {isNumeral ? (
        <div className="editorial-card p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#5c6660] mb-3">
            Referensi Bilangan Arab-Indic (Unit 6)
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            <div className="p-3 rounded-xl bg-[#f6f1e6] border border-[#d6ccb8] text-center">
              <p className="text-[11px] font-bold text-[#5c6660]">Angka Arab</p>
              <p className="font-arabic-compact text-3xl font-bold text-[#1b4332] mt-1">
                {arabicChar}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#f6f1e6] border border-[#d6ccb8] text-center">
              <p className="text-[11px] font-bold text-[#5c6660]">Nilai Latin</p>
              <p className="text-3xl font-bold text-[#9a4e1c] mt-1 tabular-nums">
                {numeralValue ?? exampleWord.meaning}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#f6f1e6] border border-[#d6ccb8] text-center">
              <p className="text-[11px] font-bold text-[#5c6660]">Pelafalan</p>
              <p
                className="font-arabic-compact text-2xl font-bold text-[#1b4332] mt-1"
                dir="rtl"
              >
                {exampleWord.arabic}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="editorial-card p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#5c6660] mb-3">
            4 Bentuk Posisi Huruf dalam Kata
          </p>
          <div className="grid grid-cols-4 gap-2.5" dir="rtl">
            {[
              { label: "Terpisah", ar: "مُنْفَصِل", val: forms.isolated },
              { label: "Awal", ar: "أَوَّل", val: forms.initial },
              { label: "Tengah", ar: "وَسَط", val: forms.medial },
              { label: "Akhir", ar: "آخِر", val: forms.final },
            ].map((pos) => (
              <div
                key={pos.label}
                className="p-2.5 rounded-xl bg-[#f6f1e6] border border-[#d6ccb8] text-center"
              >
                <p className="font-arabic-compact text-3xl font-bold text-[#1b4332]">
                  {pos.val}
                </p>
                <p className="text-[11px] font-bold text-[#1f2421] mt-1">
                  {pos.label}
                </p>
                <p className="font-arabic-compact text-[11px] text-[#5c6660]">
                  {pos.ar}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
