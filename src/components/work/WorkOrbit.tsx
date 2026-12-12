'use client';

import { useEffect, useRef, useState } from 'react';
import { work } from '@/content/home';
import { profile, projects } from '@/content/profile';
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
 * Projektliste zurück (motion-work.css).
 */
export function WorkOrbit() {
  const track = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDialogElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const [previewIndex, setPreviewIndex] = useState(0);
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

  const go = (i: number) => document.getElementById(`project-${projects[(i + N) % N].slug}`)?.scrollIntoView({ behavior: 'smooth' });
  const current = projects[active];
  // Die Vorschau bleibt beim gewählten Projekt, auch wenn der Ring noch auspendelt.
  const enlarged = projects[previewIndex];
  const expand = (index: number) => {
    setPreviewIndex(index);
    preview.current?.showModal();
  };

  return (
    <div ref={track} className="pf-orbit" style={{ '--n': N, '--hue': `var(--pf-t-${current.hue})` } as React.CSSProperties}>
      {projects.map((p, i) => (
        <span key={p.slug} id={`project-${p.slug}`} className="pf-orbit__anchor"
          style={{ '--row': i + 1, top: `${i * 100}svh` } as React.CSSProperties} />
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
                onClick={() => active === i ? expand(i) : go(i)}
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
                <ul aria-label={work.focus}>{[p.stack, ...p.tags.filter((t) => t !== p.stack)].map((t) => <li key={t}>{t}</li>)}</ul>
                <div className="pf-orbit__links">
                  <a className="pf-orbit__link" href={p.url ?? `mailto:${profile.email}?subject=${encodeURIComponent(work.demoSubject(p.name))}`}
                    target={p.url ? '_blank' : undefined} rel="noopener noreferrer">
                    {p.url ? work.source : work.demo} <span aria-hidden="true">↗</span>
                  </a>
                  <button type="button" className="pf-orbit__zoom" aria-haspopup="dialog" onClick={() => expand(i)}>
                    {work.expand}
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ol>

        <nav className="pf-orbit__nav" aria-label={work.choose}>
          <button type="button" aria-label={work.previous} onClick={() => go(active - 1)}>←</button>
          <div className="pf-orbit__tabs">
            {projects.map((p, i) => (
              <button key={p.slug} type="button" aria-current={active === i ? 'true' : undefined} onClick={() => go(i)}>
                {p.name}
              </button>
            ))}
          </div>
          <select aria-label={work.choose} value={active} onChange={(e) => go(Number(e.target.value))}>
            {projects.map((p, i) => <option key={p.slug} value={i}>{i + 1} / {N} · {p.name}</option>)}
          </select>
          <button type="button" aria-label={work.next} onClick={() => go(active + 1)}>→</button>
        </nav>
        <dialog ref={preview} className="pf-project-preview" aria-label={enlarged.name}
          onClick={(e) => { if (e.target === e.currentTarget) preview.current?.close(); }}>
          <header>
            <strong>{enlarged.name}</strong>
            <button type="button" onClick={() => preview.current?.close()}>{work.close} ×</button>
          </header>
          <ProjectShot project={enlarged} />
          <p>{enlarged.details}</p>
        </dialog>
      </div>
    </div>
  );
}
