# dsh-home-docs — Family Documents & Expiry Vault

`dsh-home-docs` (Cordis row ID `perrylink-home-docs`) is a zero-Docker, local-first vault for DeepSeek Harness covering five high-frequency household document types: ID cards, insurance policies, appliance warranties, vehicle inspections, and lease contracts. It provides automatic ID/policy number masking, SHA-256 attachment deduplication, policy clause extraction, and 90/30/7-day tiered `.ics` calendar reminders.

## When to Use

- Family IDs, policies, warranties, vehicle inspections, and lease contracts are scattered and renewal dates are easy to miss.
- You want a local-only, multi-member archive without deploying Docker or databases, with idempotent RFC 5545 `.ics` exports for phone calendars.

## Core Tools

| Tool | Risk Level | Purpose |
| --- | --- | --- |
| `homedoc_add_record` | R1 (local write) | Add records across 5 presets with automatic number masking and SHA-256 attachment dedup |
| `homedoc_check_expiring` | R0 (read-only) | Check expiring items across 5 tiers (`expired / urgent_7d / soon_30d / upcoming_90d / safe`) |
| `homedoc_parse_policy` | R0 (read-only) | Extract insurer, masked policy number, premium, waiting period, deductible, and exclusions |
| `homedoc_search` | R0 (read-only) | Search household records by keyword, member, preset category, or tag |
| `homedoc_sync_reminders` | R1 (local write) | Generate 90/30/7-day reminders and export idempotent-UID RFC 5545 `.ics` files |

## Security Boundaries & Limitations

- **Dual-axis privacy boundary**: Execution isolation is `Plugin Local-Only` (atomic `.tmp -> rename` local JSON store, zero cloud uploads). End-to-end egress is `Egress: Unknown (Host-Managed)` because masked summaries enter the host LLM context.
- **Not legal or claims advice**: Extracted policy terms are for household reference only; refer to the original policy contract for formal claims.
- **Scanned PDFs**: Use `dsh-ingest` for local OCR before parsing scanned paper documents.
