import React, { Suspense } from "react";
import Link from "next/link";
import { getAllUnitNodeParams, getUnitNode } from "@/data/registry";
import { LessonEngine } from "@/components/lesson/LessonEngine";

export function generateStaticParams() {
  return getAllUnitNodeParams();
}

async function LessonContentLoader({
  params,
}: {
  params: Promise<{ unitId: string; nodeId: string }>;
}) {
  const { unitId, nodeId } = await params;
  const resolved = getUnitNode(unitId, nodeId);

  if (!resolved) {
    return (
      <div className="min-h-screen bg-[#fcfaf5] flex items-center justify-center p-6">
        <div className="max-w-md w-full editorial-card p-7 text-center space-y-4">
          <h1 className="text-xl font-bold text-[#1f2421]">
            Sesi Tidak Ditemukan
          </h1>
          <p className="text-sm text-[#5c6660]">
            Node latihan yang diminta belum tersedia pada unit ini.
          </p>
          <Link
            href="/"
            className="btn-primary px-6 py-2.5 text-sm inline-block"
          >
            Kembali ke Jalur Belajar
          </Link>
        </div>
      </div>
    );
  }

  return <LessonEngine unit={resolved.unit} node={resolved.node} />;
}

export default function LessonPage({
  params,
}: {
  params: Promise<{ unitId: string; nodeId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#fcfaf5] flex items-center justify-center p-6">
          <p className="text-sm font-semibold text-[#5c6660]">
            Memuat sesi belajar...
          </p>
        </div>
      }
    >
      <LessonContentLoader params={params} />
    </Suspense>
  );
}
