'use client';

import { labText } from '@/content/lab';

/**
 * „Zufall“: öffnet eine zufällige Lab-Seite. Ohne JS bleibt es ein normaler Link ins Lab;
 * mit JS wählt der Klick clientseitig (nicht beim Rendern, damit der Export statisch und
 * die Hydration stabil bleibt). Das Ziel läuft in einer eigenen Sandbox, deshalb gleicher Tab.
 */
export function SurpriseButton({ hrefs, className = '' }: { hrefs: string[]; className?: string }) {
  return (
    <a
      href="/lab"
      className={`pf-surprise ${className}`}
      title={labText.surpriseHint}
      onClick={(e) => {
        if (!hrefs.length || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        location.assign(hrefs[Math.floor(Math.random() * hrefs.length)]);
      }}
    >
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <rect x="3" y="3" width="14" height="14" rx="3.5" />
        <circle cx="7.5" cy="7.5" r=".9" /><circle cx="12.5" cy="12.5" r=".9" /><circle cx="12.5" cy="7.5" r=".9" /><circle cx="7.5" cy="12.5" r=".9" />
      </svg>
      {labText.surprise}
    </a>
  );
}
