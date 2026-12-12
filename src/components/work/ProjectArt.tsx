import type { ArtKind } from '@/content/profile';
import { JAPAN_DOTS } from './japan';

/**
 * Illustrationen der Projekte: gezeichnete Oberflächen statt Screenshots, damit private
 * Projekte nichts preisgeben und alle fünf dieselbe Sprache sprechen. 640 × 400, Farbe
 * kommt aus --hue der Karte, das Licht dahinter ist CSS (.pa), damit keine SVG-IDs doppelt vorkommen. Bewegung (Cursor, Datenfluss, Scan) läuft per CSS nur, solange
 * die Karte vorne steht ([data-front], motion-work.css).
 */
export function ProjectArt({ kind }: { kind: ArtKind }) {
  return (
    <svg className={`pa pa--${kind}`} viewBox="0 0 640 400" aria-hidden="true" focusable="false">
      {ART[kind]}
      <Chrome title={TITLES[kind]} />
    </svg>
  );
}

const TITLES: Record<ArtKind, string> = {
  hub: 'neuralhub — luna',
  designer: 'omp-designer — visual review',
  terminal: 'multiTerminal — 4 panes',
  map: 'japanMap',
  host: 'VoidHost — servers',
};

function Chrome({ title }: { title: string }) {
  return (
    <g>
      <rect width="640" height="30" className="pa-bar" />
      <circle cx="18" cy="15" r="4" className="pa-dot" />
      <circle cx="32" cy="15" r="4" className="pa-dot" />
      <circle cx="46" cy="15" r="4" className="pa-dot" />
      <text x="320" y="19" textAnchor="middle" className="pa-mono pa-dim" fontSize="10">{title}</text>
    </g>
  );
}

/** Textzeile als abgerundeter Balken, wie Fliesstext aus der Ferne. */
const Line = ({ x, y, w, o = 0.16, h = 5 }: { x: number; y: number; w: number; o?: number; h?: number }) => (
  <rect x={x} y={y} width={w} height={h} rx={h / 2} fill="#fff" fillOpacity={o} />
);

