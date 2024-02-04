'use client'

import dynamic from 'next/dynamic'

import { Data } from 'plotly.js'
import { useEffect, useState } from 'react'
import type {
  BaseSignal,
  Domain,
  Operation,
  PartialLayout,
  Result,
} from '../types'
import { operationLabels, signalLabels, signals } from '../utils/data'
import {
  convolution,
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
  // config: {
  //   shiftAmount?: number
  //   scaling?: number
  // },
): Result => {
  switch (operation) {
    case 'Convolution':
      return { layout, data: convolution(data) }
    case 'Low-pass':
      return { layout, data: lowPass(data) }
    case 'High-pass':
      return { layout, data: highPass(data) }
    // case 'Time Shift':
    //   return { layout, data: timeShift(data, config.shiftAmount ?? 1) }
    // case 'Time Scale':
    //   return { layout, data: timeScale(data, config.scaling ?? 1) }
    case 'Sampling':
      return sampling(data, layout, 2, 'frequency')
    // case 'Fast Fourier Transform (FFT)':
    //   return fft(data)
    // case 'Discrete Fourier Transform (DFT)':
    //   return dft(data)
    default:
      return { data, layout }
  }
}

// const convertDomain = (domain: Domain, data: Data[]) => {}

const Main = () => {
  const [shiftAmount, setShiftAmount] = useState(0)
  const [scaling, setScaling] = useState(1)

  const [baseSignal, setBaseSignal] = useState<BaseSignal>(signalLabels[0])
  const [operation, setOperation] = useState<null | Operation>()
  const [domain, setDomain] = useState<Domain>('time')
  const { data, layout } = signals[baseSignal]

  const [result, setResult] = useState<null | Result>(signals[baseSignal])

  const defaultLayoutConfig: PartialLayout = {
    title: `${layout.title}${operation ? ` with ${operation}` : ''}`,
    transition: {
      duration: 500,
      easing: 'cubic-in-out',
    },
  }

  useEffect(() => {
    if (operation) {
      const result = applyOperation(operation, data, layout, {
        shiftAmount,
        scaling,
      })
      setResult(result)
    } else {
      setResult(null)
    }
  }, [data, layout, operation, scaling, shiftAmount])

  // useEffect(() => {
  //   const updatedData = convertDomain(domain, data)
  //   setUpdatedData(updatedData)
  // }, [data, domain])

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
      <h1 className="font-bold text-center mt-3.5 text-[26px]">
        Signal Spectrum
      </h1>
      <main className="p-10 pt-3 grid grid-cols-12 gap-x-4">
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
          <div className="shadow-md p-4 rounded-lg">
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
        <section className="flex flex-col col-span-full lg:col-span-9 max-lg:mt-12 shadow-xl p-4 rounded-lg">
          <DynamicPlot data={finalData} layout={finalLayout} />
          <div className="mt-4 p-2.5 rounded-lg w-full space-x-4">
            <label>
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
            </label>
            <label>
              <span className="mr-2">Shift amount:</span>
              <input
                placeholder="Shift amount"
                className="shadow-md px-2 rounded-lg w-14"
                type="number"
                value={shiftAmount}
                onChange={(e) => setShiftAmount(Number(e.target.value))}
              />
            </label>
            <label>
              <span className="mr-2">Scale amount:</span>
              <input
                placeholder="Scale amount"
                className="shadow-md px-2 rounded-lg w-14"
                type="number"
                value={scaling}
                onChange={(e) => setScaling(Number(e.target.value))}
              />
            </label>
          </div>
        </section>
      </main>
    </>
  )
}

export default Main
