import { expect, test } from "vitest"
import { INITIAL_COMBO, emptyCombo } from "../../domain/combo/combo.ts"
import { encodeCombo } from "../../domain/combo/link.ts"
import { comboReducer } from "../compose/combo-state.ts"
import { openApp } from "./arrival.ts"

const received = { ...emptyCombo(), bpm: 120 }
const draft = { combo: { ...INITIAL_COMBO, bpm: 77 }, savedId: "a" }

test("sem link, abre o rascunho ou o combo inicial", () => {
  expect(openApp("", null).state.history.present).toEqual({ combo: INITIAL_COMBO, savedId: null })
  expect(openApp("", draft).state.history.present).toEqual(draft)
  expect(openApp("?utm=x", draft).arrival).toBeNull()
})

test("com link, abre o combo recebido, e desfazer devolve o rascunho", () => {
  const { state, arrival } = openApp(`?c=${encodeCombo(received)}`, draft)
  expect(arrival).toBe("received")
  expect(state.history.present).toEqual({ combo: received, savedId: null })
  expect(comboReducer(state, { type: "undo" }).history.present).toEqual(draft)
})

test("sem rascunho, não há o que desfazer", () => {
  expect(openApp(`?c=${encodeCombo(received)}`, null).state.history.past).toEqual([])
})

test.each([
  ["?c=", "malformed"],
  ["?c=11272", "malformed"],
  ["?c=2abc", "newer"],
])("link com problema, %s, abre o combo inicial e diz o motivo", (search, reason) => {
  const { state, arrival } = openApp(search, draft)
  expect(arrival).toBe(reason)
  expect(state.history.present.combo).toEqual(INITIAL_COMBO)
})
