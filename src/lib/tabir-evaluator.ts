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

export function countArabicSentences(text: string): number {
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

export function evaluateGrammarChecklist(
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

export function runLocalTabirEvaluator(
  body: CheckTabirRequest
): CheckTabirResponse {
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
