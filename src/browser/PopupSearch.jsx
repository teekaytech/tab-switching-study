import { useEffect, useMemo, useRef, useState } from 'react';
import Favicon from './Favicon.jsx';
import { highlightParts, matchScore } from '../lib/match.js';

// Pop-up tab search (C), modelled on Chrome's tab search: a drop-down with a
// search box and a ranked list. Empty query lists all tabs, most recently used
// first; a query lists matching tabs by match quality, then recency. Up/Down
// move the selection, Enter or click switches. The list is a re-ranked view,
// so tabs do not keep their strip position here.
export function rankTabs(pages, query, recency) {
  const rec = (p) => recency[p.id] ?? -Infinity;
  if (!query.trim()) return pages.slice().sort((a, b) => rec(b) - rec(a));
  return pages
    .map((p) => ({ p, s: matchScore(p, query) }))
    .filter((x) => x.s >= 0)
    .sort((a, b) => b.s - a.s || rec(b.p) - rec(a.p))
    .map((x) => x.p);
}

export default function PopupSearch({ pages, recency, activeId, onChoose, onClose, onQuery, onSelect }) {
  const [query, setQuery] = useState('');
  const [sel, setSel] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const results = useMemo(() => rankTabs(pages, query, recency), [pages, query, recency]);

  useEffect(() => {
    listRef.current?.querySelector('.sr.selected')?.scrollIntoView?.({ block: 'nearest' });
  }, [sel]);

  const onKeyDown = (e) => {
    const t = performance.now();
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const n = Math.max(1, results.length);
      const next = (sel + (e.key === 'ArrowDown' ? 1 : -1) + n) % n;
      setSel(next);
      onSelect?.(results[next]?.id, t);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[sel]) onChoose(results[sel].id, 'enter', t);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose('escape', t);
    }
  };

  return (
    <div className="popup" data-role="popup" onPointerDown={(e) => e.stopPropagation()}>
      <div className="popup-input">
        <span className="search-icon">⌕</span>
        <input
          ref={inputRef}
          autoFocus
          value={query}
          placeholder="Search tabs"
          spellCheck={false}
          onChange={(e) => {
            const t = performance.now();
            setQuery(e.target.value);
            setSel(0);
            onQuery?.(e.target.value, t);
          }}
          onKeyDown={onKeyDown}
        />
      </div>
      <div className="popup-section">{query.trim() ? `${results.length} matching tab${results.length === 1 ? '' : 's'}` : 'Open tabs'}</div>
      <div className="popup-list" ref={listRef}>
        {results.map((p, i) => (
          <div
            key={p.id}
            data-role="result"
            data-tab={p.id}
            className={`sr${i === sel ? ' selected' : ''}${p.id === activeId ? ' current' : ''}`}
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              const t = performance.now();
              onChoose(p.id, 'result-click', t);
            }}
            onPointerEnter={() => setSel(i)}
          >
            <Favicon site={p.site} />
            <div className="sr-text">
              <div className="sr-title">
                {highlightParts(p.title, query).map((part, k) => (part.hit ? <mark key={k}>{part.text}</mark> : <span key={k}>{part.text}</span>))}
              </div>
              <div className="sr-url">{p.url.split('/')[0]}</div>
            </div>
          </div>
        ))}
        {results.length === 0 && <div className="sr-empty">No tabs found</div>}
      </div>
    </div>
  );
}
