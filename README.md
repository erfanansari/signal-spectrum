# Signal Spectrum

An interactive web app for exploring the fundamentals of signal processing — built as my Bachelor's final project for the Signals and Systems course at Shahrekord University.

**Live demo → [signal.erfanansari.com](https://signal.erfanansari.com)**

![Signal Spectrum](.github/screenshot.png)

## What it does

Signal Spectrum lets you pick a base signal, apply classic signal processing operations to it, and see the result instantly. Every parameter is a live control, so concepts like convolution and filtering stop being abstract formulas and become something you can play with.

### Signals

Ten predefined base signals: Step, Impulse, Sinusoidal, Cosine, Gaussian, Exponential (growth and decay), Triangle Wave, Rectangular, and Sinc.

### Operations

- **Convolution** — convolve the signal with a configurable impulse response. Presets included for exponential decay, moving average, first difference, and the unit impulse δ[n].
- **Low-pass / High-pass filtering** — with an adjustable cutoff frequency.
- **Custom equations** — type any expression (e.g. `sin(x) + cos(2*x)`) and plot it, powered by [mathjs](https://mathjs.org/).

### Transformations

Time shift (x), amplitude shift (y), and time scaling are always available as sliders and compose with whatever operation is active.

## Features

- 📈 Real-time Plotly visualizations with pan/zoom and PNG export
- 🌗 Automatic dark/light theme following system preference, with manual override
- 📱 Fully responsive — installable as a PWA with offline support
- ⚡ All signal processing runs client-side; no backend needed

## Tech stack

Next.js (App Router) · React · TypeScript · Tailwind CSS · Plotly.js · mathjs

## Running locally

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

Other scripts:

```bash
pnpm build       # production build
pnpm lint        # ESLint
pnpm type-check  # TypeScript
```

## Thesis

Signal Spectrum was my bachelor's thesis in Computer Engineering (supervisor: Dr. Reza Rohani Sarvestani).

- [Full thesis (Persian, 51 pages)](docs/thesis-fa.pdf)
- [Project report (English, 5 pages)](docs/project-report-en.pdf)

## License

[MIT](LICENSE) © Erfan Ansari
