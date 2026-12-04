import { CONFIG } from '../config.js';
import { PAGES } from '../data/pages.js';
import { mulberry32, shuffle } from './rng.js';
import { orderFor } from './latin.js';

// Builds a participant's whole session from their number: technique order,
// tab-count order, and for every block the background tabs, the pages the
// participant opens, where each opened page is inserted, and the trial list.
// The same number always gives the same plan, so a session can be re-created.

export function makeTrials(own, bgTargets, spec, rand) {
  const distinct = [
    ...own.slice(0, spec.targetsOwn).map((id) => ({ targetId: id, source: 'own' })),
    ...bgTargets.map((id) => ({ targetId: id, source: 'background' })),
  ];
  const gap = spec.minRevisitGap ?? CONFIG.minRevisitGap;
  // Rejection sampling: shuffle, pick the revisited targets, and insert each
  // revisit at a random point at least `gap` trials after its first visit.
  // Retry until every revisit fits. Seeded, so still deterministic.
  for (let attempt = 0; attempt < 500; attempt++) {
    const seq = shuffle(distinct, rand).map((t) => ({ ...t, revisit: false }));
    const revisitOf = shuffle(distinct, rand).slice(0, spec.revisits);
    let ok = true;
    for (const r of revisitOf) {
      const first = seq.findIndex((t) => t.targetId === r.targetId && !t.revisit);
      const lo = first + gap + 1;
      const hi = seq.length; // insertion index, inclusive
      if (lo > hi) { ok = false; break; }
      const at = lo + Math.floor(rand() * (hi - lo + 1));
      seq.splice(at, 0, { ...r, revisit: true });
    }
    const noRepeats = seq.every((t, i) => i === 0 || t.targetId !== seq[i - 1].targetId);
    if (ok && noRepeats) return seq;
  }
  throw new Error('Could not place revisits; lower CONFIG.revisits or CONFIG.minRevisitGap');
}

function makeBlock({ id, technique, tabCount, practice, spec, takeUnique, rand }) {
  const own = takeUnique(spec.ownPages);
  const bgTargets = takeUnique(spec.targetsBackground);
  const reserved = new Set([...own, ...bgTargets]);
  const nFill = tabCount - spec.ownPages - bgTargets.length;
  const fillers = shuffle(PAGES.filter((p) => !reserved.has(p.id)), rand)
    .slice(0, nFill)
    .map((p) => p.id);
  const background = shuffle([...fillers, ...bgTargets], rand);

  // Each opened page is inserted at a random position in the strip, as if it
  // were opened from different tabs over time.
  let len = background.length;
  const ownInserts = own.map((pageId) => {
    const position = Math.floor(rand() * (len + 1));
    len += 1;
    return { pageId, position };
  });

  return {
    id, technique, tabCount, practice,
    background, ownInserts,
    trials: makeTrials(own, bgTargets, spec, rand),
  };
}

export function makePlan(participant) {
  const p = Math.max(1, Math.floor(Number(participant) || 1));
  const rand = mulberry32(0x7ab5 + p * 7919);
  const { latinRow, techniqueOrder, tabCountOrder } = orderFor(p, CONFIG.techniques, CONFIG.tabCounts);

  // Pages used as an opened page or a target are never reused as one in a
  // later block, so no target is ever searched for twice across blocks.
  const pool = shuffle(PAGES.map((x) => x.id), rand);
  let cursor = 0;
  const takeUnique = (n) => {
    if (cursor + n > pool.length) throw new Error('Page corpus too small for this plan');
    const out = pool.slice(cursor, cursor + n);
    cursor += n;
    return out;
  };

  const measuredSpec = {
    ownPages: CONFIG.ownPages,
    targetsOwn: CONFIG.targetsOwn,
    targetsBackground: CONFIG.targetsBackground,
    revisits: CONFIG.revisits,
  };

  let blockNo = 0;
  const sections = techniqueOrder.map((technique, ti) => {
    const blocks = [
      makeBlock({
        id: `T${ti + 1}-practice`, technique, tabCount: CONFIG.practice.tabCount, practice: true,
        spec: { ...CONFIG.practice, minRevisitGap: 1 }, takeUnique, rand,
      }),
      ...tabCountOrder.map((tabCount) => {
        blockNo += 1;
        return makeBlock({
          id: `B${blockNo}`, technique, tabCount, practice: false,
          spec: measuredSpec, takeUnique, rand,
        });
      }),
    ];
    return { technique, order: ti + 1, blocks };
  });

  return { participant: p, latinRow, techniqueOrder, tabCountOrder, sections };
}

// A single block for demo / free-play mode.
export function makeDemoBlock(technique, tabCount, seed = Date.now()) {
  const rand = mulberry32(seed >>> 0);
  const pool = shuffle(PAGES.map((x) => x.id), rand);
  let cursor = 0;
  const takeUnique = (n) => {
    const out = pool.slice(cursor, cursor + n);
    cursor += n;
    return out;
  };
  const spec = tabCount <= 15
    ? { ownPages: 4, targetsOwn: 3, targetsBackground: 1, revisits: 2 }
    : { ownPages: CONFIG.ownPages, targetsOwn: CONFIG.targetsOwn, targetsBackground: CONFIG.targetsBackground, revisits: CONFIG.revisits };
  return makeBlock({ id: 'demo', technique, tabCount, practice: true, spec, takeUnique, rand });
}
