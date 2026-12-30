import * as fc from "fast-check"
import { describe, expect, test } from "vitest"
import { anyCombo } from "./arbitrary.test-util.ts"
import type { Combo } from "./combo.ts"
import { completeCombo } from "./complete.ts"
import { fixFlow } from "./fix.ts"
import { analyze } from "./flow.ts"
import { counterpartOf } from "./weapons.ts"

// No fast-check 5, `assert` é assíncrono: sem `await`, o teste passaria mesmo com falha.
const always = (check: (combo: Combo) => void): Promise<void> =>
  fc.assert(fc.property(anyCombo, check), { numRuns: 1000 })

describe("arrumar", () => {
  test("nunca deixa trava", async () => {
    await always((combo) => {
      expect(analyze(fixFlow(combo)).blocks).toEqual([])
    })
  })

  test("nunca muda a quantidade de golpes nem o lugar das pausas", async () => {
    await always((combo) => {
      const fixed = fixFlow(combo)
      expect(analyze(fixed).hits).toBe(analyze(combo).hits)
      expect(fixed.steps.map((step) => step === null)).toEqual(
        combo.steps.map((step) => step === null),
      )
    })
  })

  test("aplicado duas vezes, dá o mesmo resultado", async () => {
    await always((combo) => {
      const once = fixFlow(combo)
      expect(fixFlow(once)).toEqual(once)
    })
  })

  test("só troca um golpe pelo equivalente do outro lado", async () => {
    await always((combo) => {
      fixFlow(combo).steps.forEach((step, index) => {
        const original = combo.steps[index] ?? null
        const allowed = original === null ? [null] : [original, counterpartOf(original)]
        expect(allowed).toContain(step)
      })
    })
  })
})

describe("completar", () => {
  test("nunca cria trava em um combo sem travas", async () => {
    await always((combo) => {
      expect(analyze(completeCombo(fixFlow(combo)).combo).blocks).toEqual([])
    })
  })

  test("não troca golpe que já existe, e toda pausa que sobra é explicada", async () => {
    await always((combo) => {
      const { combo: completed, keptRests } = completeCombo(combo)
      combo.steps.forEach((step, index) => {
        if (step !== null) expect(completed.steps[index]).toBe(step)
      })
      expect(completed.steps.flatMap((step, index) => (step === null ? [index + 1] : []))).toEqual(
        keptRests,
      )
    })
  })
})
