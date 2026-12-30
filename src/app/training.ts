import { useSyncExternalStore } from "react"
import { createTicker, type StartTicker } from "../audio/ticker.ts"
import { Training } from "../features/train/training.ts"
import { keepScreenAwake } from "../features/train/wake-lock.ts"
import { player } from "./player.ts"

let ticker: StartTicker | undefined

export const training = new Training({
  player,
  now: Date.now,
  // Só quem treina paga por mais um worker.
  startTicker: (onTick) => (ticker ??= createTicker())(onTick),
  keepAwake: keepScreenAwake,
})

export const useTraining = () => useSyncExternalStore(training.subscribe, training.getSnapshot)
