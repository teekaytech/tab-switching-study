import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CONFIG } from '../config.js';
import { PAGE_BY_ID } from '../data/pages.js';
import { isMatch, matchScore } from '../lib/match.js';
import HoverCard from './HoverCard.jsx';
import PageView from './PageView.jsx';
import PopupSearch from './PopupSearch.jsx';
import TabStrip from './TabStrip.jsx';
import VerticalTabs from './VerticalTabs.jsx';
import { useHoverCard } from './useHoverCard.js';

// The simulated browser. `technique` is one of strip | vertical | popup | filter.
// The parent owns the tab list and the active tab; this component reports
// activations through onActivate(id, method, t) and every other interaction
// through onEvent(type, data, t). All t values are performance.now() read in
// the handler.

function bestMatch(pages, query) {
  let best = null;
  let bestScore = -1;
  for (const p of pages) {
    const s = matchScore(p, query);
    if (s > bestScore) { best = p.id; bestScore = s; } // ties keep the leftmost
  }
  return bestScore >= 0 ? best : null;
}

export default function BrowserWindow({
  technique, tabs, activeId, recency, onActivate, onEvent,
  locked = false, lockMessage = null, resetKey = 0,
}) {
  const rootRef = useRef(null);
  const pages = useMemo(() => tabs.map((id) => PAGE_BY_ID[id]), [tabs]);
  const [popupOpen, setPopupOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightId, setHighlightId] = useState(null);
  const filterInputRef = useRef(null);
  const hasSearch = technique === 'popup' || technique === 'filter';

  const emit = useCallback((type, data, t) => onEvent?.(type, data, t), [onEvent]);
  const hover = useHoverCard(
    rootRef,
    useCallback((id, t) => emit('hover_card', { tab: id }, t), [emit]),
    technique === 'vertical' ? 'right' : 'below',
  );

  const closeSearch = useCallback(() => {
    setPopupOpen(false);
    setFilterOpen(false);
    setQuery('');
    setHighlightId(null);
  }, []);

  // New trial or new technique: start from a clean, closed search.
  useEffect(() => { closeSearch(); hover.leave(); }, [resetKey, technique]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (locked) { closeSearch(); hover.leave(); } }, [locked]); // eslint-disable-line react-hooks/exhaustive-deps

  const activate = useCallback((id, method, t) => {
    emit('activate_request', { tab: id, method, query }, t);
    closeSearch();
    onActivate(id, method, t);
  }, [emit, onActivate, closeSearch, query]);

  const openSearch = useCallback((how, t) => {
    if (locked || !hasSearch) return;
    if (technique === 'popup') {
      if (popupOpen) return;
      setPopupOpen(true);
    } else {
      // Already open (e.g. Ctrl+K pressed twice): just refocus.
      if (filterOpen) filterInputRef.current?.focus();
      setFilterOpen(true);
    }
    emit('search_open', { how }, t);
  }, [locked, hasSearch, technique, popupOpen, filterOpen, emit]);

  // Global keys: the search shortcut, plus keystroke logging.
  useEffect(() => {
    const onKey = (e) => {
      const t = performance.now();
      if (locked) return;
      emit('key', { key: e.key.length === 1 ? 'char' : e.key, ctrl: e.ctrlKey || e.metaKey }, t);
      const sc = CONFIG.searchShortcut;
      if (hasSearch && e.key.toLowerCase() === sc.key && (e.ctrlKey || e.metaKey) === sc.ctrlOrMeta) {
        e.preventDefault();
        openSearch('shortcut', t);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [locked, hasSearch, openSearch, emit]);

  // Close the pop-up on a click anywhere else, as Chrome does.
  const onRootPointerDown = (e) => {
    const t = performance.now();
    const role = e.target.closest?.('[data-role]')?.dataset.role ?? 'other';
    emit('pointer_down', { role, x: Math.round(e.clientX), y: Math.round(e.clientY) }, t);
    // Anything inside the pop-up (its input or a result row) counts as inside:
    // closing here would unmount the result before its own pointerdown runs,
    // so a click on a result would close the list without switching tabs.
    const insidePopup = !!e.target.closest?.('[data-role="popup"]');
    if (popupOpen && !insidePopup && role !== 'search-button') {
      setPopupOpen(false);
      emit('search_close', { how: 'click-outside' }, t);
    }
  };

  // DilateFilter state
  const filtering = technique === 'filter' && filterOpen && query.trim() !== '';
  const matchSet = useMemo(
    () => (filtering ? new Set(pages.filter((p) => isMatch(p, query)).map((p) => p.id)) : null),
    [filtering, pages, query],
  );
  const noMatches = filtering && matchSet.size === 0;

  const onFilterKey = (e) => {
    const t = performance.now();
    if (e.key === 'Enter') {
      e.preventDefault();
      if (highlightId) activate(highlightId, 'enter', t);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeSearch();
      emit('search_close', { how: 'escape' }, t);
    } else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && matchSet?.size) {
      e.preventDefault();
      const order = pages.filter((p) => matchSet.has(p.id)).map((p) => p.id);
      const i = Math.max(0, order.indexOf(highlightId));
      const next = order[(i + (e.key === 'ArrowRight' ? 1 : -1) + order.length) % order.length];
      setHighlightId(next);
      emit('highlight', { tab: next }, t);
    }
  };

  const searchButton = (
    <button
      type="button"
      className="search-btn"
      data-role="search-button"
      title={`Search tabs (${CONFIG.searchShortcut.label})`}
      onPointerDown={(e) => {
        const t = performance.now();
        e.preventDefault();
        if (technique === 'popup' && popupOpen) {
          setPopupOpen(false);
          emit('search_close', { how: 'button' }, t);
        } else openSearch('button', t);
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <circle cx="10.5" cy="10.5" r="6.5" />
        <line x1="15.5" y1="15.5" x2="21" y2="21" />
      </svg>
    </button>
  );

  let right = null;
  let rightWidth = 0;
  if (technique === 'popup') { right = <div className="tabbar-right">{searchButton}</div>; rightWidth = 44; }
  if (technique === 'filter') {
    rightWidth = filterOpen ? 236 : 44;
    right = (
      <div className="tabbar-right">
        {filterOpen ? (
          <div className={`filterbox${noMatches ? ' nomatch' : ''}`} data-role="filterbox">
            <span className="search-icon">⌕</span>
            <input
              ref={filterInputRef}
              autoFocus // focus on commit, so the first typed letter is never lost
              value={query}
              placeholder="Filter tabs"
              spellCheck={false}
              onChange={(e) => {
                const t = performance.now();
                const q = e.target.value;
                setQuery(q);
                const best = q.trim() ? bestMatch(pages, q) : null;
                setHighlightId(best);
                emit('query', { q, matches: q.trim() ? pages.filter((p) => isMatch(p, q)).length : null, best }, t);
              }}
              onKeyDown={onFilterKey}
              onBlur={() => { if (!query) setFilterOpen(false); }}
            />
            {filtering && <span className="filter-count">{matchSet.size}</span>}
          </div>
        ) : searchButton}
      </div>
    );
  }

  const active = PAGE_BY_ID[activeId];

  return (
    <div className={`browser tech-${technique}`} ref={rootRef} onPointerDownCapture={onRootPointerDown}>
      {technique !== 'vertical' && (
        <TabStrip
          pages={pages}
          activeId={activeId}
          onTabClick={(id, t) => activate(id, 'click', t)}
          hover={hover}
          filterQuery={query}
          matchSet={matchSet}
          highlightId={filtering ? highlightId : null}
          noMatches={noMatches}
          right={right}
          rightWidth={rightWidth}
        />
      )}
      <div className="toolbar">
        <span className="nav-btn" aria-hidden="true">←</span>
        <span className="nav-btn" aria-hidden="true">→</span>
        <span className="nav-btn" aria-hidden="true">↻</span>
        <div className="omnibox" data-role="omnibox"><span className="lock">🔒</span>{active?.url ?? ''}</div>
      </div>
      <div className="content">
        {technique === 'vertical' && (
          <VerticalTabs
            pages={pages}
            activeId={activeId}
            onTabClick={(id, t) => activate(id, 'click', t)}
            hover={hover}
            resetKey={resetKey}
          />
        )}
        <PageView page={active} />
      </div>
      {technique === 'popup' && popupOpen && (
        <PopupSearch
          pages={pages}
          recency={recency}
          activeId={activeId}
          onChoose={(id, method, t) => activate(id, method, t)}
          onClose={(how, t) => { setPopupOpen(false); emit('search_close', { how }, t); }}
          onQuery={(q, t) => emit('query', { q, matches: q.trim() ? pages.filter((p) => isMatch(p, q)).length : null }, t)}
          onSelect={(id, t) => emit('highlight', { tab: id }, t)}
        />
      )}
      <HoverCard card={hover.card} />
      {locked && <div className="lock-overlay" data-role="lock">{lockMessage}</div>}
    </div>
  );
}
