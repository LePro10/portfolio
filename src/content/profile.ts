/** All portfolio copy lives here, so text edits never touch layout code. */

export const profile = {
  name: 'Leandro Probst',
  age: 16,
  /** Öffentliche Repos von LePro10 (gh api users/LePro10 → public_repos, Stand 2026-10-31). Mit privaten: 40. */
  repos: 23,
  /**
   * Programmiersprachen = Hauptsprachen aller eigenen Repos inkl. privater laut GitHub, ohne
   * Auszeichnung (HTML, CSS): TypeScript, JavaScript, C#, PHP, Python, Dart, Java. Stand 2026-10-31.
   */
  languages: 7,
  location: 'Switzerland',
  github: 'https://github.com/LePro10',
  email: 'contact@neuralhub.dev',
};

/** Lichtfarben aus der Dashboard-Palette (Tokens --pf-t-* in globals.css). */
export type Hue = 'ice' | 'azure' | 'lilac' | 'sand' | 'ember' | 'mint';
/** Welche Illustration (components/work/ProjectArt.tsx) ein Projekt zeigt. */
export type ArtKind = 'hub' | 'designer' | 'terminal' | 'map' | 'host';

export interface Project {
  /** Anker für Links aus dem Footer: /#project-<slug>. */
  slug: string;
  name: string;
  /** Was es ist, in zwei, drei Worten. */
  kind: string;
  stack: string;
  summary: string;
  /** Longer text, shown next to the card when it faces the front. */
  details: string;
  tags: string[];
  art: ArtKind;
  /** Echter Screenshot des Projekts (public/work/). Ohne Bild bleibt die Illustration. */
  image?: { src: string; alt: string; width: number; height: number; caption?: string };
  /** Eigene Lichtfarbe: Karte, Schrift und Hintergrund leuchten darin. */
  hue: Hue;
  /** Public repositories link out; private ones are listed without a link. */
  url?: string;
}

/** Reihenfolge = Reihenfolge im Karussell. VoidHost zuletzt: läuft, aber ruhiger. */
export const projects: Project[] = [
  {
    slug: 'neuralhub', image: { src: '/work/neuralhub.webp', alt: 'The Luna landing page at luna.neuralhub.dev', width: 1440, height: 900, caption: 'luna.neuralhub.dev' }, name: 'NeuralHub', kind: 'AI dashboard', stack: 'TypeScript', hue: 'lilac', art: 'hub',
    summary: 'I built a self-hosted dashboard to keep my notes, tools and automations in one place.',
    details: 'Luna is the agent behind it. I can give her a task, ask her to look something up and read the result in the same interface.',
    tags: ['Agents', 'Dashboard', 'Self-hosted'],
  },
  {
    slug: 'omp-designer', image: { src: '/work/omp-designer.webp', alt: 'A landing page generated with omp-designer: the Kinematica golden-gallery example', width: 1440, height: 900, caption: 'golden gallery' }, name: 'omp-designer', kind: 'Design tooling for agents', stack: 'JavaScript', hue: 'sand', art: 'designer',
    summary: 'A design workflow that lets the Pi coding agent review its own work.',
    details: 'The agent takes screenshots, checks them against design rules and revises the layout. The gallery shows what the workflow produces.',
    tags: ['AI tooling', 'Design systems', 'Visual review'], url: 'https://github.com/LePro10/omp-designer',
  },
  {
    slug: 'multiterminal', image: { src: '/work/multiterminal.webp', alt: 'multiTerminal showing six terminal panes in a grid', width: 1500, height: 950 }, name: 'multiTerminal', kind: 'Desktop app', stack: 'Electron', hue: 'mint', art: 'terminal',
    summary: 'I wanted to send one command to several terminals without switching windows.',
    details: 'I can split the window into panes, save the layout and broadcast input to every pane. I use it for server work and parallel builds.',
    tags: ['Developer tools', 'Electron', 'Open source'], url: 'https://github.com/LePro10/multiTerminal',
  },
  {
    slug: 'japanmap', image: { src: '/work/japanmap.webp', alt: 'An aerial view of the 3D Japanese landscape in japanMap', width: 1216, height: 528 }, name: 'japanMap', kind: 'Interactive map', stack: 'TypeScript', hue: 'ice', art: 'map',
    summary: 'An interactive 3D landscape for exploring Japan, region by region.',
    details: 'The map itself is the interface. I put places and data layers in their geographic context so you can explore them together.',
    tags: ['Maps', 'Data', 'Interaction'], url: 'https://github.com/LePro10/japanMap',
  },
  {
    slug: 'voidhost', name: 'VoidHost', kind: 'Server hosting', stack: 'C#', hue: 'ember', art: 'host',
    summary: 'A way to run a Minecraft server on your own devices and keep the world in sync.',
    details: 'SSH tunnels make the server reachable without port forwarding. Cloud saves and a shared control panel let me manage several machines.',
    tags: ['Networking', 'Infrastructure', 'C#'],
  },
];

