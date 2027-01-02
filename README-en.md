<div align="center">

# dsh-home-docs

**Local-first family document, insurance policy, warranty, vehicle inspection, and lease vault for DeepSeek Harness: 5 household presets, automatic number masking, SHA-256 attachment dedup, and 90/30/7-day `.ics` expiry reminders.**

[简体中文](README.md) | **English** | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

`v0.1.2` · DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · [Apache-2.0](LICENSE) · [Market Details](docs/MARKET-en.md)

</div>

> **Dual-Axis Privacy Boundary**: Execution isolation is `Plugin Local-Only` (all records stay in a local JSON store with atomic `.tmp -> rename` writes, zero Docker or cloud sync). End-to-end egress is `Egress: Unknown (Host-Managed)` (ID and policy numbers are masked on ingestion so only masked summaries enter the host LLM context).

`dsh-home-docs` (Cordis row ID `perrylink-home-docs`) provides zero-ops offline archiving for five high-frequency expiring household documents—IDs, insurance policies, warranties, vehicle inspections, and leases—with policy clause parsing, SHA-256 deduplication, and idempotent `.ics` calendar reminder exports.

## Quick Start

1. Install into your DSH workspace:

```bash
dsh plugin --profile <name> add dsh-home-docs
```

2. Verify `perrylink-home-docs` is mounted in your profile:

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-home-docs'
```

3. Try this first prompt:

> Add my father's medical insurance policy and family car inspection record to the home vault, check which documents expire within 90 days, and export an `.ics` reminder file for my phone calendar.

To uninstall, run `dsh plugin --profile <name> remove dsh-home-docs`.

## Core Capabilities

- **5 household presets**: Built-in `id_card`, `insurance_policy`, `warranty`, `vehicle_inspection`, and `lease_contract` schemas.
- **Auto-masking & SHA-256 dedup**: Automatically masks ID/policy numbers on ingestion and computes SHA-256 hashes on local attachments to prevent duplicates.
- **Policy clause parser**: Extracts insurer, masked policy number, effective dates, annual premium, waiting period, deductible, and key exclusions.
- **90 / 30 / 7-day expiry tiers & `.ics` export**: Classifies records across `expired / urgent_7d / soon_30d / upcoming_90d / safe` and generates idempotent-UID RFC 5545 `.ics` files.

## Commands, Tools & UI

Registers 5 core tools with no standalone Web UI:

| Tool | Risk Level | Purpose |
| --- | --- | --- |
| `homedoc_add_record` | R1 (local write) | Add records across 5 presets with automatic masking and SHA-256 attachment dedup |
| `homedoc_check_expiring` | R0 (read-only) | Check expiring documents across 90/30/7-day and expired tiers |
| `homedoc_parse_policy` | R0 (read-only) | Extract insurer, premium, waiting period, deductible, and exclusions from policy text |
| `homedoc_search` | R0 (read-only) | Search household records by keyword, member, preset, or tag |
| `homedoc_sync_reminders` | R1 (local write) | Generate 90/30/7-day renewal reminders and optionally export RFC 5545 `.ics` files |

## Configuration

No mandatory runtime configuration keys are required; the plugin mounts via `cordis.patch.yml`:

```yaml
- insert:
    - id: perrylink-home-docs
      name: 'dsh-home-docs'
```

## Security Boundaries & Compatibility

- **Auto-masking & offline-only storage**: Sensitive numbers are masked on write; zero Docker, zero cloud upload, atomic `.tmp -> rename` writes.
- **Not legal or claims advice**: Extracted policy terms are for quick household reference; formal claims rely on the original contract.
- **Interoperability**: Pairs with `dsh-ingest` (local OCR), `dsh-cal` (direct calendar writes), and `dsh-dida` (renewal tasks).
- **Compatibility**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible with `0.4.1-alpha.1` PTC default mode); Node.js `^24.22.3 || >=26.13.1`.

## Development & License

```bash
pnpm install
pnpm run check
```

Licensed under [Apache-2.0](LICENSE). See [docs/MARKET-en.md](docs/MARKET-en.md) and [docs/MARKET-zh.md](docs/MARKET-zh.md) for market details.
