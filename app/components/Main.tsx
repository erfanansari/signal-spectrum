'use client'

import dynamic from 'next/dynamic'

import { Data } from 'plotly.js'
import { useEffect, useState } from 'react'
import type { BaseSignal, Operation } from '../types'
import { operationLabels, signalLabels, signals } from '../utils/data'
import {
  bandPass,
  bandStop,
  convolution,
  fourierTransform,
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
    case 'Fourier Transform':
      return fourierTransform(data)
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

const Main = () => {
  const [baseSignal, setBaseSignal] = useState<BaseSignal>(signalLabels[0])
  const [operation, setOperation] = useState<null | Operation>()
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

  return (
    <main className="p-14 grid grid-cols-12">
      <section className="col-span-full lg:col-span-3 flex flex-col gap-y-3">
        {/* <h1 className="font-bold text-3xl">Signal Spectrum</h1> */}
        <div>
          <h2 className="text-xl my-4">
            Base Signal: <span className="font-semibold">{baseSignal}</span>
          </h2>
          <div className="flex flex-col gap-y-2 items-start">
            {signalLabels.map((el, i) => (
              <button
                key={el}
                className="disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => setBaseSignal(el)}
              >
                {i + 0}
                {'. '}
                {el}
              </button>
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-xl my-4">
            Operation:{' '}
            <span className="font-semibold">
              {operation ?? 'Nothing selected'}
            </span>
          </h2>
          <div className="flex flex-col gap-y-2 items-start">
            {operationLabels.map((el, i) => (
              <button
                className={el === operation ? 'text-blue-500' : ''}
                key={el}
                onClick={() => {
                  if (operation === el) setOperation(null)
                  else setOperation(el)
                }}
              >
                {i + 0}
                {'. '} {el}
              </button>
            ))}
          </div>
        </div>
      </section>
      <section className="flex flex-col col-span-full lg:col-span-9 max-lg:mt-12 h-[600px]">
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
      </section>
    </main>
  )
}

export default Main
