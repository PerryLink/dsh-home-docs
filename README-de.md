<div align="center">

# dsh-home-docs

**Lokaler Offline-Tresor für Familiendokumente, Versicherungen, Garantien, Fahrzeugprüfungen und Mietverträge in DeepSeek Harness: 5 Vorlagen, automatische Maskierung, SHA-256-Deduplizierung und 90/30/7-Tage-`.ics`-Erinnerungen.**

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | **Deutsch** | [Русский](README-ru.md)

`v0.1.2` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Marktdetails](docs/MARKET-en.md)

</div>

> **Zwei-Achsen-Datenschutzgrenze**: Die Ausführungsisolation ist `Plugin Local-Only` (lokaler JSON-Speicher mit atomarem `.tmp -> rename`, ohne Docker oder Cloud). Der End-to-End-Abfluss ist `Egress: Unknown (Host-Managed)`, wobei Ausweis- und Policennummern beim Speichern automatisch maskiert werden.

`dsh-home-docs` (Cordis-Zeilen-ID `perrylink-home-docs`) archiviert ohne Betriebskosten fünf häufig ablaufende Familiendokumente—Ausweise, Policen, Garantien, Hauptuntersuchungen und Mietverträge—mit Klausel-Extraktion, SHA-256-Deduplizierung und idempotentem `.ics`-Kalenderexport.

## Schnellstart

1. Plugin im DSH-Arbeitsbereich installieren:

```bash
dsh plugin --profile <name> add dsh-home-docs
```

2. Prüfen, ob `perrylink-home-docs` im Profil registriert ist:

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-home-docs'
```

3. Erster Beispiel-Prompt:

> Lege die Krankenversicherung meines Vaters und die Hauptuntersuchung des Familienautos im Tresor an, prüfe Abläufe in den nächsten 90 Tagen und exportiere eine `.ics`-Datei für den Handykalender.

Deinstallation über `dsh plugin --profile <name> remove dsh-home-docs`.

## Kernfunktionen

- **5 Haushaltsvorlagen**: Integrierte Schemata `id_card`, `insurance_policy`, `warranty`, `vehicle_inspection` und `lease_contract`.
- **Automatische Maskierung + SHA-256-Deduplizierung**: Maskiert sensible Nummern beim Speichern und verhindert doppelte lokale Anhänge per SHA-256.
- **Policen-Klausel-Parser**: Extrahiert Versicherer, maskierte Nummer, Laufzeit, Jahresbeitrag, Wartezeit, Selbstbehalt und Ausschlüsse.
- **90 / 30 / 7-Tage-Fristen & `.ics`-Export**: Klassifiziert in `expired / urgent_7d / soon_30d / upcoming_90d / safe` und erstellt RFC-5545-`.ics`-Dateien mit idempotenter `UID`.

## Befehle, Tools & Oberfläche

Registriert 5 Kerntools ohne eigene Web-Oberfläche:

| Tool | Risikostufe | Zweck |
| --- | --- | --- |
| `homedoc_add_record` | R1 (lokales Schreiben) | Erfasst Einträge in 5 Vorlagen mit Maskierung und SHA-256-Prüfung |
| `homedoc_check_expiring` | R0 (nur lesend) | Prüft Abläufe in 90/30/7-Tage- und Abgelaufen-Stufen |
| `homedoc_parse_policy` | R0 (nur lesend) | Extrahiert Versicherer, Beitrag, Wartezeit, Selbstbehalt und Ausschlüsse |
| `homedoc_search` | R0 (nur lesend) | Durchsucht das Familienarchiv nach Stichwort, Mitglied, Vorlage oder Tag |
| `homedoc_sync_reminders` | R1 (lokales Schreiben) | Erzeugt 90/30/7-Tage-Erinnerungen und exportiert RFC-5545-`.ics` |

## Konfiguration

Keine verpflichtenden Laufzeit-Konfigurationsschlüssel; die Einbindung erfolgt automatisch über `cordis.patch.yml`:

```yaml
- insert:
    - id: perrylink-home-docs
      name: 'dsh-home-docs'
```

## Sicherheitsgrenzen & Kompatibilität

- **Automatische Maskierung & Offline-Speicherung**: Sensible Nummern werden beim Schreiben maskiert; kein Docker, keine Cloud, atomares `.tmp -> rename`.
- **Keine Rechts- oder Leistungsberatung**: Extrahierte Klauseln dienen der Übersicht; für Leistungsfälle gilt der Originalvertrag.
- **Interoperabilität**: Kombinierbar mit `dsh-ingest` (lokales OCR), `dsh-cal` und `dsh-dida`.
- **Kompatibilität**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (kompatibel mit `0.4.1-alpha.1` PTC-Standardmodus); Node.js `^24.22.3 || >=26.13.1`.

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run check
```

Veröffentlicht unter [Apache-2.0](LICENSE). Marktdetails siehe [docs/MARKET-en.md](docs/MARKET-en.md) und [docs/MARKET-zh.md](docs/MARKET-zh.md).
