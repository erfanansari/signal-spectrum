import { Data } from 'plotly.js'
import { Domain, PartialLayout, Result } from '../types'

export const lowPass = (data: Data[], cutoffFrequency = 0.5) =>
  data.map((datum) => ({
    ...datum,
    // @ts-expect-error fix later
    y: datum.y.map((y) => y * cutoffFrequency),
    name: `${datum.name} (Low-pass Filtered)`,
  }))

export const highPass = (data: Data[], cutoffFrequency = 0.5) =>
  data.map((datum) => ({
    ...datum,
    // @ts-expect-error fix later
    y: datum.y.map((y, index) =>
      index % 2 === 0 ? y * (1 - cutoffFrequency) : y,
    ),
    name: `${datum.name} (High-pass Filtered)`,
  }))

export const convolution = (data: Data[]) => {
  // Define a simple impulse response for demonstration purposes
  const impulseResponse = [0.5, 1, 0.5]

  // Perform convolution on each 'y' data series of the base signal
  const convolvedData = data.map((datum) => {
    // Ensure 'y' exists and is an array
    if ('y' in datum && Array.isArray(datum.y)) {
      // @ts-expect-error fix later
      const convolvedY = convolveSignals(datum.y, impulseResponse)
      return {
        ...datum,
        y: convolvedY,
        name: `${datum.name} (Convolved)`,
      }
    }
    return datum
  })

  return convolvedData
}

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
  domain: Domain,
): Result => {
  const sampledData = data.map((datum) => ({
    ...datum,
    // @ts-expect-error fix later
    x: datum.x.filter((_, index) => index % samplingRate === 0),
    // @ts-expect-error fix later
    y: datum.y.filter((_, index) => index % samplingRate === 0),
    name: `${datum.name} (Sampled)`,
  }))

  // Determine if the original signal is in time or frequency domain

  const updatedLayout = {
    ...layout,
    title: `${layout.title} (Sampled)`,
    xaxis: {
      ...layout.xaxis,
      // Update x-axis title based on the domain
      title:
        domain === 'time'
          ? 'Discrete Time (Sample Number)'
          : 'Discrete Frequency (Bin)',
      zeroline: true,
    },
    yaxis: {
      ...layout.yaxis,
      // Keep y-axis title as is, since sampling affects the x-axis domain representation
      // @ts-expect-error fix later
      title: layout.yaxis.title,
      zeroline: true,
    },
    margin: layout.margin,
  }

  return { data: sampledData, layout: updatedLayout }
}
