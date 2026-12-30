import type { Step } from "./combo.ts"
import type { Weapon } from "./weapons.ts"

/** O próximo golpe depois da posição atual, dando a volta no combo. Pausas não contam. */
export function upcomingWeapon(steps: readonly Step[], position: number): Weapon | null {
  const next = Math.floor(position) + 1
  for (let offset = 0; offset < steps.length; offset++) {
    const beat = Math.max(0, next) + offset
    const weapon = steps[beat % steps.length]
    if (weapon) return weapon
  }
  return null
}
