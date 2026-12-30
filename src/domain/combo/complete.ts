import type { Combo, Step } from "./combo.ts"
import { fitsBetween } from "./flow.ts"
import { WEAPONS, type Weapon } from "./weapons.ts"

export type Completion = {
  readonly combo: Combo
  /** Tempos em que nenhuma arma cabe sem travar, então a pausa fica. */
  readonly keptRests: readonly number[]
}

export function completeCombo(combo: Combo): Completion {
  if (!combo.steps.includes(null)) return { combo, keptRests: [] }

  const steps: Step[] = [...combo.steps]
  const keptRests: number[] = []

  combo.steps.forEach((step, index) => {
    if (step !== null) return
    const before = steps[index - 1] ?? null
    const after = steps[index + 1] ?? null
    const weapon = leastUsed(
      steps,
      WEAPONS.filter((candidate) => fitsBetween(candidate, before, after, combo.stance)),
    )
    if (weapon) steps[index] = weapon
    else keptRests.push(index + 1)
  })

  return { combo: { ...combo, steps }, keptRests }
}

function leastUsed(steps: readonly Step[], candidates: readonly Weapon[]): Weapon | undefined {
  const uses = (weapon: Weapon) => steps.filter((step) => step === weapon).length
  // `toSorted` é estável: no empate, vale a ordem da grade.
  return candidates.toSorted((a, b) => uses(a) - uses(b))[0]
}
