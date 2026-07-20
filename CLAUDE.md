# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

RootFacts — Dicoding course starter: React 19 + Vite app that identifies vegetables from the camera in-browser (TensorFlow.js + a Teachable Machine model) and generates fun facts with Transformers.js. All ML runs client-side; there is no backend and no API keys.

## Commands

- `npm run dev` — dev server on port **3001** (custom, set in `vite.config.js`), LAN-exposed via `host: true`
- `npm run lint` — ESLint 9 flat config extending `eslint-config-dicodingacademy`
- `npm run build` / `npm run preview`
- No test framework or test script exists.

## Course structure

- `src/services/DetectionService.js`, `RootFactsService.js`, `CameraService.js` and parts of `src/App.jsx` are intentionally stubbed with Indonesian TODOs tiered `[Basic]`/`[Skilled]`/`[Advance]` — the student's graded work. The app will not function until they are implemented; empty method bodies are not bugs.
- `STUDENT.txt` (`APP_URL=`) is a Dicoding submission placeholder, not read by any code.

## Gotchas

- The image model in `public/model/` is a Teachable Machine model: 224×224 input, exactly 18 fixed vegetable labels listed in `public/model/metadata.json`. Label casing is inconsistent (`eggplant` vs `Beetroot`) — the `camelcase` lint rule is off for this reason.
- A detection only counts at ≥70% confidence (`isValidDetection` in `src/utils/config.js`).
- `vite-plugin-pwa` is installed but NOT registered in `vite.config.js` — wiring up the PWA is an intended exercise; don't assume it works.
- ESLint: `react/react-in-jsx-scope` and `react/prop-types` are off; JSX parsed via `@babel/eslint-parser`.
