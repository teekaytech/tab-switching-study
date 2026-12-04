import { describe, expect, it } from 'vitest';
import { CONFIG } from '../src/config.js';
import { PAGES } from '../src/data/pages.js';
import { BALANCED_LATIN_4, orderFor } from '../src/lib/latin.js';
import { makePlan } from '../src/lib/plan.js';
import { isMatch } from '../src/lib/match.js';
import { rankTabs } from '../src/browser/PopupSearch.jsx';
import { tabWidths, STRIP } from '../src/browser/TabStrip.jsx';

describe('Latin square', () => {
  it('is balanced: each technique once per position, each ordered pair once', () => {
    for (let pos = 0; pos < 4; pos++) {
      expect(new Set(BALANCED_LATIN_4.map((r) => r[pos])).size).toBe(4);
    }
    const pairs = new Set();
    BALANCED_LATIN_4.forEach((r) => { for (let i = 0; i < 3; i++) pairs.add(`${r[i]}${r[i + 1]}`); });
    expect(pairs.size).toBe(12);
  });
  it('assigns tab-count order in groups of 4', () => {
    const order = (p) => orderFor(p, CONFIG.techniques, [15, 45]).tabCountOrder;
    expect(order(1)).toEqual([15, 45]);
    expect(order(5)).toEqual([45, 15]);
    expect(order(9)).toEqual([15, 45]);
    expect(order(11)).toEqual([45, 15]);
    expect(orderFor(5, CONFIG.techniques, [15, 45]).latinRow).toBe(0);
  });

  it('balances tab-count order 6/6 at N = 12 and per row at N = 8 and 16', () => {
    const first45 = (ps) => ps.filter((p) => orderFor(p, CONFIG.techniques, [15, 45]).tabCountOrder[0] === 45);
    const range = (n) => Array.from({ length: n }, (_, i) => i + 1);
    expect(first45(range(12))).toHaveLength(6);
    for (const n of [8, 16]) {
      for (let r = 0; r < 4; r++) {
        const rowPs = range(n).filter((p) => (p - 1) % 4 === r);
        expect(first45(rowPs)).toHaveLength(rowPs.length / 2);
      }
    }
  });
});

describe('page corpus', () => {
  it('has unique ids, titles and urls', () => {
    expect(new Set(PAGES.map((p) => p.id)).size).toBe(PAGES.length);
    expect(new Set(PAGES.map((p) => p.title)).size).toBe(PAGES.length);
    expect(new Set(PAGES.map((p) => p.url)).size).toBe(PAGES.length);
  });
});

describe('participant plan', () => {
  for (let p = 1; p <= 24; p++) {
    it(`P${p}: blocks are well formed`, () => {
      const plan = makePlan(p);
      expect(plan).toEqual(makePlan(p)); // deterministic
      const usedOwnOrTarget = new Set();
      const measured = [];
      for (const s of plan.sections) {
        expect(s.blocks).toHaveLength(3);
        for (const b of s.blocks) {
          const own = b.ownInserts.map((x) => x.pageId);
          const all = [...b.background, ...own];
          expect(all).toHaveLength(b.tabCount);
          expect(new Set(all).size).toBe(b.tabCount); // no duplicate tabs
          const targets = new Set(b.trials.map((t) => t.targetId));
          for (const id of [...own, ...new Set(b.trials.filter((t) => t.source === 'background').map((t) => t.targetId))]) {
            expect(usedOwnOrTarget.has(id)).toBe(false); // never reused across blocks
            usedOwnOrTarget.add(id);
          }
          targets.forEach((id) => expect(all).toContain(id));
          // revisit spacing
          b.trials.forEach((t, i) => {
            if (!t.revisit) return;
            const first = b.trials.findIndex((x) => x.targetId === t.targetId && !x.revisit);
            expect(first).toBeGreaterThanOrEqual(0);
            expect(i - first - 1).toBeGreaterThanOrEqual(b.practice ? 1 : CONFIG.minRevisitGap);
          });
          // no target twice in a row
          b.trials.forEach((t, i) => { if (i) expect(t.targetId).not.toBe(b.trials[i - 1].targetId); });
          if (!b.practice) measured.push(b);
        }
      }
      expect(measured).toHaveLength(8);
      const cond = new Set(measured.map((b) => `${b.technique}-${b.tabCount}`));
      expect(cond.size).toBe(8);
      measured.forEach((b) => {
        expect(b.trials).toHaveLength(CONFIG.targetsOwn + CONFIG.targetsBackground + CONFIG.revisits);
        expect(b.trials.filter((t) => t.revisit)).toHaveLength(CONFIG.revisits);
      });
    });
  }
});

describe('search', () => {
  const pages = PAGES.slice(0, 24);
  it('matches all query words in title or url', () => {
    const kili = PAGES.find((p) => p.stem === 'Mount Kilimanjaro');
    expect(isMatch(kili, 'kili wiki')).toBe(true);
    expect(isMatch(kili, 'kili youtube')).toBe(false);
    expect(isMatch(PAGES.find((p) => p.stem === 'Montréal, QC'), 'montreal')).toBe(true);
  });
  it('pop-up lists all tabs by recency when the query is empty', () => {
    const rec = { [pages[5].id]: 100, [pages[2].id]: 50 };
    const r = rankTabs(pages, '', rec);
    expect(r[0].id).toBe(pages[5].id);
    expect(r[1].id).toBe(pages[2].id);
    expect(r).toHaveLength(pages.length);
  });
});

describe('strip widths', () => {
  it('shrinks to icons at 45 tabs on a laptop-width window', () => {
    const w = tabWidths(45, 1300, null)('x');
    expect(w).toBeLessThan(STRIP.titleMinW);
    expect(tabWidths(15, 1300, null)('x')).toBeGreaterThanOrEqual(STRIP.titleMinW);
  });
  it('DilateFilter widens matches and slivers the rest without exceeding the bar', () => {
    const ids = Array.from({ length: 45 }, (_, i) => `t${i}`);
    const m = new Set(['t3', 't20', 't40']);
    const f = tabWidths(45, 1300, m);
    expect(f('t3')).toBeCloseTo((1300 - 42 * STRIP.sliverW) / 3);
    expect(f('t3')).toBeGreaterThan(300); // wide enough for most full titles
    expect(f('t4')).toBe(STRIP.sliverW);
    expect(ids.reduce((s, id) => s + f(id), 0)).toBeLessThanOrEqual(1300);
  });
});

describe('cues are page excerpts', () => {
  it('every page has a unique headline and a short first-sentence excerpt', () => {
    const heads = new Set();
    for (const p of PAGES) {
      expect(p.headline.length).toBeGreaterThan(0);
      expect(heads.has(p.headline)).toBe(false);
      heads.add(p.headline);
      expect(p.excerpt.length).toBeGreaterThan(10);
      expect(p.excerpt.length).toBeLessThanOrEqual(111);
      expect(p.detail.startsWith(p.excerpt.replace(/…$/, ''))).toBe(true);
    }
  });
  it('typing the headline finds the page with title+URL search', () => {
    for (const p of PAGES) expect(isMatch(p, p.headline)).toBe(true);
  });
});
