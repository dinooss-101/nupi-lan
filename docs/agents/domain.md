# Domain Docs

How the engineering skills should consume this repo's domain documentation when exploring the codebase.

## Before exploring, read these

- **`GLOSSARY.md`** at the repo root.
- **`docs/adr/`**: read ADRs that touch the area you're about to work in.
- **`docs/DECISIONS.md`**: read architectural and release-gate decisions from earlier phases.

If any ADR file doesn't exist yet for a given topic, proceed silently and record new architectural decisions lazily via `/domain-modeling` when resolved.

## File structure

Single-context repo:

```text
/
├── AGENTS.md
├── GLOSSARY.md
├── docs/
│   ├── DECISIONS.md
│   ├── TEST_EVIDENCE.md
│   ├── adr/
│   │   └── 0001-motion-and-gsap-boundaries.md
│   └── agents/
│       ├── domain.md
│       └── issue-tracker.md
└── src/
```

## Use the glossary's vocabulary

When your output names a domain concept (in an issue title, a component, a test name, or a spec), use the term as defined in `GLOSSARY.md`. Don't drift to synonyms the glossary explicitly avoids.

## Flag ADR conflicts

If your output contradicts an existing ADR, surface it explicitly rather than silently overriding:

> _Contradicts ADR-0001 (motion and GSAP boundaries), but worth reopening because…_