/**
 * Approach als Ablauf: so entsteht bei mir ein Projekt. Jede Stufe nennt die Werkzeuge,
 * die dort wirklich im Einsatz sind (ersetzt die alte Stack-Liste).
 */
export const approach = [
  {
    step: 'Conversation',
    title: 'It starts as a conversation.',
    text: 'I describe the problem to a model, argue with the plan and cut it down until it is small enough to build.',
    tools: ['Claude Code', 'Codex', 'Agents', 'MCP'],
  },
  {
    step: 'Code',
    title: 'It becomes code I can read.',
    text: 'Every line the model writes, I read, change or delete. If I cannot explain it, it does not ship.',
    tools: ['TypeScript', 'JavaScript', 'C#', 'PHP', 'Dart'],
  },
  {
    step: 'Running',
    title: 'It ends where it actually works.',
    text: 'On a screen, a server or a Raspberry Pi. Done means someone uses it, starting with me.',
    tools: ['React', 'Three.js', 'Electron', 'SSH', 'Raspberry Pi'],
  },
];

/** Everyday tools for the dock in Approach. `fit` balances each logo's optical size on its tile. */
export const tools: { label: string; icon: string; fit?: string }[] = [
  { label: 'Claude', icon: '/tools/claude.svg', fit: '56%' },
  { label: 'Codex', icon: '/tools/codex.svg', fit: '60%' },
  { label: 'BridgeMind One', icon: '/tools/bridgemind.svg', fit: '58%' },
  { label: 'Obsidian', icon: '/tools/obsidian.svg', fit: '50%' },
  { label: 'GitHub', icon: '/tools/github.svg', fit: '54%' },
  { label: 'Vercel', icon: '/tools/vercel.svg', fit: '44%' },
  { label: 'VS Code', icon: '/tools/vscode.svg', fit: '54%' },
  { label: 'Open WebUI', icon: '/tools/openwebui.svg', fit: '54%' },
];

/** Navigation. `section` verbindet einen Link mit dem Anker, der ihn beim Scrollen aktiv markiert. */
export const nav = [
  { label: 'Index', href: '/', note: 'Back to the start' },
  { label: 'About', href: '/#about', note: 'Who I am', section: 'about' },
  { label: 'Work', href: '/#work', note: `${projects.length} projects`, section: 'work' },
  { label: 'Lab', href: '/lab', note: 'Models building websites', section: 'lab' },
  { label: 'Services', href: '/services', note: 'Packages and process' },
  { label: 'Contact', href: '/#contact', note: 'Email or GitHub', section: 'contact' },
];

export const site = {
  url: 'https://neuralhub.dev',
  /** Privates Dashboard, eigener Host und eigenes Repo. Nur verlinkt. */
  dashboard: 'https://dashboard.neuralhub.dev',
  /** Quellcode dieser Seite (öffentlich). */
  source: 'https://github.com/LePro10/portfolio',
};

export interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

/** Footer-Spalten. Lab-Links (Sammlungen, Empfehlungen) ergänzt Footer.tsx aus den Lab-Daten. */
export const footer: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Index',
    links: [
      { label: 'About', href: '/#about' },
      { label: 'Selected work', href: '/#work' },
      { label: 'Approach', href: '/#approach' },
      { label: 'AI Lab', href: '/#lab' },
      { label: 'Contact', href: '/#contact' },
    ],
  },
  {
    title: 'Work',
    links: projects.map((p) => ({ label: p.name, href: `/#project-${p.slug}` })),
  },
  {
    title: 'Services',
    links: [
      { label: 'Websites', href: '/services#website' },
      { label: 'Web apps', href: '/services#web-app' },
      { label: 'AI integration', href: '/services#ai-integration' },
      { label: 'Process', href: '/services#process' },
      { label: 'Questions', href: '/services#faq' },
    ],
  },
  {
    title: 'Elsewhere',
    links: [
      { label: 'GitHub', href: profile.github, external: true },
      { label: 'Email', href: `mailto:${profile.email}`, external: true },
      { label: 'Dashboard', href: site.dashboard, external: true },
      { label: 'Site source', href: site.source, external: true },
    ],
  },
];
