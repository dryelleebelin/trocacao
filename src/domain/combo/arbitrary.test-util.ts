import * as fc from "fast-check"
import { MAX_BPM, MIN_BPM, STEP_COUNT, type Combo } from "./combo.ts"
import { WEAPONS } from "./weapons.ts"

/** Qualquer combo válido, para os testes de propriedade. */
export const anyCombo: fc.Arbitrary<Combo> = fc.record({
  steps: fc.array(fc.constantFrom(...WEAPONS, null), {
    minLength: STEP_COUNT,
    maxLength: STEP_COUNT,
  }),
  bpm: fc.integer({ min: MIN_BPM, max: MAX_BPM }),
  stance: fc.constantFrom("orthodox", "southpaw"),
})
