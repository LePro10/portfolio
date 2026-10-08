'use client';

import { useEffect, useRef, type RefObject } from 'react';

export interface StageFrame {
  /** Geglätteter Fortschritt durch die gepinnte Strecke, 0 … 1. */
  p: number;
  /** Wie weit die Strecke ins Bild gekommen ist, bevor sie pinnt: 0 (unten draussen) … 1 (oben angekommen). */
  enter: number;
  /** Geschwindigkeit des geglätteten Fortschritts pro Bild, für Nachschwingen und Neigung. */
  v: number;
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/**
 * Scroll-Motor für gepinnte Szenen: `track` ist ein hoher Block, in dem eine Bühne per
 * position: sticky steht. Pro Bild bekommt `onFrame` den Fortschritt — weich nachgezogen,
 * damit die Szene Masse hat statt am Mausrad zu kleben. Schreibt nichts in React-State;
 * Szenen setzen Transformationen direkt am DOM. Läuft nur, solange die Strecke nahe am
 * Bild ist, und gar nicht ohne .pf-motion (reduzierte Bewegung: statisches Layout per CSS).
 */
export function useScrollStage(track: RefObject<HTMLElement | null>, onFrame: (f: StageFrame) => void, smooth = 0.1) {
  const callback = useRef(onFrame);
  useEffect(() => { callback.current = onFrame; });

  useEffect(() => {
    const el = track.current;
    if (!el || !document.documentElement.classList.contains('pf-motion')) return;
    const state = { p: -1, enter: -1, frame: 0, near: false };

    const target = () => {
      const r = el.getBoundingClientRect();
      const run = r.height - innerHeight;
      return { p: run > 0 ? clamp(-r.top / run) : 0, enter: clamp(1 - r.top / innerHeight) };
    };

    const tick = () => {
      state.frame = 0;
      const t = target();
      // Erster Aufruf oder Sprung (Anker, Ende-Taste): direkt hin statt quer durch die Szene zu fliegen.
      const jump = state.p < 0 || Math.abs(t.p - state.p) > 0.5;
      const k = jump ? 1 : smooth;
      const before = state.p < 0 ? t.p : state.p;
      state.p = before + (t.p - before) * k;
      state.enter = state.enter < 0 || jump ? t.enter : state.enter + (t.enter - state.enter) * Math.min(1, k * 1.6);
      const v = state.p - before;
      callback.current({ p: state.p, enter: state.enter, v });
      if (state.near && (Math.abs(t.p - state.p) > 0.0002 || Math.abs(t.enter - state.enter) > 0.0005 || Math.abs(v) > 0.00005)) {
        state.frame = requestAnimationFrame(tick);
      }
    };
    const kick = () => { if (state.near && !state.frame) state.frame = requestAnimationFrame(tick); };

    const io = new IntersectionObserver(([entry]) => {
      state.near = entry.isIntersecting;
      kick();
    }, { rootMargin: '100% 0px 100% 0px' });
    io.observe(el);
    addEventListener('scroll', kick, { passive: true });
    addEventListener('resize', kick);
    return () => {
      io.disconnect();
      cancelAnimationFrame(state.frame);
      removeEventListener('scroll', kick);
      removeEventListener('resize', kick);
    };
  }, [track, smooth]);
}

/** Hält bei jeder ganzen Zahl kurz an und schwingt dazwischen weich (Karussell-Rasten). */
export function detent(x: number, hold = 0.22) {
  const i = Math.floor(x);
  const f = x - i;
  const t = clamp((f - hold) / (1 - 2 * hold));
  return i + t * t * t * (t * (t * 6 - 15) + 10);
}
