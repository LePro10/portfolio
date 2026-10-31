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
import { labStats, loadLab, type LabCollection } from '@/lab/load';

const AGE_WORDS: Record<number, string> = { 15: 'Fifteen', 16: 'Sixteen', 17: 'Seventeen', 18: 'Eighteen', 19: 'Nineteen', 20: 'Twenty' };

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
          <section className="study mountain-title" aria-label="Introduction">
            <div className="index">Portfolio · {profile.location}</div>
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
            <p className="hero-sub">I build AI tools, agents and the interfaces around them.</p>
          </section>
          <span id="about" className="scene-anchor" />
          <section className="study earth-title" aria-label="About">
            <div className="index">About</div>
            <h2>{AGE_WORDS[profile.age] ?? profile.age}, from {profile.location}.</h2>
            <p className="about-copy">Most of my time goes where AI meets real software: agents that do actual work, tools that make me faster, and interfaces that make both usable. Most of my repositories started as something I needed myself.</p>
          </section>
          <dl className="about-stats earth-stats">
            <div><dt>Age</dt><dd data-earth-count={profile.age}>{profile.age}</dd></div>
            <div><dt>Public repos</dt><dd data-earth-count={profile.repos}>{profile.repos}</dd></div>
            <div><dt>Languages</dt><dd data-earth-count={profile.languages}>{profile.languages}</dd></div>
          </dl>
          <div className="footer" aria-hidden="true">
            <div className="instruction"><span className="mountain-instruction">MOVE TO LIGHT THE RIDGE</span><span className="earth-instruction">MOVE TO ILLUMINATE</span><span className="touch-instruction">TOUCH TO INTERACT</span></div>
            <div className="scroll-cue"><span className="mountain-instruction">SCROLL TO EXPLORE</span><span className="earth-instruction">SCROLL FOR WORK</span><span className="hero-drop"><i /></span></div>
            <span className="medium">GENERATIVE / REALTIME</span>
          </div>
        </div>

        <section id="work" className="pf-section pf-work">
          <Light palette="night" seed={6} className="pf-light--top pf-light--soft" />
          <header className="pf-section__head" data-reveal="">
            <span className="index">Selected work · {projects.length} projects</span>
            <h2>Things I built<br /><span className="pf-soft">and still use.</span></h2>
            <p>Five projects, from agents to infrastructure. Scroll to turn the ring; public ones link to their repository.</p>
          </header>
          <WorkOrbit />
          <div className="pf-section__cta" data-reveal="">
            <RainbowButton href={profile.github} target="_blank" rel="noopener noreferrer">All repositories ↗</RainbowButton>
          </div>
        </section>

        <section id="approach" className="pf-section pf-approach">
          <Light palette="moss" seed={8} className="pf-light--band" />
          <span className="index" data-reveal="">Approach</span>
          <ProximityText text="Most of what I build starts as a conversation with a model and ends as code I understand line by line. The part I care about is where it actually works." />
          <ApproachFlow />
          <div className="pf-tools" data-reveal="">
            <p><span className="index">Every day</span>Open on my machine right now, from the models I think with to where the code ships.</p>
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
                  <div><dt>Sites</dt><dd>{stats.runs}</dd></div>
                  <div><dt>Models</dt><dd>{stats.models}</dd></div>
                  <div><dt>Prompts</dt><dd>{stats.prompts}</dd></div>
                </dl>
                <p>Every one of them opens exactly as the model built it.</p>
                <RainbowButton href="/lab">Open the Lab</RainbowButton>
              </>
            )}
          >
            <span className="index">AI Lab · {stats.runs} sites</span>
            <h2>One prompt.<br /><span className="pf-soft">Every model.</span></h2>
            <p className="pf-tunnel__lead">I give AI models the same prompt and publish the websites they build, untouched.<span className="pf-tunnel__hint"> Scroll to fly through all {stats.runs}.</span></p>
          </LabTunnel>
        </section>

        <section id="contact" className="pf-section pf-contact">
          <Light palette="ember" seed={11} className="pf-light--bottom" />
          <HorizonGlow />
          <span className="index" data-reveal="">Contact</span>
          <h2 data-reveal="" style={{ '--d': '.08s' } as React.CSSProperties}>Got something that<br /><span className="pf-soft">needs building?</span></h2>
          <p data-reveal="" style={{ '--d': '.16s' } as React.CSSProperties}>Open for internships, collaborations and client projects. <Link href="/services" className="pf-inline-link">See what I offer →</Link></p>
          <div className="pf-contact__actions" data-reveal="" style={{ '--d': '.24s' } as React.CSSProperties}>
            <Magnetic><ShinyButton href={`mailto:${profile.email}`}>Email me</ShinyButton></Magnetic>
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
