# Tab switching study prototype

Simulated browser and study controller for the HCI term project (course 6065):
**does search that keeps tabs in place (DilateFilter) beat search that re-ranks
them (pop-up tab search)**, and **how do both compare with the horizontal strip and
vertical tabs at 15 and 45 open tabs?**

## Run it

```bash
npm install
npm run dev        # http://localhost:5173 for development
npm run build      # production build in dist/ (use this for real sessions)
npx vite preview   # serve the build at http://localhost:4173
npm test           # unit tests: Latin square, block plans, search, tab widths
```

### Live Demo: https://tab-switching-study-6nar.vercel.app/

## The four techniques

| Letter | Code | Participants see | What it does |
|---|---|---|---|
| A | `strip` | Tab strip | Chrome-like strip. Tabs share the width (max 240 px), drop to icon-only below 56 px, min 28 px then scroll. Hover card after 400 ms. Tabs activate on mouse-down, as in Chrome. |
| B | `vertical` | Vertical tab list | 260 px left sidebar, icon + title, scrolls on overflow. |
| C | `popup` | Search list | Chrome-style tab search drop-down. Empty query lists tabs by recency; typed query lists matches by match quality then recency. ↑ ↓ Enter, or click. |
| D | `filter` | Filter in place | DilateFilter. Typing shrinks non-matching tabs to 8 px slivers in place and widens matches (up to 380 px) to show their titles. The best match is outlined; ← → move the outline, Enter switches, click works on any tab. |

Neutral names are shown to participants so nobody can tell which technique is new.

Both search techniques open the same way (fairness): the ⌕ button at the right
end of the tab bar, or **Ctrl+K** (Cmd+K on a Mac). Both match **title and URL
only**: every typed word must appear in the title or URL, case- and
accent-insensitive (`src/lib/match.js`). Chrome's own shortcut, Ctrl+Shift+A, is
not used because Chrome itself captures it. Ctrl+Tab is not available in any
condition because the real browser captures it.

## Session structure (per participant)

1. Setup screen (experimenter enters the participant number).
2. Welcome, then a short questionnaire (age group, usual browser, usual tab
   count, vertical-tab and tab-search habits, shortcut use, pointing device).
3. For each technique, in balanced Latin-square order:
   - intro screen explaining the technique;
   - a practice block (12 tabs, 4 trials);
   - two measured blocks, 15 and 45 tabs (order flips every 4 participants);
   - raw NASA-TLX (six 0-100 scales).
4. Preference ranking 1-4 and optional comments.
5. Done screen: download the data and see a per-condition summary.

Each block has two phases:

- **Browse.** The participant opens 5 pages one at a time (the study bar shows
  the page title and an *Open page* button) and stays at least 3 s on each.
  Each opened page is inserted at a random position. The other tabs
  (10 or 40) are pre-opened background tabs.
