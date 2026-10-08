'use client';

import { useRef, useState } from 'react';
import { approach } from '@/content/profile';
import { detent, useScrollStage } from '@/components/motion/useScrollStage';

const N = approach.length;

/**
 * Approach als Ablauf in drei Ebenen: Gespräch → Code → läuft. Die Ebenen liegen gestaffelt
 * im Raum; beim Scrollen hebt sich die vordere ab und gibt die nächste frei. Innerhalb jeder
 * Ebene treibt derselbe Fortschritt den Inhalt (--t: Nachricht tippt, Code liest sich Zeile
 * für Zeile, Fenster melden „built“). Werte gehen direkt ans DOM, React rendert nur beim
 * Stufenwechsel neu.
 */
export function ApproachFlow() {
  const track = useRef<HTMLDivElement>(null);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const bar = useRef<HTMLSpanElement>(null);
  const [step, setStep] = useState(0);
  const stepRef = useRef(0);

  useScrollStage(track, ({ p, enter }) => {
    // Etwas Vorlauf: die erste Ebene beginnt schon beim Hereinscrollen zu arbeiten.
    const s = detent(p * (N - 1) * 1.0, 0.18);
    const e = 1 - (1 - enter) ** 3;
    const narrow = innerWidth < 900;
    panels.current.forEach((panel, k) => {
      if (!panel) return;
      const d = k - s;
      const ry = -16;
      let x = 0, y = 0, z = 0, rx = 8, o = 1;
      if (d > 0) {
        // Kommende Ebenen: dahinter, versetzt nach rechts oben.
        // Schmal: nur die aktive Ebene, sonst überlagert sich zu viel Text.
        x = d * 12; y = d * -15; z = d * -170; o = Math.max(0, 1 - d * (narrow ? 3 : 0.45));
      } else {
        // Vergangene Ebenen heben ab, zum Betrachter und nach oben, und verblassen.
        x = d * 30; y = d * 64; z = -d * 260; rx = 8 - d * 14; o = Math.max(0, 1 + d * (narrow ? 3 : 2.2));
      }
      y += (1 - e) * 120;
      panel.style.transform = `translate3d(${x}%, ${y}%, ${z}px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      panel.style.opacity = o.toFixed(3);
      panel.style.zIndex = String(N - k);
      // Arbeit innerhalb der Ebene: 0 bis sie vorne steht, dann bis 1.
      const t = Math.max(0, Math.min(1, (p * (N - 1) - k + 0.75) / 0.85));
      panel.style.setProperty('--t', t.toFixed(3));
    });
    bar.current?.style.setProperty('scale', `1 ${p.toFixed(4)}`);
    const next = Math.round(s);
    if (next !== stepRef.current) {
      stepRef.current = next;
      setStep(next);
    }
  });

  return (
    <div ref={track} className="pf-flow" style={{ '--n': N } as React.CSSProperties}>
      <div className="pf-flow__stage">
        <ol className="pf-flow__steps">
          <span className="pf-flow__rail" aria-hidden="true"><span ref={bar} /></span>
          {approach.map((a, i) => (
            <li key={a.step} data-active={step === i ? '' : undefined} data-done={step > i ? '' : undefined}>
              <span className="pf-flow__nr">{String(i + 1).padStart(2, '0')} · {a.step}</span>
              <h3>{a.title}</h3>
              <div className="pf-flow__more">
                <div>
                  <p>{a.text}</p>
                  <ul aria-label="Tools">{a.tools.map((t) => <li key={t}>{t}</li>)}</ul>
                </div>
              </div>
            </li>
          ))}
        </ol>

        <span className="pf-swipe" aria-hidden="true"><i>↓</i>Scroll or swipe<i>←</i></span>
        <div className="pf-flow__scene" aria-hidden="true">
          <div className="pf-flow__layer pf-flow__layer--chat" ref={(el) => { panels.current[0] = el; }}>
            <header><i className="pf-flow__logo" />Claude Code<span>~/projects/terminal-grid</span></header>
            <div className="pf-flow__msg pf-flow__msg--me" style={{ '--i': 0 } as React.CSSProperties}>
              One input line, sent to every terminal pane at once. Plan it before you write anything.
            </div>
            <div className="pf-flow__msg" style={{ '--i': 1 } as React.CSSProperties}>
              <b>Plan</b>
              <ol>
                <li>Keep a single input bar under the grid.</li>
                <li>Forward each line to every pane that is listening.</li>
                <li>Let each pane opt out with one click.</li>
              </ol>
            </div>
            <div className="pf-flow__msg pf-flow__msg--me" style={{ '--i': 2 } as React.CSSProperties}>Good. Step 2 only, keep it small.</div>
            <div className="pf-flow__typing" style={{ '--i': 3 } as React.CSSProperties}><i /><i /><i /></div>
          </div>

          <div className="pf-flow__layer pf-flow__layer--code" ref={(el) => { panels.current[1] = el; }}>
            <header><span className="pf-flow__tab">broadcast.ts</span><span className="pf-flow__tab is-dim">grid.tsx</span></header>
            <pre>
              {CODE.map((line, i) => (
                <span key={i} className="pf-flow__line" style={{ '--i': i } as React.CSSProperties}>
                  <em>{i + 1}</em>{line.map(([cls, text], j) => <span key={j} className={cls}>{text}</span>)}
                </span>
              ))}
            </pre>
            <span className="pf-flow__reading" />
          </div>

          <div className="pf-flow__layer pf-flow__layer--run" ref={(el) => { panels.current[2] = el; }}>
            <header><i className="pf-flow__live" />running<span>4 panes</span></header>
            <div className="pf-flow__grid">
              {['web-01', 'web-02', 'pi', 'build'].map((h, i) => (
                <div key={h} style={{ '--i': i } as React.CSSProperties}>
                  <span>{h}</span>
                  <code><b>~ $</b> npm run build</code>
                  <i /><i /><i />
                  <strong>✓ built</strong>
                </div>
              ))}
            </div>
            <footer><b>broadcast</b> npm run build<i className="pf-flow__caret" /></footer>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Code der zweiten Ebene, als [Klasse, Text]-Paare für die Hervorhebung. */
const CODE: [string, string][][] = [
  [['k', 'export function '], ['f', 'broadcast'], ['', '(panes: '], ['t', 'Pane'], ['', '[], line: '], ['t', 'string'], ['', ') {']],
  [['', '  '], ['k', 'for '], ['', '('], ['k', 'const '], ['', 'pane '], ['k', 'of '], ['', 'panes) {']],
  [['', '    '], ['k', 'if '], ['', '(!pane.listening) '], ['k', 'continue'], ['', ';']],
  [['', '    pane.pty.'], ['f', 'write'], ['', '(line + '], ['s', "'\\r'"], ['', ');']],
  [['', '  }']],
  [['', '}']],
  [['c', '']],
  [['c', '// one input, every pane that listens']],
];
