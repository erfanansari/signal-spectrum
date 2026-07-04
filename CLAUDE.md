# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Signal Spectrum is a Next.js app for interactive signal processing education. Users pick a base signal, apply operations (convolution, low-pass/high-pass filtering, custom equations), and adjust parameters with real-time Plotly visualization. All processing runs client-side.

## Development Commands

- `pnpm dev` - Start development server on http://localhost:3000
- `pnpm build` - Build for production
- `pnpm lint` - Run ESLint
- `pnpm type-check` - Run TypeScript type checking without emitting files

## Architecture

- **`app/components/Main.tsx`** - Primary client component: sidebar (operation selection), header (signal selection + shift/scale sliders), parameters panel (cutoff frequency, impulse response), theme handling, and the Plotly chart (dynamically imported to avoid SSR issues).
- **`app/components/EquationInput.tsx`** - Custom equation input parsed with mathjs; supports expressions like `sin(x) + cos(2*x)` and configurable x ranges.
- **`app/utils/operations.ts`** - Signal processing functions: `convolution()`, `lowPass()`, `highPass()`, `timeShift()`, `timeScale()`.
- **`app/utils/data.ts`** - The 10 predefined signals, each with x/y data arrays and Plotly layout, plus `signalLabels` / `operationLabels`.
- **`app/types/index.ts`** - `BaseSignal`, `Operation`, `Result`, `PartialLayout` types.

## Key Conventions

- TypeScript strict mode; run `pnpm type-check` and `pnpm lint` before committing.
- Tailwind CSS for styling. Vercel-like minimal design: dark/gray palette, no accent colors. Dark mode follows system preference with a manual override stored in localStorage (`theme` key); every UI element needs both light and dark styles via the `isDarkMode` flag.
- The app is a PWA: manifest and service worker live in `public/`, icons are pre-generated.
- Time shift/scale transformations compose with the active operation — new operations should accept already-transformed data.
