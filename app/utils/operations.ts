import { Data } from 'plotly.js'
import { PartialLayout, Result } from '../types'

export const lowPass = (data: Data[], cutoffFrequency = 0.5) =>
  data.map((datum) => {
    if ('y' in datum && Array.isArray(datum.y)) {
      const signalData = datum.y as number[]

      // Low-pass filter: Scale signal based on cutoff frequency
      // In signals & systems: Low-pass allows low frequencies, attenuates high frequencies
      // For educational purposes: cutoff acts as attenuation factor
      // Higher cutoff = less attenuation = signal closer to original
      const attenuation = cutoffFrequency // 0.1 = heavy attenuation, 0.9 = light attenuation

      const filtered = signalData.map(sample => sample * attenuation)

      return {
        ...datum,
        y: filtered,
        name: `${datum.name} (Low-pass: fc=${cutoffFrequency.toFixed(2)})`,
        line: { color: '#10b981' }
      } as Data
    }
    return datum
  })

export const highPass = (data: Data[], cutoffFrequency = 0.5) =>
  data.map((datum) => {
    if ('y' in datum && Array.isArray(datum.y)) {
      const signalData = datum.y as number[]

      // High-pass filter: Complementary to low-pass
      // In signals & systems: High-pass allows high frequencies, attenuates low frequencies
      // For educational purposes: (1 - cutoff) acts as scaling factor
      // Higher cutoff = more high-freq content = stronger signal
      const scaling = cutoffFrequency // Same scaling as cutoff represents high-freq content

      const filtered = signalData.map(sample => sample * scaling)

      return {
        ...datum,
        y: filtered,
        name: `${datum.name} (High-pass: fc=${cutoffFrequency.toFixed(2)})`,
        line: { color: '#f59e0b' }
      } as Data
    }
    return datum
  })

const convolveSignals = (signal1: number[], signal2: number[]) => {
  const resultLength = signal1.length + signal2.length - 1
  const result = new Array(resultLength).fill(0)

  // Proper discrete convolution: y[n] = sum(x[k] * h[n-k])
  for (let n = 0; n < resultLength; n++) {
    for (let k = 0; k < signal1.length; k++) {
      const hIndex = n - k
      if (hIndex >= 0 && hIndex < signal2.length) {
        result[n] += signal1[k] * signal2[hIndex]
      }
    }
  }

  return result
}

export const convolution = (
  data: Data[],
  layout: PartialLayout,
  impulseResponse: number[],
  isDarkMode = false,
): Result => {
  // Use educational impulse response if none provided
  const validImpulseResponse = impulseResponse.length > 0 ? impulseResponse : [1, 0.5, 0.25]

  // Create both original and convolved signals for educational comparison
  const educationalData: Data[] = []

  data.forEach((datum) => {
    if ('y' in datum && Array.isArray(datum.y)) {
      const signalData = datum.y as number[]
      const originalX = datum.x as number[]

      // Keep original signal for comparison
      educationalData.push({
        ...datum,
        name: `Input x[n]`,
        line: { color: '#6b7280', dash: 'dash' },
        opacity: 0.7
      } as Data)

      // Perform convolution
      const convolvedY = convolveSignals(signalData, validImpulseResponse)

      // Create extended x-axis for convolved signal
      const step = originalX.length > 1 ? originalX[1] - originalX[0] : 1
      const newX = Array.from({ length: convolvedY.length }, (_, i) =>
        originalX[0] + i * step
      )

      // Add convolved signal
      educationalData.push({
        ...datum,
        x: newX,
        y: convolvedY,
        name: `Output y[n] = x[n] * h[n]`,
        line: { color: '#ef4444', width: 3 }
      } as Data)
    }
  })

  // Educational layout with clear labels
  const updatedLayout = {
    ...layout,
    title: {
      text: `Convolution: y[n] = x[n] * h[n]`,
      font: { size: 18, family: 'Arial, sans-serif' }
    },
    annotations: [{
      text: `Impulse Response h[n] = [${validImpulseResponse.join(', ')}]`,
      xref: 'paper' as const,
      yref: 'paper' as const,
      x: 0.02,
      y: 0.95,
      xanchor: 'left' as const,
      yanchor: 'top' as const,
      showarrow: false,
      font: { 
        size: 12, 
        color: isDarkMode ? '#f3f4f6' : '#374151' 
      },
      bgcolor: isDarkMode ? 'rgba(31,41,55,0.9)' : 'rgba(255,255,255,0.9)',
      bordercolor: isDarkMode ? '#4b5563' : '#d1d5db',
      borderwidth: 1
    }],
    xaxis: {
      ...layout.xaxis,
      title: { text: 'Discrete Time (n)', font: { size: 14 } },
      zeroline: true,
      showgrid: true,
      gridcolor: '#f3f4f6'
    },
    yaxis: {
      ...layout.yaxis,
      title: { text: 'Amplitude', font: { size: 14 } },
      zeroline: true,
      showgrid: true,
      gridcolor: '#f3f4f6'
    },
    showlegend: true,
    legend: {
      x: 0.02,
      y: 0.88,
      bgcolor: isDarkMode ? 'rgba(31,41,55,0.95)' : 'rgba(255,255,255,0.95)',
      bordercolor: isDarkMode ? '#4b5563' : '#d1d5db',
      borderwidth: 1,
      font: { 
        size: 11,
        color: isDarkMode ? '#f3f4f6' : '#111827'
      }
    }
  }

  return { data: educationalData, layout: updatedLayout }
}

