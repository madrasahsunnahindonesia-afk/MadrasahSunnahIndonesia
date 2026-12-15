export type CefrLevel = "A1" | "A2" | "B1" | "B2";

export type Maharah = "istima" | "kalam" | "qiraah" | "kitabah" | "kaidah";

export type KitabahTier = "A1_TRACING" | "A2_KEYBOARD" | "B1_B2_TABIR";

export type NodeType =
  | "video_istima"
  | "vocab_wordbank"
  | "video_kaidah_guidebook"
  | "grammar_pattern"
  | "kitabah"
  | "story_kalam"
  | "spiral_unit_test";

export interface SectionMeta {
  id: number;
  code: CefrLevel;
  title: string;
  shortLabel: string;
  arabicTitle: string;
  subtitle: string;
  description: string;
  unitCount: number;
  checkpointCount: number;
  kitabahTier: KitabahTier;
  kitabahSummary: string;
  status: "active" | "preview";
  previewUnits: Array<{
    unitNumber: number;
    arabicTitle: string;
    indonesianTitle: string;
    focus: string;
  }>;
}

export interface CheckpointMeta {
  id: string;
  checkpointNumber: number;
  title: string;
  arabicTitle: string;
  description: string;
  unitsCovered: string;
  badgeId?: string;
  badgeTitle?: string;
  unlocksUnitId?: string;
  unlocksSectionId?: number;
}

export interface UnitSyllabus {
  id: string;
  unitNumber: number;
  sectionId: number;
  level: CefrLevel;
  arabicTitle: string;
  indonesianTitle: string;
  themeSummary: string;
  videoTopics: [string, string];
  microGrammar: string;
  kitabahTarget: string;
  hasFullContent: boolean;
  checkpointAfter?: CheckpointMeta;
}

export interface WeakWordSeed {
  id: string;
  unitId: string;
  arabic: string;
  transliteration: string;
  meaning: string;
  grammarNote: string;
  distractorMeanings: string[];
}

export interface WeakWordRecord extends WeakWordSeed {
  mistakes: number;
  lastMissedAt: string;
  masteredInReview: boolean;
}

export interface DialogLine {
  id: string;
  speaker: string;
  speakerRole: "male" | "female" | "narrator";
  arabic: string;
  transliteration: string;
  indonesian: string;
  audioUrl?: string;
  durationSec: number;
  highlightToken?: string;
}

export interface VideoDialogStep {
  kind: "video_dialog";
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  /** Optional future MP4 / embed URL (currently renders interactive illustrated scene slides + audio) */
  videoUrl?: string;
  posterImage: string;
  durationLabel: string;
  dialogLines: DialogLine[];
}

export interface MultipleChoiceOption {
  id: string;
  label: string;
  arabic?: string;
  sublabel?: string;
}

export interface MultipleChoiceStep {
  kind: "multiple_choice";
  id: string;
  maharah: Maharah;
  badge?: string;
  prompt: string;
  arabicPrompt?: string;
  audioText?: string;
  audioUrl?: string;
  showAudioControls?: boolean;
  hideHints?: boolean;
  options: MultipleChoiceOption[];
  correctOptionId: string;
  grammarNote: string;
  weakWordRef?: WeakWordSeed;
}

export interface WordBankStep {
  kind: "word_bank";
  id: string;
  maharah: Maharah;
  badge?: string;
  prompt: string;
  sourceSentence: string;
  audioText?: string;
  audioUrl?: string;
  hideHints?: boolean;
  correctTokens: string[];
  distractorTokens: string[];
  grammarNote: string;
  weakWordRef?: WeakWordSeed;
}

export interface GrammarComparisonRow {
  label: string;
  masculine: string;
  masculineMeaning: string;
  feminine: string;
  feminineMeaning: string;
}

export interface GrammarGuidebookStep {
  kind: "grammar_guidebook";
  id: string;
  badge: string;
  title: string;
  arabicTitle: string;
  posterImage: string;
  /** Optional future MP4 / embed URL */
  videoUrl?: string;
  videoLines: DialogLine[];
  ruleTitle: string;
  ruleSummary: string;
  colLeftHeader?: string;
  colRightHeader?: string;
  comparisons: GrammarComparisonRow[];
  keyTakeaway: string;
}

export interface LetterForms {
  isolated: string;
  initial: string;
  medial: string;
  final: string;
}

export interface LetterTracingStep {
  kind: "letter_tracing";
  id: string;
  letterId: string;
  prompt: string;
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
  grammarNote: string;
}

