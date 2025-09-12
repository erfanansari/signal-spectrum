'use client'

import dynamic from 'next/dynamic'
import {
  RiFilter3Line,
  RiFilter2Line,
  RiPulseLine,
  RiSettings3Line,
  RiDeleteBin6Line,
  RiFunctionLine
} from 'react-icons/ri'

import { Data } from 'plotly.js'
import { useState, useMemo, useEffect } from 'react'
import type { BaseSignal, Operation, PartialLayout, Result } from '../types'
import { operationLabels, signalLabels, signals } from '../utils/data'
import {
  convolution,
  highPass,
  lowPass,
  timeScale,
  timeShift,
} from '../utils/operations'
import EquationInput from './EquationInput'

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
    cutoffFrequency?: number
    impulseResponse?: number[]
  },
): Result => {
  switch (operation) {
    case 'Convolution':
      return convolution(
        data,
        layout,
        config.impulseResponse ?? [1, 0.5, 0.25],
      )
    case 'Low-pass':
      return { layout, data: lowPass(data, config.cutoffFrequency) }
    case 'High-pass':
      return { layout, data: highPass(data, config.cutoffFrequency) }
    case 'Custom-Equation':
      // Custom equation data is handled separately in the main data logic
      return { data, layout }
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
  const [cutoffFrequency, setCutoffFrequency] = useState(0.5)
  const [impulseResponse, setImpulseResponse] = useState([1, 0.5, 0.25])
  const [baseSignal, setBaseSignal] = useState<BaseSignal>('Sinusoidal')
  const [operation, setOperation] = useState<Operation | null>(null)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [isParamsOpen, setIsParamsOpen] = useState(false)
  const [customEquationData, setCustomEquationData] = useState<{ data: Data[], layout: PartialLayout } | null>(null)

  // Force Plotly to resize when sidebar or parameters panel opens/closes
  useEffect(() => {
    const timer = setTimeout(() => {
      window.dispatchEvent(new Event('resize'))
    }, 100) // Reduced delay for smoother experience

    return () => clearTimeout(timer)
  }, [isParamsOpen, isSidebarOpen])

  const { data, layout } = useMemo(() => {
    // Handle custom equation mode
    if (operation === 'Custom-Equation' && customEquationData) {
      return customEquationData
    }

    const baseData = signals[baseSignal]
    const shiftedData = timeShift(baseData.data, shiftAmount)
    const scaledData = timeScale(shiftedData, scaling)

    if (operation && operation !== 'Custom-Equation') {
      const processedData = applyOperation(operation, scaledData, baseData.layout, {
        cutoffFrequency,
        impulseResponse,
      })
      return processedData
    }

    return { data: scaledData, layout: baseData.layout }
  }, [baseSignal, shiftAmount, scaling, operation, cutoffFrequency, impulseResponse, customEquationData])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 overflow-hidden">
      <div className="flex h-screen">
        {/* Sidebar Navigation */}
        <div className={`${isSidebarOpen ? 'w-64' : 'w-16'} bg-white/95 backdrop-blur-sm border-r border-gray-200/60 transition-all duration-300 ease-in-out flex flex-col shadow-xl flex-shrink-0`}>
          {/* Sidebar Header */}
          <div className={`p-4 border-b border-gray-200 ${isSidebarOpen ? '' :'flex items-center justify-center'}`}>
            <div className="flex items-center justify-between">
              {isSidebarOpen && (
                <h2 className="ml-2.5 text-lg font-bold text-gray-900">Operations</h2>
              )}
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>

          {/* Operations List */}
          <div className="flex-1 overflow-y-auto">
            {isSidebarOpen ? (
              <div className="p-4 space-y-2">
                {operationLabels.map((op) => (
                  <button
                    key={op}
                    onClick={() => setOperation(op)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center ${
                      operation === op
                        ? 'bg-gray-900 text-white shadow-lg shadow-gray-900/25 ring-1 ring-gray-900'
                        : 'text-gray-700 hover:bg-gray-100 hover:shadow-md hover:shadow-gray-900/5 hover:ring-1 hover:ring-gray-200'
                    }`}
                  >
                    <div className="w-4 h-4 mr-2 flex items-center justify-center">
                      {op === 'Convolution' && <RiPulseLine className="w-full h-full" />}
                      {op === 'Low-pass' && <RiFilter3Line className="w-full h-full" />}
                      {op === 'High-pass' && <RiFilter2Line className="w-full h-full" />}
                      {op === 'Custom-Equation' && <RiFunctionLine className="w-full h-full" />}
                    </div>
                    {op}
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-2 space-y-2">
                {operationLabels.map((op) => (
                  <button
                    key={op}
                    onClick={() => setOperation(op)}
                    className={`w-full p-2 rounded-lg transition-all duration-200 ${
                      operation === op
                        ? 'bg-gray-900 text-white shadow-md'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                    title={op}
                  >
                    <div className="w-5 h-5 mx-auto flex items-center justify-center">
                      {op === 'Convolution' && <RiPulseLine className="w-full h-full" />}
                      {op === 'Low-pass' && <RiFilter3Line className="w-full h-full" />}
                      {op === 'High-pass' && <RiFilter2Line className="w-full h-full" />}
                      {op === 'Custom-Equation' && <RiFunctionLine className="w-full h-full" />}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-gray-200">
            {isSidebarOpen ? (
              <div className="space-y-2">
                <button
                  onClick={() => setIsParamsOpen(!isParamsOpen)}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors flex items-center"
                >
                  <RiSettings3Line className="w-4 h-4 mr-2" />
                  Parameters
                </button>
                <button
                  onClick={() => setOperation(null)}
                  className="w-full px-3 py-2 rounded-lg text-left text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors flex items-center"
                >
                  <RiDeleteBin6Line className="w-4 h-4 mr-2" />
                  Clear Operation
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <button
                  onClick={() => setIsParamsOpen(!isParamsOpen)}
                  className="w-full p-1.25 rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-center"
                  title="Parameters"
                >
                  <div className="w-8 h-8 mx-auto flex items-center justify-center">
                    <RiSettings3Line className="w-full h-full text-gray-700" />
                  </div>
                </button>
                <button
                  onClick={() => setOperation(null)}
                  className="w-full p-1.25 rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-center"
                  title="Clear Operation"
                >
                  <div className="w-8 h-8 mx-auto flex items-center justify-center">
                    <RiDeleteBin6Line className="w-full h-full text-gray-700" />
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>


        {/* Main Content Area */}
        <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out ${
          isParamsOpen ? 'mr-80' : ''
        } overflow-hidden`}>
          {/* Header - Minimal Vercel-style */}
          <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xl border-b border-gray-200/60 shadow-lg shadow-gray-900/5">
            <div className="px-6 py-4">
              {/* Title row */}
              <div className="flex items-center space-x-6 mb-3">
                <h1 className="text-lg font-semibold text-gray-900">Signal Spectrum</h1>

                {/* Status Badges */}
                <div className="flex items-center space-x-4">
                  {/* Active Signal Badge */}
                  <span className="inline-flex items-center px-3 py-1 rounded-md text-xs font-semibold bg-gray-900 text-white shadow-md">
                    <div className="w-1.5 h-1.5 bg-white rounded-full mr-2" />
                    {signalLabels[Object.keys(signals).indexOf(baseSignal)]}
                  </span>

                  {/* Active Operation Badge */}
                  {operation && (
                    <span className="inline-flex items-center px-3 py-1 rounded-md text-xs font-semibold bg-gray-800 text-white shadow-md">
                      <div className="w-1.5 h-1.5 bg-green-400 rounded-full mr-2" />
                      {operation}
                    </span>
                  )}
                </div>
              </div>

              {/* Controls row - Responsive */}
              <div className={`flex items-center transition-all duration-300 ${
                isParamsOpen ? 'space-x-4' : 'space-x-8'
              }`}>
                <div className="flex items-center space-x-2">
                  <label className={`font-medium text-gray-700 ${isParamsOpen ? 'text-xs' : 'text-sm'}`}>Signal</label>
                  <select
                    value={baseSignal}
                    onChange={(e) => setBaseSignal(e.target.value as BaseSignal)}
                    className={`bg-white border border-gray-300 text-sm rounded-md font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900 hover:border-gray-400 transition-colors ${
                      isParamsOpen ? 'px-2 py-1' : 'px-3 py-1.5'
                    }`}
                  >
                    {signalLabels.map((label, index) => (
                      <option key={label} value={Object.keys(signals)[index] as BaseSignal}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center space-x-2">
                  <label className={`font-medium text-gray-700 ${isParamsOpen ? 'text-xs' : 'text-sm'}`}>Shift X</label>
                  <input
                    type="range"
                    min="-10"
                    max="10"
                    step="0.1"
                    value={shiftAmount.x}
                    onChange={(e) => setShiftAmount({ ...shiftAmount, x: Number(e.target.value) })}
                    className={`h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer hover:bg-gray-300 transition-colors slider-dark-thumb ${
                      isParamsOpen ? 'w-22' : 'w-24'
                    }`}
                  />
                  <span className={`font-mono text-gray-700 text-center ${
                    isParamsOpen ? 'text-sm w-12' : 'text-sm w-12'
                  }`}>{shiftAmount.x}</span>
                </div>

                <div className="flex items-center space-x-2">
                  <label className={`font-medium text-gray-700 ${isParamsOpen ? 'text-xs' : 'text-sm'}`}>Shift Y</label>
                  <input
                    type="range"
                    min="-5"
                    max="5"
                    step="0.1"
                    value={shiftAmount.y}
                    onChange={(e) => setShiftAmount({ ...shiftAmount, y: Number(e.target.value) })}
                    className={`h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer hover:bg-gray-300 transition-colors slider-dark-thumb ${
                      isParamsOpen ? 'w-22' : 'w-24'
                    }`}
                  />
                  <span className={`font-mono text-gray-700 text-center ${
                    isParamsOpen ? 'text-sm w-12' : 'text-sm w-12'
                  }`}>{shiftAmount.y}</span>
                </div>

                <div className="flex items-center space-x-2">
                  <label className={`font-medium text-gray-700 ${isParamsOpen ? 'text-xs' : 'text-sm'}`}>Scale</label>
                  <input
                    type="range"
                    min="0.1"
                    max="3"
                    step="0.1"
                    value={scaling}
                    onChange={(e) => setScaling(Number(e.target.value))}
                    className={`h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer hover:bg-gray-300 transition-colors slider-dark-thumb ${
                      isParamsOpen ? 'w-22' : 'w-24'
                    }`}
                  />
                  <span className={`font-mono text-gray-700 text-center ${
                    isParamsOpen ? 'text-sm w-12' : 'text-sm w-12'
                  }`}>{scaling}</span>
                </div>
              </div>
            </div>

            {/* Custom slider thumb styles */}
            <style jsx>{`
              .slider-dark-thumb::-webkit-slider-thumb {
                -webkit-appearance: none;
                appearance: none;
                width: 16px;
                height: 16px;
                border-radius: 50%;
                background: #1f2937;
                cursor: pointer;
                border: 2px solid white;
                box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
              }
              .slider-dark-thumb::-moz-range-thumb {
                width: 16px;
                height: 16px;
                border-radius: 50%;
                background: #1f2937;
                cursor: pointer;
                border: 2px solid white;
                box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
              }
            `}</style>
          </header>

          {/* Main Chart Area */}
          <div className="flex-1 p-6 overflow-y-auto">
            <div className={`${operation === 'Custom-Equation' ? 'min-h-full' : 'h-full'} flex flex-col gap-4`}>
              {/* Equation Input Panel - Show when Custom-Equation is selected */}
              <EquationInput
                onEquationChange={(eqData, eqLayout) => {
                  setCustomEquationData({ data: eqData, layout: eqLayout })
                }}
                isVisible={operation === 'Custom-Equation'}
                shiftAmount={shiftAmount}
                scaling={scaling}
                baseSignal={baseSignal}
              />

              {/* Chart Area */}
              <div className={`bg-white/95 backdrop-blur-sm border border-gray-200/60 rounded-xl shadow-2xl shadow-gray-900/10 ring-1 ring-gray-900/5 ${operation === 'Custom-Equation' ? 'flex-1 min-h-96' : 'h-full'} overflow-hidden p-4`}>
                <DynamicPlot
                  data={data}
                  layout={{
                    ...layout,
                    autosize: true,
                    margin: { l: 50, r: 50, t: 50, b: 50 },
                    height: undefined,
                    dragmode: 'pan',
                    xaxis: {
                      ...layout.xaxis,
                      fixedrange: false,
                    },
                    yaxis: {
                      ...layout.yaxis,
                      fixedrange: false,
                    },
                  }}
                  config={{
                    responsive: true,
                    displayModeBar: true,
                    modeBarButtonsToRemove: [
                      'select2d',
                      'lasso2d',
                      'autoScale2d',
                      'resetScale2d'
                    ],
                    displaylogo: false,
                    doubleClick: 'reset'
                  }}
                  style={{ width: '100%', height: '100%' }}
                  useResizeHandler={true}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Collapsible Parameters Panel - Fixed Positioning */}
        <div className={`fixed top-0 right-0 h-full w-80 bg-white/95 backdrop-blur-xl border-l border-gray-200/60 flex flex-col shadow-2xl shadow-gray-900/20 z-40 transform transition-transform duration-300 ease-in-out ring-1 ring-gray-900/5 ${
          isParamsOpen ? 'translate-x-0' : 'translate-x-full'
        }`}>
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">Parameters</h3>
              <button
                onClick={() => setIsParamsOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {/* Cutoff Frequency */}
            <div className={operation === 'Low-pass' || operation === 'High-pass' ? '' : 'opacity-50'}>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Cutoff Frequency
                {operation !== 'Low-pass' && operation !== 'High-pass' && (
                  <span className="text-xs text-gray-500 ml-2 font-normal">
                    (Enable filtering)
                  </span>
                )}
              </label>
              <div className="space-y-2">
                <input
                  disabled={operation !== 'Low-pass' && operation !== 'High-pass'}
                  type="range"
                  min="0.1"
                  max="1"
                  step="0.05"
                  value={cutoffFrequency}
                  onChange={(e) => setCutoffFrequency(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer disabled:opacity-50"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>0.1</span>
                  <span className="font-mono font-semibold text-gray-700">{cutoffFrequency}</span>
                  <span>1.0</span>
                </div>
              </div>
            </div>

            {/* Impulse Response */}
            <div className={operation === 'Convolution' ? '' : 'opacity-50'}>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Impulse Response
                {operation !== 'Convolution' && (
                  <span className="text-xs text-gray-500 ml-2 font-normal">
                    (Enable convolution)
                  </span>
                )}
              </label>
              <div className="space-y-2">
                <input
                  disabled={operation !== 'Convolution'}
                  type="text"
                  value={impulseResponse.join(',')}
                  onChange={(e) => {
                    const values = e.target.value.split(',').map((i) => Number(i.trim())).filter(n => !isNaN(n))
                    if (values.length > 0) {
                      setImpulseResponse(values)
                    }
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50"
                  placeholder="1,0.5,0.25"
                />
                <div className="grid grid-cols-2 gap-2">
                  <button
                    disabled={operation !== 'Convolution'}
                    onClick={() => setImpulseResponse([1, 0.5, 0.25])}
                    className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded disabled:opacity-50 hover:bg-gray-200 transition-colors"
                  >
                    Exponential Decay
                  </button>
                  <button
                    disabled={operation !== 'Convolution'}
                    onClick={() => setImpulseResponse([0.25, 0.25, 0.25, 0.25])}
                    className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded disabled:opacity-50 hover:bg-gray-200 transition-colors"
                  >
                    Moving Average
                  </button>
                  <button
                    disabled={operation !== 'Convolution'}
                    onClick={() => setImpulseResponse([1, -1])}
                    className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded disabled:opacity-50 hover:bg-gray-200 transition-colors"
                  >
                    Difference
                  </button>
                  <button
                    disabled={operation !== 'Convolution'}
                    onClick={() => setImpulseResponse([1])}
                    className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded disabled:opacity-50 hover:bg-gray-200 transition-colors"
                  >
                    Unity (δ[n])
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}

export default Main