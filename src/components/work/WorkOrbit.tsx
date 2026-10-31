'use client';

import { useEffect, useRef, useState } from 'react';
import { projects } from '@/content/profile';
import { detent, useScrollStage } from '@/components/motion/useScrollStage';
import { ProjectShot } from './ProjectShot';

const N = projects.length;
const STEP = 360 / N;

/**
 * Selected Work als Zylinder: fünf Karten stehen im Kreis, der Scroll dreht den Ring.
 * Jede Karte rastet vorne kurz ein (detent), dazwischen schwingt der Ring mit Masse; schnelles
 * Scrollen kippt ihn leicht nach vorn. Hinter dem Ring läuft der Projektname als riesige
 * Kontur mit, darunter steht der Text der vorderen Karte.
 *
 * Inhalt und Links stehen in der Liste (.pf-orbit__list, echte Elemente für Screenreader und
 * Tastatur); der Ring selbst ist Dekoration. Ohne .pf-motion fällt alles auf eine
 * waagrechte Kartenreihe zurück (motion-work.css).
 */
export function WorkOrbit() {
  const track = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);

  // Radius aus der Kartenbreite: Karten berühren sich gerade nicht.
  useEffect(() => {
    const el = ring.current;
    if (!el) return;
    const size = () => {
      const w = cards.current[0]?.offsetWidth ?? 600;
      el.style.setProperty('--r', `${Math.round((w / 2 / Math.tan(Math.PI / N)) * 1.12)}px`);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useScrollStage(track, ({ p, enter, v }) => {
    const pos = detent(p * (N - 1));
    const tilt = Math.max(-9, Math.min(9, v * 900));
    // Auftritt: der Ring steigt flach liegend aus der Tiefe und richtet sich auf.
    const e = 1 - (1 - enter) ** 3;
    ring.current?.style.setProperty('transform',
      `translate3d(0, ${((1 - e) * 26).toFixed(2)}vh, calc(var(--r) * -1)) rotateX(${(tilt + (1 - e) * 28).toFixed(2)}deg) rotateY(${(-pos * STEP).toFixed(3)}deg)`);
    ring.current?.style.setProperty('opacity', String(Math.min(1, 0.2 + e)));
    word.current?.style.setProperty('--x', String(pos));
    cards.current.forEach((card, i) => {
      // Winkelabstand zur Front, 0 (vorne) … 1 (hinten); dunkelt seitliche Karten ab.
      let d = Math.abs(((i - pos) % N + N) % N);
      d = Math.min(d, N - d) / (N / 2);
      card?.style.setProperty('--d', d.toFixed(3));
    });
    const next = Math.round(pos);
    if (next !== activeRef.current) {
      activeRef.current = next;
      setActive(next);
    }
  });

  const go = (i: number) => document.getElementById(`project-${projects[i].slug}`)?.scrollIntoView({ behavior: 'smooth' });
  const current = projects[active];

  return (
    <div ref={track} className="pf-orbit" style={{ '--n': N, '--hue': `var(--pf-t-${current.hue})` } as React.CSSProperties}>
      {/* Sprungmarken: an dieser Scrollposition steht das Projekt vorne (Footer-Links). */}
      {projects.map((p, i) => (
        <span key={p.slug} id={`project-${p.slug}`} className="pf-orbit__anchor" style={{ top: `${(i / N) * 100}%` }} />
      ))}
      <div className="pf-orbit__stage">
        <div ref={word} className="pf-orbit__word" aria-hidden="true">
          {projects.map((p) => <span key={p.slug}>{p.name}</span>)}
        </div>

        <div className="pf-orbit__scene" aria-hidden="true">
          <div ref={ring} className="pf-orbit__ring">
            {projects.map((p, i) => (
              <div
                key={p.slug}
                ref={(el) => { cards.current[i] = el; }}
                className="pf-orbit__card"
                data-front={active === i ? '' : undefined}
                style={{ '--a': `${i * STEP}deg`, '--hue': `var(--pf-t-${p.hue})` } as React.CSSProperties}
                onClick={() => active !== i && go(i)}
              >
                <ProjectShot project={p} decorative />
                <span className="pf-orbit__shade" />
              </div>
            ))}
          </div>
        </div>

        <ol className="pf-orbit__list">
          {projects.map((p, i) => (
            <li
              key={p.slug}
              className="pf-orbit__item"
              data-active={active === i ? '' : undefined}
              style={{ '--hue': `var(--pf-t-${p.hue})` } as React.CSSProperties}
            >
              <div className="pf-orbit__art pf-only-static"><ProjectShot project={p} /></div>
              <div className="pf-orbit__head">
                <span className="pf-orbit__nr">{String(i + 1).padStart(2, '0')} · {p.kind}</span>
                <h3>{p.name}</h3>
              </div>
              <p className="pf-orbit__summary">{p.summary}</p>
              <p className="pf-orbit__details">{p.details}</p>
              <div className="pf-orbit__meta">
                <ul aria-label="Focus">{[p.stack, ...p.tags.filter((t) => t !== p.stack)].map((t) => <li key={t}>{t}</li>)}</ul>
                {p.url
                  ? <a className="pf-orbit__link" href={p.url} target="_blank" rel="noopener noreferrer">View on GitHub <span aria-hidden="true">↗</span></a>
                  : <span className="pf-orbit__private">Private repository · demo on request</span>}
              </div>
            </li>
          ))}
        </ol>

        <span className="pf-swipe" aria-hidden="true"><i>↓</i>Scroll or swipe<i>←</i></span>
        <nav className="pf-orbit__nav" aria-label="Projects">
          <span className="pf-orbit__count" aria-hidden="true"><b>{String(active + 1).padStart(2, '0')}</b> / {String(N).padStart(2, '0')}</span>
          <div className="pf-orbit__ticks">
            {projects.map((p, i) => (
              <button key={p.slug} type="button" aria-label={p.name} aria-current={active === i ? 'true' : undefined} onClick={() => go(i)}>
                <i />
              </button>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}
