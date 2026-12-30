import { useSyncExternalStore } from "react"
import { readLocal, writeLocal } from "../storage/local.ts"
import { player } from "./player.ts"

export type Preferences = {
  /** De 0 a 100. */
  readonly volume: number
  readonly metronome: boolean
  readonly countIn: boolean
}

const DEFAULTS: Preferences = { volume: 80, metronome: false, countIn: true }

const isPreferences = (value: unknown): value is Preferences => {
  if (typeof value !== "object" || value === null) return false
  const { volume, metronome, countIn } = value as Record<string, unknown>
  return (
    typeof volume === "number" &&
    volume >= 0 &&
    volume <= 100 &&
    typeof metronome === "boolean" &&
    typeof countIn === "boolean"
  )
}

let current = readLocal("preferences", isPreferences) ?? DEFAULTS
const listeners = new Set<() => void>()

const apply = () => {
  player.setVolume(current.volume / 100)
  player.setMetronome(current.metronome)
}
apply()

export function setPreferences(change: Partial<Preferences>): void {
  current = { ...current, ...change }
  writeLocal("preferences", current)
  apply()
  for (const listener of listeners) listener()
}

export const usePreferences = (): Preferences =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    () => current,
  )
