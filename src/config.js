// All study parameters in one place. Change these, not the code.
export const CONFIG = {
  techniques: ['strip', 'vertical', 'popup', 'filter'],
  techniqueNames: {
    strip: 'Horizontal tab strip',
    vertical: 'Vertical tabs',
    popup: 'Pop-up tab search',
    filter: 'DilateFilter',
  },
  // Names shown to participants. Neutral on purpose, so nobody can tell which
  // technique is the new one (avoids demand effects).
  participantNames: {
    strip: 'Tab strip',
    vertical: 'Vertical tab list',
    popup: 'Search list',
    filter: 'Filter in place',
  },
  // Letters used in the Latin square and in the data files.
  techniqueLetters: { strip: 'A', vertical: 'B', popup: 'C', filter: 'D' },
  tabCounts: [15, 45],

  // Per measured block: 5 pages opened, 7 trials (4 first visits + 3 revisits).
  // Revisits are what H3 (DilateFilter beats pop-up search on revisits) is tested on.
  ownPages: 5, // pages the participant opens in the browsing phase
  targetsOwn: 3, // distinct targets drawn from own pages
  targetsBackground: 1, // distinct targets drawn from pre-opened background tabs
  revisits: 3, // how many of the distinct targets come back a second time
  minRevisitGap: 1, // at least this many other trials between a first visit and its revisit

  // Practice block (one per technique, before its measured blocks)
  practice: { tabCount: 12, ownPages: 3, targetsOwn: 2, targetsBackground: 1, revisits: 1 },

  trialTimeoutMs: 30000,
  browseMinDwellMs: 3000, // participant must stay on each opened page at least this long
  feedbackMs: 600, // pause showing "correct" before the next cue

  hoverCardDelayMs: 400, // horizontal strip hover card, as in Chrome

  // Search invocation is the same for both search techniques (fairness):
  // the search button at the right end of the tab bar, or this shortcut.
  searchShortcut: { key: 'k', ctrlOrMeta: true, label: 'Ctrl+K' },
};
