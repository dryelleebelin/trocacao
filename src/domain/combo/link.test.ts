import * as fc from "fast-check"
import { expect, test } from "vitest"
import { anyCombo } from "./arbitrary.test-util.ts"
import { INITIAL_COMBO } from "./combo.ts"
import { decodeCombo, encodeCombo } from "./link.ts"

/** Um link já enviado precisa abrir para sempre. Se este valor mudar, a versão tem de mudar. */
const VERSION_1 = "112726018o096"

test("código da versão 1 do combo inicial", () => {
  expect(encodeCombo(INITIAL_COMBO)).toBe(VERSION_1)
  expect(decodeCombo(VERSION_1)).toEqual({ ok: true, combo: INITIAL_COMBO })
})

test("ida e volta devolvem o mesmo combo", async () => {
  await fc.assert(
    fc.property(anyCombo, (combo) => {
      const code = encodeCombo(combo)
      expect(code).toMatch(/^[0-9a-z]+$/)
      expect(decodeCombo(code)).toEqual({ ok: true, combo })
    }),
  )
})

test("todo código cortado é recusado", async () => {
  await fc.assert(
    fc.property(anyCombo, fc.nat({ max: 12 }), (combo, length) => {
      expect(decodeCombo(encodeCombo(combo).slice(0, length)).ok).toBe(false)
    }),
  )
})

test("texto qualquer nunca derruba a leitura, e o que é aceito é um combo válido", async () => {
  const nearCode = fc
    .array(fc.constantFrom(...Array.from("0123456789oc x")), { minLength: 0, maxLength: 16 })
    .map((letters) => letters.join(""))
  await fc.assert(
    fc.property(fc.oneof(fc.string(), nearCode), (code) => {
      const result = decodeCombo(code)
      if (result.ok) expect(encodeCombo(result.combo)).toBe(code)
      else expect(result.reason).not.toBe("")
    }),
  )
})

test.each([
  ["", "malformed"],
  ["112726018o09", "malformed"],
  ["112726018o0961", "malformed"],
  ["112926018o096", "malformed"],
  ["112726018x096", "malformed"],
  ["112726018o049", "malformed"],
  ["112726018o161", "malformed"],
  ["212726018o096", "newer"],
  ["9qualquercoisa", "newer"],
  ["012726018o096", "malformed"],
])("recusa %j: %s", (code, reason) => {
  expect(decodeCombo(code)).toEqual({ ok: false, reason })
})