const ART: Record<ArtKind, React.ReactNode> = {
  /* NeuralHub: Seitenleiste, Begrüssung wie im Dashboard, Lunas Kugel, Aufgaben rechts. */
  hub: (
    <g>
      <rect x="0" y="30" width="132" height="370" fill="#fff" fillOpacity=".025" />
      <circle cx="24" cy="54" r="6" className="pa-hue-fill" />
      <text x="38" y="58" className="pa-sans pa-bright" fontSize="12">NeuralHub</text>
      {['Home', 'Luna', 'Notes', 'Automations', 'Servers'].map((t, i) => (
        <g key={t}>
          {i === 1 && <rect x="10" y={78 + i * 28} width="112" height="22" rx="7" fill="#fff" fillOpacity=".07" />}
          <text x="22" y={93 + i * 28} className={`pa-sans ${i === 1 ? 'pa-bright' : 'pa-dim'}`} fontSize="11">{t}</text>
        </g>
      ))}
      <text x="160" y="76" className="pa-sans pa-bright" fontSize="20" letterSpacing="-.5">How can I help,</text>
      <text x="160" y="100" className="pa-sans pa-dim" fontSize="20" letterSpacing="-.5">Leandro?</text>
      <g className="pa-orb" transform="translate(300 214)">
        <circle r="74" className="pa-hue-stroke pa-ring" fill="none" strokeOpacity=".12" />
        <circle r="56" className="pa-hue-stroke pa-ring pa-ring--2" fill="none" strokeOpacity=".2" />
        <circle r="38" className="pa-hue-fill" fillOpacity=".18" />
        <circle r="26" className="pa-hue-fill" fillOpacity=".55" />
        <circle r="14" fill="#fff" fillOpacity=".85" />
      </g>
      <rect x="160" y="318" width="282" height="40" rx="14" fill="#fff" fillOpacity=".05" stroke="#fff" strokeOpacity=".1" />
      <text x="176" y="342" className="pa-sans pa-dim" fontSize="11">Ask Luna to run something…</text>
      <circle cx="420" cy="338" r="12" className="pa-hue-fill" />
      <path d="M415 338h10m-4-4 4 4-4 4" stroke="#0b0c0f" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <text x="468" y="62" className="pa-mono pa-dim" fontSize="9" letterSpacing="1.5">TODAY</text>
      {[['Morning brief', 'done'], ['Back up homelab', 'running'], ['Sort inbox', 'queued']].map(([t, s], i) => (
        <g key={t} transform={`translate(462 ${76 + i * 66})`}>
          <rect width="158" height="54" rx="12" fill="#fff" fillOpacity=".04" stroke="#fff" strokeOpacity=".08" />
          <text x="14" y="22" className="pa-sans pa-bright" fontSize="11">{t}</text>
          <circle cx="18" cy="38" r="3" className={s === 'queued' ? 'pa-dim-fill' : 'pa-hue-fill'} />
          <text x="28" y="41" className="pa-mono pa-dim" fontSize="9">{s}</text>
          {s === 'running' && (
            <g>
              <rect x="84" y="36" width="60" height="4" rx="2" fill="#fff" fillOpacity=".1" />
              <rect x="84" y="36" width="60" height="4" rx="2" className="pa-hue-fill pa-progress" />
            </g>
          )}
        </g>
      ))}
      <Line x={468} y={300} w={120} />
      <Line x={468} y={314} w={90} o={0.1} />
      <Line x={468} y={328} w={104} o={0.1} />
    </g>
  ),

  /* omp-designer: links das generische KI-Layout mit Befunden, rechts die überarbeitete Fassung. */
  designer: (
    <g>
      <text x="24" y="56" className="pa-mono pa-dim" fontSize="9" letterSpacing="1.5">BEFORE</text>
      <g transform="translate(24 66)">
        <rect width="282" height="300" rx="12" fill="#fff" fillOpacity=".03" stroke="#fff" strokeOpacity=".08" />
        <ellipse cx="141" cy="70" rx="120" ry="52" fill="#8b5cf6" fillOpacity=".35" />
        <ellipse cx="170" cy="58" rx="70" ry="34" fill="#ec4899" fillOpacity=".3" />
        <text x="141" y="70" textAnchor="middle" className="pa-sans" fill="#fff" fontSize="15">Unlock the power of AI</text>
        <Line x={81} y={82} w={120} o={0.3} />
        <rect x="101" y="96" width="80" height="18" rx="9" fill="#fff" fillOpacity=".5" />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${16 + i * 86} 150)`}>
            <rect width="78" height="96" rx="10" fill="#fff" fillOpacity=".05" stroke="#8b5cf6" strokeOpacity=".4" />
            <circle cx="39" cy="28" r="11" fill="#8b5cf6" fillOpacity=".5" />
            <Line x={14} y={52} w={50} o={0.25} />
            <Line x={18} y={64} w={42} o={0.14} />
            <Line x={22} y={74} w={34} o={0.14} />
          </g>
        ))}
        {/* Befunde der Review: nummerierte Marken. */}
        {[[236, 34, '1'], [141, 136, '2'], [266, 198, '3']].map(([x, y, n]) => (
          <g key={n} transform={`translate(${x} ${y})`} className="pa-mark">
            <circle r="10" className="pa-warn-fill" />
            <text y="3.5" textAnchor="middle" className="pa-mono" fill="#0b0c0f" fontSize="10">{n}</text>
          </g>
        ))}
        <rect className="pa-scan" x="0" y="0" width="282" height="2" />
      </g>
      <g transform="translate(24 380)">
        {['1 Stock gradient', '2 All centred', '3 Equal cards'].map((t, i) => (
          <text key={t} x={[0, 100, 186][i]} y="0" className="pa-mono pa-dim" fontSize="8.5">{t}</text>
        ))}
      </g>
      <text x="334" y="56" className="pa-mono pa-dim" fontSize="9" letterSpacing="1.5">AFTER</text>
      <g transform="translate(334 66)">
        <rect width="282" height="300" rx="12" fill="#fff" fillOpacity=".03" stroke="#fff" strokeOpacity=".08" />
        <text x="22" y="42" className="pa-mono pa-hue-text" fontSize="8" letterSpacing="1.5">STUDIO — 01</text>
        <text x="22" y="74" className="pa-sans pa-bright" fontSize="22" letterSpacing="-.8">Tools that</text>
        <text x="22" y="100" className="pa-sans pa-dim" fontSize="22" letterSpacing="-.8">earn their place.</text>
        <Line x={22} y={118} w={150} o={0.14} />
        <Line x={22} y={130} w={120} o={0.14} />
        <rect x="22" y="148" width="76" height="22" rx="11" className="pa-hue-fill" />
        <rect x="190" y="30" width="72" height="140" rx="8" className="pa-hue-fill" fillOpacity=".14" />
        <line x1="22" y1="196" x2="262" y2="196" stroke="#fff" strokeOpacity=".1" />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(22 ${212 + i * 26})`}>
            <text x="0" y="8" className="pa-mono pa-dim" fontSize="9">0{i + 1}</text>
            <Line x={28} y={3} w={[150, 110, 130][i]} o={0.18} />
          </g>
        ))}
        <g transform="translate(206 262)" className="pa-pass">
          <rect width="62" height="24" rx="12" className="pa-hue-fill" fillOpacity=".16" />
          <path d="M12 12l4 4 7-8" className="pa-hue-stroke" strokeWidth="2" fill="none" strokeLinecap="round" />
          <text x="28" y="16" className="pa-mono pa-hue-text" fontSize="9">pass</text>
        </g>
      </g>
    </g>
  ),

  /* multiTerminal: vier Fenster, eine Eingabe, alle führen dasselbe aus. */
  terminal: (
    <g>
      {[0, 1, 2, 3].map((i) => {
        const x = 16 + (i % 2) * 308, y = 44 + Math.floor(i / 2) * 146;
        const host = ['web-01', 'web-02', 'pi-garden', 'build'][i];
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect width="300" height="138" rx="10" fill="#000" fillOpacity=".35" stroke="#fff" strokeOpacity=".09" />
            <text x="12" y="20" className="pa-mono pa-dim" fontSize="9">{host}</text>
            <circle cx="286" cy="16" r="3" className="pa-hue-fill" />
            <text x="12" y="44" className="pa-mono" fontSize="10.5"><tspan className="pa-hue-text">~ $</tspan><tspan className="pa-bright"> git pull && npm run build</tspan></text>
            {[0, 1, 2, 3].map((l) => (
              <g key={l} className="pa-out" style={{ '--l': l + i * 0.35 } as React.CSSProperties}>
                <Line x={12} y={58 + l * 15} w={[180, 120, 210, 90][(l + i) % 4]} o={l === 3 ? 0 : 0.16} />
                {l === 3 && <text x="12" y={64 + l * 15} className="pa-mono pa-hue-text" fontSize="10">✓ built</text>}
              </g>
            ))}
          </g>
        );
      })}
      <g transform="translate(16 340)">
        <rect width="608" height="44" rx="12" className="pa-hue-fill" fillOpacity=".1" />
        <rect width="608" height="44" rx="12" fill="none" className="pa-hue-stroke" strokeOpacity=".45" />
        <text x="16" y="27" className="pa-mono pa-hue-text" fontSize="10.5" letterSpacing="1">BROADCAST → 4</text>
        <text x="136" y="27" className="pa-mono pa-bright" fontSize="11">git pull && npm run build</text>
        <rect x="314" y="16" width="7" height="14" className="pa-hue-fill pa-caret" />
      </g>
    </g>
  ),

  /* japanMap: Punktraster aus echten Landdaten, Städte, Bahnlinie, Ortskarte. */
  map: (
    <g>
      <g transform="translate(340 70)">
        <path d={dotsPath(JAPAN_DOTS)} className="pa-hue-stroke" strokeOpacity=".55" strokeWidth="3.2" strokeLinecap="round" />
        <path className="pa-rail pa-hue-stroke" d="M22 236 L54 221 L101 215 L106 209 L123 206 L167 196 L185 147 L193 56" fill="none" strokeWidth="1.6" />
        {[[167, 196, 'Tokyo'], [106, 209, 'Kyoto'], [101, 215, ''], [193, 56, 'Sapporo'], [22, 236, 'Fukuoka'], [185, 147, 'Sendai']].map(([x, y, name]) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
            <circle r="4.5" fill="#fff" />
            {name === 'Kyoto' && <circle r="12" className="pa-hue-stroke pa-ping" fill="none" strokeWidth="1.5" />}
            {name && <text x="9" y="4" className="pa-mono pa-bright" fontSize="9.5">{name}</text>}
          </g>
        ))}
      </g>
      <g transform="translate(24 50)">
        <rect width="196" height="36" rx="12" fill="#fff" fillOpacity=".05" stroke="#fff" strokeOpacity=".1" />
        <circle cx="20" cy="18" r="5" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" />
        <text x="34" y="22" className="pa-sans pa-dim" fontSize="11">Search places…</text>
        <text x="0" y="68" className="pa-mono pa-dim" fontSize="9" letterSpacing="1.5">LAYERS</text>
        {['Shrines and temples', 'Rail lines', 'Prefectures'].map((t, i) => (
          <g key={t} transform={`translate(0 ${84 + i * 30})`}>
            <rect width="26" height="14" rx="7" className={i < 2 ? 'pa-hue-fill' : ''} fill={i < 2 ? undefined : '#fff'} fillOpacity={i < 2 ? 0.8 : 0.12} />
            <circle cx={i < 2 ? 19 : 7} cy="7" r="5" fill="#fff" />
            <text x="36" y="11" className="pa-sans pa-bright" fontSize="11">{t}</text>
          </g>
        ))}
        <g transform="translate(0 196)">
          <rect width="196" height="122" rx="14" fill="#fff" fillOpacity=".05" stroke="#fff" strokeOpacity=".1" />
          <text x="16" y="30" className="pa-sans pa-bright" fontSize="16" letterSpacing="-.3">Kyoto</text>
          <text x="16" y="48" className="pa-mono pa-dim" fontSize="9">Kansai · 35.01° N 135.77° E</text>
          <Line x={16} y={66} w={150} />
          <Line x={16} y={78} w={120} o={0.1} />
          <rect x="16" y="94" width="70" height="16" rx="8" className="pa-hue-fill" fillOpacity=".2" />
          <text x="26" y="105" className="pa-mono pa-hue-text" fontSize="8.5">Open place</text>
        </g>
      </g>
    </g>
  ),

  /* VoidHost: Server, Tunnel ohne Portfreigabe, Synchronisation in die Cloud. */
  host: (
    <g>
      <text x="24" y="58" className="pa-mono pa-dim" fontSize="9" letterSpacing="1.5">SERVERS</text>
      {[['survival', 'online'], ['creative', 'online'], ['modded', 'sleeping']].map(([n, s], i) => (
        <g key={n} transform={`translate(24 ${70 + i * 58})`}>
          <rect width="200" height="48" rx="12" fill="#fff" fillOpacity=".04" stroke="#fff" strokeOpacity=".09" />
          <rect x="12" y="12" width="24" height="24" rx="6" className={s === 'online' ? 'pa-hue-fill' : 'pa-dim-fill'} fillOpacity=".3" />
          <text x="46" y="22" className="pa-sans pa-bright" fontSize="11.5">{n}</text>
          <circle cx="50" cy="34" r="3" className={s === 'online' ? 'pa-hue-fill pa-blink' : 'pa-dim-fill'} />
          <text x="58" y="37" className="pa-mono pa-dim" fontSize="9">{s}</text>
        </g>
      ))}
      <g transform="translate(24 260)">
        <rect width="200" height="104" rx="12" fill="#fff" fillOpacity=".04" stroke="#fff" strokeOpacity=".09" />
        <text x="14" y="24" className="pa-mono pa-dim" fontSize="9" letterSpacing="1.5">CLOUD SYNC</text>
        <text x="14" y="50" className="pa-sans pa-bright" fontSize="13">world/survival</text>
        <rect x="14" y="66" width="172" height="5" rx="2.5" fill="#fff" fillOpacity=".1" />
        <rect x="14" y="66" width="172" height="5" rx="2.5" className="pa-hue-fill pa-progress" />
        <text x="14" y="90" className="pa-mono pa-dim" fontSize="9">uploading region files</text>
      </g>
      {/* Tunnel-Diagramm: Geräte → Relais → Spieler. */}
      <g transform="translate(244 20) scale(.9)">
        {[[60, 120, 'Home PC'], [60, 290, 'Laptop']].map(([x, y, t]) => (
          <g key={t}>
            <path d={`M${Number(x) + 46} ${y} C 160 ${y}, 160 205, 214 205`} className="pa-hue-stroke pa-flow" fill="none" strokeWidth="1.6" />
            <rect x={Number(x) - 46} y={Number(y) - 20} width="92" height="40" rx="12" fill="#fff" fillOpacity=".05" stroke="#fff" strokeOpacity=".12" />
            <text x={x} y={Number(y) + 4} textAnchor="middle" className="pa-sans pa-bright" fontSize="11">{t}</text>
          </g>
        ))}
        <path d="M290 205 L 330 205" className="pa-hue-stroke pa-flow" fill="none" strokeWidth="1.6" />
        <g transform="translate(252 205)">
          <circle r="38" className="pa-hue-fill" fillOpacity=".12" />
          <circle r="38" className="pa-hue-stroke pa-ring" fill="none" strokeOpacity=".4" />
          <text y="-2" textAnchor="middle" className="pa-mono pa-bright" fontSize="10">SSH</text>
          <text y="12" textAnchor="middle" className="pa-mono pa-dim" fontSize="8.5">tunnel</text>
        </g>
        {/* Grasblock, isometrisch. */}
        <g transform="translate(330 150)">
          <path d="M0 30 L30 12 L60 30 L30 48 Z" className="pa-hue-fill" fillOpacity=".9" />
          <path d="M0 30 L30 48 L30 92 L0 74 Z" className="pa-hue-fill" fillOpacity=".45" />
          <path d="M60 30 L30 48 L30 92 L60 74 Z" className="pa-hue-fill" fillOpacity=".25" />
          <path d="M0 30 L30 48 L60 30" fill="none" stroke="#fff" strokeOpacity=".3" />
        </g>
        <text x="360" y="270" textAnchor="middle" className="pa-sans pa-bright" fontSize="11">players join</text>
        <text x="360" y="286" textAnchor="middle" className="pa-mono pa-dim" fontSize="8.5">no port forwarding</text>
      </g>
    </g>
  ),
};

/** "x,y x,y …" → ein Pfad aus Nullstrecken; mit runden Enden wird jede zum Punkt. */
function dotsPath(dots: string) {
  return dots.split(' ').map((p) => `M${p}h0`).join('');
}
