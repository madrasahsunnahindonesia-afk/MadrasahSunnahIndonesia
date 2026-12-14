import { UserProgressState, WeakWordSeed } from "@/types/curriculum";

const STORAGE_KEY = "lisan_arab_progress_v1";

export const DEFAULT_USER_PROGRESS: UserProgressState = {
  xp: 0,
  streak: 1,
  lastActivityDate: null,
  hearts: 5,
  maxHearts: 5,
  completedNodes: {},
  completedCheckpoints: {},
  earnedBadges: [],
  unlockedUnits: ["u01"],
  weakWords: [],
  audioMuted: false,
  adminPreviewMode: false,
  activeSectionId: 1,
};

/**
 * Storage Adapter Abstraction.
 * Currently backed by localStorage (`LocalStorageProgressAdapter`).
 * To migrate to Supabase later, implement `ProgressStorageAdapter` with
 * Supabase table read/upsert calls and swap `progressStorage` below.
 */
export interface ProgressStorageAdapter {
  load(): UserProgressState;
  save(state: UserProgressState): void;
  clear(): void;
}

class LocalStorageProgressAdapter implements ProgressStorageAdapter {
  load(): UserProgressState {
    if (typeof window === "undefined") {
      return { ...DEFAULT_USER_PROGRESS };
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_USER_PROGRESS };
      const parsed = JSON.parse(raw) as Partial<UserProgressState>;
      return {
        ...DEFAULT_USER_PROGRESS,
        ...parsed,
        completedNodes: parsed.completedNodes ?? {},
        completedCheckpoints: parsed.completedCheckpoints ?? {},
        earnedBadges: Array.isArray(parsed.earnedBadges)
          ? parsed.earnedBadges
          : [],
        unlockedUnits:
          Array.isArray(parsed.unlockedUnits) && parsed.unlockedUnits.length > 0
            ? parsed.unlockedUnits
            : ["u01"],
        weakWords: Array.isArray(parsed.weakWords) ? parsed.weakWords : [],
      };
    } catch {
      return { ...DEFAULT_USER_PROGRESS };
    }
  }

  save(state: UserProgressState): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota or private-mode errors gracefully
    }
  }

  clear(): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
}

export const progressStorage: ProgressStorageAdapter =
  new LocalStorageProgressAdapter();

// Reactive store bridge for React 19 useSyncExternalStore (hydration-safe)
const listeners = new Set<() => void>();
let clientSnapshot: UserProgressState | null = null;
let clientHydrated = false;

export function subscribeProgress(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getProgressSnapshot(): UserProgressState {
  if (typeof window === "undefined") {
    return DEFAULT_USER_PROGRESS;
  }
  if (!clientSnapshot) {
    clientSnapshot = progressStorage.load();
    clientHydrated = true;
  }
  return clientSnapshot;
}

export function getServerProgressSnapshot(): UserProgressState {
  return DEFAULT_USER_PROGRESS;
}

export function isProgressHydrated(): boolean {
  return clientHydrated;
}

export function writeProgressSnapshot(next: UserProgressState): void {
  clientSnapshot = next;
  clientHydrated = true;
  progressStorage.save(next);
  listeners.forEach((l) => l());
}

export function clearProgressSnapshot(): void {
  progressStorage.clear();
  clientSnapshot = { ...DEFAULT_USER_PROGRESS };
  listeners.forEach((l) => l());
}

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function computeNextStreak(
  currentStreak: number,
  lastActivityDate: string | null
): { streak: number; lastActivityDate: string } {
  const today = getTodayDateKey();
  if (!lastActivityDate) {
    return { streak: Math.max(1, currentStreak), lastActivityDate: today };
  }
  if (lastActivityDate === today) {
    return { streak: Math.max(1, currentStreak), lastActivityDate: today };
  }
  const prev = new Date(`${lastActivityDate}T00:00:00`);
  const curr = new Date(`${today}T00:00:00`);
  const diffDays = Math.round(
    (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (diffDays === 1) {
    return { streak: currentStreak + 1, lastActivityDate: today };
  }
  return { streak: 1, lastActivityDate: today };
}

export function upsertWeakWord(
  current: UserProgressState["weakWords"],
  seed: WeakWordSeed
): UserProgressState["weakWords"] {
  const existingIdx = current.findIndex((w) => w.id === seed.id);
  const nowIso = new Date().toISOString();
  if (existingIdx >= 0) {
    const updated = [...current];
    updated[existingIdx] = {
      ...updated[existingIdx],
      mistakes: updated[existingIdx].mistakes + 1,
      lastMissedAt: nowIso,
      masteredInReview: false,
    };
    return updated;
  }
  return [
    {
      ...seed,
      mistakes: 1,
      lastMissedAt: nowIso,
      masteredInReview: false,
    },
    ...current,
  ];
}
