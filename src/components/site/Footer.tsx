import Link from 'next/link';
import { BackToTop } from '@/components/chrome/BackToTop';
import { ZurichClock } from '@/components/chrome/ZurichClock';
import { footer, profile, type FooterLink } from '@/content/profile';
import { loadLab } from '@/lab/load';

/** Lab-Spalte aus den Lab-Daten: alle Seiten, je Prompt ein Link, die Empfehlungen direkt (Seitentitel). */
function labColumn(): { title: string; links: FooterLink[] } {
  const { collections } = loadLab();
  const picks = collections.flatMap((c) => c.runs.filter((r) => r.featured).map((r) => ({ label: r.featured!, href: r.href, external: true })));
  return {
    title: 'AI Lab',
    links: [
      { label: 'All sites', href: '/lab' },
      ...collections.map((c) => ({ label: `${c.title} prompt`, href: `/lab#${c.slug}` })),
      ...picks,
    ],
  };
}

function FooterAnchor({ link }: { link: FooterLink }) {
  const label = <>{link.label}{link.external && <span aria-hidden="true"> ↗</span>}</>;
  return link.external || link.href.startsWith('mailto:')
    ? <a href={link.href} target={link.href.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer">{label}</a>
    : <Link href={link.href}>{label}</Link>;
}

/**
 * Abschluss jeder Seite: oben Linkspalten wie ein klassischer Footer, daneben die echte
 * Ortszeit, darunter der Name als grosse, weiche Wortmarke, die beim Hereinscrollen
 * Buchstabe für Buchstabe aufsteigt (Reveal).
 */
export function Footer() {
  const columns = [...footer.slice(0, 2), labColumn(), ...footer.slice(2)];
  return (
    <footer className="pf-site-footer pf-signoff">
      <div className="pf-signoff__top">
        <div className="pf-signoff__intro">
          <p className="pf-signoff__pitch">AI tools, agents and the interfaces around them.</p>
          <a className="pf-signoff__mail" href={`mailto:${profile.email}`}>{profile.email}</a>
          <p className="pf-signoff__clock"><span>Local time in {profile.location}</span><ZurichClock /></p>
        </div>
        <nav className="pf-signoff__cols" aria-label="Footer">
          {columns.map((col) => (
            <div key={col.title}>
              <h2>{col.title}</h2>
              <ul>{col.links.map((l) => <li key={l.href + l.label}><FooterAnchor link={l} /></li>)}</ul>
            </div>
          ))}
        </nav>
      </div>
      <p className="pf-signoff__mark" data-reveal="">
        <span className="pf-sr">{profile.name}</span>
        <span aria-hidden="true">
          {[...profile.name].map((c, i) => <span key={i} style={{ '--i': i } as React.CSSProperties}>{c === ' ' ? '\u00a0' : c}</span>)}
        </span>
      </p>
      <div className="pf-footer">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <span>Self-hosted in {profile.location}. No templates, no tracking.</span>
        <BackToTop label="Back to top" />
      </div>
    </footer>
  );
}
