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
import checkpoint01Raw from "@/data/checkpoint-01.json";

/**
 * Modular Unit & Checkpoint Content Loader.
 * Each unit lives in its own JSON file (`unit-01.json` .. `unit-07.json`).
 * Adding Units 8–56 requires only adding `unit-XX.json` and registering it here.
 */
const UNIT_CONTENT_REGISTRY: Record<string, UnitContent> = {
  u01: unit01Raw as unknown as UnitContent,
  u02: unit02Raw as unknown as UnitContent,
  u03: unit03Raw as unknown as UnitContent,
  u04: unit04Raw as unknown as UnitContent,
  u05: unit05Raw as unknown as UnitContent,
  u06: unit06Raw as unknown as UnitContent,
  u07: unit07Raw as unknown as UnitContent,
};

const CHECKPOINT_REGISTRY: Record<string, CheckpointExamContent> = {
  cp01: checkpoint01Raw as unknown as CheckpointExamContent,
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
  return Object.values(UNIT_CONTENT_REGISTRY);
}

export function getAllUnitNodeParams(): Array<{
  unitId: string;
  nodeId: string;
}> {
  const params: Array<{ unitId: string; nodeId: string }> = [];
  for (const unit of Object.values(UNIT_CONTENT_REGISTRY)) {
    for (const node of unit.nodes) {
      params.push({ unitId: unit.unitId, nodeId: node.id });
    }
  }
  return params;
}

/**
 * Collects curated spiral-review WeakWordSeed items across registered units
 * (optionally filtered by unitId) so Muraja'ah always has rich cross-unit drills.
 */
export function getUnitWeakWordSeeds(unitId?: string): WeakWordSeed[] {
  const seen = new Set<string>();
  const seeds: WeakWordSeed[] = [];

  const targetUnits = unitId
    ? [getUnitContent(unitId)].filter((u): u is UnitContent => Boolean(u))
    : getAllRegisteredUnits();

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
