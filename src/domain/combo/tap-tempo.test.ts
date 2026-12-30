import { expect, test } from "vitest"
import { bpmFromTaps, keepRecentTaps } from "./tap-tempo.ts"

test("uma batida só ainda não define o ritmo", () => {
  expect(bpmFromTaps([1000])).toBeNull()
})

test("usa a média dos intervalos", () => {
  expect(bpmFromTaps([0, 500, 1000])).toBe(120)
  expect(bpmFromTaps([0, 610, 1240, 1875])).toBe(96)
})

test("respeita os limites do ritmo", () => {
  expect(bpmFromTaps([0, 100])).toBe(160)
  expect(bpmFromTaps([0, 1900])).toBe(50)
})

test("depois de uma parada longa, começa uma contagem nova", () => {
  expect(keepRecentTaps([0, 500], 1000)).toEqual([0, 500, 1000])
  expect(keepRecentTaps([0, 500], 5000)).toEqual([5000])
})

test("só as últimas batidas contam, para acompanhar quem acelera", () => {
  const taps = [0, 1000, 2000, 2500, 3000, 3500, 4000, 4500]
  const kept = taps.reduce<readonly number[]>((all, now) => keepRecentTaps(all, now), [])
  expect(bpmFromTaps(kept)).toBe(120)
})
