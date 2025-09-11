'use client'

import dynamic from 'next/dynamic'

import { Data } from 'plotly.js'
import { useEffect, useState } from 'react'
import type { BaseSignal, Operation, PartialLayout, Result } from '../types'
import { operationLabels, signalLabels, signals } from '../utils/data'
import {
  convolution,
  dft,
  fft,
  highPass,
  lowPass,
  sampling,
  timeScale,
  timeShift,
} from '../utils/operations'

const DynamicPlot = dynamic(() => import('react-plotly.js'), {
  loading: () => (
    <div className="grid place-items-center w-full h-full">
      <p className="text-2xl font-semibold">Loading...</p>
    </div>
  ),
  ssr: false,
})

const applyOperation = (
  operation: Operation,
  data: Data[],
  layout: PartialLayout,
  config: {
    // shiftAmount?: number
    // scaling?: number
    cutoffFrequency?: number
    impulseResponse?: number[]
  },
): Result => {
  switch (operation) {
    case 'Convolution':
      return convolution(
        data,
        layout,
        config.impulseResponse ?? [1, 1, 1, 1, 1],
      )
    case 'Low-pass':
      return { layout, data: lowPass(data, config.cutoffFrequency) }
    case 'High-pass':
      return { layout, data: highPass(data, config.cutoffFrequency) }
    case 'Sampling':
      return sampling(data, layout, 2)
    case 'Fast Fourier Transform (FFT)':
      return fft(data, layout)
    case 'Discrete Fourier Transform (DFT)':
      return dft(data, layout)
    default:
      return { data, layout }
  }
}