- **Find.** 7 trials. The study bar shows a cue that is an excerpt of the
  page itself: the site, the page's headline and the opening sentence of its
  text (e.g. *Switch to the Wikipedia page: Saturn, "Saturn is the sixth planet
  from the Sun..."*). Earlier versions used riddle-style descriptions ("the
  forecast for Nova Scotia's capital"); these were dropped because they made
  times depend on general knowledge (MacKenzie, ch. 5, knowledge-based tasks).
  The cue is read before **Go**, so reading time is not measured. The
  browser is blocked until the participant clicks **Go**. Time runs from the Go
  press to the moment the correct tab becomes active. Timeout 30 s.
  - 4 distinct targets (3 of their own pages, 1 background tab), then 3 of
    them come back as **revisits**, with at least 1 other trial in between
    (one target never repeats, so participants cannot predict which trials are revisits).
    First visits and revisits are analysed separately (H3).
  - No page is ever an opened page or a target in more than one block.

The plan is generated from the participant number with a seeded random number
generator (`src/lib/plan.js`), so a participant's exact layouts and targets can
be regenerated later. All numbers are in `src/config.js`.

Latin square (`src/lib/latin.js`), rows for participants 1, 2, 3, 4 (then repeat):

| Row | Order |
|---|---|
| 1 | A B D C |
| 2 | B C A D |
| 3 | C D B A |
| 4 | D A C B |

Participants 1-4 do 15 tabs first in every technique, 5-8 do 45 first, 9-12
do 15 first, so 8 participants balance the tab-count order exactly within each row; with 12, rows are covered 3 times and the 15-first order twice.

## Data

Click *Download data* at the end, or press **Ctrl+Shift+E** at any time.
Two files per participant:

- `P03_trials.csv`: one row per trial. Key columns: `technique`,
  `techniqueLetter`, `tabCount`, `block` (1-8, 0 = practice), `practice`,
  `trial`, `targetSource` (own/background), `revisit` (0/1), `targetPosition`
  (1-based slot in the strip), `timeMs`, `timedOut`, `errors` (wrong tabs
  activated before the right one), `wrongTabs`, `clicks`, `keystrokes`,
  `hoverCards`, `searchOpened`, `searchQueries`, `finalQuery`, `firstActionMs`,
  `method` (click / enter / result-click / timeout), `viewportW`, `viewportH`.
- `P03_session.json`: metadata (plan, screen size, user agent), questionnaire
  answers (demographics, `tlx_<technique>` with `rawTLX`, preference), every
  trial row, and the full event log.

Timing: every timestamp is `performance.now()` read inside the input event
handler (`pointerdown` / `keydown` / `input`), sub-millisecond resolution, never
React render time.

Safety: data is mirrored to the browser's localStorage after every trial and
questionnaire. If the browser is closed by accident, enter the same participant
number on the setup screen and choose **Resume** (an interrupted block restarts
from its beginning; the finished trials are kept) or **Download saved data**.
Starting over keeps the old data as a backup key.

## Demo / pilot mode

From the setup screen, *Demo / pilot mode*:

- **Run a demo block** with any technique and 15/30/45/60 tabs, with a live
  event log overlay (useful for the Milestone 2 video).
- **Open sandbox**: just the browser with N tabs and a technique switcher.
- Demo data can be downloaded separately and never mixes with study data.

## Page corpus

`src/data/pages.js`: 120 pages from 10 sites (Wikipedia, YouTube, Amazon,
Google Docs, Gmail, Stack Overflow, GitHub, Reddit, CBC News, The Weather
Network), 12 each, each with a title, URL, a line of page text (the cue is
built from the headline and that text) and the old riddle description, kept for
reference. Look-alikes are deliberate (sourdough on YouTube and Reddit, Saint John
vs St. John's, yoga video vs yoga mat, northern lights on Wikipedia and Reddit,
several Python questions on Stack Overflow). Favicons are coloured letter
badges, not real logos. Pages are simplified site-styled mock-ups.

**Pilot the cues** with 1-2 people before the study. The excerpt cue contains
the page's headline, so it names words that are in the tab title: this removes
the knowledge confound but makes typed search easier than with a vague cue.
Report this choice in the method section.

## Code map

```
src/config.js              all study parameters
src/data/                  sites and page corpus
src/lib/plan.js            per-participant plan (Latin square, blocks, trials)
src/lib/latin.js           balanced 4x4 Latin square
src/lib/match.js           title+URL matching shared by both search techniques
src/lib/logger.js          event log, localStorage mirror
src/lib/exporter.js        CSV/JSON export
src/browser/               simulated browser and the four techniques
src/study/                 block runner, questionnaires, demo mode
tests/                     unit tests (vitest)
scripts/e2e.mjs            headless end-to-end run (Playwright)
```

## Known limitations

- Window size changes how fast the strip shrinks: run every session on the same
  laptop at the same window size (the app records it per trial).
- No Ctrl+Tab cycling and no closing or reordering tabs.
- Pages are mock-ups; nothing can be scrolled or clicked inside them.

## Screenshots (45 tabs, 1366x768)

| Tab strip (hover card) | Vertical tabs |
|---|---|
| ![](docs/screenshots/strip-45-hover.png) | ![](docs/screenshots/vertical-45-hover.png) |
| **Pop-up search** | **DilateFilter** |
| ![](docs/screenshots/popup-45-search.png) | ![](docs/screenshots/filter-45-search.png) |

(The event log in the corner is demo mode only.)
