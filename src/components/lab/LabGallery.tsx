'use client';

import { gallery } from '@/content/lab';
import { comparison } from '@/lab/comparison';
import { CopyButton } from './CopyButton';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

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
  const [open, setOpen] = useState<GalleryRun | null>(null);
  const [pair, setPair] = useState<readonly [GalleryRun, GalleryRun] | null>(null);

  const showPair = useCallback((next: Pair | null) => {
    setPair(next);
    if (next) history.replaceState(history.state, '', `#compare=${next[0].key},${next[1].key}`);
    else if (location.hash.startsWith('#compare')) history.replaceState(history.state, '', location.pathname + location.search);
  }, []);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return runs.filter((r) => (!filter || r.collection === filter) && (!q || r.model.toLowerCase().includes(q)));
  }, [runs, filter, query]);

  // Ein Link von aussen (#websites, #biggy) wählt den passenden Filter.
  useEffect(() => {
    const pick = () => {
      const hash = location.hash.slice(1);
      if (hash === 'compare' || hash.startsWith('compare=')) {
        const [a, b] = hash.slice('compare='.length).split(',');
        showPair(comparison(runs, a, b));
        return;
      }
      setPair(null);
      setOpen(null);
      if (collections.some((c) => c.slug === hash)) setFilter(hash);
    };
    pick();
    addEventListener('hashchange', pick);
    return () => removeEventListener('hashchange', pick);
  }, [collections, runs, showPair]);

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
              onClick={() => setOpen(r)}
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
      {shown.length === 0 && <p className="pf-gallery__empty">No model matches “{query}”. <button type="button" onClick={() => setQuery('')}>{gallery.clear}</button></p>}

      <Viewer
        runs={runs}
        shown={open && !shown.includes(open) ? runs : shown}
        collections={collections}
        single={open}
        pair={pair}
        onSingle={setOpen}
        onPair={showPair}
      />
    </div>
  );
}

type Pair = readonly [GalleryRun, GalleryRun];

/** Ein eigener Ladezustand je Fenster. Der Schlüssel wechselt mit der Seite. */
function Stage({ run }: { run: GalleryRun }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="pf-viewer__stage">
      {/* eslint-disable-next-line @next/next/no-img-element -- Standbild bis die Seite geladen hat */}
      {run.shot && <img src={run.shot} alt="" aria-hidden="true" />}
      <iframe src={run.href} title={gallery.generated(run.model)} sandbox="allow-scripts"
        onLoad={() => setLoaded(true)} data-loaded={loaded ? '' : undefined} />
    </div>
  );
}

function Viewer({ runs, collections, shown, single, pair, onSingle, onPair }: {
  runs: GalleryRun[];
  shown: GalleryRun[];
  collections: GalleryCollection[];
  single: GalleryRun | null;
  pair: Pair | null;
  onSingle: (run: GalleryRun | null) => void;
  onPair: (pair: Pair | null) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const run = pair?.[0] ?? single;
  const index = run ? shown.indexOf(run) : -1;
  const step = (d: number) => onSingle(shown[(index + d + shown.length) % shown.length]);

  useEffect(() => {
    const dialog = ref.current;
    if (run && !dialog?.open) dialog?.showModal();
    if (!run && dialog?.open) dialog.close();
  }, [run]);

  const close = () => {
    onSingle(null);
    onPair(null);
  };

  return (
    <dialog ref={ref} className="pf-viewer" aria-label={pair ? gallery.compare : run?.model ?? gallery.viewer}
      onClose={close}
      onKeyDown={(e) => {
        if (pair) return;
        if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      }}>
      {run && (
        <div className="pf-viewer__panel">
          <header className="pf-viewer__bar">
            <div className="pf-viewer__title">
              <b>{pair ? gallery.compare : run.model}</b>
              {pair ? (
                <select aria-label={gallery.prompt} value={run.collection}
                  onChange={(e) => onPair(comparison(runs.filter((r) => r.collection === e.target.value)))}>
                  {collections.map((c) => <option key={c.slug} value={c.slug}>{c.title}</option>)}
                </select>
              ) : <span>{run.collectionTitle} · {run.stack}</span>}
            </div>
            <div className="pf-viewer__actions">
              {pair ? (
                <>
                  <CopyButton text={window.location.href} label={gallery.copy} />
                  <button type="button" onClick={() => { onSingle(run); onPair(null); }}>{gallery.single}</button>
                </>
              ) : (
                <>
                  <span className="pf-viewer__count">{index + 1} / {shown.length}</span>
                  <button type="button" onClick={() => step(-1)} aria-label={gallery.previous}>←</button>
                  <button type="button" onClick={() => step(1)} aria-label={gallery.next}>→</button>
                  <a href={run.href} target="_blank" rel="noopener noreferrer">{gallery.open}</a>
                  {comparison(runs, run.key) && (
                    <button type="button" onClick={() => onPair(comparison(runs, run.key))}>{gallery.compareShort}</button>
                  )}
                </>
              )}
              <button type="button" onClick={close} className="pf-viewer__close">{gallery.close}</button>
            </div>
          </header>
          {pair ? (
            <div className="pf-compare">
              {pair.map((entry, i) => (
                <section key={i}>
                  <div>
                    <span>{i ? 'B' : 'A'}</span>
                    <select aria-label={`${gallery.model} ${i ? 'B' : 'A'}`} value={entry.key}
                      onChange={(event) => {
                        const key = event.target.value;
                        onPair(i ? comparison(runs, pair[0].key, key) : comparison(runs, key, pair[1].key));
                      }}>
                      {runs.filter((r) => r.collection === entry.collection && r !== pair[1-i]).map((r) =>
                        <option key={r.key} value={r.key}>{r.model}</option>)}
                    </select>
                    <a href={entry.href} target="_blank" rel="noopener noreferrer">{gallery.open}</a>
                  </div>
                  <Stage key={entry.key} run={entry} />
                </section>
              ))}
            </div>
          ) : <Stage key={run.key} run={run} />}
        </div>
      )}
    </dialog>
  );
}
