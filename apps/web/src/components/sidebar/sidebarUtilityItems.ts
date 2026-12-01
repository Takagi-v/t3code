import type { ClientSettings } from "@t3tools/contracts/settings";
import { useGT } from "gt-react";

const DEFAULT_ITEM_ORDER = ["pullRequests", "issues", "usage"] as const;
const UTILITY_ITEM_IDS = new Set<string>(DEFAULT_ITEM_ORDER);

type SidebarUtilityItemId = (typeof DEFAULT_ITEM_ORDER)[number];
type StoredItems = ClientSettings["sidebarUtilityItems"];
type SidebarUtilityItem = { readonly id: SidebarUtilityItemId; readonly visible: boolean };

function isSidebarUtilityItemId(id: string): id is SidebarUtilityItemId {
  return UTILITY_ITEM_IDS.has(id);
}

export function resolveSidebarUtilityItems(saved: StoredItems): SidebarUtilityItem[] {
  const visibilityById = new Map(saved.map(({ id, visible }) => [id, visible]));
  const order = new Set([...visibilityById.keys(), ...DEFAULT_ITEM_ORDER]);
  return [...order]
    .filter(isSidebarUtilityItemId)
    .map((id) => ({ id, visible: visibilityById.get(id) ?? true }));
}

export function isDefaultSidebarUtilityItems(items: readonly SidebarUtilityItem[]): boolean {
  return items.every((item, index) => item.visible && item.id === DEFAULT_ITEM_ORDER[index]);
}

export function storeSidebarUtilityItems(
  saved: StoredItems,
  items: readonly SidebarUtilityItem[],
): StoredItems {
  const unknown = saved.filter(({ id }) => !isSidebarUtilityItemId(id));
  return isDefaultSidebarUtilityItems(items) ? unknown : [...items, ...unknown];
}

export function useSidebarUtilityLabels(): Record<SidebarUtilityItemId, string> {
  const gt = useGT();
  return {
    pullRequests: gt("Pull requests"),
    issues: gt("Issues", { $context: "sidebar link to the list of issues" }),
    usage: gt("Usage"),
  };
}
