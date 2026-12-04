import { useCallback, useEffect, useRef, useState } from 'react';
import { CONFIG } from '../config.js';

// Shows a hover card for a tab after CONFIG.hoverCardDelayMs. `rootRef` is the
// browser window element; card coordinates are relative to it.
export function useHoverCard(rootRef, onShown, placement = 'below') {
  const [card, setCard] = useState(null);
  const timer = useRef(null);

  const clear = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = null;
    setCard(null);
  }, []);

  const enter = useCallback((page, el) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const root = rootRef.current?.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      if (!root) return;
      const pos = placement === 'right'
        ? { x: r.right - root.left + 6, y: r.top - root.top }
        : { x: Math.min(r.left - root.left, root.width - 300), y: r.bottom - root.top + 4 };
      setCard({ page, ...pos });
      onShown?.(page.id, performance.now());
    }, CONFIG.hoverCardDelayMs);
  }, [rootRef, onShown, placement]);

  useEffect(() => () => clearTimeout(timer.current), []);
  return { card, enter, leave: clear };
}
