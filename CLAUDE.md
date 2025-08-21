# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js application for interactive signal processing visualization and education. The app allows users to select base signals and apply various signal processing operations with real-time visualization using Plotly.js.

## Development Commands

- `npm run dev` or `pnpm dev` - Start development server on http://localhost:3000
- `npm run build` or `pnpm build` - Build for production
- `npm start` or `pnpm start` - Start production server
- `npm run lint` or `pnpm lint` - Run ESLint

## Architecture

### Core Components
- **Main.tsx** (`app/components/Main.tsx`) - Primary application component containing:
  - Signal selection UI
  - Operation selection UI  
  - Interactive parameter controls (shift, scale, cutoff frequency, impulse response)
  - Plotly visualization with dynamic loading

### Signal Processing Engine
- **operations.ts** (`app/utils/operations.ts`) - Core signal processing functions:
  - `convolution()` - Implements discrete convolution with configurable impulse response
  - `lowPass()` / `highPass()` - Basic frequency filtering
  - `fft()` / `dft()` - Frequency domain transforms (placeholder implementations)
  - `timeShift()` / `timeScale()` - Time domain manipulations
  - `sampling()` - Signal sampling with configurable rate

- **data.ts** (`app/utils/data.ts`) - Signal definitions with complete Plotly data and layout:
  - 10 predefined signals: Step, Impulse, Sinusoidal, Cosine, Gaussian, Exponential (Growth/Decay), Triangle Wave, Rectangular, Sinc
  - Each signal includes x/y data arrays and Plotly layout configuration

### Type System
- **types/index.ts** - TypeScript definitions for:
  - `BaseSignal` - Available signal types
  - `Operation` - Available signal processing operations
  - `Result` - Operation return type with data and layout
  - `PartialLayout` - Plotly layout typing

## Key Technical Details

### Signal Processing Flow
1. User selects base signal from predefined options
2. Optionally applies operation (convolution, filtering, transforms, etc.)
3. Real-time parameter adjustments (shift, scale, operation-specific params)
4. Results rendered via dynamically imported Plotly component

### State Management
- React useState for all UI state
- Real-time parameter updates trigger useEffect chains
- Operation results cached in component state

### Visualization
- Plotly.js with react-plotly.js wrapper
- Dynamic import to avoid SSR issues
- Smooth transitions and animations configured
- Responsive layout with Tailwind CSS

## Development Notes

- TypeScript with strict mode enabled
- Uses `@ts-expect-error` comments for Plotly typing issues - these should be addressed when improving type safety
- Some operations (FFT/DFT) have placeholder implementations that return zeros
- Tailwind CSS for styling with custom shadow and layout classes