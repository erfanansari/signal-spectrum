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
  | 'Low-pass'
  | 'High-pass'
  | 'Custom-Equation'

export type Domain = 'time' | 'frequency'

export type PartialLayout = Partial<Layout>

export type Result = {
  data: Data[]
  layout: PartialLayout
}
