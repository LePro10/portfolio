'use client';

import { useEffect, useRef } from 'react';

/**
 * Hintergrund des Lab-Kopfs: alle Standbilder auf einer schräg liegenden Ebene, Reihen
 * gleiten gegenläufig (CSS, motion-lab.css). Der Scroll schiebt die Ebene zusätzlich
 * weiter und richtet sie etwas auf (--p), damit der Kopf beim Verlassen in die Galerie kippt.
 */
export function ShotWall({ shots, rows = 4 }: { shots: string[]; rows?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !document.documentElement.classList.contains('pf-motion')) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--p', Math.min(1, Math.max(0, -r.top / r.height)).toFixed(4));
    };
    const kick = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    addEventListener('scroll', kick, { passive: true });
    return () => { removeEventListener('scroll', kick); cancelAnimationFrame(frame); };
  }, []);

  const per = Math.ceil(shots.length / rows);
  return (
    <div ref={ref} className="pf-wall" aria-hidden="true">
      <div className="pf-wall__plane">
        {Array.from({ length: rows }, (_, r) => {
          const row = shots.slice(r * per, r * per + per);
          return (
            <div key={r} className="pf-wall__row" style={{ '--dir': r % 2 ? 1 : -1, '--dur': `${90 + r * 14}s` } as React.CSSProperties}>
              {/* Doppelt, damit die Endlosschleife nahtlos ist. */}
              {[...row, ...row].map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element -- statischer Export
                <img key={i} src={src} alt="" width={640} height={400} decoding="async" draggable={false} />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
