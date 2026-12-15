import {
  CheckpointExamContent,
  UnitContent,
  UnitNodeDefinition,
  WeakWordSeed,
} from "@/types/curriculum";
import unit01Raw from "@/data/unit-01.json";
import unit02Raw from "@/data/unit-02.json";
import unit03Raw from "@/data/unit-03.json";
import unit04Raw from "@/data/unit-04.json";
import unit05Raw from "@/data/unit-05.json";
import unit06Raw from "@/data/unit-06.json";
import unit07Raw from "@/data/unit-07.json";
import unit08Raw from "@/data/unit-08.json";
import unit09Raw from "@/data/unit-09.json";
import unit10Raw from "@/data/unit-10.json";
import unit11Raw from "@/data/unit-11.json";
import unit12Raw from "@/data/unit-12.json";
import unit13Raw from "@/data/unit-13.json";
import unit14Raw from "@/data/unit-14.json";
import unit15Raw from "@/data/unit-15.json";
import unit16Raw from "@/data/unit-16.json";
import unit17Raw from "@/data/unit-17.json";
import unit18Raw from "@/data/unit-18.json";
import unit19Raw from "@/data/unit-19.json";
import unit20Raw from "@/data/unit-20.json";
import unit21Raw from "@/data/unit-21.json";
import unit22Raw from "@/data/unit-22.json";
import unit23Raw from "@/data/unit-23.json";
import unit24Raw from "@/data/unit-24.json";
import unit25Raw from "@/data/unit-25.json";
import unit26Raw from "@/data/unit-26.json";
import unit27Raw from "@/data/unit-27.json";
import unit28Raw from "@/data/unit-28.json";
import unit29Raw from "@/data/unit-29.json";
import unit30Raw from "@/data/unit-30.json";
import unit31Raw from "@/data/unit-31.json";
import unit32Raw from "@/data/unit-32.json";
import unit33Raw from "@/data/unit-33.json";
import unit34Raw from "@/data/unit-34.json";
import unit35Raw from "@/data/unit-35.json";
import unit36Raw from "@/data/unit-36.json";
import unit37Raw from "@/data/unit-37.json";
import unit38Raw from "@/data/unit-38.json";
import unit39Raw from "@/data/unit-39.json";
import unit40Raw from "@/data/unit-40.json";
import unit41Raw from "@/data/unit-41.json";
import unit42Raw from "@/data/unit-42.json";
import checkpoint01Raw from "@/data/checkpoint-01.json";
import checkpoint02Raw from "@/data/checkpoint-02.json";
import checkpoint03Raw from "@/data/checkpoint-03.json";
import checkpoint04Raw from "@/data/checkpoint-04.json";
import checkpoint05Raw from "@/data/checkpoint-05.json";
import checkpoint06Raw from "@/data/checkpoint-06.json";

export interface GlossaryEntry {
  id: string;
  unitId: string;
  sectionId: number;
  unitNumber: number;
  unitTitle: string;
  arabic: string;
  transliteration: string;
  indonesian: string;
  note: string;
}

/**
 * Modular Unit & Checkpoint Content Loader.
 * Section 1 (A1): unit-01.json .. unit-14.json + cp01, cp02
 * Section 2 (A2): unit-15.json .. unit-28.json + cp03, cp04
 * Section 3 (B1): unit-29.json .. unit-42.json + cp05, cp06 (Tuntas Penuh 14 Unit)
 * Adding Units 43–56 requires only adding `unit-XX.json` and registering it here.
 */
const UNIT_CONTENT_REGISTRY: Record<string, UnitContent> = {
  u01: unit01Raw as unknown as UnitContent,
  u02: unit02Raw as unknown as UnitContent,
  u03: unit03Raw as unknown as UnitContent,
  u04: unit04Raw as unknown as UnitContent,
  u05: unit05Raw as unknown as UnitContent,
  u06: unit06Raw as unknown as UnitContent,
  u07: unit07Raw as unknown as UnitContent,
  u08: unit08Raw as unknown as UnitContent,
  u09: unit09Raw as unknown as UnitContent,
  u10: unit10Raw as unknown as UnitContent,
  u11: unit11Raw as unknown as UnitContent,
  u12: unit12Raw as unknown as UnitContent,
  u13: unit13Raw as unknown as UnitContent,
  u14: unit14Raw as unknown as UnitContent,
  u15: unit15Raw as unknown as UnitContent,
  u16: unit16Raw as unknown as UnitContent,
  u17: unit17Raw as unknown as UnitContent,
  u18: unit18Raw as unknown as UnitContent,
  u19: unit19Raw as unknown as UnitContent,
  u20: unit20Raw as unknown as UnitContent,
  u21: unit21Raw as unknown as UnitContent,
  u22: unit22Raw as unknown as UnitContent,
  u23: unit23Raw as unknown as UnitContent,
  u24: unit24Raw as unknown as UnitContent,
  u25: unit25Raw as unknown as UnitContent,
  u26: unit26Raw as unknown as UnitContent,
  u27: unit27Raw as unknown as UnitContent,
  u28: unit28Raw as unknown as UnitContent,
  u29: unit29Raw as unknown as UnitContent,
  u30: unit30Raw as unknown as UnitContent,
  u31: unit31Raw as unknown as UnitContent,
  u32: unit32Raw as unknown as UnitContent,
  u33: unit33Raw as unknown as UnitContent,
  u34: unit34Raw as unknown as UnitContent,
  u35: unit35Raw as unknown as UnitContent,
  u36: unit36Raw as unknown as UnitContent,
  u37: unit37Raw as unknown as UnitContent,
  u38: unit38Raw as unknown as UnitContent,
  u39: unit39Raw as unknown as UnitContent,
  u40: unit40Raw as unknown as UnitContent,
  u41: unit41Raw as unknown as UnitContent,
  u42: unit42Raw as unknown as UnitContent,
};

