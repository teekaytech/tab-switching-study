// Sites used by the simulated browser. Favicons are drawn as coloured letter
// badges (see browser/Favicon.jsx), so every page from one site shares an icon,
// just like real tabs.
export const SITES = {
  wiki: {
    name: 'Wikipedia', domain: 'en.wikipedia.org', path: '/wiki/',
    color: '#3a3a3a', bg: '#ffffff', letter: 'W', shape: 'circle',
    title: (t) => `${t} - Wikipedia`,
  },
  youtube: {
    name: 'YouTube', domain: 'www.youtube.com', path: '/watch?v=',
    color: '#e62117', bg: '#ffffff', letter: '▶', shape: 'rounded',
    title: (t) => `${t} - YouTube`,
  },
  amazon: {
    name: 'Amazon.ca', domain: 'www.amazon.ca', path: '/dp/',
    color: '#ff9900', bg: '#ffffff', letter: 'a', shape: 'rounded',
    title: (t) => `Amazon.ca: ${t}`,
  },
  docs: {
    name: 'Google Docs', domain: 'docs.google.com', path: '/document/d/',
    color: '#4285f4', bg: '#f8f9fa', letter: '≡', shape: 'square',
    title: (t) => `${t} - Google Docs`,
  },
  gmail: {
    name: 'Gmail', domain: 'mail.google.com', path: '/mail/u/0/#inbox/',
    color: '#d93025', bg: '#ffffff', letter: 'M', shape: 'square',
    title: (t) => `${t} - participant@unb.ca - Gmail`,
  },
  so: {
    name: 'Stack Overflow', domain: 'stackoverflow.com', path: '/questions/',
    color: '#f48024', bg: '#ffffff', letter: 'S', shape: 'square',
    title: (t) => `${t} - Stack Overflow`,
  },
  github: {
    name: 'GitHub', domain: 'github.com', path: '/',
    color: '#24292f', bg: '#ffffff', letter: 'G', shape: 'circle',
    title: (t) => `GitHub - ${t}`,
  },
  reddit: {
    name: 'Reddit', domain: 'www.reddit.com', path: '/r/',
    color: '#ff4500', bg: '#ffffff', letter: 'r', shape: 'circle',
    title: (t) => t,
  },
  news: {
    name: 'CBC News', domain: 'www.cbc.ca', path: '/news/',
    color: '#c8102e', bg: '#ffffff', letter: 'C', shape: 'circle',
    title: (t) => `${t} | CBC News`,
  },
  weather: {
    name: 'The Weather Network', domain: 'www.theweathernetwork.com', path: '/en/city/ca/',
    color: '#1565c0', bg: '#eef4fb', letter: '☁', shape: 'rounded',
    title: (t) => `${t} - 7 Day Forecast - The Weather Network`,
  },
};
