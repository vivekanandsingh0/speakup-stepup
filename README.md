# Speak Up Step Up

Production static web application (Vite + TypeScript) for the **Speak Up Step Up** website and interactive speaking game. Runs 100% client-side with zero paid API keys.

## Structure

- `index.html` + `src/landing/` — Main landing page (with top navbar **Play game** link to `game.html`)
- `game.html` + `src/game/` — Interactive game app:
  - `src/game/data/` — 200 verbs (`verbs.ts`), 17 situations (`situations.ts`), 5 step definitions (`levels.ts`)
  - `src/game/engine/` — Rule-based grammar/tense engine (`answerEngine.ts`), Web Speech API STT + `speechSynthesis` TTS (`speech.ts`), `localStorage` history & leaderboard (`storage.ts`), canvas PDF/PNG certificate generator (`certificate.ts`), SVG graphics & model sentences (`graphics.ts`)
  - `src/game/views/` — Modular UI views (`welcome.ts`, `play.ts`, `chart.ts`, `sheet.ts`, `leaders.ts`)
- `public/assets/` — Static images and User Guide PDF
- `tests/` — Vitest unit tests for the grammar engine and leaderboard/storage logic

## Commands

```bash
npm install
npm run dev        # Start local dev server
npm run test       # Run unit tests (Vitest)
npm run typecheck  # TypeScript check
npm run build      # Typecheck + production bundle into dist/
npm run preview    # Preview production build locally
```

## Deployment

Run `npm run build` and deploy the `dist/` directory to any static host (Vercel, Netlify, Cloudflare Pages, GitHub Pages). HTTPS is required in production for browser microphone access (`SpeechRecognition`).