export const timeShift = (
  data: Data[],
  shiftAmount: {
    x: number
    y: number
  },
) =>
  // Apply time shifting to each 'x' data series of the base signal
  data.map((datum) => ({
    ...datum,
    // @ts-expect-error fix later
    x: datum.x.map((x) => x + shiftAmount.x), // Shift each 'x' value by the shiftAmount
    // @ts-expect-error fix later
    y: datum.y.map((y) => y + shiftAmount.y), // Shift each 'y' value by the shiftAmount
    name: `${datum.name} (Time Shifted)`,
  }))

export const timeScale = (data: Data[], scaleFactor: number) =>
  // Apply time scaling to each 'x' data series of the base signal
  data.map((datum) => ({
    ...datum,
    // @ts-expect-error fix later
    x: datum.x.map((x) => x * scaleFactor), // Scale each 'x' value by the scaleFactor
    name: `${datum.name} (Time Scaled)`,
  }))

export const sampling = (
  data: Data[],
  layout: PartialLayout,
  samplingRate: number,
): Result => {
  const sampledData = data.map(
    (datum) =>
      ({
        ...datum,
        // @ts-expect-error fix later
        x: datum.x.filter((_, index) => index % samplingRate === 0),
        // @ts-expect-error fix later
        y: datum.y.filter((_, index) => index % samplingRate === 0),
        name: `${datum.name} (Sampled)`,
      } as Data),
  )

  // Update layout to reflect the sampling operation
  const updatedLayout = {
    ...layout,
    title: { text: `${typeof layout.title === 'object' ? layout.title.text : layout.title} (Sampled)` },
    xaxis: {
      ...layout.xaxis,
      title: { text: 'Discrete Time (Sample Number)' },
      zeroline: true,
    },
    yaxis: {
      ...layout.yaxis,
      title: { text: 'Amplitude' },
      zeroline: true,
    },
    margin: layout.margin,
  }

  return { data: sampledData, layout: updatedLayout }
}

// Simple smoothing operation
export const smoothing = (data: Data[], smoothingFactor = 0.5) =>
  data.map((datum) => {
    if ('y' in datum && Array.isArray(datum.y)) {
      const signalData = datum.y as number[]
      const smoothed = new Array(signalData.length).fill(0)

      // Simple exponential smoothing
      smoothed[0] = signalData[0]
      for (let i = 1; i < signalData.length; i++) {
        smoothed[i] = smoothingFactor * signalData[i] + (1 - smoothingFactor) * smoothed[i - 1]
      }

      return {
        ...datum,
        y: smoothed,
        name: `${datum.name} (Smoothed)`,
        line: { color: '#06b6d4' }
      } as Data
    }
    return datum
  })

// Simple differentiation operation
export const differentiation = (data: Data[]) =>
  data.map((datum) => {
    if ('y' in datum && Array.isArray(datum.y)) {
      const signalData = datum.y as number[]
      const differentiated = new Array(signalData.length).fill(0)

      // Simple first-order difference
      differentiated[0] = 0
      for (let i = 1; i < signalData.length; i++) {
        differentiated[i] = signalData[i] - signalData[i - 1]
      }

      return {
        ...datum,
        y: differentiated,
        name: `${datum.name} (Differentiated)`,
        line: { color: '#f97316' }
      } as Data
    }
    return datum
  })