export interface LetterJoiningStep {
  kind: "letter_joining";
  id: string;
  prompt: string;
  isolatedLetters: string[];
  targetWord: string;
  meaning: string;
  hideHints?: boolean;
  options: Array<{
    id: string;
    arabic: string;
    isCorrect: boolean;
  }>;
  grammarNote: string;
  weakWordRef?: WeakWordSeed;
}

export interface TypingImlaStep {
  kind: "typing-imla" | "arabic_keyboard";
  id: string;
  maharah?: Maharah;
  badge?: string;
  prompt: string;
  audioText: string;
  audioUrl?: string;
  indonesianHint?: string;
  hideHints?: boolean;
  strictSpelling?: boolean;
  expectedArabic: string;
  acceptableAnswers?: string[];
  grammarNote: string;
  weakWordRef?: WeakWordSeed;
}

export interface TabirGrammarRuleCheck {
  id: string;
  label: string;
  description?: string;
  /** Arabic markers/words checked (after normalization) by local fallback evaluator */
  patterns: string[];
}

export interface TabirEditorStep {
  kind: "tabir_editor";
  id: string;
  badge?: string;
  level?: CefrLevel;
  prompt: string;
  topicArabic: string;
  guidelines: string[];
  minWords: number;
  minSentences?: number;
  promptHints?: Array<{
    arabic: string;
    meaning: string;
  }>;
  targetKeywords?: string[];
  /** Optional unit-target grammar pattern checklist (used heavily in Level B1–B2) */
  grammarChecklist?: TabirGrammarRuleCheck[];
  sampleReference: string;
  grammarNote: string;
}

export interface HarakatOption {
  id: string;
  /** Short grammatical label shown on the tile, e.g. "Fathah (ـَ) · Majrur" */
  label: string;
  /** Prominent Arabic diacritic / i'rab marker symbol, e.g. "ـَ", "ـُ", "ـِ", "ـْ", "حَذْفُ الْعِلَّةِ" */
  markSymbol: string;
  /** Resulting Arabic word once this harakat/i'rab is applied */
  resultingWord: string;
}

export interface HarakatSelectorStep {
  kind: "harakat-selector";
  id: string;
  maharah: Maharah;
  badge?: string;
  prompt: string;
  /** Arabic words preceding the target word (RTL) */
  sentenceBefore: string;
  /** Target word displayed WITHOUT its final harakat / bare form */
  targetWordBare: string;
  /** Arabic words following the target word (RTL) */
  sentenceAfter: string;
  /** Optional Indonesian translation shown when not in strict exam mode */
  targetTranslation?: string;
  /** Optional full vocalized sentence audio */
  audioText?: string;
  hideHints?: boolean;
  options: HarakatOption[];
  correctOptionId: string;
  grammarNote: string;
  weakWordRef?: WeakWordSeed;
}

export interface StoryWordToken {
  arabic: string;
  /** Optional fully vowelized form shown when "Bantuan Harakat Penuh" is toggled on */
  arabicFull?: string;
  transliteration: string;
  meaning: string;
  grammarTag?: string;
  /** Optional 3-letter Arabic root (Jadzr), e.g. "ك-ت-ب" (introduced in Unit 28 & B1–B2) */
  root?: string;
  /** Optional morphological template (Wazan), e.g. "أَفْعَلَ", "اِسْتَفْعَلَ", "فَاعِلٌ" (introduced in B1) */
  wazan?: string;
  /** Optional grammatical part of speech (Jenis Kata), e.g. "Fi'il Madhi", "Isim Fa'il" */
  pos?: string;
}

export interface StoryClauseAnalysis {
  /** Exact Arabic clause text (full or partial harakat) */
  text: string;
  /** Optional partial-harakat variant matching textPartial */
  textPartial?: string;
  /** Grammatical position label, e.g. "Khabar (فِي مَحَلِّ رَفْعٍ)", "Na'at (فِي مَحَلِّ نَصْبٍ)", "Hal (فِي مَحَلِّ نَصْبٍ)" */
  role: string;
  /** Optional semantic color key for editorial clause highlight */
  roleType?: "khabar" | "naat" | "hal" | "other";
  /** Concise explanation of why the clause holds this i'rab position */
  explanation: string;
}

export interface StoryParagraph {
  id: string;
  speaker?: string;
  fullArabic: string;
  /** Optional partial-harakat paragraph text (default view in Section 3 B1) */
  textPartial?: string;
  /** Optional full-harakat paragraph text (revealed via "Bantuan Harakat Penuh") */
  textFull?: string;
  fullIndonesian: string;
  words: StoryWordToken[];
  /** Optional clause-level i'rab analysis (I'rab al-Jumlah: Khabar, Na'at, Hal — Unit 41 & B2) */
  clauses?: StoryClauseAnalysis[];
}

