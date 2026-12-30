import { expect, test } from "vitest"
import { WEAPONS } from "../domain/combo/weapons.ts"
import { GUARD, blend, poseFor, strikeCurve } from "./poses.ts"

test("o golpe sai da guarda, chega inteiro, segura e volta", () => {
  expect(strikeCurve(0)).toBe(0)
  expect(strikeCurve(0.28)).toBe(1)
  expect(strikeCurve(0.45)).toBe(1)
  expect(strikeCurve(0.7)).toBeGreaterThan(0)
  expect(strikeCurve(0.7)).toBeLessThan(1)
  expect(strikeCurve(1)).toBe(0)
})

test("sai mais rápido do que volta", () => {
  expect(strikeCurve(0.14)).toBeGreaterThan(0.7)
  expect(1 - strikeCurve(0.6)).toBeLessThan(0.3)
})

test("cada arma tem uma pose própria na base ortodoxa", () => {
  const poses = WEAPONS.map((weapon) => JSON.stringify(poseFor(weapon, "orthodox")))
  expect(new Set(poses).size).toBe(WEAPONS.length)
})

test("na canhota, o chute direito é o da perna da frente", () => {
  expect(poseFor("kickR", "southpaw")).toEqual(poseFor("kickL", "orthodox"))
  expect(poseFor("jab", "southpaw")).toEqual(poseFor("jab", "orthodox"))
})

test("a mistura vai de uma pose à outra", () => {
  const pose = poseFor("jab", "orthodox")
  expect(blend(GUARD, pose, 0)).toEqual(GUARD)
  expect(blend(GUARD, pose, 1).leadHand[0]).toBeCloseTo(pose.leadHand[0])
})
