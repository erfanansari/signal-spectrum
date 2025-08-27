'use client'

import dynamic from 'next/dynamic'

import { Data } from 'plotly.js'
import { useEffect, useState } from 'react'
import type { BaseSignal, Operation, PartialLayout, Result } from '../types'
import { operationLabels, signalLabels, signals } from '../utils/data'
import {
  convolution,
  dft,
  fft,
  highPass,
  lowPass,
  sampling,
  timeScale,
  timeShift,
} from '../utils/operations'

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
    // shiftAmount?: number
    // scaling?: number
    cutoffFrequency?: number
    impulseResponse?: number[]
  },
): Result => {
  switch (operation) {
    case 'Convolution':
      return convolution(
        data,
        layout,
        config.impulseResponse ?? [1, 1, 1, 1, 1],
      )
    case 'Low-pass':
      return { layout, data: lowPass(data, config.cutoffFrequency) }
    case 'High-pass':
      return { layout, data: highPass(data, config.cutoffFrequency) }
    case 'Sampling':
      return sampling(data, layout, 2)
    case 'Fast Fourier Transform (FFT)':
      return fft(data, layout)
    case 'Discrete Fourier Transform (DFT)':
      return dft(data, layout)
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
  const [cutoffFrequency, setCutoffFrequency] = useState(1)
  const [impulseResponse, setImpulseResponse] = useState([1, 1, 1, 1, 1])

  const [baseSignal, setBaseSignal] = useState<BaseSignal>(signalLabels[0])
  const [operation, setOperation] = useState<null | Operation>()
  const { data, layout } = signals[baseSignal]

  const [result, setResult] = useState<null | Result>(signals[baseSignal])

  const defaultLayoutConfig: PartialLayout = {
    title: {
      text: `${typeof layout.title === 'object' ? layout.title.text : layout.title}${operation ? ` with ${operation}` : ''}`,
    },
    transition: {
      duration: 500,
      easing: 'cubic-in-out',
    },
  }

  useEffect(() => {
    if (operation) {
      const result = applyOperation(operation, data, layout, {
        cutoffFrequency,
        impulseResponse,
      })
      setResult(result)
    } else {
      setResult(null)
    }
  }, [cutoffFrequency, data, impulseResponse, layout, operation])

  useEffect(() => {
    if (operation === 'High-pass') {
      setCutoffFrequency(0)
    } else if (operation === 'Low-pass') {
      setCutoffFrequency(1)
    }
  }, [operation])

  const finalData = timeScale(
    timeShift(result?.data ?? data, shiftAmount),
    scaling,
  )

  const finalLayout = {
    ...(result?.layout ?? layout),
    ...defaultLayoutConfig,
  }

  return (
    <>
      <h1 className="font-bold text-center text-[26px] shadow-sm py-2.5">
        Signal Spectrum
      </h1>
      <main className="p-8 grid grid-cols-12 gap-x-4">
        <section className="col-span-full lg:col-span-3 flex flex-col gap-y-4">
          <div className="shadow-md p-4 rounded-lg">
            <h2 className="text-xl my-4">
              Base Signal: <span className={'font-semibold'}>{baseSignal}</span>
            </h2>
            <div className="flex flex-col gap-y-2 items-start">
              {signalLabels.map((s, i) => (
                <button
                  key={s}
                  disabled={s === baseSignal}
                  className={s === baseSignal ? 'text-blue-500' : ''}
                  onClick={() => setBaseSignal(s)}
                >
                  {i + 0}
                  {'. '}
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="shadow-md p-4 rounded-lg h-full">
            <h2 className="text-xl my-4">
              Operation:{' '}
              <span className="font-semibold">
                {operation
                  ? operation === 'Fast Fourier Transform (FFT)'
                    ? 'FFT'
                    : operation === 'Discrete Fourier Transform (DFT)'
                    ? 'DFT'
                    : operation
                  : 'Nothing selected'}
              </span>
            </h2>
            <div className="flex flex-col gap-y-2 items-start">
              {operationLabels.map((op, i) => (
                <button
                  className={op === operation ? 'text-blue-500' : ''}
                  key={op}
                  onClick={() => {
                    if (operation === op) setOperation(null)
                    else setOperation(op)
                  }}
                >
                  {i + 0}
                  {'. '} {op}
                </button>
              ))}
            </div>
          </div>
        </section>
        <section className="flex flex-col col-span-full lg:col-span-9 max-lg:mt-12 shadow-md p-4 rounded-lg">
          <DynamicPlot
            data={finalData}
            layout={finalLayout}
            config={{
              displaylogo: false,
              doubleClick: 'autosize',
            }}
          />
          <div className="mt-4 p-2.5 rounded-lg w-full flex [&>*]:flex-1 flex-wrap [&>label]:min-w-full gap-4 ">
            {/* <label>
              <span className="mr-2">Domain:</span>
              <button
                onClick={() => {
                  if (domain === 'time') setDomain('frequency')
                  if (domain === 'frequency') setDomain('time')
                }}
                className="font-semibold capitalize"
              >
                {domain}
              </button>
            </label> */}
            <label>
              <span className="mr-2">Shift amount (x-axis):</span>
              <input
                placeholder="Shift amount"
                className="shadow-md px-2 rounded-lg w-16"
                type="number"
                value={shiftAmount.x}
                onChange={(e) =>
                  setShiftAmount((prev) => ({
                    ...prev,
                    x: Number(e.target.value),
                  }))
                }
              />
            </label>
            <label>
              <span className="mr-2">Shift amount (y-axis):</span>
              <input
                placeholder="Shift amount"
                className="shadow-md px-2 rounded-lg w-16"
                type="number"
                value={shiftAmount.y}
                onChange={(e) =>
                  setShiftAmount((prev) => ({
                    ...prev,
                    y: Number(e.target.value),
                  }))
                }
              />
            </label>
            <label>
              <span className="mr-2">Scale amount:</span>
              <input
                placeholder="Scale amount"
                className="shadow-md px-2 rounded-lg w-16"
                type="number"
                step={0.1}
                value={scaling}
                onChange={(e) => setScaling(Number(e.target.value))}
              />
            </label>
            <label
              className={operation?.includes('pass') ? '' : 'opacity-50'}
              title={
                operation?.includes('pass')
                  ? 'Cutoff frequency:'
                  : 'Choose High-pass or Low-pass operation to enable this field'
              }
            >
              <span className="mr-2">Cutoff frequency:</span>
              <input
                disabled={!operation?.includes('pass')}
                step={0.1}
                placeholder="Scale amount"
                className="shadow-md px-2 rounded-lg w-16 disabled:opacity-50"
                type="number"
                value={cutoffFrequency}
                onChange={(e) => setCutoffFrequency(Number(e.target.value))}
              />
            </label>
            <label
              className={operation === 'Convolution' ? '' : 'opacity-50'}
              title={
                operation === 'Convolution'
                  ? 'Impulse response:'
                  : 'Choose Convolution operation to enable this field'
              }
            >
              <span className="mr-2">Impulse response:</span>
              <input
                disabled={operation !== 'Convolution'}
                placeholder="Impulse response"
                className="shadow-md px-2 rounded-lg w-16 disabled:opacity-50"
                type="text"
                value={impulseResponse.join(',')}
                onChange={(e) =>
                  setImpulseResponse(
                    e.target.value.split(',').map((i) => Number(i)),
                  )
                }
              />
            </label>
          </div>
        </section>
      </main>
    </>
  )
}

export default Main
