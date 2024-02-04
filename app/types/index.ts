import { Data, Layout } from 'plotly.js'

export type BaseSignal =
  | 'Impulse'
  | 'Step'
  | 'Gaussian'
  | 'Sinusoidal'
  | 'Cosine'
  | 'Exponential-Decay'
  | 'Exponential-Growth'
  | 'Triangle-Wave'
  | 'Rectangular'
  | 'Sinc'

export type Operation =
  | 'Convolution'
  | 'Sampling'
  | 'Low-pass'
  | 'High-pass'
  | 'Time Shift'
  | 'Time Scale'
  | 'Fast Fourier Transform (FFT)'
  | 'Discrete Fourier Transform (DFT)'

export type Domain = 'time' | 'frequency'

export type PartialLayout = Partial<Layout>

export type Result = {
  data: Data[]
  layout: PartialLayout
}
