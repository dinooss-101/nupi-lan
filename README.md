# Nupi Lan 2026: 4th Delhi Observation

Public, non-commercial digital heritage and community event website for the **4th Delhi Nupi Lan Observation** (`Saturday, 12 December 2026`, `10:00 AM IST` at Polo Ground, Delhi University).

- **Organised by:** Ningols United Progressive Initiative (NUPI Delhi)
- **Powered by:** DMCC & MSAD
- **Authority & Constraints:** Read [AGENTS.md](./AGENTS.md) and [CTO_DIRECTIVE_2175484f.md](./public/assets/aistudio/CTO_DIRECTIVE_2175484f.md) before modifying code. Strict `0px` straight-line geometry (`rounded-*` forbidden in `src/`), zero runtime AI/Gemini calls, zero client-side secrets, and exclusive `pnpm` usage.

## Local Development (`pnpm` only)

1. Install dependencies:
   ```bash
   pnpm install
   ```
2. Start the frontend dev server (`http://127.0.0.1:3000/`):
   ```bash
   pnpm dev
   ```
3. Optional interactive demo registration + preview API (`http://127.0.0.1:3000/?demo=registration`, synthetic in-memory store only — never enter real participant data):
   ```bash
   # Terminal 1 (set REGISTRATION_MODE=demo cleanly in shell env)
   $env:REGISTRATION_MODE="demo"; pnpm preview:api
   # Terminal 2
   pnpm dev
   ```
4. Build static prerendered output (`dist/index.html`) and preview locally (`http://127.0.0.1:4173/`):
   ```bash
   pnpm build
   pnpm preview --port 4173 --host 127.0.0.1
   ```

## Verification & Sync Scripts

- `pnpm verify`: Runs TypeScript lint/typecheck, manifest/asset parity (`pnpm content:verify`), unit & integration tests (`pnpm test`), Vite production build + HTML prerender (`pnpm build`), and E2E artifact/API contract tests (`pnpm test:e2e`).
- `pnpm content:sync`: Operator-only script syncing approved editorial copy from a committee-owned Google Doc into [src/content/approved.snapshot.json](./src/content/approved.snapshot.json) using server-side credentials (never run without `GOOGLE_DOCS_*` env vars).

## Environment Variables

Copy [.env.example](./.env.example) to `.env.local` (git-ignored) for local server/operator tests. Keep `GOOGLE_SHEETS_*`, `GOOGLE_DOCS_*`, `REGISTRATION_OPEN`, and `TURNSTILE_SECRET_KEY` server-only — never prefix private credentials with `VITE_*`.
