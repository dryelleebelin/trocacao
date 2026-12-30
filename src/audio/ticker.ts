/** Chama `onTick` a cada 25 ms, também em segundo plano. Devolve a função que o desliga. */
export function startTicker(onTick: () => void): () => void {
  try {
    const worker = new Worker(new URL("./ticker.worker.ts", import.meta.url), { type: "module" })
    worker.onmessage = onTick
    return () => {
      worker.terminate()
    }
  } catch {
    // Sem worker, o ritmo só fica menos protegido em segundo plano.
    const timer = setInterval(onTick, 25)
    return () => {
      clearInterval(timer)
    }
  }
}
