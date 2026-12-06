# Snowglobe Studio 🔮

*Build a little world. Send a little magic.*

A cute, handcrafted-feeling 3D Christmas snow-globe music box. Make one, write a card, send a link.
No account, no app, no backend required.

## Run locally

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm build && pnpm preview   # production build on http://localhost:4173
```

## How it works

| Piece | Where |
|---|---|
| Scene JSON schema (source of truth, Zod) | `src/schema/scene.ts` |
| Three.js renderer (rebuilds from JSON) | `src/scene/renderer.ts` |
| Procedural low-poly builders (fallbacks) | `src/scene/builders.ts` |
| Optional GLB models (`public/models/manifest.json`) | `src/scene/models.ts` |
| Snow particles + shake | `src/scene/snow.ts` |
| Synth music box + optional recordings (`public/music/manifest.json`) | `src/audio/` |
| Share links / Firestore short links | `src/share/store.ts`, `src/share/codec.ts` |
| Draft, kept gifts, remix | `src/share/library.ts` |
| UI (EN / 繁中 / 日本語) | `src/App.vue`, `src/components/`, `src/i18n.ts` |

### Sharing
- **Default: URL-hash links** (`/#d=…`). The whole globe + card is compressed into the link. Zero cost,
  no quota, can't go down, and the message never reaches any server (hash isn't sent in HTTP requests).
- **Optional short links** (`/?g=<id>`) via Firestore if `VITE_FIREBASE_PROJECT_ID` / `VITE_FIREBASE_API_KEY`
  are set. Spark plan caps reads at 50k/day — see `docs/DEPLOY.md` before enabling for a viral launch.

### Recipient flow
Wrapped-gift cover → tap to open (unlocks audio on iOS, asks for motion permission for shake) → camera
flies in, music plays → card slides in → **Remix this globe** (copies the world into the editor, reply card
addressed back to the sender) / **Keep** (saved on this device) / **Make your own**.

### Controls
Drag to orbit · scroll / pinch to zoom toward the cursor · right-drag / two-finger drag to pan · ⟲ resets ·
❄︎ or physically shaking the phone stirs the snow.

## Deterministic capture
`/?t=3` freezes time at 3 s (fixed seed, fixed camera) for screenshots / visual regression.
`/?t=4&og=1` renders the social preview; `scripts/capture.sh` regenerates `public/og.png`.

## Assets & licenses
Melodies are public domain; arrangements are synthesized in-browser. Third-party models/music and their
licenses are listed in `assets/licenses/`. 3D models: [Kenney Holiday Kit](https://kenney.nl/assets/holiday-kit) (CC0) — thank you, Kenney!
