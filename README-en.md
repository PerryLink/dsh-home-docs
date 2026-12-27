# dsh-home-docs

[简体中文](README.md) | English

> Local-first family document, warranty, and insurance policy vault with expiry alerts and `.ics` calendar reminder export (`perrylink-home-docs`).

<!-- automd:compat -->
- **DSH Compatibility**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Data Flow**: 100% local family archive; zero personal IDs or policies leave your machine
- **License**: Apache-2.0
<!-- /automd:compat -->

## Overview

`dsh-home-docs` keeps track of passports, driver's licenses, vehicle inspections, home appliance warranties, and family insurance policies in one private local vault. It parses key coverage clauses, warns you months before documents expire, and exports `.ics` calendar reminders so nothing lapses silently.

## Quick Start

Install the plugin in DeepSeek Harness:

```bash
dsh plugin add dsh-home-docs
```

Or configure it in `cordis.patch.yml`:

```yaml
plugins:
  perrylink-home-docs:
    vaultDir: ~/.dsh/home-docs
    defaultLeadDays: 60
```

**First prompt to try**:

> Add our family health insurance policy and passport renewal dates, check everything expiring in the next 90 days, and export `.ics` calendar reminders.

## Core Capabilities

- **Structured Document Registry**: Records document category, holder, issue/expiry dates, renewal lead time, and local file pointers (`homedoc_add_record`).
- **Expiry Radar**: Surfaces upcoming renewals and lapsed items within configurable lookahead windows (`homedoc_check_expiring`).
- **Policy Clause Extractor**: Parses deductibles, waiting periods, coverage caps, and exclusions from pasted policy text (`homedoc_parse_policy`).
- **Instant Family Vault Search**: Finds warranties, serial numbers, or policy numbers by keyword or holder (`homedoc_search`).
- **`.ics` Reminder Export**: Generates standard iCalendar `.ics` reminder events for Apple Calendar, Google Calendar, or Outlook (`homedoc_sync_reminders`).

## How It Works

1. Register important documents and warranties via `homedoc_add_record` (and parse policy text via `homedoc_parse_policy`).
2. Periodically run `homedoc_check_expiring` to review upcoming renewals.
3. Export `.ics` alerts with `homedoc_sync_reminders`.

## Tools

| Tool | Purpose | Side Effects |
| --- | --- | --- |
| `homedoc_add_record` | Add or update a family document, warranty, or insurance policy record | Writes local vault |
| `homedoc_check_expiring` | List documents expiring within a specified number of days | Read-only |
| `homedoc_parse_policy` | Extract key dates, coverage limits, deductibles, and exclusions from policy text | Read-only |
| `homedoc_search` | Search local family records by holder, category, or keyword | Read-only |
| `homedoc_sync_reminders` | Generate standard `.ics` calendar reminder files for upcoming expiries | Writes `.ics` file |

## Configuration

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `vaultDir` | `string` | `~/.dsh/home-docs` | Local directory for storing family document metadata |
| `defaultLeadDays` | `number` | `60` | Default advance warning window before expiration |

## Security & Privacy Boundaries

- **Strictly Local**: Personal IDs, policy numbers, and renewal dates never leave your device.
- **Metadata-First Design**: Store masked ID suffixes (e.g., last 4 digits) instead of full government ID numbers when full numbers are unnecessary.

## Compatibility

Tested against DeepSeek Harness `0.4.0-rc.1`, `@deepseek-ai/cordis` `4.2.x`, and Node.js `24.9+`.

## FAQ

**Does it automatically connect to my calendar account?**
No. It generates standard offline `.ics` files so you stay in full control of which calendar receives your reminders.

## Ecosystem

Part of the **PerryLink DSH Plugin Ecosystem**. Pairs naturally with `dsh-health-vault` and `dsh-realty-calc`.

## Development & License

```bash
pnpm install
pnpm run check
```

Licensed under the **Apache-2.0** License.

<!-- automd:footer -->
