import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Favicon from './Favicon.jsx';
import { highlightParts } from '../lib/match.js';

// Horizontal tab strip, used by both the baseline (A) and DilateFilter (D).
// Widths follow Chrome: tabs share the width up to a maximum, shrink as more
// open, and drop the title (icon only) when too narrow. With a filter active
// (DilateFilter), non-matching tabs collapse to slivers in place and matching
// tabs share the freed space so their titles become readable. No tab moves.

export const STRIP = {
  maxW: 240, // Chrome's standard tab width
  minW: 28, // icon only below titleMinW; scroll if even this does not fit
  titleMinW: 56,
  sliverW: 8,
  matchMaxW: 380,
};

export function tabWidths(n, avail, matchSet) {
  const plain = Math.max(STRIP.minW, Math.min(STRIP.maxW, avail / Math.max(1, n)));
  if (!matchSet || matchSet.size === 0) return () => plain;
  const m = matchSet.size;
  const u = n - m;
  const mw = Math.max(STRIP.minW, Math.min(STRIP.matchMaxW, (avail - u * STRIP.sliverW) / m));
  return (id) => (matchSet.has(id) ? mw : STRIP.sliverW);
}

export default function TabStrip({
  pages, activeId, onTabClick, hover,
  filterQuery = '', matchSet = null, highlightId = null, noMatches = false,
  right = null, rightWidth = 0,
}) {
  const wrapRef = useRef(null);
  const [avail, setAvail] = useState(1200);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const update = () => setAvail(el.clientWidth - 8);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const filtering = !!matchSet && matchSet.size > 0;
  const widthOf = tabWidths(pages.length, avail, filtering ? matchSet : null);

  // Keep the highlighted match visible if the strip overflows.
  useEffect(() => {
    if (!highlightId || !wrapRef.current) return;
    const el = wrapRef.current.querySelector(`[data-tab="${highlightId}"]`);
    el?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }, [highlightId]);

  return (
    <div className="tabbar">
      <div className="tabstrip" ref={wrapRef} style={{ marginRight: rightWidth }}>
        {pages.map((p) => {
          const w = widthOf(p.id);
          const sliver = filtering && !matchSet.has(p.id);
          const showTitle = !sliver && w >= STRIP.titleMinW;
          const cls = [
            'tab',
            p.id === activeId && 'active',
            sliver && 'sliver',
            filtering && !sliver && 'match',
            p.id === highlightId && 'highlight',
            noMatches && 'dim',
            !showTitle && !sliver && 'icononly',
          ].filter(Boolean).join(' ');
          return (
            <div
              key={p.id}
              data-tab={p.id}
              data-role="tab"
              className={cls}
              style={{ width: w }}
              onPointerDown={(e) => {
                if (e.button !== 0) return;
                const t = performance.now();
                hover?.leave();
                onTabClick(p.id, t);
              }}
              onPointerEnter={(e) => !sliver && hover?.enter(p, e.currentTarget)}
              onPointerLeave={() => hover?.leave()}
            >
              {!sliver && <Favicon site={p.site} />}
              {showTitle && (
                <span className="tab-title">
                  {filtering
                    ? highlightParts(p.title, filterQuery).map((part, i) => (part.hit ? <mark key={i}>{part.text}</mark> : <span key={i}>{part.text}</span>))
                    : p.title}
                </span>
              )}
            </div>
          );
        })}
      </div>
      {right}
    </div>
  );
}
