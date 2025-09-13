'use client'

/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect, useMemo } from 'react'
import { evaluate } from 'mathjs'
import { Data } from 'plotly.js'
import { PartialLayout } from '../types'

interface EquationInputProps {
  onEquationChange: (data: Data[], layout: PartialLayout) => void
  isVisible: boolean
  shiftAmount: { x: number, y: number }
  scaling: number
  baseSignal: string
  isDarkMode?: boolean
}

const EquationInput = ({ onEquationChange, isVisible, shiftAmount, scaling, baseSignal, isDarkMode = false }: EquationInputProps) => {
  const [equation, setEquation] = useState('sin(x)')

  // Map base signals to their mathematical expressions and appropriate ranges
  const signalEquations: Record<string, string> = {
    'Step': 'x >= 0 ? 1 : 0',
    'Impulse': 'abs(x) < 0.01 ? 1 : 0',
    'Sinusoidal': 'sin(x)',
    'Cosine': 'cos(x)',
    'Gaussian': 'exp(-x^2/2)',
    'Exponential-Decay': 'exp(-0.5*x)',
    'Exponential-Growth': 'exp(0.5*x)',
    'Triangle-Wave': 'abs((x % 2) - 1)',
    'Rectangular': '(x % 2) < 1 ? 1 : 0',
    'Sinc': 'x == 0 ? 1 : sin(pi*x)/(pi*x)'
  }

  const signalRanges: Record<string, string> = {
    'Step': '-2:0.1:2',           // -2 to 2 to show step transition
    'Impulse': '-1:0.01:1',       // -1 to 1 to show impulse clearly
    'Sinusoidal': '0:0.01:6.28',  // 0 to 2π for full cycle
    'Cosine': '0:0.01:6.28',      // 0 to 2π for full cycle
    'Gaussian': '-5:0.1:5',       // -5 to 5 to show bell curve
    'Exponential-Decay': '0:0.1:10', // 0 to 10 to show decay
    'Exponential-Growth': '0:0.1:3',  // 0 to 3 (limited to prevent overflow)
    'Triangle-Wave': '0:0.01:10', // 0 to 10 to show multiple cycles
    'Rectangular': '0:0.01:10',   // 0 to 10 to show multiple pulses
    'Sinc': '-10:0.1:10'          // -10 to 10 to show sinc function
  }
  const [variables, setVariables] = useState({
    x: '0:0.01:6.28',  // 0 to 2π for most signals
    h1: '1',           // coefficient parameter
    h2: '0.5',         // offset parameter
    t: '0:0.01:6.28'   // alternative time variable
  })
  const [error, setError] = useState('')

  const parseRange = (rangeStr: string): number[] => {
    try {
      const parts = rangeStr.split(':')
      if (parts.length === 3) {
        const start = parseFloat(parts[0])
        const step = parseFloat(parts[1])
        const end = parseFloat(parts[2])
        const result: number[] = []
        for (let i = start; i <= end; i += step) {
          result.push(i)
        }
        return result
      } else if (parts.length === 1) {
        return [parseFloat(parts[0])]
      }
    } catch {
      // fallback to default range
    }
    return Array.from({ length: 100 }, (_, i) => i * 0.1)
  }

  const evaluateEquation = () => {
    try {
      setError('')

      // Parse ranges for variables
      const parsedVars: Record<string, number[]> = {}
      const scalarVars: Record<string, number> = {}

      Object.entries(variables).forEach(([key, value]) => {
        if (value.includes(':')) {
          parsedVars[key] = parseRange(value)
        } else {
          scalarVars[key] = parseFloat(value)
        }
      })

      // Find the main variable (usually x or t)
      const mainVar = Object.keys(parsedVars)[0] || 'x'
      const mainValues = parsedVars[mainVar] || Array.from({ length: 100 }, (_, i) => i * 0.1)

      // Evaluate equation for each point
      const yValues: number[] = []

      mainValues.forEach(mainVal => {
        const scope = {
          ...scalarVars,
          [mainVar]: mainVal,
          // Add common mathematical constants
          pi: Math.PI,
          e: Math.E
        }

        try {
          const result = evaluate(equation, scope)
          yValues.push(typeof result === 'number' ? result : 0)
        } catch {
          yValues.push(0)
        }
      })

      // Apply header parameter transformations
      const shiftedX = mainValues.map(x => x + shiftAmount.x)
      const scaledX = shiftedX.map(x => x * scaling)
      const shiftedY = yValues.map(y => y + shiftAmount.y)

      // Create plotly data
      const plotData: Data[] = [{
        x: scaledX,
        y: shiftedY,
        mode: 'lines',
        type: 'scatter',
        name: `Custom Equation`,
        line: { color: '#8b5cf6', width: 3 }
      }]

      const layout: PartialLayout = {
        title: {
          text: `Custom Equation: ${equation}`,
          font: { size: 16 }
        },
        xaxis: {
          title: { text: mainVar },
          zeroline: true,
        },
        yaxis: {
          title: { text: 'y' },
          zeroline: true,
        },
        showlegend: false
      }

      onEquationChange(plotData, layout)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid equation')
    }
  }

  // Update equation and range when base signal changes
  useEffect(() => {
    if (isVisible && baseSignal && signalEquations[baseSignal]) {
      setEquation(signalEquations[baseSignal])
      // Update x range to match the signal's natural domain
      if (signalRanges[baseSignal]) {
        setVariables(prev => ({
          ...prev,
          x: signalRanges[baseSignal]
        }))
      }
    }
  }, [baseSignal, isVisible])

  // Memoize signal detection for performance
  const detectedSignal = useMemo(() => {
    const matchingSignal = Object.entries(signalEquations).find(
      ([, eqn]) => eqn === equation
    )
    return matchingSignal ? matchingSignal[0] : null
  }, [equation])

  // Re-evaluate when header parameters change
  useEffect(() => {
    if (isVisible && equation) {
      evaluateEquation()
    }
  }, [shiftAmount.x, shiftAmount.y, scaling, isVisible, equation, variables])

  if (!isVisible) return null

  return (
    <div className={`backdrop-blur-sm rounded-xl p-4 shadow-xl space-y-4 transition-colors duration-300 ${
      isDarkMode
        ? 'bg-gray-800/95 border border-gray-700/60 shadow-gray-900/20'
        : 'bg-white/95 border border-gray-200/60 shadow-gray-900/10'
    }`}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h3 className={`text-lg font-bold ${
          isDarkMode ? 'text-gray-100' : 'text-gray-900'
        }`}>Equation Input</h3>
        <div className="flex flex-col sm:flex-row gap-2">
          {detectedSignal && (
            <span className={`text-xs px-2 py-1 rounded font-medium ${
              isDarkMode
                ? 'text-blue-200 bg-blue-900/30'
                : 'text-blue-700 bg-blue-50'
            }`}>
              {detectedSignal} Signal
            </span>
          )}
          {(shiftAmount.x !== 0 || shiftAmount.y !== 0 || scaling !== 1) && (
            <span className={`text-xs px-2 py-1 rounded font-medium ${
              isDarkMode
                ? 'text-green-200 bg-green-900/30'
                : 'text-green-700 bg-green-50'
            }`}>
              Header transforms applied
            </span>
          )}
        </div>
      </div>

      {/* Equation Input */}
      <div>
        <label className={`block text-sm font-semibold mb-2 ${
          isDarkMode ? 'text-gray-300' : 'text-gray-700'
        }`}>
          What to plot?
        </label>
        <input
          type="text"
          value={equation}
          onChange={(e) => setEquation(e.target.value)}
          className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-mono transition-colors ${
            isDarkMode
              ? 'bg-gray-700 border-gray-600 text-gray-200'
              : 'bg-white border-gray-300 text-gray-900'
          }`}
          placeholder="sin(x) + cos(2*x)"
        />
      </div>

      {/* Variable Controls */}
      <div>
        <label className={`block text-sm font-semibold mb-2 ${
          isDarkMode ? 'text-gray-300' : 'text-gray-700'
        }`}>
          Variables
        </label>
        <div className="grid grid-cols-2 gap-3 mb-2">
          {Object.entries(variables).map(([varName, value]) => {
            const isRange = value.includes(':')
            const description = {
              'x': isRange ? 'Main variable range' : 'X value',
              'h1': 'Coefficient parameter',
              'h2': 'Offset parameter',
              't': isRange ? 'Time variable range' : 'Time value'
            }[varName] || 'Parameter'

            return (
              <div key={varName}>
                <label className={`block text-xs font-semibold mb-1 ${
                  isDarkMode ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  {varName} <span className={`font-normal ${
                    isDarkMode ? 'text-gray-400' : 'text-gray-500'
                  }`}>({description})</span>
                </label>
                <input
                  type="text"
                  value={value}
                  onChange={(e) => setVariables(prev => ({ ...prev, [varName]: e.target.value }))}
                  className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 focus:ring-purple-500 font-mono transition-colors ${
                    isDarkMode
                      ? 'bg-gray-700 border-gray-600 text-gray-200'
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                  placeholder={isRange ? '0:0.1:10' : '1'}
                />
              </div>
            )
          })}
        </div>
        <p className={`text-xs ${
          isDarkMode ? 'text-gray-400' : 'text-gray-500'
        }`}>
          📊 Range format: start:step:end (e.g., 0:0.1:6.28 for 0 to 2π)
        </p>
      </div>

      {/* Plot Button */}
      <button
        onClick={evaluateEquation}
        className={`w-full border-2 font-semibold py-2 px-4 rounded-lg transition-colors focus:outline-none shadow-lg cursor-pointer ${
          isDarkMode
            ? 'bg-gray-700 border-gray-500 hover:bg-gray-600 text-gray-200 focus:ring-gray-500 shadow-gray-700/20'
            : 'bg-white border-gray-900 hover:bg-gray-50 text-gray-900 focus:ring-gray-900 shadow-gray-900/10'
        }`}
      >
        PLOT
      </button>

      {/* Error Display */}
      {error && (
        <div className={`text-xs rounded p-2 ${
          isDarkMode
            ? 'text-red-400 bg-red-900/20 border border-red-800'
            : 'text-red-600 bg-red-50 border border-red-200'
        }`}>
          Error: {error}
        </div>
      )}

      {/* Quick Examples */}
      <div className={`border-t pt-3 ${
        isDarkMode ? 'border-gray-600' : 'border-gray-200'
      }`}>
        <p className={`text-xs font-semibold mb-2 ${
          isDarkMode ? 'text-gray-300' : 'text-gray-600'
        }`}>Quick Examples:</p>
        <div className="grid grid-cols-2 gap-1 mb-2">
          {[
            'sin(x)',
            'x*h1 + h2',
            'cos(2*pi*x)',
            'exp(-x/2)'
          ].map((example) => (
            <button
              key={example}
              onClick={() => setEquation(example)}
              className={`text-xs px-2 py-1 rounded transition-colors font-mono ${
                isDarkMode
                  ? 'bg-gray-700 text-gray-200 hover:bg-gray-600'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {example}
            </button>
          ))}
        </div>
        <p className={`text-xs italic ${
          isDarkMode ? 'text-gray-400' : 'text-gray-500'
        }`}>
          💡 Tip: Select different base signals above to auto-fill their equations
        </p>
      </div>
    </div>
  )
}

export default EquationInput