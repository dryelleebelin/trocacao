/**
 * Mantém a tela acesa enquanto o treino corre. O navegador solta a trava quando a página some, então
 * ela é pedida de novo na volta. Onde não existe, ou com bateria baixa, o treino segue do mesmo jeito.
 */
export function keepScreenAwake(): () => void {
  const { wakeLock } = navigator as Partial<Navigator>
  if (!wakeLock) return () => undefined

  let released = false
  let sentinel: WakeLockSentinel | undefined
  const request = async () => {
    if (document.hidden) return
    try {
      const lock = await wakeLock.request("screen")
      if (released) await lock.release()
      else sentinel = lock
    } catch {
      // Recusado pelo aparelho.
    }
  }
  const onVisible = () => void request()

  void request()
  document.addEventListener("visibilitychange", onVisible)
  return () => {
    released = true
    document.removeEventListener("visibilitychange", onVisible)
    void sentinel?.release().catch(() => undefined)
  }
}
