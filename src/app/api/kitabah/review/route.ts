import { NextRequest, NextResponse } from "next/server";

interface TabirReviewRequest {
  text: string;
  level?: "B1" | "B2";
  topic?: string;
}

/**
 * Placeholder API Hook for Level B1–B2 Maharah Kitabah (Ta'bir) AI Correction.
 * Evaluates Imla' (orthography), I'rab (case endings/syntax), and Uslub Fusha (style).
 * Connect an LLM provider (Gemini / OpenAI) here when scaling to production B1–B2.
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as TabirReviewRequest;
    const text = (body.text ?? "").trim();

    if (!text) {
      return NextResponse.json(
        { error: "Teks paragraf Arab belum diisi." },
        { status: 400 }
      );
    }

    const words = text.split(/\s+/).filter(Boolean);
    const hasArabicChars = /[\u0600-\u06FF]/.test(text);
    const hasPunctuation = /[،.؟!]/.test(text);
    const hasConnectors = /(وَ|ثُمَّ|فَ|لِأَنَّ|وَلَكِنَّ|أَيْضًا)/.test(text);

    const score = Math.min(
      95,
      (hasArabicChars ? 55 : 20) +
        Math.min(20, words.length * 2) +
        (hasPunctuation ? 10 : 0) +
        (hasConnectors ? 10 : 0)
    );

    return NextResponse.json({
      provider: "api-hook-placeholder-v1",
      level: body.level ?? "B1",
      wordCount: words.length,
      overallScore: score,
      dimensions: {
        imla: hasArabicChars
          ? "Aksara Arab terbaca baik. Perhatikan konsistensi penulisan Hamzah (أ/إ/آ) dan Ta' Marbuthah (ة) di akhir kata benda mu'annats."
          : "Tulisan belum menggunakan aksara Arab. Silakan ketik menggunakan huruf Arab.",
        irab:
          words.length >= 8
            ? "Struktur kalimat dasar terlihat utuh. Pastikan mubtada' berharakat rafa' dan kata benda setelah huruf jar (فِي / مِنْ / إِلَى) berharakat kasrah."
            : "Tambahkan minimal 2–3 kalimat lengkap agar pola i'rab mubtada'-khabar dan fi'il-fa'il dapat dianalisis menyeluruh.",
        uslub: hasConnectors
          ? "Penggunaan kata sambung (athaf) membuat alur paragraf lebih natural ala Fusha modern."
          : "Pertimbangkan menambahkan perangkai kalimat seperti وَ (dan), ثُمَّ (kemudian), atau أَيْضًا (juga) agar gaya bahasa Fusha lebih mengalir.",
      },
      suggestion:
        "Hook API siap dihubungkan ke model AI produksi via environment variable untuk koreksi per-kalimat secara real-time.",
    });
  } catch {
    return NextResponse.json(
      { error: "Format permintaan tidak valid." },
      { status: 400 }
    );
  }
}
