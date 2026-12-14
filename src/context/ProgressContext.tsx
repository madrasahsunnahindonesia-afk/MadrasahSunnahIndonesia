"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { UserProgressState, WeakWordSeed } from "@/types/curriculum";
import {
  clearProgressSnapshot,
  computeNextStreak,
  getProgressSnapshot,
  getServerProgressSnapshot,
  subscribeProgress,
  upsertWeakWord,
  writeProgressSnapshot,
} from "@/lib/storage";

interface ProgressContextValue {
  progress: UserProgressState;
  hydrated: boolean;
  isUnitUnlocked: (unitId: string) => boolean;
  isNodeCompleted: (nodeId: string) => boolean;
  isNodeUnlocked: (unitId: string, nodeNumber: number) => boolean;
  getCompletedNodeCount: (unitId: string) => number;
  completeNode: (params: {
    unitId: string;
    nodeId: string;
    xpEarned: number;
    scorePercent: number;
    unlockNextUnitId?: string;
  }) => void;
  recordMistake: (seed: WeakWordSeed) => void;
  markWeakWordMastered: (weakWordId: string) => void;
  addBonusXp: (xp: number) => void;
  deductHeart: () => void;
  refillHearts: () => void;
  toggleAudioMute: () => void;
  toggleAdminPreview: () => void;
  setActiveSectionId: (sectionId: number) => void;
  resetProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

const subscribeNoop = () => () => {};

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const progress = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getServerProgressSnapshot
  );
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  const persist = useCallback(
    (updater: (prev: UserProgressState) => UserProgressState) => {
      const current = getProgressSnapshot();
      const next = updater(current);
      writeProgressSnapshot(next);
    },
    []
  );

  const isUnitUnlocked = useCallback(
    (unitId: string) => {
      if (progress.adminPreviewMode) return true;
      return progress.unlockedUnits.includes(unitId);
    },
    [progress.adminPreviewMode, progress.unlockedUnits]
  );

  const isNodeCompleted = useCallback(
    (nodeId: string) => Boolean(progress.completedNodes[nodeId]),
    [progress.completedNodes]
  );

  const isNodeUnlocked = useCallback(
    (unitId: string, nodeNumber: number) => {
      if (progress.adminPreviewMode) return true;
      if (!progress.unlockedUnits.includes(unitId)) return false;
      if (nodeNumber === 1) return true;
      const prevNodeId = `${unitId}-n${nodeNumber - 1}`;
      return Boolean(progress.completedNodes[prevNodeId]);
    },
    [
      progress.adminPreviewMode,
      progress.unlockedUnits,
      progress.completedNodes,
    ]
  );

  const getCompletedNodeCount = useCallback(
    (unitId: string) => {
      let count = 0;
      for (let i = 1; i <= 7; i++) {
        if (progress.completedNodes[`${unitId}-n${i}`]) count++;
      }
      return count;
    },
    [progress.completedNodes]
  );

  const completeNode = useCallback(
    ({
      nodeId,
      xpEarned,
      scorePercent,
      unlockNextUnitId,
    }: {
      unitId: string;
      nodeId: string;
      xpEarned: number;
      scorePercent: number;
      unlockNextUnitId?: string;
    }) => {
      persist((prev) => {
        const existing = prev.completedNodes[nodeId];
        const nextStreak = computeNextStreak(
          prev.streak,
          prev.lastActivityDate
        );
        const nextUnlockedUnits =
          unlockNextUnitId && !prev.unlockedUnits.includes(unlockNextUnitId)
            ? [...prev.unlockedUnits, unlockNextUnitId]
            : prev.unlockedUnits;

        return {
          ...prev,
          xp: prev.xp + xpEarned,
          streak: nextStreak.streak,
          lastActivityDate: nextStreak.lastActivityDate,
          unlockedUnits: nextUnlockedUnits,
          completedNodes: {
            ...prev.completedNodes,
            [nodeId]: {
              completedAt: new Date().toISOString(),
              bestScore: Math.max(existing?.bestScore ?? 0, scorePercent),
              attempts: (existing?.attempts ?? 0) + 1,
            },
          },
        };
      });
    },
    [persist]
  );

  const recordMistake = useCallback(
    (seed: WeakWordSeed) => {
      persist((prev) => ({
        ...prev,
        weakWords: upsertWeakWord(prev.weakWords, seed),
      }));
    },
    [persist]
  );

  const markWeakWordMastered = useCallback(
    (weakWordId: string) => {
      persist((prev) => ({
        ...prev,
        weakWords: prev.weakWords.map((w) =>
          w.id === weakWordId ? { ...w, masteredInReview: true } : w
        ),
      }));
    },
    [persist]
  );

  const addBonusXp = useCallback(
    (xp: number) => {
      persist((prev) => {
        const nextStreak = computeNextStreak(
          prev.streak,
          prev.lastActivityDate
        );
        return {
          ...prev,
          xp: prev.xp + xp,
          streak: nextStreak.streak,
          lastActivityDate: nextStreak.lastActivityDate,
        };
      });
    },
    [persist]
  );

  const deductHeart = useCallback(() => {
    persist((prev) => {
      if (prev.adminPreviewMode) return prev;
      return {
        ...prev,
        hearts: Math.max(0, prev.hearts - 1),
      };
    });
  }, [persist]);

  const refillHearts = useCallback(() => {
    persist((prev) => ({
      ...prev,
      hearts: prev.maxHearts,
    }));
  }, [persist]);

  const toggleAudioMute = useCallback(() => {
    persist((prev) => ({
      ...prev,
      audioMuted: !prev.audioMuted,
    }));
  }, [persist]);

  const toggleAdminPreview = useCallback(() => {
    persist((prev) => ({
      ...prev,
      adminPreviewMode: !prev.adminPreviewMode,
      hearts: !prev.adminPreviewMode ? prev.maxHearts : prev.hearts,
    }));
  }, [persist]);

  const setActiveSectionId = useCallback(
    (sectionId: number) => {
      persist((prev) => ({
        ...prev,
        activeSectionId: sectionId,
      }));
    },
    [persist]
  );

  const resetProgress = useCallback(() => {
    clearProgressSnapshot();
  }, []);

  const value = useMemo<ProgressContextValue>(
    () => ({
      progress,
      hydrated,
      isUnitUnlocked,
      isNodeCompleted,
      isNodeUnlocked,
      getCompletedNodeCount,
      completeNode,
      recordMistake,
      markWeakWordMastered,
      addBonusXp,
      deductHeart,
      refillHearts,
      toggleAudioMute,
      toggleAdminPreview,
      setActiveSectionId,
      resetProgress,
    }),
    [
      progress,
      hydrated,
      isUnitUnlocked,
      isNodeCompleted,
      isNodeUnlocked,
      getCompletedNodeCount,
      completeNode,
      recordMistake,
      markWeakWordMastered,
      addBonusXp,
      deductHeart,
      refillHearts,
      toggleAudioMute,
      toggleAdminPreview,
      setActiveSectionId,
      resetProgress,
    ]
  );

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error("useProgress must be used within ProgressProvider");
  }
  return ctx;
}
