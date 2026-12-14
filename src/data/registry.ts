import { UnitContent, UnitNodeDefinition } from "@/types/curriculum";
import unit01Raw from "@/data/unit-01-content.json";

/**
 * Modular Unit Registry.
 * To add Units 2–56 later, simply add `unit-XX-content.json` in `src/data/`
 * and register it in `UNIT_CONTENT_REGISTRY` below — zero UI code changes required.
 */
const UNIT_CONTENT_REGISTRY: Record<string, UnitContent> = {
  u01: unit01Raw as unknown as UnitContent,
};

export function getUnitContent(unitId: string): UnitContent | null {
  return UNIT_CONTENT_REGISTRY[unitId] ?? null;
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
