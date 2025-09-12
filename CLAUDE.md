# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js application for interactive signal processing visualization and education. The app allows users to select base signals and apply various signal processing operations with real-time visualization using Plotly.js.
The app UI contains 3 main sections:
1. Signal Selection - Choose from 10 predefined signals (step, impulse, sinusoidal, etc.)
2. Operation Selection - Choose from operations like convolution, low-pass/high-pass filtering, FFT
3. Parameter Controls - Adjust parameters like time shift, time scale, cutoff frequency, impulse response
The results are visualized using Plotly with smooth animations and responsive layout.


## Design
It uses vercel like design with darkish and grayish fade of colors for primary and secondary colors respectively. The design is minimalistic and focuses on usability and clarity.
Also UX is important and it's considered in the app for better user experience.
There is no dark mode or light mode toggle, but the design is such that it looks good in both modes.

## Development Commands

- `pnpm dev` - Start development server on http://localhost:3000
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm lint` - Run ESLint
- `pnpm type-check` - Run TypeScript type checking without emitting files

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


## Todos and Improvements checklist

- [x] Update design and layout.