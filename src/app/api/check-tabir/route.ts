import { NextRequest, NextResponse } from "next/server";
import { normalizeArabic } from "@/lib/audio";

export interface CheckTabirRequest {
  text: string;
  prompt?: string;
  topicArabic?: string;
  targetKeywords?: string[];
  minWords?: number;
  minSentences?: number;
  level?: "A1" | "A2" | "B1" | "B2";
}

export interface CheckTabirResponse {
  provider: "gemini-api" | "local-fallback";
  passed: boolean;
  score: number;
  wordCount: number;
  sentenceCount: number;
  matchedKeywords: string[];
  imla: string;
  nahwuSharf: string;
  fushaSuggestion: string;
}

function countArabicSentences(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  const parts = cleaned
    .split(/[.؟!\n]+/)
    .map((s) => s.trim())
    .filter((s) => /[\u0600-\u06FF]/.test(s));
  if (parts.length > 0) return parts.length;
  // Fall back to comma-separated clauses if learner omitted periods
  const commaParts = cleaned
    .split(/[،,]+/)
    .map((s) => s.trim())
    .filter((s) => /[\u0600-\u06FF]/.test(s));
  return Math.max(1, commaParts.length);
}

function runLocalEvaluator(body: CheckTabirRequest): CheckTabirResponse {
  const text = (body.text ?? "").trim();
  const minWords = body.minWords ?? 8;
  const minSentences = body.minSentences ?? 3;
  const targetKeywords = body.targetKeywords ?? [];

  const words = text.split(/\s+/).filter(Boolean);
  const arabicWords = words.filter((w) => /[\u0600-\u06FF]/.test(w));
  const wordCount = arabicWords.length;
  const sentenceCount = countArabicSentences(text);

  const normalizedText = normalizeArabic(text);
  const matchedKeywords = targetKeywords.filter((kw) => {
    const normKw = normalizeArabic(kw);
    return normKw.length > 0 && normalizedText.includes(normKw);
  });

  const hasArabic = arabicWords.length > 0;
  const hasPunctuation = /[.،؟!]/.test(text);
  const hasConnectors = /(وَ|و |ثُمَّ|ثم|فِي|في|إِلَى|الى|سَ|سَوْفَ|سوف|أَمْسِ|امس|غَدًا|غدا)/.test(
    text
  );
  const hasFutureOrTime = /(سَ|سَوْفَ|سوف|غَدًا|غدا|الْعُطْلَةِ|العطله|السَّفَرِ|السفر|أُسَافِرُ|اسافر|أَذْهَبُ|اذهب|أَزُورُ|ازور)/.test(
    normalizedText
  );

  // Compute balanced score (pass >= 70)
  let score = 0;
  if (hasArabic) {
    score += 38;
    const wordRatio = Math.min(1, wordCount / Math.max(1, minWords));
    score += Math.round(wordRatio * 24);

    const sentenceRatio = Math.min(
      1,
      sentenceCount / Math.max(1, minSentences)
    );
    score += Math.round(sentenceRatio * 18);

    if (targetKeywords.length > 0) {
      const kwRatio = Math.min(
        1,
        matchedKeywords.length / Math.min(2, targetKeywords.length)
      );
      score += Math.round(kwRatio * 10);
    } else if (hasFutureOrTime) {
      score += 8;
    }

    if (hasConnectors) score += 6;
    if (hasPunctuation) score += 4;
  } else {
    score = 15;
  }

  score = Math.min(96, Math.max(10, score));
  const passed = hasArabic && score >= 70;

  // 1. Ejaan (Imla')
  let imla: string;
  if (!hasArabic) {
    imla =
      "Tulisan belum mengandung aksara Arab. Silakan aktifkan Keyboard Arab di bawah untuk menulis dalam huruf hijaiyah.";
  } else if (hasPunctuation) {
    imla =
      "Aksara Arab dan tanda baca terbaca rapi. Pastikan penulisan Hamzah (أ/إ) serta Ta' Marbuthah (ة) pada kata benda mu'annats seperti الْعُطْلَةُ dan الْجَمِيلَةُ tetap konsisten.";
  } else {
    imla =
      "Aksara Arab sudah terbaca dengan baik. Tambahkan tanda titik (.) atau koma Arab (،) di akhir setiap kalimat agar batas antarkalimat semakin jelas.";
  }

  // 2. Tata Bahasa (Nahwu-Sharf)
  let nahwuSharf: string;
  if (!hasArabic) {
    nahwuSharf =
      "Struktur Nahwu-Sharf belum dapat dianalisis karena teks belum ditulis dalam Bahasa Arab.";
  } else if (sentenceCount >= minSentences && wordCount >= minWords) {
    nahwuSharf = `Target minimal ${minSentences} kalimat (${sentenceCount} kalimat, ${wordCount} kata Arab) sudah terpenuhi! Pastikan kata benda setelah huruf jarr (فِي، إِلَى، مِنْ) berharakat kasrah dan awalan سَـ / سَوْفَ langsung menempel pada fi'il mudhari' (mis. سَأُسَافِرُ).`;
  } else {
    nahwuSharf = `Saat ini terbaca ${sentenceCount} kalimat (${wordCount} kata Arab). Lengkapi hingga minimal ${minSentences} kalimat pendek (≥${minWords} kata) memakai pola waktu lampau/kini/akan datang (سَـ / سَوْفَ) agar skor kelayakan mencapai ≥70.`;
  }

  // 3. Saran Kalimat Fusha Lebih Natural
  const fushaSuggestion =
    matchedKeywords.length > 0
      ? `Bagus, Anda sudah memanfaatkan kosakata kunci (${matchedKeywords.slice(0, 3).join("، ")}). Contoh rangkaian Fusha yang mengalir: «فِي الْعُطْلَةِ الْقَادِمَةِ، سَأُسَافِرُ إِلَى بَانْدُونْغَ مَعَ أُسْرَتِي. سَوْفَ أَزُورُ الْجَبَلَ وَالْحَدِيقَةَ، ثُمَّ سَأَقْرَأُ كِتَابًا جَدِيدًا.»`
      : `Untuk membuat tulisan lebih natural ala Fusha, hubungkan kalimat memakai وَ (dan) atau ثُمَّ (kemudian). Contoh: «سَأُسَافِرُ مَعَ أُسْرَتِي فِي الْعُطْلَةِ. سَوْفَ أَزُورُ الْمَدِينَةَ الْجَمِيلَةَ، ثُمَّ أَرْجِعُ إِلَى الْبَيْتِ سَعِيدًا.»`;

  return {
    provider: "local-fallback",
    passed,
    score,
    wordCount,
    sentenceCount,
    matchedKeywords,
    imla,
    nahwuSharf,
    fushaSuggestion,
  };
}

