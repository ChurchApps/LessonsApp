import type { FeedActionInterface, FeedVenueInterface } from "./interfaces";

export interface Supply { sections: string; materials: string; }

// One list for the whole lesson. Sections that need exactly the same things share a line.
export function supplyList(feed: FeedVenueInterface): Supply[] {
  const bySupplies = new Map<string, string[]>();
  feed.sections?.forEach(section => {
    const materials = section.materials?.trim();
    if (!materials) return;
    bySupplies.set(materials, [...(bySupplies.get(materials) || []), section.name || ""]);
  });
  return [...bySupplies].map(([materials, names]) => ({ materials, sections: [...new Set(names.filter(Boolean))].join(", ") }));
}

// Consecutive actions of one type print as a block. The feed names a role only where it changes, so that starts a new block too.
export function groupActions(actions: FeedActionInterface[] = []): { role?: string; actions: FeedActionInterface[] }[] {
  const result: { role?: string; actions: FeedActionInterface[] }[] = [];
  actions.forEach(action => {
    const last = result[result.length - 1];
    if (last && !action.role && last.actions[0].actionType === action.actionType) last.actions.push(action);
    else result.push({ role: action.role, actions: [action] });
  });
  return result;
}
