# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Layout

- The real app lives in `agentic_test_1/` (Vite + React 19 + TypeScript template). Run all npm commands from there.
- The root `package.json` is an unused `npm init` stub with no dependencies or real scripts.

## Commands (run in `agentic_test_1/`)

- `npm install`: install dependencies
- `npm run dev`: Vite dev server with HMR
- `npm run build`: type-check (`tsc -b`) then production build to `dist/`
- `npm run lint`: ESLint (flat config in `eslint.config.js`)
- `npm run preview`: serve the built `dist/`

No test framework is configured yet. The root `npm test` is a placeholder that always fails.

## Architecture / config notes

- Entry point: `index.html` → `src/main.tsx` → `src/App.tsx`. Global styles in `src/index.css`, component styles in `src/App.css`.
- Static files in `public/` are served at `/`. Imported assets live in `src/assets/`.
- `vite.config.ts` uses `@vitejs/plugin-react` (Oxc-based). Vite devtools are enabled only for `serve`, not for `build`.
- TypeScript uses project references: `tsconfig.app.json` covers `src/`, `tsconfig.node.json` covers the Vite config.
- `tsconfig.app.json` settings that affect how code must be written:
  - `verbatimModuleSyntax`: type-only imports must use `import type`.
  - `erasableSyntaxOnly`: no `enum`, `namespace`, or constructor parameter properties.
  - `noUnusedLocals` / `noUnusedParameters`: unused code fails the build.
- ESLint runs the `react-hooks` and `react-refresh` plugins. Files that export components should export only components, or HMR breaks.

## Rules
- Teach me how to use agentic_coding. 
- In this project, you may edit and create files directly without asking. This overrides the global 'never edit files' rule.
- I already know HTML, JavaScript, TypeScript, CSS, REACT, Node.js, Express, MongoDB.
- When working, prefer using the techstack I know, unless I explicitly tell you to use something else.
- Use spec-driven development conventions, if my prompts are ambigous, feel free to ask for clarifications.