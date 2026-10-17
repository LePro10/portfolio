# Betrieb

Das Portfolio ist ein rein statischer Export (`out/`). Im Betrieb läuft kein
Node-Prozess: Caddy liefert Dateien aus, ein systemd-Timer baut neue Commits.

```text
Browser
  └─ Sunrise-Box (80/443) → Edge 192.168.30.56 (Nginx Proxy Manager, TLS)
       ├─ neuralhub.dev, www.neuralhub.dev, luna.neuralhub.dev → Portfolio-Container 192.168.30.92:80 (dieses Repo)
       └─ dashboard.neuralhub.dev          → oc 192.168.30.91:80 (Repo projectWebsite)
```

## Deploy

Push auf `main` → spätestens 2 Minuten später holt der Container den Stand,
baut ihn und schaltet ihn atomar live. Kein Runner, kein offener Port, keine
Zugangsdaten bei GitHub. Schlägt der Build oder die Prüfung fehl, bleibt die
laufende Version stehen.

```bash
journalctl -u portfolio-update -n 50        # was zuletzt passiert ist
systemctl start portfolio-update            # sofort prüfen statt auf den Timer warten
runuser -u portfolio -- portfolio-update --force     # aktuellen Stand neu bauen
runuser -u portfolio -- portfolio-update --rollback
ls -l /opt/portfolio/current                # aktives Release (= Commit-SHA)
```

Die letzten drei Releases liegen unter `/opt/portfolio/releases/<sha>/`.

## Container anlegen (Proxmox, einmalig)

Auf Leandros Proxmox **192.168.30.150** (Node „server“) in der Shell, als root:

```bash
curl -fsSL https://raw.githubusercontent.com/LePro10/portfolio/main/deploy/proxmox-create.sh | bash
```

Legt CT 120 „portfolio“ mit `192.168.30.64` an (prüft vorher, dass ID und IP
frei sind) und führt `setup.sh` aus. Andere Werte: `CTID=… IP=… bash` statt `bash`.

`setup.sh` ist idempotent. Nach Änderungen an `deploy/*` (Caddyfile, Units,
`update.sh`) im Container erneut ausführen — der Timer aktualisiert nur die
Seite, nicht die Betriebsdateien.

## Domain auf der Edge

Die Edge ist ein Nginx Proxy Manager (`http://192.168.30.56:81`). Er läuft auf
`192.168.30.50`, das nicht Leandro gehört — Änderungen dort macht nur, wer den
Login hat. Zwei getrennte Proxy-Hosts, jeder mit eigenem Let's-Encrypt-Zertifikat
(erneuert der Proxy Manager selbst):

| Domains | Ziel |
|---|---|
| `neuralhub.dev`, `www.neuralhub.dev` | `http://192.168.30.92:80` |
| `luna.neuralhub.dev` | `http://192.168.30.92:80` (Caddy wählt per Host die Landingpage aus `LePro10/luna`) |
| `dashboard.neuralhub.dev` | `http://192.168.30.91:80` |

Vorher im LAN prüfen: `curl -H 'Host: neuralhub.dev' http://192.168.30.92/lab`.

## Was Caddy zusätzlich macht

- Alte Adressen: `/test-sites/<sammlung>-<lauf>/` → `/sites/<sammlung>/<lauf>/`,
  `/ai-test-results` → `/lab`, `/leistungen` → `/services`,
  `/about`, `/projects`, `/contact` → Abschnitte der Startseite.
- `/sites/*` (AI-Lab-Artefakte) mit CSP-Sandbox: eigene undurchsichtige Origin,
  kein Zugriff auf Portfolio-DOM oder -Storage.
- `/health` → `ok`.

`pnpm preview` bildet dieselben Regeln lokal nach (`scripts/preview.ts`).