const Main = () => {
  const [shiftAmount, setShiftAmount] = useState({
    x: 0,
    y: 0,
  })
  const [scaling, setScaling] = useState(1)
  const [cutoffFrequency, setCutoffFrequency] = useState(1)
  const [impulseResponse, setImpulseResponse] = useState([1, 1, 1, 1, 1])

  const [baseSignal, setBaseSignal] = useState<BaseSignal>(signalLabels[0])
  const [operation, setOperation] = useState<null | Operation>()
  const { data, layout } = signals[baseSignal]

  const [result, setResult] = useState<null | Result>(signals[baseSignal])

  const defaultLayoutConfig: PartialLayout = {
    title: {
      text: `${typeof layout.title === 'object' ? layout.title.text : layout.title}${operation ? ` with ${operation}` : ''}`,
    },
    transition: {
      duration: 500,
      easing: 'cubic-in-out',
    },
  }

  useEffect(() => {
    if (operation) {
      const result = applyOperation(operation, data, layout, {
        cutoffFrequency,
        impulseResponse,
      })
      setResult(result)
    } else {
      setResult(null)
    }
  }, [cutoffFrequency, data, impulseResponse, layout, operation])

  useEffect(() => {
    if (operation === 'High-pass') {
      setCutoffFrequency(0)
    } else if (operation === 'Low-pass') {
      setCutoffFrequency(1)
    }
  }, [operation])

  const finalData = timeScale(
    timeShift(result?.data ?? data, shiftAmount),
    scaling,
  )

  const finalLayout = {
    ...(result?.layout ?? layout),
    ...defaultLayoutConfig,
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-8">
            <div className="text-center">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                Signal Spectrum Analyzer
              </h1>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Interactive signal processing laboratory for educational purposes.
                Analyze signals, apply transformations, and visualize frequency domain representations.
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Control Panel */}
          <section className="lg:col-span-4 space-y-6">
            {/* Signal Selection */}
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md hover:border-gray-300 transition-all duration-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900 mb-0">Signal Generator</h2>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-900 text-white">{baseSignal}</span>
              </div>
              <p className="text-sm text-gray-600 mb-4">
                Select a base signal to analyze and transform.
              </p>
              <div className="space-y-2">
                {signalLabels.map((s, i) => (
                  <button
                    key={s}
                    onClick={() => setBaseSignal(s)}
                    className={`w-full text-left p-3 rounded-md transition-colors ${
                      s === baseSignal
                        ? 'bg-gray-900 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center">
                      <span className="text-xs font-mono text-gray-500 mr-3 w-6">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="font-medium">{s}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Operations */}
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md hover:border-gray-300 transition-all duration-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900 mb-0">Operations</h2>
                {operation && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    {operation === 'Fast Fourier Transform (FFT)' ? 'FFT' :
                     operation === 'Discrete Fourier Transform (DFT)' ? 'DFT' :
                     operation}
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-600 mb-4">
                Apply signal processing operations to analyze frequency content.
              </p>
              <div className="space-y-2">
                {operationLabels.map((op, i) => (
                  <button
                    key={op}
                    onClick={() => {
                      if (operation === op) setOperation(null)
                      else setOperation(op)
                    }}
                    className={`w-full text-left p-3 rounded-md transition-colors ${
                      op === operation
                        ? 'bg-gray-900 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center">
                      <span className="text-xs font-mono text-gray-500 mr-3 w-6">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="font-medium text-sm">{op}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Visualization Area */}
          <section className="lg:col-span-8">
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md hover:border-gray-300 transition-all duration-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-0">Signal Analysis</h2>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-500">Domain:</span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">Time</span>
                </div>
              </div>

              {/* Plot Container */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6 border border-gray-200">
                <DynamicPlot
                  data={finalData}
                  layout={{
                    ...finalLayout,
                    paper_bgcolor: '#ffffff',
                    plot_bgcolor: '#ffffff',
                    font: { color: '#374151' },
                    xaxis: {
                      ...finalLayout.xaxis,
                      gridcolor: '#e5e7eb',
                      linecolor: '#d1d5db',
                    },
                    yaxis: {
                      ...finalLayout.yaxis,
                      gridcolor: '#e5e7eb',
                      linecolor: '#d1d5db',
                    },
                  }}
                  config={{
                    displaylogo: false,
                    doubleClick: 'autosize',
                    modeBarButtonsToRemove: ['pan2d', 'lasso2d', 'select2d'],
                  }}
                />
              </div>

              {/* Control Panel */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-4">Signal Transformations</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Time Shift (X-axis)</label>
                      <input
                        type="number"
                        value={shiftAmount.x}
                        onChange={(e) =>
                          setShiftAmount((prev) => ({
                            ...prev,
                            x: Number(e.target.value),
                          }))
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent"
                        placeholder="0"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Amplitude Shift (Y-axis)</label>
                      <input
                        type="number"
                        value={shiftAmount.y}
                        onChange={(e) =>
                          setShiftAmount((prev) => ({
                            ...prev,
                            y: Number(e.target.value),
                          }))
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent"
                        placeholder="0"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Time Scale Factor</label>
                      <input
                        type="number"
                        step={0.1}
                        value={scaling}
                        onChange={(e) => setScaling(Number(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent"
                        placeholder="1.0"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-4">Operation Parameters</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className={operation?.includes('pass') ? '' : 'opacity-50'}>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Cutoff Frequency
                        {!operation?.includes('pass') && (
                          <span className="text-xs text-gray-500 ml-2">
                            (Enable filter operation)
                          </span>
                        )}
                      </label>
                      <input
                        disabled={!operation?.includes('pass')}
                        type="number"
                        step={0.1}
                        value={cutoffFrequency}
                        onChange={(e) => setCutoffFrequency(Number(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent disabled:opacity-50"
                        placeholder="1.0"
                      />
                    </div>

                    <div className={operation === 'Convolution' ? '' : 'opacity-50'}>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Impulse Response
                        {operation !== 'Convolution' && (
                          <span className="text-xs text-gray-500 ml-2">
                            (Enable convolution)
                          </span>
                        )}
                      </label>
                      <input
                        disabled={operation !== 'Convolution'}
                        type="text"
                        value={impulseResponse.join(',')}
                        onChange={(e) =>
                          setImpulseResponse(
                            e.target.value.split(',').map((i) => Number(i)),
                          )
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent disabled:opacity-50"
                        placeholder="1,1,1,1,1"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}

export default Main
