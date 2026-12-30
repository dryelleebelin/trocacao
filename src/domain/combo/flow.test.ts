import { describe, expect, test } from "vitest"
import { INITIAL_COMBO, emptyCombo, type Combo, type Step } from "./combo.ts"
import { analyze } from "./flow.ts"

const combo = (steps: Step[], stance: Combo["stance"] = "orthodox"): Combo => ({
  ...emptyCombo(),
  steps: [...steps, ...Array<Step>(8 - steps.length).fill(null)],
  stance,
})

describe("combo inicial", () => {
  test("é o da especificação, na base ortodoxa e a 96 batidas", () => {
    expect(INITIAL_COMBO).toEqual({
      steps: ["jab", "cross", "kickL", "cross", "kneeR", null, "jab", "kickR"],
      bpm: 96,
      stance: "orthodox",
    })
  })

  test("trava só no tempo 5", () => {
    expect(analyze(INITIAL_COMBO)).toEqual({ blocks: [5], wrapNotice: false, hits: 7, variety: 5 })
  })
})

describe("trava", () => {
  test("dois golpes do mesmo lado em tempos vizinhos travam o segundo", () => {
    expect(analyze(combo(["jab", "kickL"])).blocks).toEqual([2])
    expect(analyze(combo(["cross", "elbowR", "kneeR"])).blocks).toEqual([2, 3])
  })

  test("lados alternados não travam", () => {
    expect(analyze(combo(["jab", "cross", "kneeL", "kickR"])).blocks).toEqual([])
  })

  test("jab depois de jab é permitido, mas direto depois de direto não", () => {
    expect(analyze(combo(["jab", "jab"])).blocks).toEqual([])
    expect(analyze(combo(["cross", "cross"])).blocks).toEqual([2])
  })

  test("uma pausa entre os dois resolve", () => {
    expect(analyze(combo(["cross", null, "kickR"])).blocks).toEqual([])
  })
})

describe("volta do combo", () => {
  const closing = (last: Step, first: Step): Combo =>
    combo([first, null, null, null, null, null, null, last])

  test("vira observação, e não trava", () => {
    const analysis = analyze(closing("kickR", "cross"))
    expect(analysis.wrapNotice).toBe(true)
    expect(analysis.blocks).toEqual([])
  })

  test("não aparece com lados alternados, com pausa nem com jab para jab", () => {
    expect(analyze(closing("kickL", "cross")).wrapNotice).toBe(false)
    expect(analyze(closing(null, "cross")).wrapNotice).toBe(false)
    expect(analyze(closing("jab", "jab")).wrapNotice).toBe(false)
  })
})

describe("base canhota", () => {
  test("o jab sai do lado direito, e o direto, do esquerdo", () => {
    expect(analyze(combo(["jab", "kickR"], "southpaw")).blocks).toEqual([2])
    expect(analyze(combo(["jab", "kickL"], "southpaw")).blocks).toEqual([])
    expect(analyze(combo(["cross", "elbowL"], "southpaw")).blocks).toEqual([2])
  })
})

test("o combo vazio não tem golpes, armas nem travas", () => {
  expect(analyze(emptyCombo())).toEqual({ blocks: [], wrapNotice: false, hits: 0, variety: 0 })
})
