import { describe, expect, test } from "vitest"
import { INITIAL_COMBO, emptyCombo, type Combo, type Step } from "./combo.ts"
import { completeCombo } from "./complete.ts"
import { fixFlow } from "./fix.ts"
import { analyze } from "./flow.ts"

const withSteps = (steps: Step[]): Combo => ({ ...emptyCombo(), steps })

test("depois de arrumar o combo inicial, põe o cotovelo direito no tempo 6", () => {
  const { combo, keptRests } = completeCombo(fixFlow(INITIAL_COMBO))
  expect(combo.steps[5]).toBe("elbowR")
  expect(analyze(combo)).toMatchObject({ blocks: [], hits: 8 })
  expect(keptRests).toEqual([])
})

describe("pausa sem saída", () => {
  test("entre um golpe esquerdo e um direito, mantém a pausa e diz qual é", () => {
    const steps: Step[] = ["kickL", null, "kickR", "jab", "cross", "jab", "cross", "jab"]
    const { combo, keptRests } = completeCombo(withSteps(steps))
    expect(combo.steps).toEqual(steps)
    expect(keptRests).toEqual([2])
  })

  test("nem o jab repetido preenche a pausa entre jab e direto", () => {
    const steps: Step[] = ["jab", null, "cross", "jab", "cross", "jab", "cross", "jab"]
    expect(completeCombo(withSteps(steps)).keptRests).toEqual([2])
  })

  test("não impede de preencher as pausas seguintes, como fazia o protótipo", () => {
    const { combo, keptRests } = completeCombo(
      withSteps(["jab", null, "cross", "kickL", "cross", "kickL", "cross", null]),
    )
    expect(keptRests).toEqual([2])
    expect(combo.steps[7]).toBe("elbowL")
  })
})

test("escolhe a arma menos usada e desempata pela ordem da grade", () => {
  const { combo } = completeCombo(emptyCombo())
  expect(combo.steps).toEqual([
    "jab",
    "cross",
    "elbowL",
    "elbowR",
    "kneeL",
    "kneeR",
    "kickL",
    "kickR",
  ])
})

test("sem pausas, devolve o mesmo combo", () => {
  const full = completeCombo(emptyCombo()).combo
  expect(completeCombo(full).combo).toBe(full)
})
