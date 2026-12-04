import { useEffect, useMemo, useState } from 'react';
import { CONFIG } from './config.js';
import { exportSession } from './lib/exporter.js';
import { loadSaved, logger, restoreInto, savedSessions } from './lib/logger.js';
import { makePlan } from './lib/plan.js';
import BlockRunner from './study/BlockRunner.jsx';
import Demo from './study/Demo.jsx';
import { Demographics, Preference, TechniqueIntro, TLXForm } from './study/Forms.jsx';
import Summary from './study/Summary.jsx';

function buildSteps(plan) {
  return [
    { kind: 'welcome' },
    { kind: 'demographics' },
    ...plan.sections.flatMap((s, si) => [
      { kind: 'intro', si },
      ...s.blocks.map((b, bi) => ({ kind: 'block', si, bi })),
      { kind: 'tlx', si },
    ]),
    { kind: 'preference' },
    { kind: 'done' },
  ];
}

const pad = (n) => String(n).padStart(2, '0');
const progressKey = (p) => `tabstudy-progress:P${pad(p)}`;

function Setup({ onStart, onDemo }) {
  const [p, setP] = useState('1');
  const n = Math.max(1, Math.floor(Number(p) || 0));
  const plan = useMemo(() => makePlan(n), [n]);
  const saved = loadSaved(`tabstudy:study:P${pad(n)}`);
  let savedStep = null;
  try { savedStep = Number(localStorage.getItem(progressKey(n))); } catch { /* ignore */ }
  const others = savedSessions();
  return (
    <div className="form-page">
      <h1>Tab switching study</h1>
      <p className="muted">Experimenter setup. Run full-screen in Chrome on the study laptop; keep the window size the same for everyone.</p>
      <label className="field">
        Participant number
        <input type="number" min="1" value={p} onChange={(e) => setP(e.target.value)} />
      </label>
      <div className="plan-preview">
        <div>Latin square row {plan.latinRow + 1}: {plan.techniqueOrder.map((t) => `${CONFIG.techniqueLetters[t]} ${CONFIG.techniqueNames[t]}`).join(' → ')}</div>
        <div>Tab-count order within each technique: {plan.tabCountOrder.join(' then ')}</div>
        <div>{plan.sections.reduce((s, x) => s + x.blocks.filter((b) => !b.practice).reduce((a, b) => a + b.trials.length, 0), 0)} measured trials, {plan.sections.length} practice blocks</div>
      </div>
      {saved && (
        <div className="warn">
          Saved data exists for P{pad(n)} ({saved.trials.length} trials{savedStep ? `, stopped at step ${savedStep}` : ''}).
          <div className="row">
            <button type="button" className="primary" onClick={() => onStart(n, 'resume', saved, savedStep)}>Resume</button>
            <button type="button" onClick={() => exportSession(saved)}>Download saved data</button>
            <button type="button" onClick={() => onStart(n, 'new')}>Start over (old data is kept as a backup)</button>
          </div>
        </div>
      )}
      <div className="row">
        {!saved && <button type="button" className="primary" onClick={() => onStart(n, 'new')}>Start session</button>}
        <button type="button" onClick={onDemo}>Demo / pilot mode</button>
      </div>
      {others.length > 0 && <p className="muted small">Saved in this browser: {others.join(', ')}</p>}
    </div>
  );
}

