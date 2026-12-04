import { useEffect, useMemo, useState } from 'react';
import BrowserWindow from '../browser/BrowserWindow.jsx';
import { CONFIG } from '../config.js';
import { PAGES } from '../data/pages.js';
import { exportSession } from '../lib/exporter.js';
import { logger } from '../lib/logger.js';
import { makeDemoBlock } from '../lib/plan.js';
import { mulberry32, shuffle } from '../lib/rng.js';
import BlockRunner from './BlockRunner.jsx';
import Summary from './Summary.jsx';

// Demo mode for the Milestone 2 video and for piloting: run any single block,
// or play with any technique freely, with an optional live event log.

function EventLog() {
  const [evs, setEvs] = useState([]);
  useEffect(() => logger.subscribe((ev) => setEvs((s) => [...s.slice(-11), ev])), []);
  return (
    <div className="eventlog">
      <div className="eventlog-head">Event log (performance.now, ms)</div>
      {evs.map((e, i) => (
        <div key={i} className="ev">
          <span className="ev-t">{e.t.toFixed(1)}</span> <span className="ev-type">{e.type}</span>{' '}
          <span className="ev-data">{['tab', 'q', 'method', 'how', 'role', 'timeMs', 'errors'].filter((k) => e[k] !== undefined && e[k] !== null).map((k) => `${k}=${e[k]}`).join(' ')}</span>
        </div>
      ))}
    </div>
  );
}

function Sandbox({ technique, tabCount, onTechnique, onExit }) {
  const tabs = useMemo(() => shuffle(PAGES.map((p) => p.id), mulberry32(tabCount * 31)).slice(0, tabCount), [tabCount]);
  const [activeId, setActiveId] = useState(tabs[0]);
  const [recency, setRecency] = useState({});
  useEffect(() => { setActiveId(tabs[0]); }, [tabs]);
  return (
    <div className="runner">
      <div className="studybar">
        <div className="bar-info">Sandbox · {tabCount} tabs</div>
        <div className="bar-center">
          {CONFIG.techniques.map((t) => (
            <button key={t} type="button" className={`seg${t === technique ? ' on' : ''}`} onClick={() => onTechnique(t)}>
              {CONFIG.techniqueNames[t]}
            </button>
          ))}
          <button type="button" onClick={onExit}>Exit</button>
        </div>
      </div>
      <BrowserWindow
        technique={technique}
        tabs={tabs}
        activeId={activeId}
        recency={recency}
        onActivate={(id, method, t) => {
          setActiveId(id);
          setRecency((r) => ({ ...r, [id]: t }));
          logger.log('activate', { tab: id, method }, t);
        }}
        onEvent={(type, data, t) => logger.log(type, data, t)}
      />
    </div>
  );
}

export default function Demo({ onExit }) {
  const [technique, setTechnique] = useState('filter');
  const [tabCount, setTabCount] = useState(45);
  const [mode, setMode] = useState('menu'); // menu | block | sandbox
  const [showLog, setShowLog] = useState(true);
  const [seed, setSeed] = useState(1);
  const [, force] = useState(0);
  const block = useMemo(() => makeDemoBlock(technique, tabCount, seed), [technique, tabCount, seed]);

  useEffect(() => { logger.reset({ mode: 'demo', participant: 0 }); }, []);

  let body;
  if (mode === 'block') {
    body = (
      <BlockRunner
        key={`${technique}-${tabCount}-${seed}`}
        block={block}
        meta={{ participant: 'demo', latinRow: '', techniqueOrder: '', block: 0 }}
        header={{
          title: `Demo block: ${CONFIG.techniqueNames[technique]}`,
          subtitle: `${tabCount} tabs`,
          short: `Demo · ${CONFIG.techniqueNames[technique]} · ${tabCount} tabs`,
        }}
        onDone={() => { setMode('menu'); setSeed((s) => s + 1); }}
      />
    );
  } else if (mode === 'sandbox') {
    body = <Sandbox technique={technique} tabCount={tabCount} onTechnique={setTechnique} onExit={() => setMode('menu')} />;
  } else {
    body = (
      <div className="form-page">
        <h1>Demo and pilot mode</h1>
        <p className="muted">Nothing here counts as study data. Use it to try the techniques, record the Milestone 2 video, or pilot a block.</p>
        <fieldset className="choice">
          <legend>Technique</legend>
          {CONFIG.techniques.map((t) => (
            <label key={t}><input type="radio" checked={technique === t} onChange={() => setTechnique(t)} /> {CONFIG.techniqueLetters[t]}. {CONFIG.techniqueNames[t]}</label>
          ))}
        </fieldset>
        <fieldset className="choice">
          <legend>Tabs</legend>
          {[15, 30, 45, 60].map((n) => (
            <label key={n}><input type="radio" checked={tabCount === n} onChange={() => setTabCount(n)} /> {n}</label>
          ))}
        </fieldset>
        <label className="check"><input type="checkbox" checked={showLog} onChange={(e) => setShowLog(e.target.checked)} /> Show live event log</label>
        <div className="row">
          <button type="button" className="primary" onClick={() => setMode('block')}>Run a demo block</button>
          <button type="button" onClick={() => setMode('sandbox')}>Open sandbox</button>
          <button type="button" onClick={() => { exportSession(logger.snapshot()); force((x) => x + 1); }}>Download demo data</button>
          <button type="button" onClick={onExit}>Back</button>
        </div>
        <h2>Demo results so far</h2>
        <Summary trials={logger.trials} includePractice />
      </div>
    );
  }
  return (
    <>
      {body}
      {showLog && mode !== 'menu' && <EventLog />}
    </>
  );
}
