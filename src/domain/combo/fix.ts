import type { Combo } from "./combo.ts"
import { analyze, isBlocked } from "./flow.ts"
import { counterpartOf } from "./weapons.ts"

/** Do tempo 2 ao 8, troca cada golpe que trava pelo equivalente do outro lado. */
export function fixFlow(combo: Combo): Combo {
  if (analyze(combo).blocks.length === 0) return combo

  const steps = [...combo.steps]
  for (let index = 1; index < steps.length; index++) {
    const current = steps[index] ?? null
    // Compara com o golpe anterior já corrigido, então uma passada basta.
    if (current && isBlocked(steps[index - 1] ?? null, current, combo.stance)) {
      steps[index] = counterpartOf(current)
    }
  }
  return { ...combo, steps }
}
