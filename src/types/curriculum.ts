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
  videoUrl?: string;
  videoLines: DialogLine[];
  ruleTitle: string;
  ruleSummary: string;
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

export interface ArabicKeyboardDictationStep {
  kind: "arabic_keyboard";
  id: string;
  prompt: string;
  audioText: string;
  indonesianHint: string;
  expectedArabic: string;
  grammarNote: string;
}

export interface TabirEditorStep {
  kind: "tabir_editor";
  id: string;
  prompt: string;
  topicArabic: string;
  guidelines: string[];
  minWords: number;
  sampleReference: string;
  grammarNote: string;
}

export interface StoryWordToken {
  arabic: string;
  transliteration: string;
  meaning: string;
  grammarTag?: string;
}

export interface StoryParagraph {
  id: string;
  speaker?: string;
  fullArabic: string;
  fullIndonesian: string;
  words: StoryWordToken[];
}

export interface InteractiveStoryStep {
  kind: "interactive_story";
  id: string;
  title: string;
  arabicTitle: string;
  posterImage: string;
  contextNote: string;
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
  | ArabicKeyboardDictationStep
  | TabirEditorStep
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

export interface ArabicLetterMeta {
  id: string;
  arabic: string;
  name: string;
  transliteration: string;
  makhraj: string;
  connectsAfter: boolean;
  forms: LetterForms;
  strokeGuide: string;
  unitIntroduced: number;
  exampleWord: {
    arabic: string;
    transliteration: string;
    meaning: string;
  };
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
  unlockedUnits: string[];
  weakWords: WeakWordRecord[];
  audioMuted: boolean;
  adminPreviewMode: boolean;
  activeSectionId: number;
}
