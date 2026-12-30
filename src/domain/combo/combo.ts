import type { Stance, Weapon } from "./weapons.ts"

export type Step = Weapon | null

export type Combo = {
  /** Sempre oito tempos. `null` é uma pausa. */
  readonly steps: readonly Step[]
  readonly bpm: number
  readonly stance: Stance
}

export const STEP_COUNT = 8
export const MIN_BPM = 50
export const MAX_BPM = 160
export const DEFAULT_BPM = 96

export const emptyCombo = (): Combo => ({
  steps: Array<Step>(STEP_COUNT).fill(null),
  bpm: DEFAULT_BPM,
  stance: "orthodox",
})

export const INITIAL_COMBO: Combo = {
  steps: ["jab", "cross", "kickL", "cross", "kneeR", null, "jab", "kickR"],
  bpm: DEFAULT_BPM,
  stance: "orthodox",
}

export const clampBpm = (bpm: number): number =>
  Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(bpm)))
