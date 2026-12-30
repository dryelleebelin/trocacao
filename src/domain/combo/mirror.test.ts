import * as fc from "fast-check"
import { expect, test } from "vitest"
import { anyCombo } from "./arbitrary.test-util.ts"
import { INITIAL_COMBO } from "./combo.ts"
import { analyze } from "./flow.ts"
import { switchStance } from "./mirror.ts"

test("troca a base e espelha cotovelos, joelhos e chutes", () => {
  const mirrored = switchStance(INITIAL_COMBO, "southpaw")
  expect(mirrored.stance).toBe("southpaw")
  expect(mirrored.steps).toEqual(["jab", "cross", "kickR", "cross", "kneeL", null, "jab", "kickL"])
})

test("o fluxo do combo é o mesmo nas duas bases", async () => {
  await fc.assert(
    fc.property(anyCombo, (combo) => {
      const other = combo.stance === "orthodox" ? "southpaw" : "orthodox"
      const mirrored = switchStance(combo, other)
      expect(analyze(mirrored)).toEqual(analyze(combo))
      expect(switchStance(mirrored, combo.stance)).toEqual(combo)
    }),
  )
})

test("escolher a base atual não muda nada", () => {
  expect(switchStance(INITIAL_COMBO, "orthodox")).toBe(INITIAL_COMBO)
})
