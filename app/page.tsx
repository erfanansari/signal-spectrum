'use client'

import { Data, Layout } from 'plotly.js'
import { useState } from 'react'
import Plot from 'react-plotly.js'

const plotProps: Record<
  BaseSignal,
  {
    layout: Partial<Layout>
    data: Data[]
  }
> = {
  Step: {
    layout: {
      title: 'Step Signal Visualization',
      xaxis: {
        title: 'Time',
      },
      yaxis: {
        title: 'Amplitude',
      },
    },
    data: [
      {
        x: [0, 1, 1, 2, 2, 3, 3, 4], // Extend the x-array to represent the step intervals
        y: [0, 0, 1, 1, 2, 2, 3, 3], // Adjust y-array to step up at each interval
        mode: 'lines+markers',
        type: 'scatter',
        name: 'Step Signal',
      },
    ],
  },
  Impulse: {
    layout: {
      title: 'Impulse Signal Visualization',
      xaxis: {
        title: 'Time',
      },
      yaxis: {
        title: 'Amplitude',
        range: [-0.1, 1.1], // Ensure the impulse peak is clearly visible
      },
    },
    data: [
      {
        x: [0, 0.5, 0.5, 1, 1.5], // Position of the impulse in the middle
        y: [0, 0, 1, 0, 0], // Impulse spike at the specific point
        mode: 'lines+markers',
        type: 'scatter',
        name: 'Impulse Signal',
        marker: { size: 8 }, // Make the impulse marker more visible
      },
    ],
  },
  Sinusoidal: {
    data: [
      {
        x: Array.from({ length: 100 }, (_, i) => i / 10), // Generate X values from 0 to 10 with a step of 0.1
        y: Array.from({ length: 100 }, (_, i) => Math.sin(i / 10)), // Generate corresponding Y values as sine of X
        mode: 'lines',
        type: 'scatter',
        name: 'Sinusoidal Signal',
      },
    ],
    layout: {
      title: 'Sinusoidal Signal Visualization',
      xaxis: {
        title: 'Time',
      },
      yaxis: {
        title: 'Amplitude',
      },
    },
  },
  Exponential: {
    data: [
      {
        x: Array.from({ length: 100 }, (_, i) => i / 10), // Generate X values from 0 to 10 with a step of 0.1
        y: Array.from({ length: 100 }, (_, i) => Math.exp(-i / 10)), // Generate Y values as an exponential decay function of X
        mode: 'lines',
        type: 'scatter',
        name: 'Exponential Decay Signal',
      },
    ],
    layout: {
      title: 'Exponential Decay Signal Visualization',
      xaxis: {
        title: 'Time',
      },
      yaxis: {
        title: 'Amplitude',
        autorange: true,
      },
    },
  },
}

type BaseSignal = 'Impulse' | 'Step' | 'Sinusoidal' | 'Exponential'
// random singlals

const baseSignals: BaseSignal[] = [
  'Impulse',
  'Step',
  'Sinusoidal',
  'Exponential',
]

type Operation =
  | 'Convolution'
  | 'Fourier Convolution'
  | 'Filtering'
  | 'Sampling'

const operations: Operation[] = [
  'Convolution',
  'Fourier Convolution',
  'Filtering',
  'Sampling',
]

export default function Home() {
  const [baseSignal, setBaseSignal] = useState<BaseSignal>('Step')
  const [operation, setOperation] = useState<Operation>()

  return (
    <main className="p-14 grid grid-cols-12">
      <section className="col-span-2 flex flex-col gap-y-3">
        <h1 className="font-bold text-3xl">Signal project</h1>
        <div>
          <h2 className="text-xl my-4">
            Base Signal: <span className="font-semibold">{baseSignal}</span>
          </h2>
          <div className="flex flex-col gap-y-2 items-start">
            {baseSignals.map((el) => (
              <button
                key={el}
                disabled={el === baseSignal}
                className="disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => setBaseSignal(el)}
              >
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
            {operations.map((el) => (
              <button
                key={el}
                disabled={el === operation}
                className="disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => setOperation(el)}
              >
                {el}
              </button>
            ))}
          </div>
        </div>
      </section>
      <section className="flex flex-col items-end col-span-9">
        <Plot
          data={plotProps[baseSignal].data}
          layout={{ ...plotProps[baseSignal].layout, width: 1200, height: 600 }}
        />
      </section>
    </main>
  )
}
