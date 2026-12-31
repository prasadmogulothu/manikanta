'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

// One row of cards that swipes on phones, with an arrow at each side. The arrows show only
// when the row is wider than the screen, and the one at its end is dimmed.
export default function Scroller({ label, children }: { label: string; children: ReactNode }) {
  const row = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState({ start: true, end: true });

  useEffect(() => {
    const el = row.current!;
    const read = () => {
      const start = el.scrollLeft <= 2;
      const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
      setAt((was) => (was.start === start && was.end === end ? was : { start, end }));
    };
    read();
    el.addEventListener('scroll', read, { passive: true });
    const size = new ResizeObserver(read);
    size.observe(el);
    return () => {
      el.removeEventListener('scroll', read);
      size.disconnect();
    };
  }, []);

  // The stylesheet decides whether this glides, so reduced motion is respected there.
  const go = (way: number) => row.current?.scrollBy({ left: way * row.current.clientWidth * 0.8 });
  // aria-disabled, not disabled: a keyboard user who reaches the end keeps their place.
  const arrow = (way: number, name: string, off: boolean) => (
    <button type="button" className="row-arrow" hidden={at.start && at.end} aria-disabled={off}
      aria-label={`${name}: ${label}`} onClick={() => go(way)}>
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={way < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
      </svg>
    </button>
  );

  return (
    <div className="row-scroll">
      {arrow(-1, 'Previous products', at.start)}
      <div className="cards" ref={row} tabIndex={0} role="group" aria-label={label}>{children}</div>
      {arrow(1, 'More products', at.end)}
    </div>
  );
}

export const classes = ['row-scroll', 'row-arrow', 'cards'];
