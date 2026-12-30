const TICK_MS = 25

/** Chama `onTick` a cada 25 ms, também em segundo plano. Devolve a função que o desliga. */
export type StartTicker = (onTick: () => void) => () => void

/**
 * Crie ao abrir o aplicativo, e não ao tocar: em um aparelho lento, o worker leva segundos para
 * abrir. Até ele responder, ou se ele nunca vier, quem marca o tempo é a página.
 */
export function createTicker(): StartTicker {
  const worker = openWorker()

  return (onTick) => {
    const timer = setInterval(onTick, TICK_MS)
    if (worker) {
      worker.onmessage = () => {
        clearInterval(timer)
        onTick()
      }
      worker.postMessage("start")
    }
    return () => {
      clearInterval(timer)
      if (worker) {
        worker.onmessage = null
        worker.postMessage("stop")
      }
    }
  }
}

function openWorker(): Worker | undefined {
  try {
    return new Worker(new URL("./ticker.worker.ts", import.meta.url), { type: "module" })
  } catch {
    return undefined
  }
}
