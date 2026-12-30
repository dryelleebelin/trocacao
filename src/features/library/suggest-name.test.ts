import { expect, test } from "vitest"
import { INITIAL_COMBO, emptyCombo } from "../../domain/combo/combo.ts"
import { suggestName } from "./suggest-name.ts"

test("sugere os três primeiros golpes, pulando as pausas", () => {
  expect(suggestName(INITIAL_COMBO)).toBe("Jab, direto, chute esquerdo")
  const sparse = { ...emptyCombo(), steps: [null, "kneeR", null, null, "jab", null, null, null] }
  expect(suggestName(sparse as typeof INITIAL_COMBO)).toBe("Joelho direito, jab")
  expect(suggestName(emptyCombo())).toBe("")
})
