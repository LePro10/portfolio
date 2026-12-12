import Link from 'next/link';
import { pageMetadata } from '@/content/metadata';
import { RainbowButton } from '@/components/buttons/RainbowButton';
import { ShinyButton } from '@/components/buttons/ShinyButton';
import { Spotlight } from '@/components/chrome/Spotlight';
import { Light } from '@/components/light/Light';
import type { Palette } from '@/components/light/palettes';
import { profile } from '@/content/profile';
import { faq, packages, process, services } from '@/content/services';

export const metadata = pageMetadata('/services');

/** Jedes Paket hat sein eigenes Licht: kühl für Websites, Luna für Apps, Glut für KI. */
const PACKAGE_LIGHT: Palette[] = ['ice', 'luna', 'ember'];

export default function ServicesPage() {
  return (
    <main id="main" className="pf-page pf-services" style={{ '--hue': 'var(--pf-t-sand)' } as React.CSSProperties}>
      <header className="pf-page__head" data-reveal="">
        <span className="index">Services · {packages.length} packages</span>
        <h1>{services.title[0]}<br /><span className="pf-soft">{services.title[1]}</span></h1>
        <p>{services.lead}</p>
        <div className="pf-service-links">
          <ShinyButton href={`mailto:${profile.email}${services.email(services.request)}`}>{services.intro}</ShinyButton>
          <Link className="pf-inline-link" href="/#work">{services.examples} ↗</Link>
        </div>
      </header>

      <section className="pf-page__block pf-packages" aria-label="Packages">
        {packages.map((p, i) => (
          <article key={p.title} id={p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')} className="pf-package pf-card" data-reveal="" style={{ '--d': `${i * 0.08}s` } as React.CSSProperties}>
            <Light palette={PACKAGE_LIGHT[i % PACKAGE_LIGHT.length]} seed={i + 2} intensity={0.7} className="pf-package__light" />
            <span className="pf-spot" data-spot="" aria-hidden="true" />
            <span className="pf-package__nr">{String(i + 1).padStart(2, '0')}</span>
            <div>
              <h2>{p.title}</h2>
              <p>{p.audience}</p>
              <p className="pf-package__tags">{p.tags}</p>
              <a className="pf-inline-link" href={`mailto:${profile.email}${services.email(p.title)}`}>{p.action} ↗</a>
            </div>
            <ul>{p.scope.map((s, j) => <li key={s} style={{ '--j': j } as React.CSSProperties}>{s}</li>)}</ul>
          </article>
        ))}
        <Spotlight selector=".pf-package" />
      </section>

      <section id="process" className="pf-page__block">
        <span className="index">Process</span>
        <h2 className="pf-page__h2">How I work.</h2>
        <ol className="pf-steps" data-reveal="">
          {process.map((s, i) => (
            <li key={s.title}><span>{i + 1}</span><h3>{s.title}</h3><p>{s.description}</p></li>
          ))}
        </ol>
      </section>

      <section id="faq" className="pf-page__block">
        <span className="index">Questions</span>
        <h2 className="pf-page__h2">Honest answers.</h2>
        <div className="pf-faq" data-reveal="">
          {faq.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="pf-page__block pf-page__cta" data-reveal="">
        <h2 className="pf-page__h2">{services.last}</h2>
        <p>{services.next}</p>
        <div className="pf-contact__actions">
          <ShinyButton href={`mailto:${profile.email}?subject=${encodeURIComponent(services.request)}`}>Email me</ShinyButton>
          <RainbowButton href="/#work">See my work</RainbowButton>
        </div>
      </section>
    </main>
  );
}
