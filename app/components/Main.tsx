'use client'

import dynamic from 'next/dynamic'

import { Data, Layout } from 'plotly.js'
import { useState } from 'react'

const DynamicPlot = dynamic(() => import('react-plotly.js'), {
  loading: () => (
    <div className="grid place-items-center w-full h-full">
      <p className="text-2xl font-semibold">Loading...</p>
    </div>
  ),
  ssr: false,
})

const plotProps: Record<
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
      title: 'Unit Step Function Visualization',
      xaxis: {
        title: 'Time',
        zeroline: true, // Emphasize the zero point on the time axis
      },
      yaxis: {
        title: 'Amplitude',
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
      title: 'Impulse Signal Visualization',
      xaxis: {
        title: 'Time',
        zeroline: true, // Emphasize the zero point on the time axis
        range: [-1, 1], // Setting a range around the impulse for clarity
      },
      yaxis: {
        title: 'Amplitude',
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
      title: 'Sinusoidal Signal Visualization',
      xaxis: {
        title: 'Time (in terms of π radians)',
        tickvals: [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2, 2 * Math.PI], // Specify tick values at key points
        ticktext: ['0', 'π/2', 'π', '3π/2', '2π'], // Label ticks with π notation
        zeroline: true, // Emphasize the zero point on the time axis
      },
      yaxis: {
        title: 'Amplitude',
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
      title: 'Exponential Decay Signal Visualization',
      xaxis: {
        title: 'Time',
        zeroline: true, // Emphasize the zero point on the time axis
      },
      yaxis: {
        title: 'Amplitude',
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
      title: 'Exponential Growth Signal Visualization',
      xaxis: {
        title: 'Time',
        zeroline: true, // Emphasize the zero point on the time axis
      },
      yaxis: {
        title: 'Amplitude',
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
      title: 'Cosine Signal Visualization (Domain in π)',
      xaxis: {
        title: 'Time (in terms of π radians)',
        tickvals: [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2, 2 * Math.PI], // Key points in terms of π
        ticktext: ['0', 'π/2', 'π', '3π/2', '2π'], // Label ticks with π notation
        zeroline: true,
      },
      yaxis: {
        title: 'Amplitude',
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
      title: 'Gaussian Signal Visualization',
      xaxis: { title: 'Time' },
      yaxis: { title: 'Amplitude' },
    },
  },
  'Triangle-Wave': {
    data: [
      {
        x: Array.from({ length: 1000 }, (_, i) => i / 100), // Generating x values from 0 to 10
        y: Array.from({ length: 1000 }, (_, i) => {
          let t = (i / 100) % 2 // Period of the triangle wave is 2
          if (t < 1) return t // Ascending slope
          else return 2 - t // Descending slope
        }),
        mode: 'lines',
        type: 'scatter',
        name: 'Triangle Wave',
      },
    ],
    layout: {
      title: 'Triangle Wave Visualization',
      xaxis: {
        title: 'Time',
        zeroline: true,
      },
      yaxis: {
        title: 'Amplitude',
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
          let period = 2 // Total period for high and low
          let pulseWidth = 1 // Width of the high pulse
          let t = (i / 100) % period // Time within the period
          return t < pulseWidth ? 1 : 0 // High for the pulse width, then low
        }),
        mode: 'lines',
        type: 'scatter',
        name: 'Rect Signal',
        line: { shape: 'hv' }, // Creates the sharp transitions for a rectangular wave
      },
    ],
    layout: {
      title: 'Rectangular Pulse Train Visualization',
      xaxis: {
        title: 'Time',
        range: [0, 10],
      },
      yaxis: {
        title: 'Amplitude',
        range: [-0.1, 1.1], // Adjust so it does not go below zero
      },
    },
  },
  'Sinc': {
    data: [
      {
        x: Array.from({ length: 2000 }, (_, i) => (i - 1000) / 100), // Time scale from -10 to 10
        y: Array.from({ length: 2000 }, (_, i) => {
          let t = (i - 1000) / 100
          return t === 0 ? 1 : Math.sin(Math.PI * t) / (Math.PI * t) // sinc(t)
        }),
        mode: 'lines',
        type: 'scatter',
        name: 'Sinc Signal',
      },
    ],
    layout: {
      title: 'Sinc Signal Visualization',
      xaxis: {
        title: 'Time',
        zeroline: true,
        range: [-10, 10], // Adjust range to ensure proper visibility of the sinc function
      },
      yaxis: {
        title: 'Amplitude',
        zeroline: true,
        range: [-0.3, 1.2], // Adjust range to include the peak and some troughs
      },
    },
  },
}

type BaseSignal =
  | 'Impulse'
  | 'Step'
  | 'Gaussian'
  | 'Sinusoidal'
  | 'Cosine'
  | 'Exponential-Decay'
  | 'Exponential-Growth'
  | 'Triangle-Wave'
  | 'Rectangular'
  | 'Sinc'
// random singlals

const baseSignals: BaseSignal[] = [
  'Impulse',
  'Step',
  'Sinusoidal',
  'Exponential-Decay',
  'Exponential-Growth',
  'Cosine',
  'Gaussian',
  'Triangle-Wave',
  'Rectangular',
  'Sinc',
]

type Operation =
  | 'Convolution'
  | 'Fourier Transform'
  | 'Laplace Transform'
  | 'Sampling'
  // Filtering (Low-pass, High-pass, Band-pass, Band-stop)
  | 'Low-pass'
  | 'High-pass'
  | 'Band-pass'
  | 'Band-stop'
  | 'Time Shifting'
  | 'Time Scaling'
  | 'Fast Fourier Transform (FFT)'
  | 'Discrete Fourier Transform (DFT)'

const operations: Operation[] = [
  'Convolution',
  'Fourier Transform',
  'Laplace Transform',
  'Sampling',
  'Low-pass',
  'High-pass',
  'Band-pass',
  'Band-stop',
  'Time Shifting',
  'Time Scaling',
  'Fast Fourier Transform (FFT)',
  'Discrete Fourier Transform (DFT)',
]

const Main = () => {
  const [baseSignal, setBaseSignal] = useState<BaseSignal>(baseSignals[0])
  const [operation, setOperation] = useState<Operation>()

  return (
    <main className="p-14 grid grid-cols-12">
      <section className="col-span-2 flex flex-col gap-y-3">
        {/* <h1 className="font-bold text-3xl">Signal Spectrum</h1> */}
        <div>
          <h2 className="text-xl my-4">
            Base Signal: <span className="font-semibold">{baseSignal}</span>
          </h2>
          <div className="flex flex-col gap-y-2 items-start">
            {baseSignals.map((el, i) => (
              <button
                key={el}
                disabled={el === baseSignal}
                className="disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => setBaseSignal(el)}
              >
                {i + 0}
                {'. '}
                {el}
              </button>
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-xl my-4">
            Operation:{' '}
            <span className="font-semibold">
              {operation ?? 'Nothing selected'}
            </span>
          </h2>
          <div className="flex flex-col gap-y-2 items-start">
            {operations.map((el, i) => (
              <button
                key={el}
                disabled={el === operation}
                className="disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => setOperation(el)}
              >
                {i + 0}
                {'. '} {el}
              </button>
            ))}
          </div>
        </div>
      </section>
      <section className="flex flex-col items-end col-span-9">
        <DynamicPlot
          data={plotProps[baseSignal].data}
          layout={{ ...plotProps[baseSignal].layout, width: 1200, height: 600 }}
        />
      </section>
    </main>
  )
}

export default Main
