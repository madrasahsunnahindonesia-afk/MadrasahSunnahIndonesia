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
  sanitizeProgressState,
  subscribeProgress,
  upsertWeakWord,
  writeProgressSnapshot,
} from "@/lib/storage";

interface ProgressContextValue {
  progress: UserProgressState;
  hydrated: boolean;
  isSectionUnlocked: (sectionId: number) => boolean;
  isUnitUnlocked: (unitId: string) => boolean;
  isUnitCompleted: (unitId: string) => boolean;
  isNodeCompleted: (nodeId: string) => boolean;
  isNodeUnlocked: (unitId: string, nodeNumber: number) => boolean;
  isCheckpointUnlocked: (checkpointId: string) => boolean;
  isCheckpointCompleted: (checkpointId: string) => boolean;
  hasBadge: (badgeId: string) => boolean;
  getCompletedNodeCount: (unitId: string) => number;
  completeNode: (params: {
    unitId: string;
    nodeId: string;
    xpEarned: number;
    scorePercent: number;
    unlockNextUnitId?: string;
  }) => void;
  completeCheckpoint: (params: {
    checkpointId: string;
    xpEarned: number;
    scorePercent: number;
    badgeId: string;
    badgeTitle: string;
    badgeArabic: string;
    unlockNextUnitId?: string;
    unlockNextSectionId?: number;
  }) => void;
  recordMistake: (seed: WeakWordSeed) => void;
  markWeakWordMastered: (weakWordId: string) => void;
  addBonusXp: (xp: number) => void;
  deductHeart: () => void;
  refillHearts: () => void;
  toggleAudioMute: () => void;
  toggleAdminPreview: () => void;
  setActiveSectionId: (sectionId: number) => void;
  importProgressJson: (rawJson: string) => { ok: boolean; message: string };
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

  const isSectionUnlocked = useCallback(
    (sectionId: number) => {
      if (sectionId === 1) return true;
      if (progress.adminPreviewMode && (sectionId === 2 || sectionId === 3)) {
        return true;
      }
      if (progress.unlockedSections.includes(sectionId)) return true;
      if (sectionId === 2 && Boolean(progress.completedCheckpoints["cp02"])) {
        return true;
      }
      if (sectionId === 3 && Boolean(progress.completedCheckpoints["cp04"])) {
        return true;
      }
      if (sectionId === 4 && Boolean(progress.completedCheckpoints["cp06"])) {
        return true;
      }
      return false;
    },
    [
      progress.adminPreviewMode,
      progress.unlockedSections,
      progress.completedCheckpoints,
    ]
  );

  const isUnitUnlocked = useCallback(
    (unitId: string) => {
      if (progress.adminPreviewMode) return true;
      if (unitId === "u15" && isSectionUnlocked(2)) return true;
      if (unitId === "u29" && isSectionUnlocked(3)) return true;
      return progress.unlockedUnits.includes(unitId);
    },
    [progress.adminPreviewMode, progress.unlockedUnits, isSectionUnlocked]
  );

  const isNodeCompleted = useCallback(
    (nodeId: string) => Boolean(progress.completedNodes[nodeId]),
    [progress.completedNodes]
  );

  const isUnitCompleted = useCallback(
    (unitId: string) => Boolean(progress.completedNodes[`${unitId}-n7`]),
    [progress.completedNodes]
  );

  const isNodeUnlocked = useCallback(
    (unitId: string, nodeNumber: number) => {
      if (progress.adminPreviewMode) return true;
      if (!isUnitUnlocked(unitId)) return false;
      if (nodeNumber === 1) return true;
      const prevNodeId = `${unitId}-n${nodeNumber - 1}`;
      return Boolean(progress.completedNodes[prevNodeId]);
    },
    [progress.adminPreviewMode, isUnitUnlocked, progress.completedNodes]
  );

  const isCheckpointUnlocked = useCallback(
    (checkpointId: string) => {
      if (progress.adminPreviewMode) return true;
      if (checkpointId === "cp01") {
        return Boolean(progress.completedNodes["u07-n7"]);
      }
      if (checkpointId === "cp02") {
        return Boolean(progress.completedNodes["u14-n7"]);
      }
      if (checkpointId === "cp03") {
        return Boolean(progress.completedNodes["u21-n7"]);
      }
      if (checkpointId === "cp04") {
        return Boolean(progress.completedNodes["u28-n7"]);
      }
      if (checkpointId === "cp05") {
        return Boolean(progress.completedNodes["u35-n7"]);
      }
      if (checkpointId === "cp06") {
        return Boolean(progress.completedNodes["u42-n7"]);
      }
      return false;
    },
    [progress.adminPreviewMode, progress.completedNodes]
  );

  const isCheckpointCompleted = useCallback(
    (checkpointId: string) => Boolean(progress.completedCheckpoints[checkpointId]),
    [progress.completedCheckpoints]
  );

