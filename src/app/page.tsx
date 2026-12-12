import { pageMetadata } from '@/content/metadata';
import Link from 'next/link';
import { RainbowButton } from '@/components/buttons/RainbowButton';
import { ShinyButton } from '@/components/buttons/ShinyButton';
import { ApproachFlow } from '@/components/approach/ApproachFlow';
import { HomeScene } from '@/components/home/HomeScene';
import { ProximityText } from '@/components/home/ProximityText';
import { ToolDock } from '@/components/home/ToolDock';
import { LabTunnel, type TunnelRun } from '@/components/lab/LabTunnel';
import { CopyEmail, HorizonGlow, Magnetic } from '@/components/sections/ContactMotion';
import { Light } from '@/components/light/Light';
import { WorkOrbit } from '@/components/work/WorkOrbit';
import { profile, projects } from '@/content/profile';
import { gallery } from '@/content/lab';
import { home } from '@/content/home';
import { labStats, loadLab, type LabCollection } from '@/lab/load';

export const metadata = pageMetadata('/');

/** Läufe für den Tunnel: Empfehlungen zuerst, dann die Sammlungen im Reissverschluss, damit es abwechselt. */
function tunnelRuns(collections: LabCollection[]): TunnelRun[] {
  const lists = collections.map((c) => c.runs.filter((r) => r.shot).map((r) => ({ key: `${c.slug}/${r.slug}`, model: r.model, href: r.href, shot: r.shot!, collection: c.title, featured: !!r.featured })));
  const out: (TunnelRun & { featured: boolean })[] = [];
  for (let i = 0; lists.some((l) => i < l.length); i++) for (const l of lists) if (l[i]) out.push(l[i]);
  return [...out.filter((r) => r.featured), ...out.filter((r) => !r.featured)];
}

export default function HomePage() {
  const { collections } = loadLab();
  const stats = labStats(collections);
  const runs = tunnelRuns(collections);
  // Der kurze Prompt passt in die Mitte; der lange (BIGGY) steht im Lab.
  const short = [...collections].sort((x, y) => x.prompt.length - y.prompt.length)[0];
  const prompt = short ? short.prompt.split('\n').filter(Boolean) : [];

  return (
    <>
      <HomeScene />
      <main id="main">
        <div className="scene-track">
          <section className="study mountain-title" aria-label={home.role}>
            <div className="index">{home.role}</div>
            {/* Name steigt Buchstabe für Buchstabe aus einer Maske (motion-hero.css); Screenreader lesen den ganzen Namen. */}
            <h1 className="hero-name">
              <span className="pf-sr">{profile.name}</span>
              <span aria-hidden="true">
                {profile.name.split(' ').map((word, w, words) => (
                  <span key={w} className="hero-word">
                    {[...word].map((ch, c) => (
                      <span key={c} className="hero-char" style={{ '--i': words.slice(0, w).join('').length + c } as React.CSSProperties}>{ch}</span>
                    ))}
                  </span>
                ))}
              </span>
            </h1>
            <p className="hero-sub">{home.intro}</p>
            <div className="hero-actions">
              <a href={`#project-${projects[0].slug}`}>{home.work}
                <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v14m-6-6 6 6 6-6" /></svg>
              </a>
              <a href={profile.github} target="_blank" rel="noreferrer">{home.github}
                <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16 16 4M5 4h11v11" /></svg>
              </a>
            </div>
          </section>
          <span id="about" className="scene-anchor" />
          <section className="study earth-title" aria-label={home.about}>
            <div className="index">{home.about}</div>
            <h2>{home.title}</h2>
            <p className="about-copy">{home.bio}</p>
            <dl className="about-stats">
              <div><dt>{home.projects}</dt><dd data-earth-count={projects.length}>{projects.length}</dd></div>
              <div><dt>{home.experiments}</dt><dd data-earth-count={stats.runs}>{stats.runs}</dd></div>
              <div><dt>{home.languages}</dt><dd data-earth-count={profile.languages}>{profile.languages}</dd></div>
            </dl>
          </section>
        </div>

        <section id="work" className="pf-section pf-work">
          <Light palette="night" seed={6} className="pf-light--top pf-light--soft" />
          <header className="pf-section__head" data-reveal="">
            <span className="index">{home.selected}</span>
            <h2>{home.projectsTitle[0]}<br /><span className="pf-soft">{home.projectsTitle[1]}</span></h2>
            <p>{home.projectsIntro}</p>
          </header>
          <WorkOrbit />
          <div className="pf-section__cta" data-reveal="">
            <RainbowButton href={profile.github} target="_blank" rel="noopener noreferrer">{home.all} ↗</RainbowButton>
          </div>
        </section>

        <section id="approach" className="pf-section pf-approach">
          <Light palette="moss" seed={8} className="pf-light--band" />
          <span className="index" data-reveal="">{home.process}</span>
          <ProximityText text={home.statement} />
          <ApproachFlow />
          <div className="pf-tools" data-reveal="">
            <p><span className="index">{home.everyday}</span>{home.tools}</p>
            <ToolDock size={62} />
          </div>
        </section>

        <section id="lab" className="pf-section pf-lab">
          <LabTunnel
            runs={runs}
            prompt={prompt}
            end={(
              <>
                <dl className="pf-figures--inline">
                  <div><dt>{home.sites}</dt><dd>{stats.runs}</dd></div>
                  <div><dt>{home.models}</dt><dd>{stats.models}</dd></div>
                  <div><dt>{home.prompts}</dt><dd>{stats.prompts}</dd></div>
                </dl>
                <p>{home.labEnd}</p>
                <RainbowButton href="/lab">{home.labLink}</RainbowButton>
              </>
            )}
          >
            <span className="index">{home.lab} · {stats.runs} {home.sites}</span>
            <h2>{gallery.title[0]}<br /><span className="pf-soft">{gallery.title[1]}</span></h2>
            <p className="pf-tunnel__lead">{home.labIntro}</p>
            <Link className="pf-inline-link" href="/lab">{home.labLink} ↗</Link>
          </LabTunnel>
        </section>

        <section id="contact" className="pf-section pf-contact">
          <Light palette="ember" seed={11} className="pf-light--bottom" />
          <HorizonGlow />
          <span className="index" data-reveal="">{home.contact}</span>
          <h2 data-reveal="" style={{ '--d': '.08s' } as React.CSSProperties}>{home.contactTitle[0]}<br /><span className="pf-soft">{home.contactTitle[1]}</span></h2>
          <p data-reveal="" style={{ '--d': '.16s' } as React.CSSProperties}>{home.available} <Link href="/services" className="pf-inline-link">{home.services}</Link></p>
          <div className="pf-contact__actions" data-reveal="" style={{ '--d': '.24s' } as React.CSSProperties}>
            <Magnetic><ShinyButton href={`mailto:${profile.email}`}>{home.mail}</ShinyButton></Magnetic>
            <a className="pf-textlink" href={profile.github} target="_blank" rel="noreferrer">GitHub <span>@LePro10</span> ↗</a>
          </div>
          <div className="pf-contact__copy" data-reveal="" style={{ '--d': '.32s' } as React.CSSProperties}>
            <CopyEmail email={profile.email} />
          </div>
        </section>
      </main>
    </>
  );
}
