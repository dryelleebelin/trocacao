import { playCue, type Cue } from "./synth.ts"

/** Um relógio em segundos e um lugar para tocar. */
export type Output = {
  /** Falso quando não há áudio: o combo roda só com o relógio da página. */
  readonly audible: boolean
  /** Hora usada para agendar. */
  now: () => number
  /** Hora do que está saindo do alto-falante agora, já sem a latência do aparelho. */
  heard: () => number
  play: (cue: Cue, time: number) => () => void
  setVolume: (volume: number) => void
  /** Tenta voltar depois de uma ligação ou de uma troca de fone. */
  resume: () => void
  onRunningChange: (listener: (running: boolean) => void) => void
}

/** Audio Session API, que só o Safari tem. O TypeScript ainda não traz os tipos dela. */
type NavigatorWithAudioSession = Navigator & { readonly audioSession?: { type: string } }

const UNLOCK_TIMEOUT_MS = 1500

export function createSilentOutput(): Output {
  const now = () => performance.now() / 1000
  return {
    audible: false,
    now,
    heard: now,
    play: () => () => undefined,
    setVolume: () => undefined,
    resume: () => undefined,
    onRunningChange: () => undefined,
  }
}

/** Chame dentro de um toque ou clique: é quando os navegadores liberam o som. */
export async function createAudioOutput(volume: number): Promise<Output> {
  // No iPhone, faz o som sair mesmo com a chave lateral no silencioso.
  const { audioSession } = navigator as NavigatorWithAudioSession
  if (audioSession) audioSession.type = "playback"

  const context = new AudioContext({ latencyHint: "interactive" })
  const master = context.createGain()
  master.gain.value = volume
  master.connect(context.destination)

  await Promise.race([context.resume(), timeout(UNLOCK_TIMEOUT_MS)])
  if (context.state !== "running") {
    void context.close()
    throw new Error("O navegador não liberou o som")
  }

  let notify: (running: boolean) => void = () => undefined
  const resume = () => {
    if (context.state !== "running") context.resume().catch(() => undefined)
  }
  context.addEventListener("statechange", () => {
    notify(context.state === "running")
  })
  // `mediaDevices` só existe em endereço seguro.
  ;(navigator.mediaDevices as MediaDevices | undefined)?.addEventListener("devicechange", resume)
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) resume()
  })

  return {
    audible: true,
    now: () => context.currentTime,
    heard: () => context.currentTime - (context.outputLatency || context.baseLatency || 0),
    play: (cue, time) => playCue(context, master, cue, time),
    setVolume: (value) => {
      // Uma rampa curta evita o estalo de mudar o volume de uma vez.
      master.gain.setTargetAtTime(value, context.currentTime, 0.015)
    },
    resume,
    onRunningChange: (listener) => {
      notify = listener
    },
  }
}

const timeout = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
