import { CONFIG } from '../config.js';

// Quick per-condition summary for the experimenter (not shown to participants
// during the study). Median time of correct, non-timed-out measured trials.
function median(xs) {
  if (!xs.length) return null;
  const s = xs.slice().sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export default function Summary({ trials, includePractice = false }) {
  const measured = trials.filter((t) => includePractice || !t.practice);
  const counts = [...new Set(measured.map((t) => t.tabCount))].sort((a, b) => a - b);
  if (!measured.length) return <p className="muted">No measured trials yet.</p>;
  return (
    <table className="summary">
      <thead>
        <tr>
          <th>Technique</th>
          {counts.map((c) => <th key={c}>{c} tabs: median s (errors, timeouts)</th>)}
        </tr>
      </thead>
      <tbody>
        {CONFIG.techniques.map((tech) => (
          <tr key={tech}>
            <td>{CONFIG.techniqueNames[tech]}</td>
            {counts.map((c) => {
              const rows = measured.filter((t) => t.technique === tech && t.tabCount === c);
              const ok = rows.filter((t) => !t.timedOut).map((t) => t.timeMs / 1000);
              const md = median(ok);
              return (
                <td key={c}>
                  {rows.length ? `${md == null ? '–' : md.toFixed(2)} (${rows.reduce((s, t) => s + t.errors, 0)}, ${rows.filter((t) => t.timedOut).length})` : '–'}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
