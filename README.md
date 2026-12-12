# Portfolio — neuralhub.dev

Leandro Probsts Portfolio: Partikel-Startseite (Three.js), Services und ein
öffentliches AI Lab: dieselben Prompts, jede funktionierende Seite, die ein Modell daraus gebaut hat.

Next.js 16 als **statischer Export**, ausgeliefert von Caddy in einem eigenen
LXC. Das private Dashboard ist ein anderes Repo auf einem anderen Host.

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm validate     # lint, typecheck, test, build
pnpm build && pnpm preview   # out/ mit den Produktionsregeln, http://localhost:4173
```

| Pfad | Inhalt |
|------|--------|
| `src/app/` | Seiten: `/`, `/lab`, `/services`, 404 |
| `src/content/` | alle Texte (Profil, Projekte, Services) — Text ändern, ohne Layout anzufassen |
| `src/components/` | `home/` Startseite, `scene/` WebGL-Berg und Erde, `lab/`, `site/` Navigation und Footer, `buttons/` |
| `src/lab/` | Schema, Laden und Pfad-Umschreibung des AI Labs |
| `lab/` | AI-Lab-Daten — **neue Tests: [lab/README.md](lab/README.md)** |
| `scripts/` | `lab.ts` (check/build/add), `preview.ts` |
| `deploy/` | Caddyfile, Setup, Update-Timer — [deploy/README.md](deploy/README.md) |

Deploy: Push auf `main`, der Container baut innerhalb von 2 Minuten selbst.

## Darstellung prüfen

- Auf der Startseite zwischen Dusk und Night wechseln, zur Erde scrollen und über
  „View my work“ ein Projekt wählen. Die Projektanker funktionieren auch mit
  reduzierter Bewegung in der statischen Liste.
- `public/ridge.webp` und `public/ridge-mobile.webp` sind Standbilder aus der
  eigenen WebGL-Szene (1440 × 900 und 390 × 844 bei doppelter Pixeldichte).
  Bei Änderungen am Berg den ersten Frame ohne Header, Texte und Bedienelemente
  neu aufnehmen. `public/portfolio.jpg` ist die Linkvorschau mit Titel (1200 × 630).
- Im Lab öffnet `/lab#compare` zwei Läufe zum gleichen Prompt. Der Link enthält
  die gewählten Schlüssel aus dem Katalog. Beide Seiten laufen jeweils in einem
  eigenen Sandbox-iframe. Beim Test auch die Sammlung wechseln und den kopierten
  Link in einem neuen Tab öffnen.
