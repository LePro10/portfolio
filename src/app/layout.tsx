import type { Metadata, Viewport } from 'next';
import { DM_Sans, IBM_Plex_Mono, Inter } from 'next/font/google';
import { Nav } from '@/components/site/Nav';
import { Footer } from '@/components/site/Footer';
import { MOTION_SCRIPT, Reveal } from '@/components/site/Reveal';
import { profile, site } from '@/content/profile';
import '@/components/buttons/buttons.css';
import './globals.css';
import './pages.css';
// Bewegung je Bereich, nach den Grundstilen geladen, damit sie gezielt überschreiben können.
import './motion-hero.css';
import './motion-work.css';
import './motion-sections.css';
import './motion-lab.css';
import './motion-chrome.css';

const sans = DM_Sans({ subsets: ['latin'], variable: '--font-sans', axes: ['opsz'], display: 'swap' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono', display: 'swap' });
const button = Inter({ subsets: ['latin'], weight: ['500', '600'], variable: '--font-button', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${profile.name} — AI, tools and interfaces`, template: `%s · ${profile.name}` },
  description: 'I build AI tools, agents and the interfaces around them. Portfolio, services and a public AI Lab where models build real websites from the same prompts.',
  openGraph: { type: 'website', siteName: profile.name, url: site.url },
};

export const viewport: Viewport = { themeColor: '#090a0c', colorScheme: 'dark', viewportFit: 'cover' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${button.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_SCRIPT }} />
      </head>
      <body id="top">
        <Reveal />
        <a href="#main" className="pf-skip">Skip to content</a>
        <Nav />
        <div className="grain" aria-hidden="true" />
        {children}
        <Footer />
      </body>
    </html>
  );
}
