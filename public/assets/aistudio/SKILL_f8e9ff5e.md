---
name: google-workspace
description: Integrate private Google Sheets and approved Google Docs safely.
---

# google-workspace

Read directive §§7–9, schema CSV, Docs template and env example. Human-owned separate files and narrow service-account shares; no domain-wide delegation. Use server-only OAuth, RAW append to canonical register, one row per registration. Handle timeouts/ambiguous writes and best-effort dedup; no transactional guarantees. Manual Docs snapshot sync validates exact headings, plain text and approved links; preserve last known good on failure. Test against isolated Sheet with synthetic data. Do not expose credentials, IDs or private links to clients. Do not activate billing or create live resources without approval.

## Required output
Report files read, changes, checks actually run, evidence, unresolved blockers and next gate. Never claim unverified success.
