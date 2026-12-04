import { SITES } from '../data/sites.js';

// Chrome-style hover card: full title and domain, shown after a short delay.
export default function HoverCard({ card }) {
  if (!card) return null;
  const { page, x, y } = card;
  return (
    <div className="hovercard" style={{ left: x, top: y }} role="tooltip">
      <div className="hc-title">{page.title}</div>
      <div className="hc-domain">{page.url.split('/')[0]}</div>
      <div className="hc-site" style={{ background: SITES[page.site].color }} />
    </div>
  );
}
