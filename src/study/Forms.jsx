import { useState } from 'react';
import { CONFIG } from '../config.js';

function Choice({ label, name, options, value, onChange }) {
  return (
    <fieldset className="choice">
      <legend>{label}</legend>
      {options.map((o) => (
        <label key={o}>
          <input type="radio" name={name} checked={value === o} onChange={() => onChange(o)} /> {o}
        </label>
      ))}
    </fieldset>
  );
}

export function Demographics({ onDone }) {
  const [v, setV] = useState({});
  const set = (k) => (x) => setV((s) => ({ ...s, [k]: x }));
  const fields = [
    ['age', 'Age group', ['18-24', '25-34', '35-44', '45+', 'Prefer not to say']],
    ['browser', 'Which browser do you use most?', ['Chrome', 'Edge', 'Firefox', 'Safari', 'Other']],
    ['tabs', 'How many tabs do you usually have open?', ['1-5', '6-15', '16-30', '31-60', 'More than 60']],
    ['vertical', 'Do you use vertical tabs?', ['Never', 'Sometimes', 'Always']],
    ['tabSearch', 'Do you use tab search (e.g. Ctrl+Shift+A, the ⌄ / search button)?', ['Never', 'Sometimes', 'Often']],
    ['shortcuts', 'How often do you use keyboard shortcuts while browsing?', ['Rarely', 'Sometimes', 'Often']],
    ['pointer', 'What do you usually point with on a laptop?', ['Trackpad', 'Mouse', 'Both']],
  ];
  const complete = fields.every(([k]) => v[k]);
  return (
    <div className="form-page">
      <h1>About you</h1>
      <p className="muted">These answers help explain differences between people. Nothing here identifies you.</p>
      {fields.map(([k, label, opts]) => (
        <Choice key={k} name={k} label={label} options={opts} value={v[k]} onChange={set(k)} />
      ))}
      <button type="button" className="primary" disabled={!complete} onClick={() => onDone(v)}>Continue</button>
    </div>
  );
}

const TLX = [
  ['mental', 'Mental demand', 'How mentally demanding was the task?', 'Very low', 'Very high'],
  ['physical', 'Physical demand', 'How physically demanding was the task?', 'Very low', 'Very high'],
  ['temporal', 'Temporal demand', 'How hurried or rushed was the pace of the task?', 'Very low', 'Very high'],
  ['performance', 'Performance', 'How successful were you in accomplishing what you were asked to do?', 'Perfect', 'Failure'],
  ['effort', 'Effort', 'How hard did you have to work to accomplish your level of performance?', 'Very low', 'Very high'],
  ['frustration', 'Frustration', 'How insecure, discouraged, irritated, stressed, and annoyed were you?', 'Very low', 'Very high'],
];

// Raw NASA-TLX (Hart & Staveland 1988): six 0-100 scales in steps of 5, no
// pairwise weighting.
export function TLXForm({ technique, onDone }) {
  const [v, setV] = useState({});
  const complete = TLX.every(([k]) => v[k] !== undefined);
  return (
    <div className="form-page">
      <h1>How was “{CONFIG.participantNames[technique]}”?</h1>
      <p className="muted">Think only about the technique you just used. Click on each scale.</p>
      {TLX.map(([k, name, q, lo, hi]) => (
        <div className="tlx" key={k}>
          <div className="tlx-name">{name}</div>
          <div className="tlx-q">{q}</div>
          <div className="tlx-scale">
            {Array.from({ length: 21 }, (_, i) => i * 5).map((x) => (
              <button
                type="button"
                key={x}
                className={`tick${v[k] === x ? ' on' : ''}${v[k] !== undefined && x <= v[k] ? ' fill' : ''}`}
                onClick={() => setV((s) => ({ ...s, [k]: x }))}
                aria-label={`${name} ${x}`}
              />
            ))}
          </div>
          <div className="tlx-ends"><span>{lo}</span><span>{hi}</span></div>
        </div>
      ))}
      <button
        type="button"
        className="primary"
        disabled={!complete}
        onClick={() => {
          const raw = TLX.reduce((s, [k]) => s + v[k], 0) / TLX.length;
          onDone({ ...v, rawTLX: Math.round(raw * 10) / 10 });
        }}
      >
        Continue
      </button>
    </div>
  );
}

export function Preference({ order, onDone }) {
  const [rank, setRank] = useState({});
  const [comments, setComments] = useState('');
  const used = new Set(Object.values(rank));
  const complete = order.every((t) => rank[t]);
  return (
    <div className="form-page">
      <h1>Which did you prefer?</h1>
      <p className="muted">Rank the four techniques from 1 (liked most) to 4 (liked least). Each rank can be used once.</p>
      <table className="rank">
        <tbody>
          {order.map((t) => (
            <tr key={t}>
              <td>{CONFIG.participantNames[t]}</td>
              {[1, 2, 3, 4].map((r) => (
                <td key={r}>
                  <button
                    type="button"
                    className={`rank-btn${rank[t] === r ? ' on' : ''}`}
                    disabled={used.has(r) && rank[t] !== r}
                    onClick={() => setRank((s) => ({ ...s, [t]: s[t] === r ? undefined : r }))}
                  >
                    {r}
                  </button>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <label className="comments">
        Anything else you want to tell us about the techniques? (optional)
        <textarea rows={4} value={comments} onChange={(e) => setComments(e.target.value)} />
      </label>
      <button type="button" className="primary" disabled={!complete} onClick={() => onDone({ rank, comments })}>Finish</button>
    </div>
  );
}

const HOW = {
  strip: 'Tabs sit in one row across the top, like Chrome. With many tabs they shrink to icons; hover over a tab to see its full title. Click a tab to switch to it.',
  vertical: 'Tabs are listed down the left side with their full titles. Scroll the list if needed and click a tab to switch to it.',
  popup: `Tabs sit in a row across the top. To search, click the search button (⌕) at the right end of the tab bar or press ${CONFIG.searchShortcut.label}. Type part of the page's title or address; a list of matching tabs appears. Click a result, or use ↑ ↓ and Enter. You can also click tabs directly.`,
  filter: `Tabs sit in a row across the top. To search, click the search button (⌕) at the right end of the tab bar or press ${CONFIG.searchShortcut.label}. As you type, tabs that do not match shrink to thin slivers and matching tabs widen to show their full titles, without moving. Press Enter for the outlined tab, use ← → to move the outline, or click any tab.`,
};

export function TechniqueIntro({ technique, index, total, onDone }) {
  return (
    <div className="form-page intro">
      <p className="muted">Technique {index} of {total}</p>
      <h1>{CONFIG.participantNames[technique]}</h1>
      <p className="howto">{HOW[technique]}</p>
      <p>You will first do a short practice block, then two measured blocks.</p>
      <button type="button" className="primary" onClick={onDone}>Start practice</button>
    </div>
  );
}

export const TECHNIQUE_HOWTO = HOW;
