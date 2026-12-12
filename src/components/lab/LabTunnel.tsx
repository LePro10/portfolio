'use client';

import { useEffect, useRef, useState } from 'react';
import { useScrollStage } from '@/components/motion/useScrollStage';
import { SurpriseButton } from '@/components/lab/SurpriseButton';

export interface TunnelRun {
  key: string;
  model: string;
  href: string;
  shot: string;
  collection: string;
}

const GOLDEN = 137.508;
/** Abstand der Karten in der Tiefe (px) und wie weit man vor/hinter sich noch etwas sieht. */
const GAP = 150;
const FAR = 2600;
const NEAR = 560;
/** Handy: weniger Karten, weiter auseinander und nur ein kurzes Stück Tiefe sichtbar — so stehen nie mehr als ~5 im Bild. */
const PHONE = { cards: 20, gap: 270, far: 1500, near: 300 };

/**
 * Flug durch das Lab: jede generierte Seite hängt als Standbild im Raum, auf einer Spirale
 * im goldenen Winkel verteilt. Der Scroll fährt die Kamera hindurch. Am Anfang steht der
 * Prompt in der Mitte („das bekam jedes Modell“), unterwegs nennt die Anzeige das Modell,
 * das gerade vorbeizieht, am Ende die Zahl und der Weg ins Lab.
 *
 * Nur Transformationen der Welt und Deckkraft der Karten ändern sich pro Bild. Ohne
 * .pf-motion steht stattdessen ein ruhiges Raster da (motion-lab.css).
 */