export interface InteractiveStoryStep {
  kind: "interactive_story";
  id: string;
  title: string;
  arabicTitle: string;
  posterImage: string;
  contextNote: string;
  partialHarakatNote?: string;
  /** Defaults to true when paragraphs carry textPartial/textFull or arabicFull */
  defaultPartialHarakat?: boolean;
  /** Disables the full-harakat helper button (auto-enforced during Unit Test & Checkpoint) */
  disableFullHarakatToggle?: boolean;
  paragraphs: StoryParagraph[];
  comprehensionQuestion: {
    prompt: string;
    options: MultipleChoiceOption[];
    correctOptionId: string;
    grammarNote: string;
  };
}

export interface VoiceShadowingStep {
  kind: "voice_shadowing";
  id: string;
  prompt: string;
  arabicPhrase: string;
  transliteration: string;
  indonesianMeaning: string;
  hideHints?: boolean;
  acceptableNormalized: string[];
  audioUrl?: string;
  grammarNote: string;
}

export type LessonStep =
  | VideoDialogStep
  | MultipleChoiceStep
  | WordBankStep
  | GrammarGuidebookStep
  | LetterTracingStep
  | LetterJoiningStep
  | TypingImlaStep
  | TabirEditorStep
  | HarakatSelectorStep
  | InteractiveStoryStep
  | VoiceShadowingStep;

export interface UnitNodeDefinition {
  id: string;
  unitId: string;
  nodeNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  type: NodeType;
  title: string;
  arabicTitle: string;
  maharahLabel: string;
  shortDescription: string;
  xpReward: number;
  estimatedMinutes: number;
  passThresholdPercent?: number;
  steps: LessonStep[];
}

export interface GuidebookPhrase {
  arabic: string;
  transliteration: string;
  indonesian: string;
  usage: string;
}

export interface UnitGuidebook {
  unitId: string;
  arabicTitle: string;
  indonesianTitle: string;
  overview: string;
  phrases: GuidebookPhrase[];
  grammarSpotlight: {
    title: string;
    explanation: string;
    colLeftHeader?: string;
    colRightHeader?: string;
    rows: GrammarComparisonRow[];
    memoryTip: string;
  };
  kitabahFocus: {
    title: string;
    letters: string[];
    joinExample: string;
    note: string;
  };
  culturalNote: string;
}

export interface UnitContent {
  unitId: string;
  unitNumber: number;
  sectionId: number;
  level: CefrLevel;
  arabicTitle: string;
  indonesianTitle: string;
  guidebook: UnitGuidebook;
  nodes: UnitNodeDefinition[];
}

export interface CheckpointExamContent {
  id: string;
  checkpointNumber: number;
  title: string;
  arabicTitle: string;
  subtitle: string;
  unitsCovered: string;
  passThresholdPercent: number;
  xpReward: number;
  badgeId: string;
  badgeTitle: string;
  badgeArabic: string;
  unlocksUnitId?: string;
  unlocksSectionId?: number;
  isSectionGraduation?: boolean;
  graduationLevel?: CefrLevel;
  estimatedVocabMastered?: number;
  estimatedVocabLabel?: string;
  steps: LessonStep[];
}

export type LetterGroupId = "u1" | "u2" | "u3" | "u4" | "u5" | "u6";

export interface ArabicLetterMeta {
  id: string;
  arabic: string;
  name: string;
  transliteration: string;
  makhraj: string;
  connectsAfter: boolean;
  isNumeral?: boolean;
  numeralValue?: number;
  groupId: LetterGroupId;
  forms: LetterForms;
  strokeGuide: string;
  unitIntroduced: number;
  exampleWord: {
    arabic: string;
    transliteration: string;
    meaning: string;
  };
}

export interface EarnedBadgeRecord {
  id: string;
  title: string;
  arabicTitle: string;
  earnedAt: string;
  scorePercent: number;
}

export interface UserProgressState {
  xp: number;
  streak: number;
  lastActivityDate: string | null;
  hearts: number;
  maxHearts: number;
  completedNodes: Record<
    string,
    {
      completedAt: string;
      bestScore: number;
      attempts: number;
    }
  >;
  completedCheckpoints: Record<
    string,
    {
      completedAt: string;
      bestScore: number;
      attempts: number;
    }
  >;
  earnedBadges: EarnedBadgeRecord[];
  unlockedUnits: string[];
  unlockedSections: number[];
  weakWords: WeakWordRecord[];
  audioMuted: boolean;
  adminPreviewMode: boolean;
  activeSectionId: number;
}
