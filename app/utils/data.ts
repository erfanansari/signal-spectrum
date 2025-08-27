import { Data, Layout } from 'plotly.js'
import type { BaseSignal, Operation } from '../types'

export const signals: Record<
  BaseSignal,
  {
    layout: Partial<Layout>
    data: Data[]
  }
> = {
  'Step': {
    data: [
      {
        x: [-2, 0, 0, 2], // Extend the x-array to show the transition at t=0 clearly
        y: [0, 0, 1, 1], // Adjust y-array to represent the unit step function
        mode: 'lines+markers',
        type: 'scatter',
        name: 'Unit Step Function',
        marker: { size: 4 }, // Optional: Adjust marker size for visibility
      },
    ],
    layout: {
      title: { text: 'Unit Step Function' },
      xaxis: {
        title: { text: 'Time' },
        zeroline: true, // Emphasize the zero point on the time axis
      },
      yaxis: {
        title: { text: 'Amplitude' },
        range: [-0.1, 1.1], // Ensure the full step is clearly visible
        zeroline: true, // Emphasize the zero level on the amplitude axis
      },
      margin: {
        // Optional: Adjust plot margins
        l: 50,
        r: 50,
        b: 50,
        t: 50,
        pad: 4,
      },
    },
  },
  'Impulse': {
    layout: {
      title: { text: 'Impulse' },
      xaxis: {
        title: { text: 'Time' },
        zeroline: true, // Emphasize the zero point on the time axis
        range: [-1, 1], // Setting a range around the impulse for clarity
      },
      yaxis: {
        title: { text: 'Amplitude' },
        range: [-0.1, 1.1], // Ensuring the line is clearly visible without implying infinite height
        zeroline: false, // Optionally, remove the zero line for a cleaner look
      },
      margin: {
        l: 50,
        r: 50,
        b: 50,
        t: 50,
        pad: 4,
      },
    },
    data: [
      {
        x: [0, 0], // The x position of the impulse signal
        y: [0, 1], // Representing the line from y=0 to y=1 for visibility
        mode: 'lines',
        type: 'scatter',
        name: 'Impulse Signal',
        line: { color: 'red', width: 2 }, // Customize the line appearance
      },
    ],
  },
  'Sinusoidal': {
    data: [
      {
        x: Array.from({ length: 1000 }, (_, i) => (i * Math.PI) / 500), // Generate X values from 0 to 2π with a step that covers the range smoothly
        y: Array.from({ length: 1000 }, (_, i) =>
          Math.sin((i * Math.PI) / 500),
        ), // Generating Y values for a sine wave within the 0 to 2π domain
        mode: 'lines',
        type: 'scatter',
        name: 'Sinusoidal Signal',
      },
    ],
    layout: {
      title: { text: 'Sinusoidal' },
      xaxis: {
        title: { text: 'Time (in terms of π radians)' },
        tickvals: [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2, 2 * Math.PI], // Specify tick values at key points
        ticktext: ['0', 'π/2', 'π', '3π/2', '2π'], // Label ticks with π notation
        zeroline: true, // Emphasize the zero point on the time axis
      },
      yaxis: {
        title: { text: 'Amplitude' },
        zeroline: true, // Emphasize the zero level on the amplitude axis
      },
      margin: {
        l: 50,
        r: 50,
        b: 50,
        t: 50,
        pad: 4,
      },
    },
  },
  'Exponential-Decay': {
    data: [
      {
        x: Array.from({ length: 500 }, (_, i) => i / 50), // Generate X values for a smooth curve
        y: Array.from({ length: 500 }, (_, i) => Math.exp(-0.5 * (i / 50))), // Exponential decay with λ = 0.5
        mode: 'lines',
        type: 'scatter',
        name: 'Exponential Decay Signal',
      },
    ],
    layout: {
      title: { text: 'Exponential Decay' },
      xaxis: {
        title: { text: 'Time' },
        zeroline: true, // Emphasize the zero point on the time axis
      },
      yaxis: {
        title: { text: 'Amplitude' },
        zeroline: false, // No need to emphasize the zero level in this context
      },
      margin: {
        l: 50,
        r: 50,
        b: 50,
        t: 50,
        pad: 4,
      },
    },
  },
  'Exponential-Growth': {
    data: [
      {
        x: Array.from({ length: 500 }, (_, i) => i / 50), // Time scale from 0 onwards
        y: Array.from({ length: 500 }, (_, i) => Math.exp(0.5 * (i / 50))), // Exponential growth with λ = 0.5
        mode: 'lines',
        type: 'scatter',
        name: 'Exponential Growth',
      },
    ],
    layout: {
      title: { text: 'Exponential Growth' },
      xaxis: {
        title: { text: 'Time' },
        zeroline: true, // Emphasize the zero point on the time axis
      },
      yaxis: {
        title: { text: 'Amplitude' },
        range: [0, Math.exp(5)], // Adjust based on the expected range of growth
        zeroline: false, // Optionally remove the zero line for a cleaner look
      },
      margin: {
        l: 50,
        r: 50,
        b: 50,
        t: 50,
        pad: 4,
      },
    },
  },
  'Cosine': {
    data: [
      {
        x: Array.from({ length: 1000 }, (_, i) => (i * Math.PI) / 500), // Generate X values from 0 to 2π
        y: Array.from({ length: 1000 }, (_, i) =>
          Math.cos((i * Math.PI) / 500),
        ), // Cosine function over [0, 2π]
        mode: 'lines',
        type: 'scatter',
        name: 'Cosine Signal',
      },
    ],
    layout: {
      title: { text: 'Cosine' },
      xaxis: {
        title: { text: 'Time (in terms of π radians)' },
        tickvals: [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2, 2 * Math.PI], // Key points in terms of π
        ticktext: ['0', 'π/2', 'π', '3π/2', '2π'], // Label ticks with π notation
        zeroline: true,
      },
      yaxis: {
        title: { text: 'Amplitude' },
        range: [-1.1, 1.1], // Ensure amplitude is fully visible
        zeroline: true,
      },
      margin: {
        l: 50,
        r: 50,
        b: 50,
        t: 50,
        pad: 4,
      },
    },
  },
  'Gaussian': {
    data: [
      {
        x: Array.from({ length: 500 }, (_, i) => (i - 250) / 50),
        y: Array.from({ length: 500 }, (_, i) =>
          Math.exp(-Math.pow((i - 250) / 50, 2) / 2),
        ),
        mode: 'lines',
        type: 'scatter',
        name: 'Gaussian Signal',
      },
    ],
    layout: {
      title: { text: 'Gaussian' },
      xaxis: { title: { text: 'Time' } },
      yaxis: { title: { text: 'Amplitude' } },
    },
  },
  'Triangle-Wave': {
    data: [
      {
        x: Array.from({ length: 1000 }, (_, i) => i / 100), // Generating x values from 0 to 10
        y: Array.from({ length: 1000 }, (_, i) => {
          const t = (i / 100) % 2 // Period of the triangle wave is 2
          if (t < 1) return t // Ascending slope
          else return 2 - t // Descending slope
        }),
        mode: 'lines',
        type: 'scatter',
        name: 'Triangle Wave',
      },
    ],
    layout: {
      title: { text: 'Triangle Wave' },
      xaxis: {
        title: { text: 'Time' },
        zeroline: true,
      },
      yaxis: {
        title: { text: 'Amplitude' },
        range: [0, 1], // Adjusting the range to fit the triangle wave's amplitude
        zeroline: true,
      },
      margin: {
        l: 50,
        r: 50,
        b: 50,
        t: 50,
        pad: 4,
      },
    },
  },
  'Rectangular': {
    data: [
      {
        x: Array.from({ length: 1000 }, (_, i) => i / 100), // Time scale from 0 to 10
        y: Array.from({ length: 1000 }, (_, i) => {
          const period = 2 // Total period for high and low
          const pulseWidth = 1 // Width of the high pulse
          const t = (i / 100) % period // Time within the period
          return t < pulseWidth ? 1 : 0 // High for the pulse width, then low
        }),
        mode: 'lines',
        type: 'scatter',
        name: 'Rect Signal',
        line: { shape: 'hv' }, // Creates the sharp transitions for a rectangular wave
      },
    ],
    layout: {
      title: { text: 'Rectangular Pulse Train' },
      xaxis: {
        title: { text: 'Time' },
        range: [0, 10],
      },
      yaxis: {
        title: { text: 'Amplitude' },
        range: [-0.1, 1.1], // Adjust so it does not go below zero
      },
    },
  },
  'Sinc': {
    data: [
      {
        x: Array.from({ length: 2000 }, (_, i) => (i - 1000) / 100), // Time scale from -10 to 10
        y: Array.from({ length: 2000 }, (_, i) => {
          const t = (i - 1000) / 100
          return t === 0 ? 1 : Math.sin(Math.PI * t) / (Math.PI * t) // sinc(t)
        }),
        mode: 'lines',
        type: 'scatter',
        name: 'Sinc Signal',
      },
    ],
    layout: {
      title: { text: 'Sinc' },
      xaxis: {
        title: { text: 'Time' },
        zeroline: true,
        range: [-10, 10], // Adjust range to ensure proper visibility of the sinc function
      },
      yaxis: {
        title: { text: 'Amplitude' },
        zeroline: true,
        range: [-0.3, 1.2], // Adjust range to include the peak and some troughs
      },
    },
  },
}

export const signalLabels: BaseSignal[] = [
  'Step',
  'Impulse',
  'Sinusoidal',
  'Exponential-Decay',
  'Exponential-Growth',
  'Cosine',
  'Gaussian',
  'Triangle-Wave',
  'Rectangular',
  'Sinc',
]

export const operationLabels: Operation[] = [
  'Convolution',
  'Fast Fourier Transform (FFT)',
  'Discrete Fourier Transform (DFT)',
  'Sampling',
  'Low-pass',
  'High-pass',
]