const CHECKPOINT_REGISTRY: Record<string, CheckpointExamContent> = {
  cp01: checkpoint01Raw as unknown as CheckpointExamContent,
  cp02: checkpoint02Raw as unknown as CheckpointExamContent,
  cp03: checkpoint03Raw as unknown as CheckpointExamContent,
  cp04: checkpoint04Raw as unknown as CheckpointExamContent,
  cp05: checkpoint05Raw as unknown as CheckpointExamContent,
  cp06: checkpoint06Raw as unknown as CheckpointExamContent,
};

export function getUnitContent(unitId: string): UnitContent | null {
  return UNIT_CONTENT_REGISTRY[unitId] ?? null;
}

export function getCheckpointContent(
  checkpointId: string
): CheckpointExamContent | null {
  return CHECKPOINT_REGISTRY[checkpointId] ?? null;
}

export function getUnitNode(
  unitId: string,
  nodeId: string
): { unit: UnitContent; node: UnitNodeDefinition } | null {
  const unit = getUnitContent(unitId);
  if (!unit) return null;
  const node = unit.nodes.find((n) => n.id === nodeId);
  if (!node) return null;
  return { unit, node };
}

export function getAllRegisteredUnitIds(): string[] {
  return Object.keys(UNIT_CONTENT_REGISTRY);
}

export function getAllRegisteredUnits(): UnitContent[] {
  return Object.values(UNIT_CONTENT_REGISTRY).sort(
    (a, b) => a.unitNumber - b.unitNumber
  );
}

export function getRegisteredUnitsBySection(sectionId?: number): UnitContent[] {
  const all = getAllRegisteredUnits();
  if (!sectionId) return all;
  return all.filter((u) => u.sectionId === sectionId);
}

export function getAllUnitNodeParams(): Array<{
  unitId: string;
  nodeId: string;
}> {
  const params: Array<{ unitId: string; nodeId: string }> = [];
  for (const unit of getAllRegisteredUnits()) {
    for (const node of unit.nodes) {
      params.push({ unitId: unit.unitId, nodeId: node.id });
    }
  }
  return params;
}

/**
 * Collects curated spiral-review WeakWordSeed items across registered units
 * (optionally filtered by unitId and/or sectionId) so Muraja'ah always has rich cross-unit drills.
 */
export function getUnitWeakWordSeeds(
  unitId?: string,
  sectionId?: number
): WeakWordSeed[] {
  const seen = new Set<string>();
  const seeds: WeakWordSeed[] = [];

  const targetUnits = unitId
    ? [getUnitContent(unitId)].filter((u): u is UnitContent => Boolean(u))
    : getRegisteredUnitsBySection(sectionId);

  for (const unit of targetUnits) {
    for (const node of unit.nodes) {
      for (const step of node.steps) {
        if ("weakWordRef" in step && step.weakWordRef) {
          if (!seen.has(step.weakWordRef.id)) {
            seen.add(step.weakWordRef.id);
            seeds.push(step.weakWordRef);
          }
        }
      }
    }
  }

  return seeds;
}

/**
 * Collects all guidebook phrases across registered units (Units 1–28)
 * optionally filtered by unitId and/or sectionId for live search in Muraja'ah.
 */
export function getAllGlossaryEntries(
  unitId?: string,
  sectionId?: number
): GlossaryEntry[] {
  const entries: GlossaryEntry[] = [];
  const seenArabic = new Set<string>();

  const targetUnits = unitId
    ? [getUnitContent(unitId)].filter((u): u is UnitContent => Boolean(u))
    : getRegisteredUnitsBySection(sectionId);

  for (const unit of targetUnits) {
    unit.guidebook.phrases.forEach((phrase, idx) => {
      const key = `${unit.unitId}:${phrase.arabic}`;
      if (!seenArabic.has(key)) {
        seenArabic.add(key);
        entries.push({
          id: `${unit.unitId}-gb-${idx}`,
          unitId: unit.unitId,
          sectionId: unit.sectionId,
          unitNumber: unit.unitNumber,
          unitTitle: unit.indonesianTitle,
          arabic: phrase.arabic,
          transliteration: phrase.transliteration,
          indonesian: phrase.indonesian,
          note: phrase.usage,
        });
      }
    });
  }

  return entries;
}
