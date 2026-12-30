import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { createTicker } from "./ticker.ts"

class FakeWorker {
  static last: FakeWorker
  onmessage: (() => void) | null = null
  postMessage = vi.fn()
  constructor() {
    FakeWorker.last = this
  }
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal("Worker", FakeWorker)
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

test("a página marca o tempo enquanto o worker não responde", () => {
  const onTick = vi.fn()
  createTicker()(onTick)
  vi.advanceTimersByTime(100)
  expect(onTick).toHaveBeenCalledTimes(4)
})

test("quando o worker responde, a página para e só ele marca", () => {
  const onTick = vi.fn()
  createTicker()(onTick)
  FakeWorker.last.onmessage?.()
  expect(onTick).toHaveBeenCalledTimes(1)
  vi.advanceTimersByTime(1000)
  expect(onTick).toHaveBeenCalledTimes(1)
})

test("desligar para o worker e o temporizador da página", () => {
  const onTick = vi.fn()
  const stop = createTicker()(onTick)
  stop()
  vi.advanceTimersByTime(1000)
  expect(onTick).not.toHaveBeenCalled()
  expect(FakeWorker.last.postMessage.mock.calls).toEqual([["start"], ["stop"]])
  expect(FakeWorker.last.onmessage).toBeNull()
})

test("o mesmo worker serve para tocar de novo", () => {
  const start = createTicker()
  const worker = FakeWorker.last
  start(vi.fn())()
  const onTick = vi.fn()
  start(onTick)
  expect(FakeWorker.last).toBe(worker)
  worker.onmessage?.()
  expect(onTick).toHaveBeenCalledTimes(1)
})

test("sem worker, a página marca sozinha", () => {
  vi.stubGlobal("Worker", undefined)
  const onTick = vi.fn()
  createTicker()(onTick)
  vi.advanceTimersByTime(50)
  expect(onTick).toHaveBeenCalledTimes(2)
})
