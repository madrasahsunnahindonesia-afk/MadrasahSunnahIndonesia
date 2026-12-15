import { NextRequest, NextResponse } from "next/server";
import { normalizeArabic } from "@/lib/audio";
import {
  CheckTabirRequest,
  CheckTabirResponse,
  TabirChecklistEvalItem,
  countArabicSentences,
  evaluateGrammarChecklist,
  runLocalTabirEvaluator,
} from "@/lib/tabir-evaluator";

export type { CheckTabirRequest, CheckTabirResponse, TabirChecklistEvalItem };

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

    const localResult = runLocalTabirEvaluator(body);
    return NextResponse.json(localResult);
  } catch {
    return NextResponse.json(
      { error: "Format permintaan koreksi tidak valid." },
      { status: 400 }
    );
  }
}
