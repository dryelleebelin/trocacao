import { describe, expect, test } from "vitest"
import { INITIAL_COMBO, emptyCombo, type Combo, type Step } from "../../domain/combo/combo.ts"
import { completeCombo } from "../../domain/combo/complete.ts"
import { fixFlow } from "../../domain/combo/fix.ts"
import { answerFor } from "./answer.ts"

const withSteps = (steps: Step[]): Combo => ({
  ...emptyCombo(),
  steps: [...steps, ...Array<Step>(8 - steps.length).fill(null)],
})

test("o título é sempre a resposta", () => {
  const fixed = fixFlow(INITIAL_COMBO)
  expect(answerFor(emptyCombo()).title).toBe("Monte um combo de oito tempos")
  expect(answerFor(INITIAL_COMBO).title).toBe("O corpo trava no tempo 5")
  expect(answerFor(fixed).title).toBe("7 golpes, e o quadril não para")
  expect(answerFor(completeCombo(fixed).combo).title).toBe("8 golpes, e o quadril não para")
  expect(answerFor(withSteps(["jab"])).title).toBe("1 golpe, e o quadril não para")
})

test("explica a trava pelo nome dos golpes e pelo lado", () => {
  expect(answerFor(INITIAL_COMBO).detail).toBe(
    "Joelho direito logo depois de direto: os dois saem do lado direito, e o segundo perde o giro. Troque o lado ou deixe um tempo livre.",
  )
})

test("com várias travas, explica a primeira e aponta as outras", () => {
  const { title, detail } = answerFor(withSteps(["cross", "kneeR", "elbowR", "kickR"]))
  expect(title).toBe("O corpo trava no tempo 2")
  expect(detail).toContain("Trava também nos tempos 3 e 4.")
})

test("na base canhota, o lado explicado é o do corpo", () => {
  const combo = { ...withSteps(["jab", "kickR"]), stance: "southpaw" as const }
  expect(answerFor(combo).detail).toContain("os dois saem do lado direito")
})

test("fala da variedade sem errar o singular", () => {
  expect(answerFor(fixFlow(INITIAL_COMBO)).detail).toBe(
    "Usa 5 das 8 armas. Boa variedade para o saco e para a manopla.",
  )
  expect(answerFor(withSteps(["jab"])).detail).toBe(
    "Usa 1 das 8 armas. Cabe variar mais: faltam 7.",
  )
})

describe("observações", () => {
  test("a volta do combo aparece separada da trava", () => {
    const { title, note } = answerFor(
      withSteps(["cross", null, null, null, null, null, null, "kickR"]),
    )
    expect(title).toBe("2 golpes, e o quadril não para")
    expect(note).toBe("Na volta, o tempo 8 e o tempo 1 saem do mesmo lado.")
  })

  test("explica as pausas que não puderam ser preenchidas", () => {
    expect(answerFor(withSteps(["jab", null, "cross"]), [2]).note).toBe(
      "No tempo 2 só cabe uma pausa: qualquer golpe ali repetiria o lado de um vizinho.",
    )
    expect(answerFor(withSteps(["jab", null, "cross"]), [2, 4]).note).toBe(
      "Nos tempos 2 e 4 só cabe uma pausa: qualquer golpe ali repetiria o lado de um vizinho.",
    )
  })

  test("sem o que observar, não diz nada", () => {
    expect(answerFor(INITIAL_COMBO).note).toBeNull()
  })
})
