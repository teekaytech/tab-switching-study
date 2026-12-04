export const TRIAL_COLUMNS = [
  'participant', 'latinRow', 'technique', 'techniqueLetter', 'techniqueOrder',
  'tabCount', 'block', 'blockId', 'practice', 'trial', 'targetId', 'targetSite',
  'targetSource', 'revisit', 'targetPosition', 'tabsTotal', 'timeMs', 'timedOut',
  'errors', 'wrongTabs', 'clicks', 'keystrokes', 'hoverCards', 'searchOpened',
  'searchQueries', 'finalQuery', 'firstActionMs', 'method', 'activeResetTo',
  'viewportW', 'viewportH', 'startedAt',
];

function cell(v) {
  if (v === undefined || v === null) return '';
  const s = Array.isArray(v) ? v.join('|') : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCSV(rows, columns = TRIAL_COLUMNS) {
  return [columns.join(','), ...rows.map((r) => columns.map((c) => cell(r[c])).join(','))].join('\n');
}

export function download(filename, text, type = 'text/plain') {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportSession(snapshot) {
  const p = `P${String(snapshot.meta.participant ?? 'x').padStart(2, '0')}`;
  const prefix = snapshot.meta.mode === 'demo' ? `demo_${p}` : p;
  download(`${prefix}_trials.csv`, toCSV(snapshot.trials), 'text/csv');
  download(`${prefix}_session.json`, JSON.stringify(snapshot, null, 1), 'application/json');
}
