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


## Project Requirements & Criteria (Final Project - Due Tomorrow)

### Academic Context
- **Course**: Signals and Systems (Bachelor's degree)
- **Inspiration**: "Anywhere Anytime" book interactive app concept
- **Goal**: Presentation-ready educational tool for signal processing visualization
- **Priority**: SOLID and WORKING functionality over complexity

### Core Requirements
1. **Mathematical Equation Input** - Allow users to input and plot custom equations (y6=(x*h1)+(x*h2))
2. **Essential Signal Operations** - Focus on core curriculum: Convolution, Time-domain operations, Basic filtering
3. **Educational Clarity** - Clear parameter controls, real-time visualization, educational labels
4. **Multi-signal Support** - Compare input vs output signals for learning
5. **Robust Basic Features** - Reliable time shift, scaling, signal selection

### Technical Constraints
- Remove/simplify non-working or overly complex features
- Use existing mathjs library for equation parsing
- Maintain current clean UI/UX design
- Focus on core signals & systems curriculum topics


### Success Criteria
- App demonstrates fundamental signal processing concepts
- Students can experiment with time/frequency domain relationships
- Convolution and impulse response clearly visualized
- Mathematical equation input works reliably
- Professor can see educational value immediately

## Current Status Assessment

### ✅ Working Features
- Signal selection (10 predefined signals)
- Time shift (X,Y) and scaling
- Clean Vercel-style UI
- Responsive parameters panel
- Basic Plotly visualization

### ❌ Issues to Address
- Convolution: Complex truncation logic, not educationally clear
- FFT/DFT: Placeholder implementations (return zeros)
- Filters: Basic but not pedagogically meaningful
- Missing equation input functionality
- No multi-signal comparison view

### 🎯 Implementation Priority
1. **Phase 1**: Clean up existing operations, remove broken features
2. **Phase 2**: Implement equation input with mathjs
3. **Phase 3**: Add educational multi-signal visualization
4. **Phase 4**: Improve convolution with clear educational examples

## Todos and Improvements checklist

- [x] Update design and layout
- [x] Clear labels: Show "(Enable filtering)" and "(Enable convolution)" for example when not applicable
- [x] Add baseSignal prop to CustomEquation component
- [x] Implement equation input parsing with mathjs
- [x] Mobile responsiveness