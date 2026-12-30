import { useEffect, useEffectEvent } from "react"

/** Chama `onFrame` a cada quadro enquanto estiver ativo. */
export function useFrameLoop(active: boolean, onFrame: () => void): void {
  const frame = useEffectEvent(onFrame)
  useEffect(() => {
    if (!active) return
    let request = requestAnimationFrame(function loop() {
      frame()
      request = requestAnimationFrame(loop)
    })
    return () => {
      cancelAnimationFrame(request)
    }
  }, [active])
}
