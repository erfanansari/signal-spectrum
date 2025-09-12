'use client'

import { useState, useEffect } from 'react'
import { evaluate } from 'mathjs'
import { Data } from 'plotly.js'
import { PartialLayout } from '../types'

interface EquationInputProps {
  onEquationChange: (data: Data[], layout: PartialLayout) => void
  isVisible: boolean
  shiftAmount: { x: number, y: number }
  scaling: number
}

const EquationInput = ({ onEquationChange, isVisible, shiftAmount, scaling }: EquationInputProps) => {
  const [equation, setEquation] = useState('sin(x)')
  const [variables, setVariables] = useState({
    x: '0:0.1:10',  // range notation: start:step:end
    h1: '1',
    h2: '0.5',
    t: '0:0.1:5'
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
        name: `Custom: ${equation} (transformed)`,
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
        showlegend: true
      }

      onEquationChange(plotData, layout)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid equation')
    }
  }

  // Re-evaluate when header parameters change
  useEffect(() => {
    if (isVisible && equation) {
      evaluateEquation()
    }
  }, [shiftAmount.x, shiftAmount.y, scaling, isVisible, equation, variables])

  if (!isVisible) return null

  return (
    <div className="bg-white/95 backdrop-blur-sm border border-gray-200/60 rounded-xl p-4 shadow-xl shadow-gray-900/10 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-gray-900">Equation Input</h3>
        {(shiftAmount.x !== 0 || shiftAmount.y !== 0 || scaling !== 1) && (
          <span className="text-xs text-green-700 bg-green-50 px-2 py-1 rounded font-medium">
            Header transforms applied
          </span>
        )}
      </div>

      {/* Equation Input */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          What to plot?
        </label>
        <input
          type="text"
          value={equation}
          onChange={(e) => setEquation(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-mono"
          placeholder="sin(x) + cos(2*x)"
        />
      </div>

      {/* Variable Controls */}
      <div className="grid grid-cols-2 gap-3">
        {Object.entries(variables).map(([varName, value]) => (
          <div key={varName}>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              {varName} {value.includes(':') ? '(range: start:step:end)' : '(value)'}
            </label>
            <input
              type="text"
              value={value}
              onChange={(e) => setVariables(prev => ({ ...prev, [varName]: e.target.value }))}
              className="w-full px-2 py-1 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-purple-500 font-mono"
              placeholder={value.includes(':') ? '0:0.1:10' : '1'}
            />
          </div>
        ))}
      </div>

      {/* Plot Button */}
      <button
        onClick={evaluateEquation}
        className="w-full bg-white border-2 border-gray-900 hover:bg-gray-50 text-gray-900 font-semibold py-2 px-4 rounded-lg transition-colors focus:outline-none focus:ring-gray-900 shadow-lg shadow-gray-900/10 cursor-pointer"
      >
        PLOT
      </button>

      {/* Error Display */}
      {error && (
        <div className="text-red-600 text-xs bg-red-50 border border-red-200 rounded p-2">
          Error: {error}
        </div>
      )}

      {/* Quick Examples */}
      <div className="border-t border-gray-200 pt-3">
        <p className="text-xs font-semibold text-gray-600 mb-2">Quick Examples:</p>
        <div className="grid grid-cols-2 gap-1">
          {[
            'sin(x)',
            'x*h1 + h2',
            'cos(2*pi*x)',
            'exp(-x/2)'
          ].map((example) => (
            <button
              key={example}
              onClick={() => setEquation(example)}
              className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors font-mono"
            >
              {example}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default EquationInput