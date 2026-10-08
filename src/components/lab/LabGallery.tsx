'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

export interface GalleryRun {
  key: string;
  model: string;
  href: string;
  shot: string | null;
  stack: string;
  collection: string;
  collectionTitle: string;
  /** Seitentitel, wenn der Lauf hervorgehoben ist. */
  featured?: string;
}

export interface GalleryCollection {
  slug: string;
  title: string;
}

/**
 * Alle Seiten des Labs als Raster aus echten Standbildern. Filter nach Prompt und Suche
 * nach Modell; ein Klick öffnet den Betrachter: die Seite live im iframe, mit Pfeiltasten
 * zur nächsten. Der Zustand des Filters steht in React, die Neigung der Karten unter dem
 * Zeiger direkt als CSS-Variablen am Element.
 *
 * Die Artefakte sind fremder, generierter Code: iframe ohne allow-same-origin, zusätzlich
 * liefert Caddy /sites/* mit CSP-Sandbox aus (deploy/Caddyfile).
 */
export function LabGallery({ runs, collections }: { runs: GalleryRun[]; collections: GalleryCollection[] }) {
  const [filter, setFilter] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<number | null>(null);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return runs.filter((r) => (!filter || r.collection === filter) && (!q || r.model.toLowerCase().includes(q)));
  }, [runs, filter, query]);

  // Ein Link von aussen (#websites, #biggy) wählt den passenden Filter.
  useEffect(() => {
    const pick = () => {
      const hash = location.hash.slice(1);
      if (collections.some((c) => c.slug === hash)) setFilter(hash);
    };
    pick();
    addEventListener('hashchange', pick);
    return () => removeEventListener('hashchange', pick);
  }, [collections]);

  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || !document.documentElement.classList.contains('pf-motion')) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    e.currentTarget.style.setProperty('--ry', `${(x * 10).toFixed(2)}deg`);
    e.currentTarget.style.setProperty('--rx', `${(-y * 8).toFixed(2)}deg`);
    e.currentTarget.style.setProperty('--mx', `${((x + 0.5) * 100).toFixed(1)}%`);
  };
  const untilt = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.removeProperty('--ry');
    e.currentTarget.style.removeProperty('--rx');
  };

  return (
    <div className="pf-gallery">
      <div className="pf-gallery__bar">
        <div className="pf-gallery__filters" role="group" aria-label="Prompt">
          {[{ slug: null, title: 'All' }, ...collections].map((c) => {
            const n = c.slug ? runs.filter((r) => r.collection === c.slug).length : runs.length;
            return (
              <button key={c.slug ?? 'all'} type="button" aria-pressed={filter === c.slug} onClick={() => setFilter(c.slug)}>
                {c.title}<b>{n}</b>
              </button>
            );
          })}
        </div>
        <label className="pf-gallery__search">
          <span className="pf-sr">Search models</span>
          <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="6" /><path d="m13.5 13.5 4 4" /></svg>
          <input type="search" placeholder="Search models" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>

      <ul className="pf-gallery__grid">
        {shown.map((r) => (
          <li key={r.key}>
            <button
              type="button"
              className="pf-site"
              onClick={() => setOpen(shown.indexOf(r))}
              onPointerMove={tilt}
              onPointerLeave={untilt}
              aria-haspopup="dialog"
            >
              <span className="pf-site__shot">
                {r.shot
                  // eslint-disable-next-line @next/next/no-img-element -- statischer Export, Bilder sind schon klein
                  ? <img src={r.shot} alt="" width={640} height={400} loading="lazy" decoding="async" />
                  : <span className="pf-site__blank">{r.featured ?? r.model}</span>}
                <span className="pf-site__sheen" aria-hidden="true" />
              </span>
              <span className="pf-site__meta">
                <span className="pf-site__model">{r.model}</span>
                <span className="pf-site__info">{r.collectionTitle} · {r.stack}</span>
              </span>
              {r.featured && <span className="pf-site__pick">Pick · {r.featured}</span>}
            </button>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className="pf-gallery__empty">No model matches “{query}”.</p>}

      <Viewer runs={shown} index={open} onIndex={setOpen} />
    </div>
  );
}

/** Live-Ansicht einer Seite als natives <dialog>: Fokusfalle und Escape gibt es geschenkt. */
function Viewer({ runs, index, onIndex }: { runs: GalleryRun[]; index: number | null; onIndex: (i: number | null) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [loaded, setLoaded] = useState<string | null>(null);
  const run = index === null ? null : runs[index];

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (run && !dialog.open) dialog.showModal();
    if (!run && dialog.open) dialog.close();
    document.documentElement.classList.toggle('pf-locked', !!run);
  }, [run]);

  const step = (d: number) => index !== null && onIndex((index + d + runs.length) % runs.length);

  return (
    <dialog
      ref={ref}
      className="pf-viewer"
      aria-label={run ? `${run.model}, ${run.collectionTitle}` : 'Site viewer'}
      onClose={() => onIndex(null)}
      onKeyDown={(e) => {
        if (e.target instanceof HTMLInputElement) return;
        if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      }}
      onClick={(e) => e.target === e.currentTarget && onIndex(null)}
    >
      {run && (
        <div className="pf-viewer__panel">
          <header className="pf-viewer__bar">
            <div className="pf-viewer__title">
              <b>{run.model}</b>
              <span>{run.featured ? `${run.featured} · ` : ''}{run.collectionTitle} · {run.stack}</span>
            </div>
            <span className="pf-viewer__url">neuralhub.dev{run.href}</span>
            <div className="pf-viewer__actions">
              <span className="pf-viewer__count">{(index ?? 0) + 1} / {runs.length}</span>
              <button type="button" onClick={() => step(-1)} aria-label="Previous site">←</button>
              <button type="button" onClick={() => step(1)} aria-label="Next site">→</button>
              <a href={run.href} target="_blank" rel="noopener noreferrer">Open ↗</a>
              <button type="button" onClick={() => onIndex(null)} className="pf-viewer__close">Close</button>
            </div>
          </header>
          <div className="pf-viewer__stage">
            {/* eslint-disable-next-line @next/next/no-img-element -- Standbild als Platzhalter, bis die Seite steht */}
            {run.shot && <img src={run.shot} alt="" aria-hidden="true" />}
            <iframe
              key={run.href}
              src={run.href}
              title={`Website generated by ${run.model}`}
              sandbox="allow-scripts"
              onLoad={() => setLoaded(run.href)}
              data-loaded={loaded === run.href ? '' : undefined}
            />
          </div>
        </div>
      )}
    </dialog>
  );
}
