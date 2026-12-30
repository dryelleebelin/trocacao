import type { Weapon } from "../domain/combo/weapons.ts"

export type Frame = {
  readonly weapon: Weapon | null
  /** Onde o golpe está na sua curva, de 0 a 1. */
  readonly progress: number
}

/**
 * O golpe sai um pouco antes do tempo, para tocar o alvo junto com o som. No protótipo ele saía
 * com o som e chegava atrasado.
 */
const ANTICIPATION_BEATS = 0.24

/** Progresso em que o golpe está esticado, para mostrar parado. */
export const EXTENDED = 0.34

export function frameAt(position: number, steps: readonly (Weapon | null)[]): Frame {
  const ahead = position + ANTICIPATION_BEATS
  const beat = Math.floor(ahead)
  return {
    weapon: beat < 0 ? null : (steps[beat % steps.length] ?? null),
    progress: ahead - beat,
  }
}