export default function App() {
  const [mode, setMode] = useState('setup'); // setup | study | demo
  const [participant, setParticipant] = useState(null);
  const [step, setStep] = useState(0);
  const plan = useMemo(() => (participant ? makePlan(participant) : null), [participant]);
  const steps = useMemo(() => (plan ? buildSteps(plan) : []), [plan]);

  // Experimenter shortcut: Ctrl+Shift+E downloads everything logged so far.
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        exportSession(logger.snapshot());
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (mode !== 'study' || !participant) return;
    try { localStorage.setItem(progressKey(participant), String(step)); } catch { /* ignore */ }
    logger.log('step', { step, kind: steps[step]?.kind });
    logger.persist();
  }, [mode, participant, step, steps]);

  const start = (n, how, saved, savedStep) => {
    if (how === 'resume' && saved) {
      restoreInto(logger, saved);
      logger.log('resume', { fromStep: savedStep });
      // A block interrupted part-way is restarted from its beginning; its
      // finished trials stay in the data, flagged by the resume event.
      setStep(Number.isFinite(savedStep) && savedStep > 0 ? savedStep : 1);
    } else {
      try {
        const key = `tabstudy:study:P${pad(n)}`;
        const old = localStorage.getItem(key);
        if (old) localStorage.setItem(`${key}:backup-${Date.now()}`, old);
      } catch { /* ignore */ }
      logger.reset({
        mode: 'study', participant: n, plan: makePlan(n),
        screen: { w: window.screen.width, h: window.screen.height, dpr: window.devicePixelRatio },
        viewport: { w: window.innerWidth, h: window.innerHeight },
      });
      setStep(0);
    }
    setParticipant(n);
    setMode('study');
  };

  if (mode === 'setup') return <Setup onStart={start} onDemo={() => setMode('demo')} />;
  if (mode === 'demo') return <Demo onExit={() => setMode('setup')} />;

  const s = steps[step];
  const next = () => setStep((x) => Math.min(x + 1, steps.length - 1));
  const meta = { participant, latinRow: plan.latinRow + 1 };

  switch (s.kind) {
    case 'welcome':
      return (
        <div className="form-page">
          <h1>Welcome</h1>
          <p>Thank you for taking part. You will use four different ways of switching between browser tabs in a simulated browser. For each, you first open a few pages yourself, then switch to tabs described to you, as quickly and accurately as you can.</p>
          <p>The session takes about 40 minutes. You can take a break between blocks, and you can stop at any time.</p>
          <div className="row">
            <button type="button" onClick={() => document.documentElement.requestFullscreen?.()}>Go full screen</button>
            <button type="button" className="primary" onClick={next}>Begin</button>
          </div>
        </div>
      );
    case 'demographics':
      return <Demographics onDone={(v) => { logger.setQuestionnaire('demographics', v); next(); }} />;
    case 'intro':
      return <TechniqueIntro technique={plan.sections[s.si].technique} index={s.si + 1} total={plan.sections.length} onDone={next} />;
    case 'block': {
      const section = plan.sections[s.si];
      const block = section.blocks[s.bi];
      const measuredNo = block.practice ? 0 : Number(block.id.slice(1));
      const name = CONFIG.participantNames[block.technique];
      return (
        <BlockRunner
          key={`${participant}-${block.id}-${step}`}
          block={block}
          meta={{ ...meta, techniqueOrder: section.order, block: measuredNo }}
          header={{
            title: block.practice ? `Practice: ${name}` : `Block ${measuredNo} of 8`,
            subtitle: `${name} · ${block.tabCount} tabs`,
            short: block.practice ? `Practice · ${name}` : `Block ${measuredNo}/8 · ${name} · ${block.tabCount} tabs`,
          }}
          onDone={next}
        />
      );
    }
    case 'tlx': {
      const tech = plan.sections[s.si].technique;
      return <TLXForm technique={tech} onDone={(v) => { logger.setQuestionnaire(`tlx_${tech}`, v); next(); }} />;
    }
    case 'preference':
      return <Preference order={plan.techniqueOrder} onDone={(v) => { logger.setQuestionnaire('preference', v); next(); }} />;
    default:
      return (
        <div className="form-page">
          <h1>All done, thank you!</h1>
          <p className="muted">Experimenter: download the data before closing this window. It is also kept in this browser's storage.</p>
          <div className="row">
            <button type="button" className="primary" onClick={() => exportSession(logger.snapshot())}>Download data (CSV + JSON)</button>
            <button type="button" onClick={() => { setMode('setup'); setParticipant(null); }}>Back to setup</button>
          </div>
          <h2>Summary for P{pad(participant)}</h2>
          <Summary trials={logger.trials} />
        </div>
      );
  }
}
