import { expect, test } from "vitest"
import type { Weapon } from "../domain/combo/weapons.ts"
import { frameAt } from "./frame.ts"
import { strikeCurve } from "./poses.ts"

const steps: (Weapon | null)[] = ["jab", "cross", null, null, null, null, null, "kickR"]

test("no instante em que o som sai, o golpe já chegou ao alvo", () => {
  const frame = frameAt(1, steps)
  expect(frame.weapon).toBe("cross")
  expect(strikeCurve(frame.progress)).toBeGreaterThan(0.95)
})

test("na contagem fica em guarda e só arma o primeiro golpe pouco antes do tempo 1", () => {
  expect(frameAt(-2, steps).weapon).toBeNull()
  expect(frameAt(-0.1, steps).weapon).toBe("jab")
})

test("repete a sequência sem emenda", () => {
  const [first, second] = [frameAt(1, steps), frameAt(9, steps)]
  expect(second.weapon).toBe(first.weapon)
  expect(second.progress).toBeCloseTo(first.progress)
  expect(frameAt(7.9, steps).weapon).toBe("jab")
})