  const hasBadge = useCallback(
    (badgeId: string) => progress.earnedBadges.some((b) => b.id === badgeId),
    [progress.earnedBadges]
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

  const completeCheckpoint = useCallback(
    ({
      checkpointId,
      xpEarned,
      scorePercent,
      badgeId,
      badgeTitle,
      badgeArabic,
      unlockNextUnitId,
      unlockNextSectionId,
    }: {
      checkpointId: string;
      xpEarned: number;
      scorePercent: number;
      badgeId: string;
      badgeTitle: string;
      badgeArabic: string;
      unlockNextUnitId?: string;
      unlockNextSectionId?: number;
    }) => {
      persist((prev) => {
        const existing = prev.completedCheckpoints[checkpointId];
        const nextStreak = computeNextStreak(
          prev.streak,
          prev.lastActivityDate
        );

        const unitsToAdd: string[] = [];
        if (unlockNextUnitId) unitsToAdd.push(unlockNextUnitId);
        // Unlocking Section 2 unlocks Unit 15; Section 3 unlocks Unit 29; Section 4 unlocks Unit 43
        if (unlockNextSectionId === 2) unitsToAdd.push("u15");
        if (unlockNextSectionId === 3) unitsToAdd.push("u29");
        if (unlockNextSectionId === 4) unitsToAdd.push("u43");

        const nextUnlockedUnits = [...prev.unlockedUnits];
        for (const uid of unitsToAdd) {
          if (!nextUnlockedUnits.includes(uid)) {
            nextUnlockedUnits.push(uid);
          }
        }

        const nextUnlockedSections =
          unlockNextSectionId &&
          !prev.unlockedSections.includes(unlockNextSectionId)
            ? [...prev.unlockedSections, unlockNextSectionId]
            : prev.unlockedSections;

        const alreadyHasBadge = prev.earnedBadges.some((b) => b.id === badgeId);
        const nextBadges = alreadyHasBadge
          ? prev.earnedBadges.map((b) =>
              b.id === badgeId
                ? { ...b, scorePercent: Math.max(b.scorePercent, scorePercent) }
                : b
            )
          : [
              ...prev.earnedBadges,
              {
                id: badgeId,
                title: badgeTitle,
                arabicTitle: badgeArabic,
                earnedAt: new Date().toISOString(),
                scorePercent,
              },
            ];

        return {
          ...prev,
          xp: prev.xp + xpEarned,
          streak: nextStreak.streak,
          lastActivityDate: nextStreak.lastActivityDate,
          unlockedUnits: nextUnlockedUnits,
          unlockedSections: nextUnlockedSections,
          earnedBadges: nextBadges,
          completedCheckpoints: {
            ...prev.completedCheckpoints,
            [checkpointId]: {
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

  const importProgressJson = useCallback((rawJson: string) => {
    try {
      const parsed = JSON.parse(rawJson) as unknown;
      const sanitized = sanitizeProgressState(parsed);
      if (!sanitized) {
        return {
          ok: false,
          message:
            "Format berkas JSON tidak dikenali sebagai cadangan progres Lisan.",
        };
      }
      writeProgressSnapshot(sanitized);
      return {
        ok: true,
        message: `Progres berhasil dipulihkan (${sanitized.xp} XP · ${Object.keys(sanitized.completedNodes).length} Node selesai).`,
      };
    } catch {
      return {
        ok: false,
        message: "Berkas JSON rusak atau tidak dapat dibaca.",
      };
    }
  }, []);

  const resetProgress = useCallback(() => {
    clearProgressSnapshot();
  }, []);

  const value = useMemo<ProgressContextValue>(
    () => ({
      progress,
      hydrated,
      isSectionUnlocked,
      isUnitUnlocked,
      isUnitCompleted,
      isNodeCompleted,
      isNodeUnlocked,
      isCheckpointUnlocked,
      isCheckpointCompleted,
      hasBadge,
      getCompletedNodeCount,
      completeNode,
      completeCheckpoint,
      recordMistake,
      markWeakWordMastered,
      addBonusXp,
      deductHeart,
      refillHearts,
      toggleAudioMute,
      toggleAdminPreview,
      setActiveSectionId,
      importProgressJson,
      resetProgress,
    }),
    [
      progress,
      hydrated,
      isSectionUnlocked,
      isUnitUnlocked,
      isUnitCompleted,
      isNodeCompleted,
      isNodeUnlocked,
      isCheckpointUnlocked,
      isCheckpointCompleted,
      hasBadge,
      getCompletedNodeCount,
      completeNode,
      completeCheckpoint,
      recordMistake,
      markWeakWordMastered,
      addBonusXp,
      deductHeart,
      refillHearts,
      toggleAudioMute,
      toggleAdminPreview,
      setActiveSectionId,
      importProgressJson,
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
