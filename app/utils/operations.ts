import { Data } from 'plotly.js'
import { PartialLayout, Result } from '../types'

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
  // Define a simple impulse response for demonstration purposes

  // Perform convolution on each 'y' data series of the base signal
  const convolvedData = data.map((datum) => {
    // Ensure 'y' exists and is an array of numbers
    if ('y' in datum && Array.isArray(datum.y)) {
      // Cast to number array - our signal data is guaranteed to be numbers
      const convolvedY = convolveSignals(datum.y as number[], impulseResponse)
      return {
        ...datum,
        y: convolvedY,
        name: `${datum.name} (Convolved)`,
      }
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

export const fft = (data: Data[], layout: PartialLayout): Result => {
  const fftData = data.map((datum) => {
    // Ensure 'y' exists and is an array
    if ('y' in datum && Array.isArray(datum.y)) {
      const fftY = new Array(datum.y.length).fill(0)
      return {
        ...datum,
        y: fftY,
        name: `${datum.name} (FFT)`,
      }
    }
    return datum
  })

  // Update layout to reflect the FFT operation
  const updatedLayout = {
    ...layout,
    title: { text: `${typeof layout.title === 'object' ? layout.title.text : layout.title} (FFT)` },
    xaxis: {
      ...layout.xaxis,
      title: { text: 'Frequency (Hz)' },
      zeroline: true,
    },
    yaxis: {
      ...layout.yaxis,
      title: { text: 'Magnitude' },
      zeroline: true,
    },
    margin: layout.margin,
  }

  return { data: fftData, layout: updatedLayout }
}

export const dft = (data: Data[], layout: PartialLayout): Result => {
  const dftData = data.map((datum) => {
    // Ensure 'y' exists and is an array
    if ('y' in datum && Array.isArray(datum.y)) {
      const dftY = new Array(datum.y.length).fill(0)
      return {
        ...datum,
        y: dftY,
        name: `${datum.name} (DFT)`,
      }
    }
    return datum
  })

  // Update layout to reflect the DFT operation
  const updatedLayout = {
    ...layout,
    title: { text: `${typeof layout.title === 'object' ? layout.title.text : layout.title} (DFT)` },
    xaxis: {
      ...layout.xaxis,
      title: { text: 'Frequency (Hz)' },
      zeroline: true,
    },
    yaxis: {
      ...layout.yaxis,
      title: { text: 'Magnitude' },
      zeroline: true,
    },
    margin: layout.margin,
  }

  return { data: dftData, layout: updatedLayout }
}
