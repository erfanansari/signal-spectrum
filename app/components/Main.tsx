'use client'

import dynamic from 'next/dynamic'

import { Data } from 'plotly.js'
import { useEffect, useState } from 'react'
import type { BaseSignal, Operation } from '../types'
import { baseSignals, operations, plotProps } from '../utils/data'

const DynamicPlot = dynamic(() => import('react-plotly.js'), {
  loading: () => (
    <div className="grid place-items-center w-full h-full">
      <p className="text-2xl font-semibold">Loading...</p>
    </div>
  ),
  ssr: false,
})

const fourierTransform = (data: Data[]) => {
  return data
}

const lowPass = (data: Data[]) => {
  return data
}

const applyOperation = (operation: Operation, data: Data[]) => {
  let updatedData = data
  switch (operation) {
    case 'Fourier Transform':
      // Simulate or perform the operation on the signal data
      updatedData = fourierTransform(data)
    // Add cases for other operations as needed
    case 'Low-pass':
      updatedData = lowPass(data)
  }

  return data
}

const Main = () => {
  const [baseSignal, setBaseSignal] = useState<BaseSignal>(baseSignals[0])
  const [operation, setOperation] = useState<null | Operation>()
  const data = plotProps[baseSignal].data
  const layout = plotProps[baseSignal].layout

  const [updatedData, setUpdatedData] = useState<Data[]>(
    plotProps[baseSignal].data,
  )

  useEffect(() => {
    if (operation) {
      const updatedData = applyOperation(operation, data)
      setUpdatedData(updatedData)
    }
    setUpdatedData(plotProps[baseSignal].data)
  }, [baseSignal, data, operation])

  return (
    <main className="p-14 grid grid-cols-12">
      <section className="col-span-full lg:col-span-3 flex flex-col gap-y-3">
        {/* <h1 className="font-bold text-3xl">Signal Spectrum</h1> */}
        <div>
          <h2 className="text-xl my-4">
            Base Signal: <span className="font-semibold">{baseSignal}</span>
          </h2>
          <div className="flex flex-col gap-y-2 items-start">
            {baseSignals.map((el, i) => (
              <button
                key={el}
                disabled={el === baseSignal}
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
            {operation && (
              <button
                className="ml-2 text-sm text-red-500"
                onClick={() => setOperation(null)}
              >
                Remove
              </button>
            )}
          </h2>
          <div className="flex flex-col gap-y-2 items-start">
            {operations.map((el, i) => (
              <button
                key={el}
                disabled={el === operation}
                className="disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => setOperation(el)}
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
          //   data={data}
          //   layout={layout}
          data={updatedData}
          layout={{
            ...layout,
            title: `${layout.title}${operation ? ` with ${operation}` : ''}`,
          }}
        />
      </section>
    </main>
  )
}

export default Main
