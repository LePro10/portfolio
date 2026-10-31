import type { Metadata } from 'next';
import { CopyButton } from '@/components/lab/CopyButton';
import { LabGallery, type GalleryRun } from '@/components/lab/LabGallery';
import { ShotWall } from '@/components/lab/ShotWall';
import { SurpriseButton } from '@/components/lab/SurpriseButton';
import { RainbowButton } from '@/components/buttons/RainbowButton';
import { ShinyButton } from '@/components/buttons/ShinyButton';
import { profile } from '@/content/profile';
import { STACK_LABEL } from '@/lab/labels';
import { labStats, loadLab } from '@/lab/load';

export const metadata: Metadata = {
  title: 'AI Lab',
  description: 'AI models get the same prompt and build a real website. Every site that came out can be opened exactly as the model built it.',
};

/** Jede Sammlung trägt ihre eigene Lichtfarbe. */
const COLLECTION_HUES = ['lilac', 'mint', 'sand'] as const;

export default function LabPage() {
  const { collections } = loadLab();
  const stats = labStats(collections);
  const all: GalleryRun[] = collections.flatMap((c) => c.runs.map((r) => ({
    key: `${c.slug}/${r.slug}`,
    model: r.model,
    href: r.href,
    shot: r.shot,
    stack: STACK_LABEL[r.stack],
    collection: c.slug,
    collectionTitle: c.title,
    featured: r.featured,
  })));
  // Empfehlungen zuerst, danach alle Modelle alphabetisch über beide Prompts hinweg.
  const runs = [...all].sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || a.model.localeCompare(b.model, 'en', { numeric: true }));
  const shots = runs.flatMap((r) => (r.shot ? [r.shot] : []));

  return (
    <main id="main" className="pf-page pf-labpage" style={{ '--hue': 'var(--pf-t-ice)' } as React.CSSProperties}>
      <header className="pf-labhero">
        <ShotWall shots={shots} />
        <div className="pf-labhero__copy">
          <span className="index">AI Lab · {stats.runs} sites</span>
          <h1>One prompt.<br /><span className="pf-soft">Every model.</span></h1>
          <p>
            Models get the same prompt and build a real website. Each one is served exactly as the model built it, without
            fixes afterwards. Open any of them and click around.
          </p>
          <dl className="pf-labhero__stats">
            <div><dt>Sites</dt><dd data-count={stats.runs}>{stats.runs}</dd></div>
            <div><dt>Models</dt><dd data-count={stats.models}>{stats.models}</dd></div>
            <div><dt>Prompts</dt><dd data-count={stats.prompts}>{stats.prompts}</dd></div>
          </dl>
          <SurpriseButton hrefs={runs.map((r) => r.href)} className="pf-surprise--hero" />
        </div>
      </header>

      <section className="pf-page__block pf-prompts" aria-label="Prompts">
        {collections.map((c, i) => (
          <article
            key={c.slug}
            id={c.slug}
            className="pf-promptcard pf-card"
            data-reveal=""
            style={{ '--hue': `var(--pf-t-${COLLECTION_HUES[i % COLLECTION_HUES.length]})`, '--d': `${i * 0.08}s` } as React.CSSProperties}
          >
            <header>
              <span className="index">Prompt {String.fromCharCode(65 + i)} · {c.runs.length} sites</span>
              <h2>{c.title}</h2>
              <p>{c.description}</p>
            </header>
            <details className="pf-promptcard__text">
              <summary>
                <span className="pf-promptcard__first">{c.prompt.split('\n').filter(Boolean).slice(0, 2).join(' ')}</span>
                <span className="pf-promptcard__more">Read the full prompt</span>
              </summary>
              <div className="pf-prompt__body">
                <CopyButton text={c.prompt} label="Copy prompt" />
                <pre>{c.prompt}</pre>
              </div>
            </details>
          </article>
        ))}
      </section>

      <section className="pf-page__block pf-gallery-block" aria-label="All sites">
        <LabGallery runs={runs} collections={collections.map((c) => ({ slug: c.slug, title: c.title }))} />
      </section>

      <section className="pf-page__block pf-page__cta" data-reveal="">
        <h2 className="pf-page__h2">Got something that<br /><span className="pf-soft">needs building?</span></h2>
        <div className="pf-contact__actions">
          <ShinyButton href={`mailto:${profile.email}`}>Email me</ShinyButton>
          <RainbowButton href="/#work">See my work</RainbowButton>
        </div>
      </section>
    </main>
  );
}
