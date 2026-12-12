'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { ZurichClock } from '@/components/chrome/ZurichClock';
import { profile } from '@/content/profile';
import { home } from '@/content/home';

const animated = () => document.documentElement.classList.contains('pf-motion');

const SceneCanvas = dynamic(() => import('./SceneCanvas'), { ssr: false });

/**
 * Feste WebGL-Bühne hinter .scene-track (Berg → Wind → Erde). Der Text darüber
 * wird serverseitig gerendert; hier liegen Himmel, Canvas, Licht und Scroll-Zustand.
 */
export function HomeScene() {
  const [error, setError] = useState(false);
  const [running, setRunning] = useState(false);
  const [started, setStarted] = useState(false);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const [night, setNight] = useState(false);
  useEffect(() => {
    document.documentElement.toggleAttribute('data-night', night);
    return () => document.documentElement.removeAttribute('data-night');
  }, [night]);
  const onError = useCallback(() => setError(true), []);

  useLayoutEffect(() => {
    let width = 0;
    const resize = () => {
      const nextWidth = window.innerWidth;
      // Mobile toolbar/keyboard changes affect only height. Keep the initial
      // pixel height until rotation, a width change, or a desktop resize.
      if (nextWidth <= 700 && nextWidth === width) return;
      width = nextWidth;
      document.documentElement.style.setProperty('--scene-height', `${window.innerHeight}px`);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });
    return () => window.removeEventListener('resize', resize);
  }, []);

  // Content sections are opaque and cover the fixed canvas; stop rendering it once it is gone.
  useEffect(() => {
    const track = document.querySelector('.scene-track');
    if (!track || !animated()) return;
    let checked = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!checked && entry.isIntersecting) {
        checked = true;
        const context = document.createElement('canvas').getContext('webgl2');
        if (!context) return onError();
        context.getExtension('WEBGL_lose_context')?.loseContext();
        setStarted(true);
      }
      setRunning(entry.isIntersecting);
    }, { rootMargin: '0px' });
    observer.observe(track);
    return () => observer.disconnect();
  }, [onError]);

  // Die Szene schreibt --progress & Co. auf <html>. Beim Verlassen der Startseite zurücksetzen.
  useEffect(() => () => {
    for (const name of ['--hero-visibility', '--progress', '--mountain-label', '--mountain-title-shift', '--earth-label', '--scene-height']) {
      document.documentElement.style.removeProperty(name);
    }
  }, []);

  return (
    <>
      <div className="pf-sky" aria-hidden="true" data-still={error ? '' : undefined}>
        <span className="hero-stars" />
        <span className="pf-sun" />
      </div>
      <div className="canvas-wrap" aria-hidden="true" data-live={ready && !error ? '' : undefined}>
        {started && !error && <SceneCanvas running={running} onError={onError} onReady={onReady} />}
      </div>
      <div className="hero-foot">
        <div className="hero-place"><i aria-hidden="true" />{profile.location} <ZurichClock /></div>
        <a href="#about" className="hero-scroll">{home.scroll}<span className="hero-drop"><i /></span></a>
        <button className="hero-light" aria-label={home.night} aria-pressed={night} onClick={() => setNight(!night)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {night ? <path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z" /> :
              <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></>}
          </svg>
          {night ? home.moon : home.dusk}
          <span />
        </button>
      </div>
    </>
  );
}
