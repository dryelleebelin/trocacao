export type RoundsConfig = {
  readonly rounds: number
  readonly fightSeconds: number
  readonly restSeconds: number
}

export const DEFAULT_ROUNDS: RoundsConfig = { rounds: 5, fightSeconds: 180, restSeconds: 60 }

export const ROUND_LIMITS: Record<
  keyof RoundsConfig,
  { readonly min: number; readonly max: number; readonly step: number }
> = {
  rounds: { min: 1, max: 12, step: 1 },
  fightSeconds: { min: 60, max: 300, step: 30 },
  restSeconds: { min: 30, max: 120, step: 15 },
}

export function changeRounds(
  config: RoundsConfig,
  key: keyof RoundsConfig,
  steps: number,
): RoundsConfig {
  const { min, max, step } = ROUND_LIMITS[key]
  return { ...config, [key]: Math.min(max, Math.max(min, config[key] + steps * step)) }
}

export const isRoundsConfig = (value: unknown): value is RoundsConfig =>
  typeof value === "object" &&
  value !== null &&
  Object.entries(ROUND_LIMITS).every(([key, { min, max, step }]) => {
    const amount = (value as Record<string, unknown>)[key]
    return (
      typeof amount === "number" && amount >= min && amount <= max && (amount - min) % step === 0
    )
  })

/** Do primeiro ao último sino. Não há descanso depois do último round. */
export const totalSeconds = ({ rounds, fightSeconds, restSeconds }: RoundsConfig): number =>
  rounds * fightSeconds + (rounds - 1) * restSeconds
