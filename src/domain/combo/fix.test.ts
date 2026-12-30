import { expect, test } from "vitest"
import { INITIAL_COMBO, emptyCombo } from "./combo.ts"
import { fixFlow } from "./fix.ts"
import { analyze } from "./flow.ts"

test("no combo inicial, troca só o tempo 5 para joelho esquerdo", () => {
  const fixed = fixFlow(INITIAL_COMBO)
  expect(fixed.steps).toEqual(["jab", "cross", "kickL", "cross", "kneeL", null, "jab", "kickR"])
  expect(analyze(fixed)).toMatchObject({ blocks: [], hits: 7, variety: 5 })
})

test("mantém ritmo e base, e não altera o combo recebido", () => {
  const combo = { ...INITIAL_COMBO, bpm: 140, stance: "southpaw" as const }
  const fixed = fixFlow(combo)
  expect(fixed).toMatchObject({ bpm: 140, stance: "southpaw" })
  expect(combo.steps).toEqual(INITIAL_COMBO.steps)
})

test("uma troca pode criar a próxima trava, que também é resolvida", () => {
  const combo = {
    ...emptyCombo(),
    steps: ["cross", "kickR", "elbowL", null, null, null, null, null],
  }
  const fixed = fixFlow(combo as typeof INITIAL_COMBO)
  expect(fixed.steps.slice(0, 3)).toEqual(["cross", "kickL", "elbowR"])
})

test("sem trava, devolve o mesmo combo", () => {
  const combo = emptyCombo()
  expect(fixFlow(combo)).toBe(combo)
})
