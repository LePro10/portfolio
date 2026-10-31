import type { Project } from '@/content/profile';
import { ProjectArt } from './ProjectArt';

/**
 * Bild eines Projekts: gibt es einen echten Screenshot, steht er im Fensterrahmen mit
 * Hinweis auf die Quelle; sonst bleibt die gezeichnete Illustration (private Projekte).
 * `decorative` für den Ring (aria-hidden), dort braucht das Bild keinen eigenen alt-Text.
 */
export function ProjectShot({ project: p, decorative = false }: { project: Project; decorative?: boolean }) {
  const img = p.image;
  if (!img) return <ProjectArt kind={p.art} />;
  return (
    <figure className="pf-shot">
      <div className="pf-shot__bar" aria-hidden="true"><i /><i /><i /></div>
      {/* Statischer Export ohne Bild-Optimierer: Bilder liegen schon fertig verkleinert in public/work/. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={img.src} alt={decorative ? '' : img.alt} width={img.width} height={img.height} loading="lazy" decoding="async" draggable={false} />
      {img.caption && <figcaption>{img.caption}</figcaption>}
    </figure>
  );
}
