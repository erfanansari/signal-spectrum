'use client'

import dynamic from 'next/dynamic'

import { Data } from 'plotly.js'
import { useEffect, useState } from 'react'
import type { BaseSignal, Domain, Operation } from '../types'
import { operationLabels, signalLabels, signals } from '../utils/data'
import {
  convolution,
  highPass,
  lowPass,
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

const applyOperation = (operation: Operation, data: Data[]): Data[] => {
  switch (operation) {
    case 'Convolution':
      return convolution(data)
    case 'Low-pass':
      return lowPass(data)
    case 'High-pass':
      return highPass(data)
    case 'Time Shift':
      return timeShift(data, 2)
    case 'Time Scale':
      return timeScale(data, 0.5)
    default:
      return data
  }
}

// const convertDomain = (domain: Domain, data: Data[]) => {}

const Main = () => {
  const [baseSignal, setBaseSignal] = useState<BaseSignal>(signalLabels[0])
  const [operation, setOperation] = useState<null | Operation>()
  const [domain, setDomain] = useState<Domain>('time')
  const { data, layout } = signals[baseSignal]

  const [updatedData, setUpdatedData] = useState<null | Data[]>(
    signals[baseSignal].data,
  )

  useEffect(() => {
    if (operation) {
      const updatedData = applyOperation(operation, data)
      setUpdatedData(updatedData)
    } else {
      setUpdatedData(null)
    }
  }, [data, operation])

  // useEffect(() => {
  //   const updatedData = convertDomain(domain, data)
  //   setUpdatedData(updatedData)
  // }, [data, domain])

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
          <DynamicPlot
            data={updatedData ?? data}
            layout={{
              ...layout,
              title: `${layout.title}${operation ? ` with ${operation}` : ''}`,
              transition: {
                duration: 500,
                easing: 'cubic-in-out',
              },
            }}
          />
          <div className="mt-4 p-2.5 rounded-lg w-full">
            <button
              onClick={() => {
                if (domain === 'time') setDomain('frequency')
                if (domain === 'frequency') setDomain('time')
              }}
              className="font-semibold capitalize"
            >
              {domain}
            </button>
          </div>
        </section>
      </main>
    </>
  )
}

export default Main
