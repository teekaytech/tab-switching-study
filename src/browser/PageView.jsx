import { SITES } from '../data/sites.js';

// A simplified, site-styled rendering of a page. Only the look matters: the
// task is finding the tab, not reading the page.
function Lines({ n, widths = [96, 88, 92, 70] }) {
  return (
    <div className="lines">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="line" style={{ width: `${widths[i % widths.length]}%` }} />
      ))}
    </div>
  );
}

function Body({ page }) {
  switch (page.site) {
    case 'youtube':
      return (
        <div className="pv-youtube">
          <div className="pv-video"><span>▶</span></div>
          <h1>{page.stem}</h1>
          <p className="pv-meta">1.2M views · 2 years ago</p>
          <p>{page.detail}</p>
          <Lines n={3} />
        </div>
      );
    case 'amazon':
      return (
        <div className="pv-amazon">
          <div className="pv-product-img" />
          <div>
            <h1>{page.stem}</h1>
            <p className="pv-stars">★★★★☆</p>
            <p className="pv-price">$ {(20 + (page.id.charCodeAt(page.id.length - 1) % 9) * 11).toFixed(2)}</p>
            <p>{page.detail}</p>
            <button type="button" className="pv-buy" tabIndex={-1}>Add to Cart</button>
          </div>
        </div>
      );
    case 'gmail':
      return (
        <div className="pv-gmail">
          <h1>{page.stem}</h1>
          <p className="pv-meta">to me · Oct 30, 2026, 9:14 AM</p>
          <p>{page.detail}</p>
          <Lines n={2} />
        </div>
      );
    case 'weather':
      return (
        <div className="pv-weather">
          <h1>{page.stem}</h1>
          <div className="pv-temp">{page.detail.match(/-?\d+°C/)?.[0] ?? '5°C'}</div>
          <p>{page.detail}</p>
          <div className="pv-days">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <div key={d}>{d}</div>)}
          </div>
        </div>
      );
    case 'docs':
      return (
        <div className="pv-docs">
          <div className="pv-sheet">
            <h1>{page.stem}</h1>
            <p>{page.detail}</p>
            <Lines n={8} />
          </div>
        </div>
      );
    case 'so':
      return (
        <div className="pv-so">
          <h1>{page.stem}</h1>
          <p className="pv-meta">Asked 9 years ago · Viewed 2.1m times</p>
          <Lines n={3} />
          <div className="pv-answer"><strong>✓ Accepted answer</strong><p>{page.detail}</p></div>
        </div>
      );
    case 'github':
      return (
        <div className="pv-github">
          <h1>{page.headline}</h1>
          <p className="pv-meta">{page.stem.split(':').slice(1).join(':').trim()}</p>
          <div className="pv-files"><Lines n={6} widths={[30, 40, 25, 35]} /></div>
          <p>{page.detail}</p>
        </div>
      );
    default:
      return (
        <div className={`pv-${page.site}`}>
          <h1>{page.headline}</h1>
          {page.site === 'reddit' && <p className="pv-meta">{page.stem.split(' : ')[1]} · posted by u/anon</p>}
          {page.site === 'news' && <p className="pv-meta">CBC News · Posted: Oct 31, 2026</p>}
          <p className="pv-lead">{page.detail}</p>
          <Lines n={6} />
        </div>
      );
  }
}

export default function PageView({ page }) {
  if (!page) return <div className="page empty" />;
  const site = SITES[page.site];
  return (
    <div className="page" style={{ background: site.bg }}>
      <div className="page-header" style={{ borderBottomColor: site.color }}>
        <span className="page-logo" style={{ color: site.color }}>{site.name}</span>
        <span className="page-nav">Home · Explore · Help</span>
      </div>
      <div className="page-body"><Body page={page} /></div>
    </div>
  );
}
