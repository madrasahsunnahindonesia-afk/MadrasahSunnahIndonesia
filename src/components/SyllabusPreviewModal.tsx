"use client";

import React from "react";
import {
  X,
  Video,
  BookOpen,
  PenTool,
  Lock,
  Unlock,
  CheckCircle2,
  Layers,
} from "lucide-react";
import { UnitSyllabus } from "@/types/curriculum";

interface SyllabusPreviewModalProps {
  unit: UnitSyllabus;
  isUnlocked: boolean;
  onClose: () => void;
}

const SEVEN_NODE_BLUEPRINT = [
  "1. Video AI #1 (Istima')",
  "2. Kosakata & Susun Kalimat",
  "3. Video AI #2 + Guidebook",
  "4. Latihan Pola Kaidah",
  "5. Maharah Kitabah (Wajib)",
  "6. Story Klik-Arti & Kalam",
  "7. Muraja'ah Spiral & Unit Test",
];

export function SyllabusPreviewModal({
  unit,
  isUnlocked,
  onClose,
}: SyllabusPreviewModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-[#1f2421]/50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="syllabus-modal-title"
    >
      <div className="w-full max-w-xl bg-[#fcfaf5] border-[1.5px] border-[#d6ccb8] rounded-2xl overflow-hidden animate-editorial-enter">
        {/* Top Banner */}
        <div className="bg-[#f6f1e6] px-5 sm:px-6 py-5 border-b-[1.5px] border-[#d6ccb8] flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#1b4332] text-[#fcfaf5]">
                Section {unit.sectionId} · Level {unit.level} · Unit{" "}
                {unit.unitNumber}
              </span>
              {isUnlocked ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#eaf3ee] text-[#1b4332] border border-[#a8c9b8]">
                  <Unlock className="w-3 h-3" />
                  Terbuka
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#ffffff] text-[#5c6660] border border-[#d6ccb8]">
                  <Lock className="w-3 h-3" />
                  Terkunci (Tuntaskan Unit {unit.unitNumber - 1})
                </span>
              )}
            </div>
            <h2
              id="syllabus-modal-title"
              className="text-lg sm:text-xl font-bold text-[#1f2421] mt-2"
            >
              {unit.indonesianTitle}
            </h2>
            <p
              className="font-arabic-compact text-2xl sm:text-3xl text-[#1b4332] font-bold mt-1 text-right"
              dir="rtl"
            >
              {unit.arabicTitle}
            </p>
          </div>
          <button
            id="close-syllabus-modal-btn"
            type="button"
            onClick={onClose}
            aria-label="Tutup Pratinjau Silabus"
            className="p-2 rounded-xl bg-[#ffffff] border border-[#d6ccb8] text-[#5c6660] hover:text-[#1f2421] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          <p className="text-sm text-[#5c6660] leading-relaxed">
            {unit.themeSummary}
          </p>

          {/* 2 Topik Video AI */}
          <div className="editorial-card p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9a4e1c] mb-2.5">
              <Video className="w-4 h-4" />
              <span>2 Topik Video AI</span>
            </div>
            <ul className="space-y-2">
              {unit.videoTopics.map((topic, i) => (
                <li
                  key={topic}
                  className="flex items-start gap-2.5 text-sm text-[#1f2421]"
                >
                  <span className="w-5 h-5 rounded-full bg-[#f9efe6] border border-[#dfbfa6] text-[#9a4e1c] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span>{topic}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Kaidah Mikro & Target Kitabah */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="editorial-card p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1b4332] mb-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Kaidah Mikro</span>
              </div>
              <p className="text-sm text-[#1f2421] leading-relaxed">
                {unit.microGrammar}
              </p>
            </div>
            <div className="editorial-card p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1b4332] mb-1.5">
                <PenTool className="w-3.5 h-3.5" />
                <span>Target Maharah Kitabah</span>
              </div>
              <p className="text-sm text-[#1f2421] leading-relaxed">
                {unit.kitabahTarget}
              </p>
            </div>
          </div>

          {/* 7-Node Standard Structure */}
          <div className="p-4 rounded-2xl bg-[#f6f1e6] border border-[#d6ccb8]">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5c6660] mb-2">
              <Layers className="w-3.5 h-3.5" />
              <span>Alur Wajib 7 Node · 4 Maharah Lengkap</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SEVEN_NODE_BLUEPRINT.map((label) => (
                <span
                  key={label}
                  className="px-2.5 py-1 rounded-lg bg-[#ffffff] border border-[#d6ccb8] text-[11px] font-medium text-[#1f2421]"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>

          {/* Modular JSON Status Notice */}
          <div
            className={`p-3.5 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 ${
              isUnlocked
                ? "bg-[#eaf3ee] border-[#a8c9b8] text-[#122e22]"
                : "bg-[#f9efe6] border-[#dfbfa6] text-[#723813]"
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              {isUnlocked ? (
                <>
                  <strong>Unit {unit.unitNumber} sudah terbuka!</strong> Pada
                  tahap MVP ini, paket latihan interaktif penuh tersedia di Unit
                  1. Untuk mengaktifkan Unit {unit.unitNumber}, cukup tambahkan
                  berkas JSON{" "}
                  <code className="font-mono px-1 py-0.5 bg-[#ffffff] rounded border border-[#a8c9b8]">
                    unit-{String(unit.unitNumber).padStart(2, "0")}-content.json
                  </code>{" "}
                  di{" "}
                  <code className="font-mono px-1 py-0.5 bg-[#ffffff] rounded border border-[#a8c9b8]">
                    src/data/
                  </code>
                  .
                </>
              ) : (
                <>
                  <strong>Status Pratinjau Silabus:</strong> Selesaikan Unit{" "}
                  {unit.unitNumber - 1} Test dengan skor ≥80% untuk membuka unit
                  ini (atau aktifkan <em>Mode Pratinjau Admin</em> di menu
                  Profil/Progres).
                </>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-4 bg-[#f6f1e6] border-t border-[#d6ccb8] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="btn-primary px-5 py-2.5 text-sm"
          >
            Mengerti
          </button>
        </div>
      </div>
    </div>
  );
}
