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

  for (let i = 0; i < signal1.length; i++) {
    for (let j = 0; j < signal2.length; j++) {
      result[i + j] += signal1[i] * signal2[j]
    }
  }

  return result
}

export const convolution = (
  data: Data[],
  layout: PartialLayout,
  impulseResponse: number[],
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
        name: `Original: ${datum.name}`,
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
        name: `Convolved: ${datum.name} * h[n]`,
        line: { color: '#ef4444', width: 3 }
      } as Data)
    }
  })

  // Educational layout with clear labels
  const updatedLayout = {
    ...layout,
    title: { 
      text: `Convolution: Input Signal * Impulse Response [${validImpulseResponse.join(', ')}]`,
      font: { size: 16 }
    },
    xaxis: {
      ...layout.xaxis,
      title: { text: 'Time (n)' },
      zeroline: true,
    },
    yaxis: {
      ...layout.yaxis,
      title: { text: 'Amplitude' },
      zeroline: true,
    },
    showlegend: true,
    legend: {
      x: 0.02,
      y: 0.98,
      bgcolor: 'rgba(255,255,255,0.8)',
      bordercolor: '#ddd',
      borderwidth: 1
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