export function LabTunnel({ runs, prompt, children, end }: {
  runs: TunnelRun[];
  /** Zeilen des Prompts, der am Anfang in der Mitte steht. */
  prompt: string[];
  /** Kopf über dem Prompt (Index, Titel). */
  children: React.ReactNode;
  /** Abschluss in der Mitte, wenn die Kamera durch ist. */
  end: React.ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLAnchorElement | null)[]>([]);
  const intro = useRef<HTMLDivElement>(null);
  const outro = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(-1);
  const currentRef = useRef(-1);
  const radius = useRef({ x: 520, y: 300 });
  const last = useRef<number[]>([]);
  // Handys fliegen durch weniger Karten (die übrigen blendet motion-lab.css aus): gleicher Eindruck, halbe Arbeit pro Bild.
  const count = useRef(runs.length);
  const depth = useRef({ gap: GAP, far: FAR, near: NEAR });

  useEffect(() => {
    const size = () => {
      const phone = innerWidth < 700;
      count.current = phone ? Math.min(runs.length, PHONE.cards) : runs.length;
      depth.current = phone ? { gap: PHONE.gap, far: PHONE.far, near: PHONE.near } : { gap: GAP, far: FAR, near: NEAR };
      // Handy: schmale Spirale um die Mitte, die Karten bleiben im Bild und überlappen kaum seitlich.
      radius.current = phone ? { x: innerWidth * 0.17, y: innerHeight * 0.2 } : { x: Math.min(innerWidth * 0.34, 620), y: innerHeight * 0.3 };
      cards.current.forEach((card, i) => {
        if (!card) return;
        const a = (i * GOLDEN * Math.PI) / 180;
        // Leichte Streuung im Radius, damit es nicht wie eine Schraube aussieht.
        const r = 1 + (((i * 7) % 5) - 2) * 0.07;
        card.style.setProperty('--x', `${(Math.cos(a) * radius.current.x * r).toFixed(1)}px`);
        card.style.setProperty('--y', `${(Math.sin(a) * radius.current.y * r).toFixed(1)}px`);
        card.style.setProperty('--z', `${-(i * depth.current.gap + 700)}px`);
      });
    };
    size();
    addEventListener('resize', size);
    return () => removeEventListener('resize', size);
  }, [runs.length]);

  useScrollStage(track, ({ p }) => {
    const { gap, far, near } = depth.current;
    const total = count.current * gap + 700 + near;
    // Erstes Fünftel: Prompt lesen, dann losfliegen; letztes Zehntel: ankommen.
    const fly = Math.max(0, Math.min(1, (p - 0.12) / 0.8));
    const cam = fly * total;
    world.current?.style.setProperty('transform', `translateZ(${cam.toFixed(1)}px)`);
    const fade = Math.min(900, far / 2);
    let nearest = -1, best = Infinity;
    cards.current.forEach((card, i) => {
      if (!card || i >= count.current) return;
      const dz = -(i * gap + 700) + cam; // < 0: vor der Kamera
      let o = 0;
      if (dz < -far) o = 0;
      else if (dz < -far + fade) o = (dz + far) / fade;
      else if (dz < near - 260) o = 1;
      else o = Math.max(0, (near - dz) / 260);
      // Solange der Prompt steht, bleiben die Seiten im Hintergrund.
      o *= 0.3 + 0.7 * Math.min(1, fly * 6);
      const q = Math.round(o * 50) / 50;
      if (last.current[i] !== q) {
        last.current[i] = q;
        card.style.opacity = String(q);
        card.style.visibility = q > 0 ? 'visible' : 'hidden';
      }
      const ahead = -dz;
      if (ahead > 120 && ahead < best) { best = ahead; nearest = i; }
    });
    // Prompt steht zuerst still und lesbar, dann wächst er der Kamera entgegen und verblasst.
    intro.current?.style.setProperty('--o', String(Math.max(0, Math.min(1, 1 - (p - 0.05) / 0.09))));
    intro.current?.style.setProperty('visibility', p > .14 ? 'hidden' : 'visible');
    intro.current?.style.setProperty('--zoom', String(1 + Math.max(0, p - 0.05) * 5));
    const out = Math.max(0, Math.min(1, (p - 0.86) / 0.1));
    outro.current?.style.setProperty('--o', String(out));
    // Unsichtbar heisst auch nicht klickbar: sonst fängt der Knopf in der Mitte Klicks auf Karten ab.
    outro.current?.style.setProperty('visibility', out > 0.02 ? 'visible' : 'hidden');
    const label = p < 0.13 || p > 0.9 ? -1 : nearest;
    if (label !== currentRef.current) {
      currentRef.current = label;
      setCurrent(label);
    }
  }, 0.085);

  const now = current >= 0 ? runs[current] : null;

  return (
    <div ref={track} className="pf-tunnel" style={{ '--count': runs.length } as React.CSSProperties}>
      <div className="pf-tunnel__stage">
        <div className="pf-tunnel__space" aria-hidden="true">
          <div ref={world} className="pf-tunnel__world">
            {runs.map((r, i) => (
              <a
                key={r.key}
                ref={(el) => { cards.current[i] = el; }}
                className="pf-tunnel__card"
                href={r.href}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={-1}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- statischer Export, Bilder sind schon klein */}
                <img src={r.shot} alt="" width={640} height={400} decoding="async" loading="lazy" draggable={false} />
                <span>{r.model}</span>
              </a>
            ))}
          </div>
        </div>

        <div ref={intro} className="pf-tunnel__intro">
          {children}
          <figure className="pf-tunnel__prompt">
            <figcaption>The prompt</figcaption>
            <blockquote>{prompt.map((l, i) => <span key={i} style={{ '--i': i } as React.CSSProperties}>{l}</span>)}</blockquote>
          </figure>
        </div>

        <div className="pf-tunnel__hud" aria-hidden="true" data-on={now ? '' : undefined}>
          <span className="pf-tunnel__count"><b>{String((current >= 0 ? current : 0) + 1).padStart(2, '0')}</b><span className="pf-tunnel__total"> / {runs.length}</span></span>
          <span className="pf-tunnel__model">{now?.model}</span>
          <span className="pf-tunnel__coll">{now?.collection}</span>
        </div>

        <span className="pf-swipe" aria-hidden="true"><i>↓</i>Scroll or swipe<i>←</i></span>
        <div ref={outro} className="pf-tunnel__outro">
          {end}
          <SurpriseButton hrefs={runs.map((r) => r.href)} className="pf-surprise--outro" />
        </div>
      </div>

      {/* Ohne Bewegung: ruhiges Raster statt Flug. */}
      <div className="pf-tunnel__static">
        {runs.slice(0, 8).map((r) => (
          <a key={r.key} href={r.href} target="_blank" rel="noopener noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element -- statischer Export */}
            <img src={r.shot} alt={`Website generated by ${r.model}`} width={640} height={400} loading="lazy" />
            <span>{r.model}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
