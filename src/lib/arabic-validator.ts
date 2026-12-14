import { hasArabicHarakat, normalizeArabic } from "@/lib/audio";

export type ArabicSpellingErrorCategory =
  | "alif_fariqah"
  | "nun_afal_khamsah"
  | "hamzah"
  | "ta_marbuthah"
  | "madd"
  | "general";

export interface ImlaEvaluationResult {
  isCorrect: boolean;
  feedbackNote: string;
  errorCategory?: ArabicSpellingErrorCategory;
}

/**
 * Strips Arabic diacritics (harakat/tashkeel), tatweel, and punctuation
 * while PRESERVING exact letter orthography:
 * - Hamzah forms (أ / إ / آ / ء / ؤ / ئ / ا)
 * - Ta' marbuthah (ة) vs Ta' maftuhah (ت) vs Ha' (ه)
 * - Alif Fariqah (وا vs و) and Af'al Khamsah nun (وا vs ون)
 * - Long vowels / mad letters (ا / و / ي)
 */
export function stripArabicHarakat(input: string): string {
  return input
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/ـ/g, "")
    .replace(/[؟?!.,،؛:"'«»\-]/g, " ")
    .replace(/ٱ/g, "ا")
    .replace(/\s+/g, " ")
    .trim();
}

function collapseHamzah(s: string): string {
  return s.replace(/[أإآٱ]/g, "ا").replace(/[ؤئ]/g, "ء");
}

function collapseTaForms(s: string): string {
  return s.replace(/[ةته]/g, "ت");
}

/**
 * Strips internal/trailing mad letters (ا، و، ي، ى) from each word
 * while preserving the first character of every word (so prefixes like الـ or وأنا remain intact).
 */
function stripMaddSkeleton(s: string): string {
  return s
    .split(" ")
    .map((word) => {
      if (word.length <= 1) return word;
      return word[0] + word.slice(1).replace(/[اويى]/g, "");
    })
    .join(" ");
}

function splitCleanWords(str: string): string[] {
  return str
    .replace(/[؟?!.,،؛:"'«»\-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
}

function findDifferingWordPair(
  inputStr: string,
  expectedOriginal: string
): { inputWord: string; expectedWord: string; expectedStripped: string } {
  const inWords = inputStr.split(" ");
  const expOriginalWords = splitCleanWords(expectedOriginal);
  const expStrippedWords = stripArabicHarakat(expectedOriginal).split(" ");

  for (let i = 0; i < Math.max(inWords.length, expStrippedWords.length); i++) {
    const iw = inWords[i] ?? "";
    const ew = expStrippedWords[i] ?? "";
    if (iw !== ew) {
      return {
        inputWord: iw,
        expectedWord: expOriginalWords[i] ?? expectedOriginal,
        expectedStripped: ew,
      };
    }
  }
  return {
    inputWord: inputStr,
    expectedWord: expectedOriginal,
    expectedStripped: stripArabicHarakat(expectedOriginal),
  };
}

/**
 * Detects two critical A2→B1 Arabic orthography & morphology mistakes:
 * 1) `nun_afal_khamsah`: leaving trailing `ن` on Al-Af'al al-Khamsah after nashab/jazm
 *    (e.g., typing `لم يذهبون` instead of `لم يذهبوا`, or `لن يلعبون` instead of `لن يلعبوا`).
 * 2) `alif_fariqah`: omitting the silent `Alif Fariqah (ا)` after `Wawu Jamak (و)`
 *    (e.g., typing `ذهبو` instead of `ذهبوا`, or `لم يذهبو` instead of `لم يذهبوا`).
 */
function detectAlifFariqahAndAfalKhamsahIssue(
  strippedInput: string,
  strippedExpected: string,
  expectedOriginal: string
): { category: "alif_fariqah" | "nun_afal_khamsah"; message: string } | null {
  const inWords = strippedInput.split(" ").filter(Boolean);
  const expWords = strippedExpected.split(" ").filter(Boolean);
  const expOrigWords = splitCleanWords(expectedOriginal);

  if (inWords.length !== expWords.length) return null;

  let detectedNun: { inputWord: string; expectedWord: string } | null = null;
  let detectedFariqah: { inputWord: string; expectedWord: string } | null =
    null;

  for (let i = 0; i < expWords.length; i++) {
    const iw = collapseHamzah(inWords[i]);
    const ew = collapseHamzah(expWords[i]);
    if (iw === ew) continue;

    // Case 1: Expected plural verb ending with وا (len >= 4), student typed ون (leftover ن on Af'al Khamsah)
    if (
      ew.length >= 4 &&
      ew.endsWith("وا") &&
      iw === `${ew.slice(0, -1)}ن`
    ) {
      detectedNun = {
        inputWord: inWords[i],
        expectedWord: expOrigWords[i] ?? expWords[i],
      };
      continue;
    }

    // Case 1b: Expected dual/anti Af'al Khamsah ending with ا or ي after nashab/jazm, student kept trailing ن
    if (
      ew.length >= 4 &&
      (ew.endsWith("ا") || ew.endsWith("ي")) &&
      iw === `${ew}ن` &&
      i > 0 &&
      /^(لم|لن|كي|ان|لا|ل)/.test(collapseHamzah(expWords[i - 1]))
    ) {
      detectedNun = {
        inputWord: inWords[i],
        expectedWord: expOrigWords[i] ?? expWords[i],
      };
      continue;
    }

    // Case 2: Expected plural verb ending with وا (Alif Fariqah), student omitted trailing ا (wrote و only)
    if (ew.length >= 4 && ew.endsWith("وا") && iw === ew.slice(0, -1)) {
      detectedFariqah = {
        inputWord: inWords[i],
        expectedWord: expOrigWords[i] ?? expWords[i],
      };
      continue;
    }

    // Another unrelated word mismatch exists; avoid false positive if words diverge completely
    return null;
  }

  if (detectedNun) {
    return {
      category: "nun_afal_khamsah",
      message: `Pada Al-Af'al al-Khamsah setelah huruf nashab/jazm (لَمْ / لَنْ / كَيْ / أَنْ / لَا), huruf nun (ن) wajib dibuang! Tulis «${detectedNun.expectedWord}» dengan Alif Fariqah (وا), bukan «${detectedNun.inputWord}».`,
    };
  }

  if (detectedFariqah) {
    return {
      category: "alif_fariqah",
      message: `Lupa Alif Fariqah (ا) setelah wawu jamak! Pada kata kerja jamak mudzakkar wajib diakhiri «وا» («${detectedFariqah.expectedWord}»), bukan «${detectedFariqah.inputWord}» tanpa alif.`,
    };
  }

  return null;
}

function detectTaMarbuthahIssue(
  strippedInput: string,
  strippedExpected: string,
  expectedOriginal: string
): string | null {
  if (collapseTaForms(strippedInput) !== collapseTaForms(strippedExpected)) {
    return null;
  }

  const pair = findDifferingWordPair(strippedInput, expectedOriginal);
  const { inputWord, expectedWord, expectedStripped } = pair;

  // Expected has ة while input wrote ت
  if (expectedStripped.includes("ة") && inputWord.includes("ت")) {
    return `Akhiran kata «${expectedWord}» memakai ta' marbuthah (ة), bukan ta' maftuhah (ت).`;
  }
  // Expected has ة while input wrote ه
  if (expectedStripped.includes("ة") && inputWord.includes("ه")) {
    return `Akhiran kata «${expectedWord}» memakai ta' marbuthah bertitik dua (ة), bukan ha' (ه).`;
  }
  // Expected has ت while input wrote ة
  if (expectedStripped.includes("ت") && inputWord.includes("ة")) {
    return `Kata «${expectedWord}» memakai ta' maftuhah (ت), bukan ta' marbuthah (ة).`;
  }

  return `Perhatikan perbedaan ta' marbuthah (ة) dan ta' maftuhah (ت) pada «${expectedWord}».`;
}

function detectHamzahIssue(
  strippedInput: string,
  strippedExpected: string,
  expectedOriginal: string
): string | null {
  if (collapseHamzah(strippedInput) !== collapseHamzah(strippedExpected)) {
    return null;
  }

  const pair = findDifferingWordPair(strippedInput, expectedOriginal);
  const { inputWord, expectedWord, expectedStripped } = pair;

  // Expected إ (hamzah qatha' kasrah)
  if (
    expectedStripped.includes("إ") &&
    !inputWord.includes("إ") &&
    (inputWord.includes("ا") || inputWord.includes("أ"))
  ) {
    return `Perhatikan penggunaan hamzah qatha' kasrah (إ) pada «${expectedWord}», bukan alif tanpa hamzah (ا) atau (أ).`;
  }

  // Expected أ (hamzah qatha' fathah/dhammah)
  if (
    expectedStripped.includes("أ") &&
    !inputWord.includes("أ") &&
    (inputWord.includes("ا") || inputWord.includes("إ"))
  ) {
    return `Perhatikan penggunaan hamzah qatha' di atas alif (أ) pada «${expectedWord}».`;
  }

  // Expected آ (alif madd)
  if (expectedStripped.includes("آ") && !inputWord.includes("آ")) {
    return `Perhatikan penggunaan alif madd (آ) pada «${expectedWord}».`;
  }

  // Expected hamzah washal (starts with bare ا) while input put أ or إ
  if (
    expectedStripped.startsWith("ا") &&
    (inputWord.startsWith("أ") || inputWord.startsWith("إ"))
  ) {
    return `Kata «${expectedWord}» memakai hamzah washal (ا tanpa tanda hamzah), bukan hamzah qatha' (أ/إ).`;
  }

  // Expected ء / ؤ / ئ
  if (/[ءؤئ]/.test(expectedStripped)) {
    return `Perhatikan penulisan bentuk hamzah (ء / ؤ / ئ) pada kata «${expectedWord}».`;
  }

  return `Perhatikan penulisan hamzah (أ / إ / آ / ا) yang tepat pada «${expectedWord}».`;
}

function detectMaddIssue(
  strippedInput: string,
  strippedExpected: string,
  expectedOriginal: string
): string | null {
  const normSkeletonIn = stripMaddSkeleton(collapseHamzah(strippedInput));
  const normSkeletonExp = stripMaddSkeleton(collapseHamzah(strippedExpected));

  if (normSkeletonIn !== normSkeletonExp) return null;

  const pair = findDifferingWordPair(strippedInput, expectedOriginal);
  if (strippedInput.length < strippedExpected.length) {
    return `Kurang huruf mad (ا / و / ي) untuk memanjangkan bacaan pada «${pair.expectedWord}». Periksa panjang-pendek hurufnya.`;
  }
  if (strippedInput.length > strippedExpected.length) {
    return `Terdapat kelebihan huruf mad (ا / و / ي) pada tulisan Anda. Bandingkan dengan ejaan baku «${pair.expectedWord}».`;
  }
  return null;
}

/**
 * Evaluates a learner's Arabic `typing-imla` answer with specific Arabic spelling diagnostics
 * for Alif Fariqah (وا vs و), Af'al Khamsah nun omission (وا vs ون),
 * Hamzah (أ/إ/آ/ا/ء/ؤ/ئ), Ta' Marbuthah vs Maftuhah (ة vs ت), and Mad letters (ا/و/ي).
 */
export function evaluateArabicImla({
  input,
  expectedArabic,
  acceptableAnswers = [],
  strictSpelling = false,
  grammarNote,
}: {
  input: string;
  expectedArabic: string;
  acceptableAnswers?: string[];
  strictSpelling?: boolean;
  grammarNote: string;
}): ImlaEvaluationResult {
  const strippedInput = stripArabicHarakat(input);
  const strippedExpected = stripArabicHarakat(expectedArabic);
  const typedWithHarakat = hasArabicHarakat(input);

  if (!strippedInput) {
    return {
      isCorrect: false,
      feedbackNote: grammarNote,
      errorCategory: "general",
    };
  }

  const allCandidates = [expectedArabic, ...acceptableAnswers];

  // 1. Check direct match (strict orthography for A2; forgiving normalize for legacy A1)
  if (strictSpelling) {
    const strictCandidates = allCandidates.map((c) => stripArabicHarakat(c));
    if (strictCandidates.includes(strippedInput)) {
      return {
        isCorrect: true,
        feedbackNote: typedWithHarakat
          ? grammarNote
          : `Ejaan huruf, hamzah, dan akhiran sudah tepat! Penulisan berharakat lengkap: ${expectedArabic}. ${grammarNote}`,
      };
    }
  } else {
    const normInput = normalizeArabic(input);
    const normCandidates = allCandidates.map((c) => normalizeArabic(c));
    if (normInput.length > 0 && normCandidates.includes(normInput)) {
      return {
        isCorrect: true,
        feedbackNote: typedWithHarakat
          ? grammarNote
          : `Ejaan huruf sudah tepat! Penulisan berharakat lengkap: ${expectedArabic}. ${grammarNote}`,
      };
    }
  }

  // 2. Run Specific Arabic Spelling Detectors
  // Priority: Alif Fariqah / Af'al Khamsah -> Ta' Marbuthah -> Hamzah -> Combined -> Mad
  const fariqahRes = detectAlifFariqahAndAfalKhamsahIssue(
    strippedInput,
    strippedExpected,
    expectedArabic
  );
  if (fariqahRes) {
    return {
      isCorrect: false,
      feedbackNote: `${fariqahRes.message} ${grammarNote}`,
      errorCategory: fariqahRes.category,
    };
  }

  const taMsg = detectTaMarbuthahIssue(
    strippedInput,
    strippedExpected,
    expectedArabic
  );
  if (taMsg) {
    return {
      isCorrect: false,
      feedbackNote: `${taMsg} ${grammarNote}`,
      errorCategory: "ta_marbuthah",
    };
  }

  const hamzahMsg = detectHamzahIssue(
    strippedInput,
    strippedExpected,
    expectedArabic
  );
  if (hamzahMsg) {
    return {
      isCorrect: false,
      feedbackNote: `${hamzahMsg} ${grammarNote}`,
      errorCategory: "hamzah",
    };
  }

  // Combined Hamzah + Ta' Marbuthah swap
  if (
    collapseTaForms(collapseHamzah(strippedInput)) ===
    collapseTaForms(collapseHamzah(strippedExpected))
  ) {
    return {
      isCorrect: false,
      feedbackNote: `Perhatikan penulisan hamzah (أ / إ / ا) sekaligus perbedaan ta' marbuthah (ة) dan ta' maftuhah (ت) pada «${expectedArabic}». ${grammarNote}`,
      errorCategory: "hamzah",
    };
  }

  const maddMsg = detectMaddIssue(
    strippedInput,
    strippedExpected,
    expectedArabic
  );
  if (maddMsg) {
    return {
      isCorrect: false,
      feedbackNote: `${maddMsg} ${grammarNote}`,
      errorCategory: "madd",
    };
  }

  return {
    isCorrect: false,
    feedbackNote: grammarNote,
    errorCategory: "general",
  };
}
