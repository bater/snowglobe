# Snowglobe Studio — agent notes

- Scene JSON (`src/schema/scene.ts`) is the single source of truth. Never store state in Three.js objects.
  Schema changes must stay backward compatible or bump `schemaVersion` with a migration — shared links live forever.
- `src/schema` must not import Vue / Three / browser APIs.
- Untrusted input: share payloads go through `parseConfig` (Zod). Greeting text is rendered with `{{ }}` only — never `v-html`.
- Art direction: cute, handcrafted (felt / wool / clay / wooden toy), warm light. Default material = `std()` (felt sheen).
- Budgets: JS ≤ 300 KB gz, models ≤ 3 MB total, payload ≤ 16 KB, mobile ≥ 30 FPS.
- Hosting: static GitHub Pages at snowglobe.bater.app. No paid services.
- Verify: `pnpm typecheck && pnpm test && pnpm build`, then screenshot `/?t=3` (desktop + 390px) and check visually.
- TypeScript is pinned to 5.x: vue-tsc does not support TypeScript 7 yet.
