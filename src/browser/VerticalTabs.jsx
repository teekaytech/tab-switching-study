import { useEffect, useRef } from 'react';
import Favicon from './Favicon.jsx';

export const VERTICAL_WIDTH = 260;

// Vertical tab list (B): icon and title for every tab in a left sidebar,
// scrolling when tabs overflow. The readable-titles control condition.
export default function VerticalTabs({ pages, activeId, onTabClick, hover, resetKey }) {
  const listRef = useRef(null);

  // Keep the active tab in view, like a real browser: at the start of each
  // trial, and whenever a tab becomes active (e.g. a newly opened page is
  // inserted below the visible part of the list). 'nearest' does nothing when
  // the tab is already visible, so a click never makes the list jump.
  useEffect(() => {
    const el = listRef.current?.querySelector('.vtab.active');
    el?.scrollIntoView?.({ block: 'nearest' });
  }, [resetKey, activeId, pages.length]);

  return (
    <div className="vtabs" style={{ width: VERTICAL_WIDTH }} ref={listRef} data-role="vtabs">
      {pages.map((p) => (
        <div
          key={p.id}
          data-tab={p.id}
          data-role="tab"
          className={`vtab${p.id === activeId ? ' active' : ''}`}
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            const t = performance.now();
            hover?.leave();
            onTabClick(p.id, t);
          }}
          onPointerEnter={(e) => hover?.enter(p, e.currentTarget)}
          onPointerLeave={() => hover?.leave()}
        >
          <Favicon site={p.site} />
          <span className="tab-title">{p.title}</span>
        </div>
      ))}
    </div>
  );
}
