import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import BrowserWindow from '../browser/BrowserWindow.jsx';
import { CONFIG } from '../config.js';
import { PAGE_BY_ID } from '../data/pages.js';
import { SITES } from '../data/sites.js';
import { logger } from '../lib/logger.js';

// Runs one block: an intro screen, the browsing phase (participant opens and
// skims their own pages; the rest of the tabs are pre-opened background tabs),
// then the finding phase (one cue per trial, timed from the Go click to the
// moment the correct tab becomes active).

function initialRecency(background) {
  // Background tabs get a plausible but arbitrary "last used" order.
  const n = background.length;
  const r = {};
  background.forEach((id, i) => { r[id] = -1e6 - ((i * 17) % Math.max(1, n)) * 1000; });
  return r;
}

export default function BlockRunner({ block, header, meta, onDone }) {
  const [phase, setPhase] = useState('intro'); // intro | browse | find | done
  const [tabs, setTabs] = useState(block.background);
  const [activeId, setActiveId] = useState(block.background[0]);
  const [recency, setRecency] = useState(() => initialRecency(block.background));
  const [browseIdx, setBrowseIdx] = useState(0);
  const [opened, setOpened] = useState(false);
  const [dwellOk, setDwellOk] = useState(false);
  const [trialIdx, setTrialIdx] = useState(0);
  const [trialState, setTrialState] = useState('cue'); // cue | running | feedback
  const [resetKey, setResetKey] = useState(0);
  const [feedback, setFeedback] = useState(null);

  const run = useRef(null); // live stats for the running trial
  const tabsRef = useRef(tabs);
  tabsRef.current = tabs;
  const activeRef = useRef(activeId);
  activeRef.current = activeId;

  const trial = block.trials[trialIdx];
  const ownTotal = block.ownInserts.length;
  const blockCtx = useMemo(() => ({
    blockId: block.id, technique: block.technique, tabCount: block.tabCount, practice: block.practice,
  }), [block]);

  useEffect(() => {
    logger.setContext({ ...blockCtx, phase: 'intro' });
    logger.log('block_shown');
  }, [blockCtx]);

  // Count interactions made during a running trial.
  useEffect(() => logger.subscribe((ev) => {
    const r = run.current;
    if (!r || r.done) return;
    if (ev.type === 'pointer_down') r.clicks += 1;
    if (ev.type === 'key') r.keystrokes += 1;
    if (ev.type === 'hover_card') r.hoverCards += 1;
    if (ev.type === 'search_open') r.searchOpened += 1;
    if (ev.type === 'query') { r.finalQuery = ev.q; }
    if (ev.type === 'search_close' || ev.type === 'activate_request') {
      if (r.finalQuery) r.queries.push(r.finalQuery);
    }
    if ((ev.type === 'pointer_down' || ev.type === 'key' || ev.type === 'hover_card') && r.firstAction == null) {
      r.firstAction = ev.t - r.t0;
    }
  }), []);

  const startBrowse = () => {
    setPhase('browse');
    logger.setContext({ ...blockCtx, phase: 'browse' });
    logger.log('browse_start');
  };

  const openOwnPage = () => {
    const t = performance.now();
    const { pageId, position } = block.ownInserts[browseIdx];
    setTabs((prev) => {
      const next = prev.slice();
      next.splice(Math.min(position, next.length), 0, pageId);
      return next;
    });
    setActiveId(pageId);
    setRecency((r) => ({ ...r, [pageId]: t }));
    setOpened(true);
    setDwellOk(false);
    setTimeout(() => setDwellOk(true), CONFIG.browseMinDwellMs);
    logger.log('open_page', { tab: pageId, position, index: browseIdx + 1 }, t);
  };

  const nextBrowse = () => {
    const t = performance.now();
    logger.log('browse_next', { index: browseIdx + 1 }, t);
    setOpened(false);
    if (browseIdx + 1 < ownTotal) setBrowseIdx(browseIdx + 1);
    else {
      setPhase('find');
      setTrialIdx(0);
      setTrialState('cue');
      logger.setContext({ ...blockCtx, phase: 'find' });
      logger.log('find_start');
    }
  };

  const finish = useCallback((t, method, timedOut) => {
    const r = run.current;
    if (!r || r.done) return;
    r.done = true;
    clearTimeout(r.timer);
    if (r.finalQuery && r.queries[r.queries.length - 1] !== r.finalQuery) r.queries.push(r.finalQuery);
    const row = {
      ...meta,
      technique: block.technique,
      techniqueLetter: CONFIG.techniqueLetters[block.technique],
      tabCount: block.tabCount,
      blockId: block.id,
      practice: block.practice ? 1 : 0,
      trial: r.index + 1,
      targetId: r.target,
      targetSite: PAGE_BY_ID[r.target].site,
      targetSource: r.source,
      revisit: r.revisit ? 1 : 0,
      targetPosition: r.position + 1,
      tabsTotal: r.tabsTotal,
      timeMs: Math.round((t - r.t0) * 10) / 10,
      timedOut: timedOut ? 1 : 0,
      errors: r.wrong.length,
      wrongTabs: r.wrong,
      clicks: r.clicks,
      keystrokes: r.keystrokes,
      hoverCards: r.hoverCards,
      searchOpened: r.searchOpened,
      searchQueries: r.queries,
      finalQuery: r.finalQuery,
      firstActionMs: r.firstAction == null ? '' : Math.round(r.firstAction * 10) / 10,
      method: timedOut ? 'timeout' : method,
      activeResetTo: r.activeResetTo,
      viewportW: window.innerWidth,
      viewportH: window.innerHeight,
      startedAt: r.startedAt,
    };
    logger.log(timedOut ? 'trial_timeout' : 'trial_end', { trial: r.index + 1, timeMs: row.timeMs, errors: row.errors }, t);
    logger.addTrial(row);
    setFeedback(timedOut ? 'timeout' : 'correct');
    setTrialState('feedback');
    setTimeout(() => {
      setFeedback(null);
      run.current = null;
      if (r.index + 1 < block.trials.length) {
        setTrialIdx(r.index + 1);
        setTrialState('cue');
      } else {
        setPhase('done');
        logger.setContext({ ...blockCtx, phase: 'done' });
        logger.log('block_end');
      }
    }, timedOut ? 1500 : CONFIG.feedbackMs);
  }, [block, blockCtx, meta]);

  const go = (e) => {
    const t0 = performance.now();
    e.preventDefault();
    let activeResetTo = '';
    // The target must not already be the active tab.
    if (activeRef.current === trial.targetId) {
      const alt = tabsRef.current.find((id) => id !== trial.targetId);
      activeResetTo = alt;
      setActiveId(alt);
    }
    const position = tabsRef.current.indexOf(trial.targetId);
    logger.setContext({ ...blockCtx, phase: 'find', trial: trialIdx + 1, target: trial.targetId });
    run.current = {
      index: trialIdx, target: trial.targetId, source: trial.source, revisit: trial.revisit,
      position, tabsTotal: tabsRef.current.length, t0, startedAt: new Date().toISOString(),
      clicks: 0, keystrokes: 0, hoverCards: 0, searchOpened: 0, queries: [], finalQuery: '',
      firstAction: null, wrong: [], activeResetTo, done: false,
    };
    run.current.timer = setTimeout(() => finish(performance.now(), null, true), CONFIG.trialTimeoutMs);
    setResetKey((k) => k + 1);
    setTrialState('running');
    logger.log('trial_start', { position: position + 1, source: trial.source, revisit: trial.revisit, activeResetTo }, t0);
  };

  const onActivate = useCallback((id, method, t) => {
    setActiveId(id);
    setRecency((r) => ({ ...r, [id]: t }));
    logger.log('activate', { tab: id, method }, t);
    const r = run.current;
    if (r && !r.done) {
      if (id === r.target) finish(t, method, false);
      else r.wrong.push(id);
    }
  }, [finish]);

  const onEvent = useCallback((type, data, t) => { logger.log(type, data, t); }, []);

  useEffect(() => () => clearTimeout(run.current?.timer), []);

  // ----- study bar content -----
  let bar;
  let locked = false;
  let lockMessage = null;
  if (phase === 'intro') {
    locked = true;
    bar = <div className="bar-center"><span className="bar-text">Ready for the next block?</span></div>;
    lockMessage = (
      <div className="lock-card">
        <h2>{header.title}</h2>
        <p>{header.subtitle}</p>
        <ol>
          <li><strong>Browse:</strong> open {ownTotal} pages one at a time and skim each one. The other {block.tabCount - ownTotal} tabs are already open.</li>
          <li><strong>Find:</strong> you will then see {block.trials.length} short descriptions. For each, click <em>Go</em>, then switch to the tab that matches as quickly and accurately as you can.</li>
        </ol>
        <button type="button" className="primary" onClick={startBrowse}>Start</button>
      </div>
    );
  } else if (phase === 'browse') {
    const page = PAGE_BY_ID[block.ownInserts[browseIdx].pageId];
    bar = (
      <div className="bar-center">
        <span className="bar-step">Browse {browseIdx + 1} / {ownTotal}</span>
        {!opened ? (
          <>
            <span className="bar-text">Open: <strong>{page.title}</strong></span>
            <button type="button" className="primary" onClick={openOwnPage}>Open page</button>
          </>
        ) : (
          <>
            <span className="bar-text">Skim the page, then continue.</span>
            <button type="button" className="primary" disabled={!dwellOk} onClick={nextBrowse}>
              {browseIdx + 1 < ownTotal ? 'Next page' : 'Done browsing'}
            </button>
          </>
        )}
      </div>
    );
  } else if (phase === 'find') {
    const tp = trial ? PAGE_BY_ID[trial.targetId] : null;
    if (trialState === 'cue') {
      locked = true;
      lockMessage = <div className="lock-hint">Read the description above, then click <strong>Go</strong>.</div>;
    }
    bar = (
      <div className="bar-find">
        <div className="bar-cue">
          <span className="bar-step">Find {trialIdx + 1} / {block.trials.length}</span>
          {tp && (
            <span className="cue" data-page={tp.id}>
              <span className="cue-lead">Switch to the {SITES[tp.site].name} page:</span>{' '}
              <span className="cue-headline">{tp.headline}</span>
              <span className="cue-excerpt">“{tp.excerpt}”</span>
            </span>
          )}
        </div>
        <div className="bar-go">
          {trialState === 'cue' && <button type="button" className="go" onPointerDown={go}>Go</button>}
          {trialState === 'running' && <span className="running">Find the tab…</span>}
          {feedback === 'correct' && <span className="ok">✓ Correct</span>}
          {feedback === 'timeout' && <span className="bad">Time is up, moving on</span>}
        </div>
      </div>
    );
  } else {
    locked = true;
    bar = <div className="bar-center"><span className="bar-text">Block complete</span></div>;
    lockMessage = (
      <div className="lock-card">
        <h2>Block complete</h2>
        <p>Take a short break if you like.</p>
        <button type="button" className="primary" onClick={() => onDone()}>Continue</button>
      </div>
    );
  }

  return (
    <div className="runner">
      <div className="studybar">
        <div className="bar-info">{header.short}</div>
        {bar}
      </div>
      <BrowserWindow
        technique={block.technique}
        tabs={tabs}
        activeId={activeId}
        recency={recency}
        onActivate={onActivate}
        onEvent={onEvent}
        locked={locked}
        lockMessage={lockMessage}
        resetKey={resetKey}
      />
    </div>
  );
}
