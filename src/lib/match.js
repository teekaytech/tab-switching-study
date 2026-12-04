// Matching shared by both search techniques: title and URL only.
// A tab matches when every word of the query appears in its title or URL
// (case- and accent-insensitive). The score is only used to order the pop-up
// list and to choose DilateFilter's default highlighted match.

export function norm(s) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

export function tokens(query) {
  return norm(query).split(/\s+/).filter(Boolean);
}

export function matchScore(page, query) {
  const toks = tokens(query);
  if (toks.length === 0) return 0;
  const title = norm(page.title);
  const url = norm(page.url);
  let score = 0;
  for (const t of toks) {
    const ti = title.indexOf(t);
    const ui = url.indexOf(t);
    if (ti < 0 && ui < 0) return -1;
    if (ti === 0) score += 6;
    else if (ti > 0 && /[^a-z0-9]/.test(title[ti - 1])) score += 4; // start of a word
    else if (ti > 0) score += 2;
    else score += 1; // URL only
  }
  return score;
}

export function isMatch(page, query) {
  return matchScore(page, query) >= 0;
}

// Highlight matched query words inside a title: returns [{text, hit}] parts.
export function highlightParts(text, query) {
  const toks = tokens(query);
  if (!toks.length) return [{ text, hit: false }];
  const n = norm(text);
  const marks = new Array(text.length).fill(false);
  for (const t of toks) {
    let i = n.indexOf(t);
    while (i >= 0) {
      for (let k = i; k < i + t.length; k++) marks[k] = true;
      i = n.indexOf(t, i + t.length);
    }
  }
  const parts = [];
  for (let i = 0; i < text.length; i++) {
    const last = parts[parts.length - 1];
    if (last && last.hit === marks[i]) last.text += text[i];
    else parts.push({ text: text[i], hit: marks[i] });
  }
  return parts;
}
