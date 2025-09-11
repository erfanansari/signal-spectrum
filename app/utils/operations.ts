import { Data } from 'plotly.js'
import { PartialLayout, Result } from '../types'

export const lowPass = (data: Data[], cutoffFrequency = 0.5) =>
  data.map((datum) => {
    if ('y' in datum && Array.isArray(datum.y)) {
      const signalData = datum.y as number[]

      // Simple smoothing filter (low-pass)
      const windowSize = Math.max(1, Math.floor(signalData.length * cutoffFrequency * 0.1))
      const filtered = new Array(signalData.length).fill(0)

      for (let i = 0; i < signalData.length; i++) {
        let sum = 0
        let count = 0

        // Use a smaller window for better performance
        const start = Math.max(0, i - windowSize)
        const end = Math.min(signalData.length - 1, i + windowSize)

        for (let j = start; j <= end; j++) {
          sum += signalData[j]
          count++
        }

        filtered[i] = count > 0 ? sum / count : signalData[i]
      }

      return {
        ...datum,
        y: filtered,
        name: `${datum.name} (Low-pass Filtered)`,
        line: { color: '#10b981' }
      } as Data
    }
    return datum
  })

export const highPass = (data: Data[], cutoffFrequency = 0.5) =>
  data.map((datum) => {
    if ('y' in datum && Array.isArray(datum.y)) {
      const signalData = datum.y as number[]

      // High-pass filter: signal - low-pass filtered signal
      const windowSize = Math.max(1, Math.floor(signalData.length * cutoffFrequency * 0.1))
      const lowPassFiltered = new Array(signalData.length).fill(0)

      // Apply low-pass filter first
      for (let i = 0; i < signalData.length; i++) {
        let sum = 0
        let count = 0

        const start = Math.max(0, i - windowSize)
        const end = Math.min(signalData.length - 1, i + windowSize)

        for (let j = start; j <= end; j++) {
          sum += signalData[j]
          count++
        }

        lowPassFiltered[i] = count > 0 ? sum / count : signalData[i]
      }

      // High-pass = original - low-pass
      const highPassFiltered = signalData.map((original, i) =>
        original - lowPassFiltered[i]
      )

      return {
        ...datum,
        y: highPassFiltered,
        name: `${datum.name} (High-pass Filtered)`,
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
  // Validate impulse response
  const validImpulseResponse = impulseResponse.length > 0 ? impulseResponse : [1, 0.5, 0.25]

  // Perform convolution on each 'y' data series of the base signal
  const convolvedData = data.map((datum) => {
    // Ensure 'y' exists and is an array of numbers
    if ('y' in datum && Array.isArray(datum.y)) {
      const signalData = datum.y as number[]

      // Limit signal length for performance
      const maxLength = 1000
      const truncatedSignal = signalData.length > maxLength
        ? signalData.slice(0, maxLength)
        : signalData

      // Cast to number array - our signal data is guaranteed to be numbers
      const convolvedY = convolveSignals(truncatedSignal, validImpulseResponse)

      // Adjust x-axis to match the new length
      const originalX = datum.x as number[]
      const truncatedX = originalX.length > maxLength
        ? originalX.slice(0, maxLength)
        : originalX

      const newX = Array.from({ length: convolvedY.length }, (_, i) => {
        if (i < truncatedX.length) {
          return truncatedX[i]
        } else {
          // Extend the x-axis linearly
          const lastValue = truncatedX[truncatedX.length - 1]
          const step = truncatedX.length > 1 ? truncatedX[1] - truncatedX[0] : 1
          return lastValue + (i - truncatedX.length + 1) * step
        }
      })

      return {
        ...datum,
        x: newX,
        y: convolvedY,
        name: `${datum.name} (Convolved)`,
        line: { color: '#ef4444' }
      } as Data
    }
    return datum
  })

  // Update layout to reflect the convolution operation
  const updatedLayout = {
    ...layout,
    title: { text: `${typeof layout.title === 'object' ? layout.title.text : layout.title} (Convolved)` },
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

  return { data: convolvedData, layout: updatedLayout }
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
