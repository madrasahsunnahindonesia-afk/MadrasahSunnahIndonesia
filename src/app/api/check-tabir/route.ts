import { NextRequest, NextResponse } from "next/server";
import { normalizeArabic } from "@/lib/audio";
import { TabirGrammarRuleCheck } from "@/types/curriculum";

export interface CheckTabirRequest {
  text: string;
  prompt?: string;
  topicArabic?: string;
  targetKeywords?: string[];
  grammarChecklist?: TabirGrammarRuleCheck[];
  minWords?: number;
  minSentences?: number;
  level?: "A1" | "A2" | "B1" | "B2";
}

export interface TabirChecklistEvalItem {
  id: string;
  label: string;
  met: boolean;
  matchedToken?: string;
}

export interface CheckTabirResponse {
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

function evaluateGrammarChecklist(
  normalizedText: string,
  checklist?: TabirGrammarRuleCheck[]
): TabirChecklistEvalItem[] | undefined {
  if (!checklist || checklist.length === 0) return undefined;

  return checklist.map((rule) => {
    const matched = rule.patterns.find((p) => {
      const normP = normalizeArabic(p);
      return normP.length > 0 && normalizedText.includes(normP);
    });
    return {
      id: rule.id,
      label: rule.label,
      met: Boolean(matched),
      matchedToken: matched,
    };
  });
}

function runLocalEvaluator(body: CheckTabirRequest): CheckTabirResponse {
  const text = (body.text ?? "").trim();
  const level = body.level ?? "A1";
  const minWords = body.minWords ?? (level === "B1" || level === "B2" ? 18 : 8);
  const minSentences =
    body.minSentences ?? (level === "B1" || level === "B2" ? 4 : 3);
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

  const checklistResults = evaluateGrammarChecklist(
    normalizedText,
    body.grammarChecklist
  );
  const checklistMetCount =
    checklistResults?.filter((c) => c.met).length ?? 0;
  const checklistTotal = checklistResults?.length ?? 0;

  const hasArabic = arabicWords.length > 0;
  const hasPunctuation = /[.،؟!؛]/.test(text);
  const hasConnectors =
    /(وَ|و |ثُمَّ|ثم|فَ|فِي|في|إِلَى|الى|لِأَنَّ|لان|كَيْ|كي|بَلْ|بل|لٰكِنَّ|لكن)/.test(
      text
    );

  // Compute balanced score (pass >= 70)
  let score = 0;
  if (hasArabic) {
    score += 34;
    const wordRatio = Math.min(1, wordCount / Math.max(1, minWords));
    score += Math.round(wordRatio * 22);

    const sentenceRatio = Math.min(
      1,
      sentenceCount / Math.max(1, minSentences)
    );
    score += Math.round(sentenceRatio * 18);

    if (checklistTotal > 0) {
      const checkRatio = Math.min(1, checklistMetCount / checklistTotal);
      score += Math.round(checkRatio * 14);
    } else if (targetKeywords.length > 0) {
      const kwRatio = Math.min(
        1,
        matchedKeywords.length / Math.min(2, targetKeywords.length)
      );
      score += Math.round(kwRatio * 12);
    } else {
      score += 8;
    }

    if (hasConnectors) score += 6;
    if (hasPunctuation) score += 4;
  } else {
    score = 15;
  }

  score = Math.min(98, Math.max(10, score));
  const passed = hasArabic && score >= 70;

  // 1. Ejaan (Imla')
  let imla: string;
  if (!hasArabic) {
    imla =
      "Tulisan belum mengandung aksara Arab. Silakan aktifkan Keyboard Arab di bawah untuk menulis dalam huruf hijaiyah.";
  } else if (hasPunctuation) {
    imla =
      level === "B1" || level === "B2"
        ? "Ejaan aksara Arab dan tanda baca paragraf mini terbaca rapi. Pastikan Hamzah Washal pada wazan اِفْتَعَلَ/اِسْتَفْعَلَ ditulis polos (ا) dan Hamzah Qatha' pada أَفْعَلَ tetap memakai (أ)."
        : "Aksara Arab dan tanda baca terbaca rapi. Pastikan penulisan Hamzah (أ/إ), Alif Fariqah (وا), dan Ta' Marbuthah (ة) tetap konsisten.";
  } else {
    imla =
      "Aksara Arab sudah terbaca dengan baik. Tambahkan tanda titik (.) atau koma Arab (،) di akhir setiap kalimat agar struktur paragraf semakin jelas.";
  }

  // 2. Tata Bahasa (Nahwu-Sharf)
  let nahwuSharf: string;
  if (!hasArabic) {
    nahwuSharf =
      "Struktur Nahwu-Sharf belum dapat dianalisis karena teks belum ditulis dalam Bahasa Arab.";
  } else if (checklistTotal > 0) {
    const metLabels = checklistResults!
      .filter((c) => c.met)
      .map((c) => c.label);
    const missingLabels = checklistResults!
      .filter((c) => !c.met)
      .map((c) => c.label);
    if (
      sentenceCount >= minSentences &&
      wordCount >= minWords &&
      missingLabels.length === 0
    ) {
      nahwuSharf = `Mumtaz! Seluruh ${checklistTotal} target kaidah unit (${metLabels.join(", ")}) serta panjang paragraf (${sentenceCount} kalimat, ${wordCount} kata Arab) telah terpenuhi.`;
    } else if (missingLabels.length > 0) {
      nahwuSharf = `Terbaca ${sentenceCount}/${minSentences} kalimat (${wordCount}/${minWords} kata) dan ${checklistMetCount}/${checklistTotal} pola kaidah terpenuhi. Lengkapi pola yang belum muncul: ${missingLabels.join("; ")}.`;
    } else {
      nahwuSharf = `Target kaidah (${metLabels.join(", ")}) sudah diterapkan! Lengkapi panjang paragraf hingga minimal ${minSentences} kalimat (${minWords}+ kata Arab).`;
    }
  } else if (sentenceCount >= minSentences && wordCount >= minWords) {
    nahwuSharf = `Target minimal ${minSentences} kalimat (${sentenceCount} kalimat, ${wordCount} kata Arab) sudah terpenuhi! Pastikan i'rab setelah huruf jarr (kasrah), manshubat (fathah), dan kesesuaian mudzakkar/mu'annats tetap terjaga.`;
  } else {
    nahwuSharf = `Saat ini terbaca ${sentenceCount} kalimat (${wordCount} kata Arab). Lengkapi hingga minimal ${minSentences} kalimat padu (≥${minWords} kata) agar skor kelayakan mencapai ≥70.`;
  }

  // 3. Saran Kalimat Fusha Lebih Natural
  let fushaSuggestion: string;
  if (level === "B1" || level === "B2") {
    fushaSuggestion =
      matchedKeywords.length > 0
        ? `Gaya paragraf B1 sudah mengalir dengan pemanfaatan kosakata inti (${matchedKeywords.slice(0, 4).join("، ")}). Perkuat kohesi antarkalimat dengan penghubung seperti «لِذٰلِكَ» (oleh karena itu), «عَلَاوَةً عَلَى ذٰلِكَ» (selain itu), atau «وَفِي الْخِتَامِ» (akhirnya).`
        : `Agar paragraf B1 terasa lebih fasih seperti artikel Fusha, buka dengan kalimat topik yang jelas lalu sambungkan kalimat penjelas memakai «فَـ»، «ثُمَّ»، «بَلْ»، atau «لِذٰلِكَ».`;
  } else {
    fushaSuggestion =
      matchedKeywords.length > 0
        ? `Bagus, Anda sudah memanfaatkan kosakata kunci (${matchedKeywords.slice(0, 3).join("، ")}). Hubungkan antarkalimat memakai «وَ»، «فَـ»، atau «ثُمَّ» agar alur bacaan Fusha makin alami.`
        : `Untuk membuat tulisan lebih natural ala Fusha, hubungkan kalimat memakai «وَ» (dan), «ثُمَّ» (kemudian), atau «لِأَنَّ» (karena) dengan tanda titik di akhir tiap kalimat.`;
  }

  return {
    provider: "local-fallback",
    passed,
    score,
    wordCount,
    sentenceCount,
    matchedKeywords,
    checklistResults,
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

  const checklistLine =
    body.grammarChecklist && body.grammarChecklist.length > 0
      ? `\nChecklist pola kaidah wajib unit: ${body.grammarChecklist
          .map((c) => c.label)
          .join(" | ")}`
      : "";

  const systemInstruction = `Anda adalah korektor Bahasa Arab Fusha yang hangat dan pedagogis untuk pelajar Indonesia level ${body.level ?? "A1"}.
Nilai tulisan siswa terhadap instruksi soal (termasuk target minimal ${body.minSentences ?? 3} kalimat / ${body.minWords ?? 8} kata serta checklist kaidah unit bila ada) dan kembalikan HANYA JSON valid dengan field:
- score (number 0-100, lulus jika >= 70)
- imla (string bahasa Indonesia, 1-2 kalimat evaluasi ejaan/hamzah/ta marbuthah/alif fariqah)
- nahwuSharf (string bahasa Indonesia, 1-2 kalimat evaluasi tata bahasa/wazan/i'rab sesuai target kaidah unit)
- fushaSuggestion (string bahasa Indonesia disertai 1 contoh perbaikan kalimat Arab berharakat penuh yang lebih natural).`;

  const userPrompt = `Instruksi soal: ${body.prompt ?? "Tulis paragraf pendek dalam Bahasa Arab Fusha."}\nTopik: ${body.topicArabic ?? "-"}\nKata kunci target: ${(body.targetKeywords ?? []).join(", ")}${checklistLine}\nTulisan siswa:\n${text}`;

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
    const checklistResults = evaluateGrammarChecklist(
      normalizedText,
      body.grammarChecklist
    );

    return {
      provider: "gemini-api",
      passed: clampedScore >= 70,
      score: clampedScore,
      wordCount,
      sentenceCount,
      matchedKeywords,
      checklistResults,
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
