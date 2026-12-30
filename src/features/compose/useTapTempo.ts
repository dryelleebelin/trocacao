import { useRef } from "react"
import { bpmFromTaps, keepRecentTaps } from "../../domain/combo/tap-tempo.ts"

/** Devolve a função para cada batida do dedo. */
export function useTapTempo(onTempo: (bpm: number) => void): () => void {
  const taps = useRef<readonly number[]>([])
  return () => {
    taps.current = keepRecentTaps(taps.current, performance.now())
    const bpm = bpmFromTaps(taps.current)
    if (bpm !== null) onTempo(bpm)
  }
}