async function tryGeminiEvaluator(
  body: CheckTabirRequest,
  apiKey: string
): Promise<CheckTabirResponse | null> {
  const text = (body.text ?? "").trim();
  const words = text
    .split(/\s+/)
    .filter((w) => /[\u0600-\u06FF]/.test(w));
  const wordCount = words.length;
  const sentenceCount = countArabicSentences(text);

  const systemInstruction = `Anda adalah korektor Bahasa Arab Fusha yang hangat dan pedagogis untuk pelajar Indonesia level ${body.level ?? "A1"}.
Nilai tulisan siswa terhadap instruksi soal dan kembalikan HANYA JSON valid dengan field:
- score (number 0-100, lulus jika >= 70)
- imla (string bahasa Indonesia, 1-2 kalimat evaluasi ejaan/hamzah/ta marbuthah)
- nahwuSharf (string bahasa Indonesia, 1-2 kalimat evaluasi tata bahasa/fi'il/huruf jarr)
- fushaSuggestion (string bahasa Indonesia disertai 1 contoh perbaikan kalimat Arab berharakat penuh yang lebih natural).`;

  const userPrompt = `Instruksi soal: ${body.prompt ?? "Tulis 3 kalimat pendek dalam Bahasa Arab Fusha."}\nTopik: ${body.topicArabic ?? "-"}\nKata kunci target: ${(body.targetKeywords ?? []).join(", ")}\nTulisan siswa:\n${text}`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: `${systemInstruction}\n\n${userPrompt}` }],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.3,
          },
        }),
      }
    );

    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;

    const parsed = JSON.parse(rawText) as Partial<{
      score: number;
      imla: string;
      nahwuSharf: string;
      fushaSuggestion: string;
    }>;

    if (
      typeof parsed.score !== "number" ||
      !parsed.imla ||
      !parsed.nahwuSharf ||
      !parsed.fushaSuggestion
    ) {
      return null;
    }

    const clampedScore = Math.max(0, Math.min(100, Math.round(parsed.score)));
    const normalizedText = normalizeArabic(text);
    const matchedKeywords = (body.targetKeywords ?? []).filter((kw) =>
      normalizedText.includes(normalizeArabic(kw))
    );

    return {
      provider: "gemini-api",
      passed: clampedScore >= 70,
      score: clampedScore,
      wordCount,
      sentenceCount,
      matchedKeywords,
      imla: parsed.imla,
      nahwuSharf: parsed.nahwuSharf,
      fushaSuggestion: parsed.fushaSuggestion,
    };
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CheckTabirRequest;
    const text = (body.text ?? "").trim();

    if (!text) {
      return NextResponse.json(
        { error: "Teks karangan Arab belum diisi." },
        { status: 400 }
      );
    }

    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    if (geminiKey) {
      const geminiResult = await tryGeminiEvaluator(body, geminiKey);
      if (geminiResult) {
        return NextResponse.json(geminiResult);
      }
    }

    const localResult = runLocalEvaluator(body);
    return NextResponse.json(localResult);
  } catch {
    return NextResponse.json(
      { error: "Format permintaan koreksi tidak valid." },
      { status: 400 }
    );
  }
}
