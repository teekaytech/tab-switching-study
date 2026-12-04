// Balanced 4x4 Latin square (Williams design): every technique appears once in
// each position and follows every other technique exactly once.
export const BALANCED_LATIN_4 = [
  [0, 1, 3, 2],
  [1, 2, 0, 3],
  [2, 3, 1, 0],
  [3, 0, 2, 1],
];

// Participant numbers start at 1. Rows cycle every 4 participants. Tab-count
// order (15 first or 45 first) is assigned in groups of 4 participants:
//   P1-4   all rows 15 first        P9-12  rows 1-2 15 first, rows 3-4 45 first
//   P5-8   all rows 45 first        P13-16 rows 1-2 45 first, rows 3-4 15 first
// With 12 participants each tab-count order is used by 6 people.
export function tabCountFlip(participant) {
  const p = Math.max(1, Math.floor(participant));
  const row = (p - 1) % 4;
  const group = Math.floor((p - 1) / 4) % 4;
  if (group === 0) return false;
  if (group === 1) return true;
  if (group === 2) return row >= 2;
  return row < 2;
}

export function orderFor(participant, techniques, tabCounts) {
  const p = Math.max(1, Math.floor(participant));
  const row = BALANCED_LATIN_4[(p - 1) % 4];
  const flip = tabCountFlip(p);
  const counts = flip ? tabCounts.slice().reverse() : tabCounts.slice();
  return {
    latinRow: (p - 1) % 4,
    techniqueOrder: row.map((i) => techniques[i]),
    tabCountOrder: counts,
  };
}