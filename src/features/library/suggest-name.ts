import { weaponLabels } from "../../config/labels.ts"
import type { Combo } from "../../domain/combo/combo.ts"

/** Os três primeiros golpes, que é como se chama um combo no treino. */
export function suggestName({ steps }: Combo): string {
  const first = steps
    .filter((step) => step !== null)
    .slice(0, 3)
    .map((step) => weaponLabels[step].full.toLowerCase())
  const name = first.join(", ")
  return name.charAt(0).toUpperCase() + name.slice(1)
}
