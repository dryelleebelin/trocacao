import { clampBpm } from "./combo.ts"

/** Mais que isto entre duas batidas é recomeço, e não ritmo lento. */
const RESTART_MS = 2000
const MAX_TAPS = 6

export function keepRecentTaps(taps: readonly number[], now: number): readonly number[] {
  const last = taps.at(-1)
  if (last === undefined || now - last > RESTART_MS) return [now]
  return [...taps, now].slice(-MAX_TAPS)
}

/** O ritmo de uma série de batidas, em milissegundos, ou nulo se ainda não dá para saber. */
export function bpmFromTaps(taps: readonly number[]): number | null {
  const [first, last] = [taps[0], taps.at(-1)]
  if (first === undefined || last === undefined || last <= first) return null
  return clampBpm((60_000 * (taps.length - 1)) / (last - first))
}
