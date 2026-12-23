import type { Unit } from '@/lib/types';

export function groupByUnit<T extends { unit_id: string | null }>(units: Unit[], items: T[]) {
  const sorted = [...units].sort((a, b) => a.number - b.number);
  const groups = sorted
    .map((u) => ({ key: u.id, title: `Unit ${u.number}: ${u.title}`, items: items.filter((i) => i.unit_id === u.id) }))
    .filter((g) => g.items.length);
  const known = new Set(sorted.map((u) => u.id));
  const rest = items.filter((i) => !i.unit_id || !known.has(i.unit_id));
  if (rest.length) groups.push({ key: 'general', title: groups.length ? 'Other material' : 'All material', items: rest });
  return groups;
}
