'use client'

import dynamic from 'next/dynamic'
import {
  RiFilter3Line,
  RiFilter2Line,
  RiPulseLine,
  RiSettings3Line,
  RiDeleteBin6Line,
  RiFunctionLine,
  RiMoonLine,
  RiSunLine,
  RiGithubLine
} from 'react-icons/ri'

const GITHUB_URL = 'https://github.com/erfanansari/signal-spectrum'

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
  isDarkMode = false,
): Result => {
  switch (operation) {
    case 'Convolution':
      return convolution(
        data,
        layout,
        config.impulseResponse ?? [1, 0.5, 0.25],
        isDarkMode,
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
  const [isMounted, setIsMounted] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false) // Start closed to prevent flash
  const [isParamsOpen, setIsParamsOpen] = useState(false)
  const [customEquationData, setCustomEquationData] = useState<{ data: Data[], layout: PartialLayout } | null>(null)
  const [isDarkMode, setIsDarkMode] = useState(false)

  // Handle initial mount and responsive sidebar behavior
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration guard: must flip after mount
    setIsMounted(true)

    let wasDesktop = window.innerWidth >= 768

    const checkScreenSize = () => {
      const isDesktop = window.innerWidth >= 768
      setIsSidebarOpen(isDesktop) // Open on desktop, closed on mobile
      wasDesktop = isDesktop
    }

    // Set initial state
    checkScreenSize()

    // Handle resize - only auto-close when transitioning from desktop to mobile
    const handleResize = () => {
      const isDesktop = window.innerWidth >= 768

      // Only auto-close if we're transitioning from desktop to mobile
      if (wasDesktop && !isDesktop) {
        setIsSidebarOpen(false)
      }

      wasDesktop = isDesktop
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Initialize theme based on device preference and localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('theme')
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches

      if (savedTheme === 'dark' || (savedTheme === null && prefersDark)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- theme comes from localStorage, only readable after mount
        setIsDarkMode(true)
      } else if (savedTheme === 'light' || (savedTheme === null && !prefersDark)) {
        setIsDarkMode(false)
      }

      // Listen for system theme changes
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
      const handleChange = (e: MediaQueryListEvent) => {
        // Only auto-switch if user hasn't manually set a preference
        if (localStorage.getItem('theme') === null) {
          setIsDarkMode(e.matches)
        }
      }

      mediaQuery.addEventListener('change', handleChange)
      return () => mediaQuery.removeEventListener('change', handleChange)
    }
  }, [])

  // Theme toggle handler that cycles through: auto -> light -> dark -> auto
  const handleThemeToggle = () => {
    const currentTheme = localStorage.getItem('theme')

    if (currentTheme === null) {
      // Currently auto, switch to opposite of current appearance
      const newTheme = isDarkMode ? 'light' : 'dark'
      localStorage.setItem('theme', newTheme)
      setIsDarkMode(newTheme === 'dark')
    } else if (currentTheme === 'light') {
      // Switch to dark
      localStorage.setItem('theme', 'dark')
      setIsDarkMode(true)
    } else {
      // Switch back to auto (remove preference)
      localStorage.removeItem('theme')
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      setIsDarkMode(prefersDark)
    }
  }

  // Force Plotly to resize when sidebar, parameters panel, or custom equation data changes
  useEffect(() => {
    const timer = setTimeout(() => {
      window.dispatchEvent(new Event('resize'))
    }, 100) // Reduced delay for smoother experience

    return () => clearTimeout(timer)
  }, [isParamsOpen, isSidebarOpen, customEquationData])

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
      }, isDarkMode)
      return processedData
    }

    return { data: scaledData, layout: baseData.layout }
  }, [baseSignal, shiftAmount, scaling, operation, cutoffFrequency, impulseResponse, customEquationData, isDarkMode])

  return (
    <div className={`min-h-screen overflow-hidden transition-colors duration-300 ${
      isDarkMode
        ? 'bg-gradient-to-br from-gray-900 to-gray-800'
        : 'bg-gradient-to-br from-slate-50 to-gray-100'
    }`}>
      <div className="flex h-screen relative">
        {/* Sidebar Navigation - Only render after mounting to prevent flash */}
        {isMounted && (
          <div className={`${
            // Desktop: normal sidebar behavior
            isSidebarOpen ? 'md:w-64 w-64' : 'md:w-16 w-16'
          } ${
            // Mobile: overlay sidebar (fixed positioning)
            isSidebarOpen ? 'fixed md:relative z-50 md:z-auto' : 'hidden md:flex'
          } ${
            isDarkMode
              ? 'bg-gray-800/95 border-r border-gray-700/60'
              : 'bg-white/95 border-r border-gray-200/60'
          } backdrop-blur-sm transition-all duration-300 ease-in-out flex flex-col shadow-xl flex-shrink-0 h-full`}>
          {/* Sidebar Header */}
          <div className={`p-4 ${
            isDarkMode ? 'border-b border-gray-700' : 'border-b border-gray-200'
          } ${isSidebarOpen ? '' :'flex items-center justify-center'}`}>
            <div className="flex items-center justify-between">
              {isSidebarOpen && (
                <h2 className={`ml-2.5 text-lg font-bold ${
                  isDarkMode ? 'text-gray-100' : 'text-gray-900'
                }`}>Operations</h2>
              )}
              <div className={`flex ${isSidebarOpen ? 'items-center space-x-2' : 'flex-col-reverse items-center gap-y-1.5'}`}>
                <button
                  onClick={handleThemeToggle}
                  className={`p-2 rounded-lg transition-colors ${
                    isDarkMode
                      ? 'hover:bg-gray-700 text-gray-300'
                      : 'hover:bg-gray-100 text-gray-600'
                  }`}
                  title={(() => {
                    const theme = typeof window !== 'undefined' ? localStorage.getItem('theme') : null
                    if (theme === null) return 'Theme: Auto (click to override)'
                    if (theme === 'light') return 'Theme: Light (click for dark)'
                    return 'Theme: Dark (click for auto)'
                  })()}
                >
                  {isDarkMode ? (
                    <RiSunLine className="w-5 h-5" />
                  ) : (
                    <RiMoonLine className="w-5 h-5" />
                  )}
                </button>
                <button
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                  className={`p-2 rounded-lg transition-colors ${
                    isDarkMode
                      ? 'hover:bg-gray-700 text-gray-300'
                      : 'hover:bg-gray-100 text-gray-600'
                  }`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
              </div>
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
                        ? isDarkMode
                          ? 'bg-gray-100 text-gray-900 shadow-lg shadow-gray-100/25 ring-1 ring-gray-100'
                          : 'bg-gray-900 text-white shadow-lg shadow-gray-900/25 ring-1 ring-gray-900'
                        : isDarkMode
                          ? 'text-gray-300 hover:bg-gray-700 hover:shadow-md hover:shadow-gray-700/5 hover:ring-1 hover:ring-gray-600'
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
                        ? isDarkMode
                          ? 'bg-gray-100 text-gray-900 shadow-md'
                          : 'bg-gray-900 text-white shadow-md'
                        : isDarkMode
                          ? 'text-gray-300 hover:bg-gray-700'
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
          <div className={`p-4 ${
            isDarkMode ? 'border-t border-gray-700' : 'border-t border-gray-200'
          }`}>
            {isSidebarOpen ? (
              <div className="space-y-2">
                <button
                  onClick={() => setIsParamsOpen(!isParamsOpen)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center ${
                    isDarkMode
                      ? 'text-gray-300 hover:bg-gray-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <RiSettings3Line className="w-4 h-4 mr-2" />
                  Parameters
                </button>
                <button
                  onClick={() => setOperation(null)}
                  className={`w-full px-3 py-2 rounded-lg text-left text-sm font-medium transition-colors flex items-center ${
                    isDarkMode
                      ? 'text-gray-300 hover:bg-gray-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <RiDeleteBin6Line className="w-4 h-4 mr-2" />
                  Clear Operation
                </button>
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-full px-3 py-2 rounded-lg text-left text-sm font-medium transition-colors flex items-center ${
                    isDarkMode
                      ? 'text-gray-300 hover:bg-gray-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <RiGithubLine className="w-4 h-4 mr-2" />
                  GitHub
                </a>
              </div>
            ) : (
              <div className="space-y-2">
                <button
                  onClick={() => setIsParamsOpen(!isParamsOpen)}
                  className={`w-full p-1.25 rounded-lg transition-colors flex items-center justify-center ${
                    isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
                  }`}
                  title="Parameters"
                >
                  <div className="w-8 h-8 mx-auto flex items-center justify-center">
                    <RiSettings3Line className={`w-full h-full ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-700'
                    }`} />
                  </div>
                </button>
                <button
                  onClick={() => setOperation(null)}
                  className={`w-full p-1.25 rounded-lg transition-colors flex items-center justify-center ${
                    isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
                  }`}
                  title="Clear Operation"
                >
                  <div className="w-8 h-8 mx-auto flex items-center justify-center">
                    <RiDeleteBin6Line className={`w-full h-full ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-700'
                    }`} />
                  </div>
                </button>
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-full p-1.25 rounded-lg transition-colors flex items-center justify-center ${
                    isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
                  }`}
                  title="GitHub"
                >
                  <div className="w-8 h-8 mx-auto flex items-center justify-center">
                    <RiGithubLine className={`w-full h-full ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-700'
                    }`} />
                  </div>
                </a>
              </div>
            )}
          </div>
          </div>
        )}

        {/* Mobile Sidebar Backdrop */}
        {isSidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Main Content Area */}
        <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out ${
          isParamsOpen ? 'md:mr-80' : ''
        } overflow-hidden`}>
          {/* Header - Minimal Vercel-style */}
          <header className={`sticky top-0 z-30 backdrop-blur-xl shadow-lg transition-colors duration-300 ${
            isDarkMode
              ? 'bg-gray-800/95 border-b border-gray-700/60 shadow-gray-900/20'
              : 'bg-white/95 border-b border-gray-200/60 shadow-gray-900/5'
          }`}>
            <div className="px-4 md:px-6 py-4">
              {/* Title and Menu Row */}
              <div className="flex items-center space-x-3 mb-3">
                {/* Mobile Menu Button */}
                <button
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                  className={`md:hidden p-2 rounded-lg transition-colors ${
                    isDarkMode
                      ? 'hover:bg-gray-700 text-gray-300'
                      : 'hover:bg-gray-100 text-gray-600'
                  }`}
                  title="Menu"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
                <h1 className={`text-lg font-semibold ${
                  isDarkMode ? 'text-gray-100' : 'text-gray-900'
                }`}>Signal Spectrum</h1>
              </div>

              {/* Status Badges - Separate row on mobile */}
              <div className="flex flex-col sm:flex-row sm:justify-end gap-2 mb-3 md:mb-0 md:absolute md:top-4 md:right-6">
                {/* Active Signal Badge */}
                <span className={`inline-flex items-center px-3 py-1 rounded-md text-xs font-semibold shadow-md ${
                  isDarkMode
                    ? 'bg-gray-200 text-gray-900'
                    : 'bg-gray-900 text-white'
                }`}>
                  <div className={`w-1.5 h-1.5 rounded-full mr-2 ${
                    isDarkMode ? 'bg-gray-900' : 'bg-white'
                  }`} />
                  {signalLabels[Object.keys(signals).indexOf(baseSignal)]}
                </span>

                {/* Active Operation Badge */}
                {operation && (
                  <span className={`inline-flex items-center px-3 py-1 rounded-md text-xs font-semibold shadow-md ${
                    isDarkMode
                      ? 'bg-gray-300 text-gray-900'
                      : 'bg-gray-800 text-white'
                  }`}>
                    <div className="w-1.5 h-1.5 bg-green-400 rounded-full mr-2" />
                    {operation}
                  </span>
                )}
              </div>

              {/* Controls row - Responsive */}
              <div className={`flex flex-col md:flex-row md:items-center gap-4 md:gap-0 transition-all duration-300 ${
                isParamsOpen ? 'md:space-x-4' : 'md:space-x-8'
              }`}>
                <div className="flex items-center space-x-2 w-full md:w-auto">
                  <label className={`font-medium whitespace-nowrap ${isParamsOpen ? 'text-xs' : 'text-sm md:text-sm'} ${
                    isDarkMode ? 'text-gray-200' : 'text-gray-700'
                  }`}>Signal</label>
                  <select
                    value={baseSignal}
                    onChange={(e) => setBaseSignal(e.target.value as BaseSignal)}
                    className={`text-sm rounded-md font-medium focus:outline-none focus:ring-2 hover:border-gray-400 transition-colors flex-1 md:flex-none ${
                      isParamsOpen ? 'px-2 py-1' : 'px-3 py-2 md:py-1.5'
                    } ${
                      isDarkMode
                        ? 'bg-gray-700 border border-gray-600 text-gray-200 focus:ring-gray-500 focus:border-gray-500'
                        : 'bg-white border border-gray-300 text-gray-900 focus:ring-gray-900 focus:border-gray-900'
                    }`}
                  >
                    {signalLabels.map((label, index) => (
                      <option key={label} value={Object.keys(signals)[index] as BaseSignal}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center space-x-2 w-full md:w-auto">
                  <label className={`font-medium whitespace-nowrap ${isParamsOpen ? 'text-xs' : 'text-sm md:text-sm'} ${
                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>Shift X</label>
                  <input
                    type="range"
                    min="-10"
                    max="10"
                    step="0.1"
                    value={shiftAmount.x}
                    onChange={(e) => setShiftAmount({ ...shiftAmount, x: Number(e.target.value) })}
                    className={`h-3 md:h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer hover:bg-gray-300 transition-colors slider-dark-thumb flex-1 ${
                      isParamsOpen ? 'md:w-22' : 'md:w-24'
                    }`}
                  />
                  <span className={`font-mono text-center whitespace-nowrap ${
                    isParamsOpen ? 'text-sm w-12' : 'text-sm w-12'
                  } ${
                    isDarkMode ? 'text-gray-200' : 'text-gray-700'
                  }`}>{shiftAmount.x}</span>
                </div>

                <div className="flex items-center space-x-2 w-full md:w-auto">
                  <label className={`font-medium whitespace-nowrap ${isParamsOpen ? 'text-xs' : 'text-sm md:text-sm'} ${
                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>Shift Y</label>
                  <input
                    type="range"
                    min="-5"
                    max="5"
                    step="0.1"
                    value={shiftAmount.y}
                    onChange={(e) => setShiftAmount({ ...shiftAmount, y: Number(e.target.value) })}
                    className={`h-3 md:h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer hover:bg-gray-300 transition-colors slider-dark-thumb flex-1 ${
                      isParamsOpen ? 'md:w-22' : 'md:w-24'
                    }`}
                  />
                  <span className={`font-mono text-center whitespace-nowrap ${
                    isParamsOpen ? 'text-sm w-12' : 'text-sm w-12'
                  } ${
                    isDarkMode ? 'text-gray-200' : 'text-gray-700'
                  }`}>{shiftAmount.y}</span>
                </div>

                <div className="flex items-center space-x-2 w-full md:w-auto">
                  <label className={`font-medium whitespace-nowrap ${isParamsOpen ? 'text-xs' : 'text-sm md:text-sm'} ${
                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>Scale</label>
                  <input
                    type="range"
                    min="0.1"
                    max="3"
                    step="0.1"
                    value={scaling}
                    onChange={(e) => setScaling(Number(e.target.value))}
                    className={`h-3 md:h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer hover:bg-gray-300 transition-colors slider-dark-thumb flex-1 ${
                      isParamsOpen ? 'md:w-22' : 'md:w-24'
                    }`}
                  />
                  <span className={`font-mono text-center whitespace-nowrap ${
                    isParamsOpen ? 'text-sm w-12' : 'text-sm w-12'
                  } ${
                    isDarkMode ? 'text-gray-200' : 'text-gray-700'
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
          <div className="flex-1 p-4 md:p-6 overflow-y-auto">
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
                isDarkMode={isDarkMode}
              />

              {/* Chart Area */}
              <div className={`backdrop-blur-sm rounded-xl shadow-2xl ring-1 transition-colors duration-300 ${operation === 'Custom-Equation' ? 'flex-1 min-h-[500px]' : 'h-full'} overflow-hidden p-4 ${
                isDarkMode
                  ? 'bg-gray-800/95 border border-gray-700/60 shadow-gray-900/20 ring-gray-700/20'
                  : 'bg-white/95 border border-gray-200/60 shadow-gray-900/10 ring-gray-900/5'
              }`}>
                <DynamicPlot
                  key={operation === 'Custom-Equation' ? JSON.stringify(customEquationData?.data) : operation}
                  data={data}
                  layout={{
                    ...layout,
                    autosize: true,
                    margin: { l: 50, r: 50, t: 80, b: 50 },
                    height: undefined,
                    dragmode: 'pan',
                    paper_bgcolor: isDarkMode ? '#1f2937' : '#ffffff',
                    plot_bgcolor: isDarkMode ? '#374151' : '#ffffff',
                    font: {
                      color: isDarkMode ? '#f3f4f6' : '#111827',
                      family: 'Arial, sans-serif',
                      size: 12
                    },
                    xaxis: {
                      ...layout.xaxis,
                      fixedrange: false,
                      gridcolor: isDarkMode ? '#4b5563' : '#e5e7eb',
                      zerolinecolor: isDarkMode ? '#6b7280' : '#9ca3af',
                      color: isDarkMode ? '#f3f4f6' : '#111827',
                      title: {
                        ...layout.xaxis?.title,
                        font: {
                          color: isDarkMode ? '#f3f4f6' : '#111827'
                        }
                      }
                    },
                    yaxis: {
                      ...layout.yaxis,
                      fixedrange: false,
                      gridcolor: isDarkMode ? '#4b5563' : '#e5e7eb',
                      zerolinecolor: isDarkMode ? '#6b7280' : '#9ca3af',
                      color: isDarkMode ? '#f3f4f6' : '#111827',
                      title: {
                        ...layout.yaxis?.title,
                        font: {
                          color: isDarkMode ? '#f3f4f6' : '#111827'
                        }
                      }
                    },
                    title: {
                      ...layout.title,
                      font: {
                        ...layout.title?.font,
                        color: isDarkMode ? '#f3f4f6' : '#111827'
                      }
                    },
                    legend: {
                      ...layout.legend,
                      font: {
                        color: isDarkMode ? '#f3f4f6' : '#111827'
                      }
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
                    doubleClick: 'reset',
                    toImageButtonOptions: {
                      format: 'png',
                      filename: 'signal_chart',
                      height: 500,
                      width: 700,
                      scale: 1
                    }
                  }}
                  style={{ width: '100%', height: '100%' }}
                  useResizeHandler={true}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Parameters Backdrop */}
        {isParamsOpen && (
          <div
            className="fixed inset-0 bg-black/60 z-40 md:hidden"
            onClick={() => setIsParamsOpen(false)}
          />
        )}

        {/* Collapsible Parameters Panel - Fixed Positioning */}
        <div className={`fixed top-0 right-0 h-full backdrop-blur-xl flex flex-col shadow-2xl z-50 transform transition-all duration-300 ease-in-out ring-1 ${
          // Mobile: full width, Desktop: fixed width
          isParamsOpen ? 'translate-x-0 w-full md:w-80' : 'translate-x-full w-full md:w-80'
        } ${
          isDarkMode
            ? 'bg-gray-800/95 border-l border-gray-700/60 shadow-gray-900/40 ring-gray-700/20'
            : 'bg-white/95 border-l border-gray-200/60 shadow-gray-900/20 ring-gray-900/5'
        }`}>
          <div className={`p-4 ${
            isDarkMode ? 'border-b border-gray-700' : 'border-b border-gray-200'
          }`}>
            <div className="flex items-center justify-between">
              <h3 className={`text-lg font-bold ${
                isDarkMode ? 'text-gray-100' : 'text-gray-900'
              }`}>Parameters</h3>
              <button
                onClick={() => setIsParamsOpen(false)}
                className={`p-2 md:p-2 rounded-lg transition-colors ${
                  isDarkMode ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-600'
                }`}
                title="Close"
              >
                <svg className={`w-6 h-6 md:w-5 md:h-5 ${
                  isDarkMode ? 'text-gray-300' : 'text-gray-600'
                }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {/* Cutoff Frequency */}
            <div className={operation === 'Low-pass' || operation === 'High-pass' ? '' : 'opacity-50'}>
              <label className={`block text-sm font-semibold mb-2 ${
                isDarkMode ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Cutoff Frequency
                {operation !== 'Low-pass' && operation !== 'High-pass' && (
                  <span className={`text-xs ml-2 font-normal ${
                    isDarkMode ? 'text-gray-400' : 'text-gray-500'
                  }`}>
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
                  className={`w-full h-2 rounded-lg appearance-none cursor-pointer disabled:opacity-50 transition-colors ${
                    isDarkMode ? 'bg-gray-600' : 'bg-gray-200'
                  }`}
                />
                <div className={`flex justify-between text-xs ${
                  isDarkMode ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  <span>0.1</span>
                  <span className={`font-mono font-semibold ${
                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>{cutoffFrequency}</span>
                  <span>1.0</span>
                </div>
              </div>
            </div>

            {/* Impulse Response */}
            <div className={operation === 'Convolution' ? '' : 'opacity-50'}>
              <label className={`block text-sm font-semibold mb-2 ${
                isDarkMode ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Impulse Response
                {operation !== 'Convolution' && (
                  <span className={`text-xs ml-2 font-normal ${
                    isDarkMode ? 'text-gray-400' : 'text-gray-500'
                  }`}>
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
                  className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 disabled:opacity-50 transition-colors ${
                    isDarkMode
                      ? 'bg-gray-700 border-gray-600 text-gray-200 focus:ring-gray-500 focus:border-gray-500'
                      : 'bg-white border-gray-300 text-gray-900 focus:ring-blue-500 focus:border-blue-500'
                  }`}
                  placeholder="1,0.5,0.25"
                />
                <div className="grid grid-cols-2 gap-2">
                  <button
                    disabled={operation !== 'Convolution'}
                    onClick={() => setImpulseResponse([1, 0.5, 0.25])}
                    className={`text-xs px-2 py-1 rounded disabled:opacity-50 transition-colors ${
                      isDarkMode
                        ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Exponential Decay
                  </button>
                  <button
                    disabled={operation !== 'Convolution'}
                    onClick={() => setImpulseResponse([0.25, 0.25, 0.25, 0.25])}
                    className={`text-xs px-2 py-1 rounded disabled:opacity-50 transition-colors ${
                      isDarkMode
                        ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Moving Average
                  </button>
                  <button
                    disabled={operation !== 'Convolution'}
                    onClick={() => setImpulseResponse([1, -1])}
                    className={`text-xs px-2 py-1 rounded disabled:opacity-50 transition-colors ${
                      isDarkMode
                        ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Difference
                  </button>
                  <button
                    disabled={operation !== 'Convolution'}
                    onClick={() => setImpulseResponse([1])}
                    className={`text-xs px-2 py-1 rounded disabled:opacity-50 transition-colors ${
                      isDarkMode
                        ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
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