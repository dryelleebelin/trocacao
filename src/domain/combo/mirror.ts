import type { Combo } from "./combo.ts"
import { counterpartOf, strikeOf, type Stance } from "./weapons.ts"

/**
 * Passa o combo para a outra base, como em um espelho. Jab e direto já trocam de lado com a base,
 * e os outros golpes trocam pelo equivalente. Assim o fluxo continua o mesmo.
 */
export function switchStance(combo: Combo, stance: Stance): Combo {
  if (stance === combo.stance) return combo
  return {
    ...combo,
    stance,
    steps: combo.steps.map((step) =>
      step === null || strikeOf(step) === "punch" ? step : counterpartOf(step),
    ),
  }
}
