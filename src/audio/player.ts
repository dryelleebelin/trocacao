import { DEFAULT_BPM, STEP_COUNT, type Combo, type Step } from "../domain/combo/combo.ts"
import { createSilentOutput, type Output } from "./output.ts"
import { HIDDEN_LOOKAHEAD_SECONDS, LOOKAHEAD_SECONDS, Scheduler } from "./scheduler.ts"
import type { Cue } from "./synth.ts"
import type { StartTicker } from "./ticker.ts"
import { Timeline } from "./timeline.ts"

export type PlayerSnapshot = {
  readonly status: "stopped" | "playing" | "interrupted"
  /** O navegador não liberou o som: o combo roda, mas sem áudio. */
  readonly silent: boolean
}

type PlayerOptions = {
  readonly openOutput: (volume: number) => Promise<Output>
  readonly startTicker: StartTicker
  readonly isHidden: () => boolean
}

type Session = {
  readonly timeline: Timeline
  readonly scheduler: Scheduler
  readonly stopTicker: () => void
}

type Pending = { readonly beat: number; readonly time: number; readonly cancel: () => void }

export const COUNT_IN_BEATS = 4

/** Folga para o primeiro som não nascer atrasado, mesmo com a página ocupada. */
const START_DELAY_SECONDS = 0.1

const SIGNAL_DELAY_SECONDS = 0.03

const STOPPED: PlayerSnapshot = { status: "stopped", silent: false }

/** Toca o combo. Vive fora do React, que só lê o estado e a posição. */
export class Player {
  private readonly options: PlayerOptions
  private combo: Combo = {
    steps: Array<Step>(STEP_COUNT).fill(null),
    bpm: DEFAULT_BPM,
    stance: "orthodox",
  }
  private volume = 0.8
  private metronome = false
  private output: Output | undefined
  private session: Session | undefined
  private pending: Pending[] = []
  private startToken = 0
  private snapshot: PlayerSnapshot = STOPPED
  private readonly listeners = new Set<() => void>()
  private readonly beatListeners = new Set<(step: Step) => void>()

  constructor(options: PlayerOptions) {
    this.options = options
  }

  readonly getSnapshot = (): PlayerSnapshot => this.snapshot

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  /** Avisa cada tempo da sequência no instante em que ele soa, com o golpe ou a pausa. */
  onBeat(listener: (step: Step) => void): () => void {
    this.beatListeners.add(listener)
    return () => {
      this.beatListeners.delete(listener)
    }
  }

  setCombo(combo: Combo): void {
    const tempoChanged = combo.bpm !== this.combo.bpm
    this.combo = combo
    if (tempoChanged && this.session && this.output) {
      this.session.scheduler.changeTempo(combo.bpm, this.output.now())
    }
  }

  setMetronome(enabled: boolean): void {
    this.metronome = enabled
  }

  setVolume(volume: number): void {
    this.volume = volume
    this.output?.setVolume(volume)
  }

  /** Chame direto do toque ou clique, para o navegador liberar o som. */
  async start({ countIn }: { countIn: boolean }): Promise<void> {
    this.stop()
    const token = ++this.startToken
    this.publish({ status: "playing", silent: false })

    const output = await this.openOutput()
    // `stop` pode ter sido chamado enquanto o áudio abria.
    if (token !== this.startToken) return

    const firstBeat = countIn ? -COUNT_IN_BEATS : 0
    const timeline = new Timeline({
      time: output.now() + START_DELAY_SECONDS,
      beat: firstBeat,
      bpm: this.combo.bpm,
    })
    const scheduler = new Scheduler({
      timeline,
      firstBeat,
      schedule: (beat, time) => {
        this.schedule(output, beat, time)
      },
    })
    const onTick = () => {
      scheduler.tick(
        output.now(),
        this.options.isHidden() ? HIDDEN_LOOKAHEAD_SECONDS : LOOKAHEAD_SECONDS,
      )
      this.announce(output.heard())
    }
    this.session = { timeline, scheduler, stopTicker: this.options.startTicker(onTick) }
    onTick()
    this.publish({ status: "playing", silent: !output.audible })
  }

  stop(): void {
    this.startToken++
    this.session?.stopTicker()
    this.session = undefined
    const now = this.output?.now() ?? 0
    for (const { time, cancel } of this.pending) if (time > now) cancel()
    this.pending = []
    this.publish(STOPPED)
  }

  /** Abre o som sem tocar o combo. Também precisa vir de um toque ou clique. */
  async open(): Promise<void> {
    await this.openOutput()
  }

  /** Toca um sinal por cima de tudo, várias vezes seguidas se for o caso. */
  signal(signal: "bell" | "clapper", times: number, gapSeconds: number): void {
    const { output } = this
    if (!output) return
    const start = output.now() + SIGNAL_DELAY_SECONDS
    for (let index = 0; index < times; index++) {
      output.play({ kind: "signal", signal }, start + index * gapSeconds)
    }
  }

  resume(): void {
    this.output?.resume()
  }

  /** Posição que a pessoa está ouvindo, em tempos. Negativa na contagem, nula com tudo parado. */
  position(): number | null {
    if (!this.session || !this.output) return null
    return this.session.timeline.beatAt(this.output.heard())
  }

  private async openOutput(): Promise<Output> {
    if (this.output?.audible) {
      this.output.resume()
      return this.output
    }
    try {
      this.output = await this.options.openOutput(this.volume)
      this.output.setVolume(this.volume)
      this.output.onRunningChange((running) => {
        if (this.snapshot.status === "stopped") return
        this.publish({ ...this.snapshot, status: running ? "playing" : "interrupted" })
      })
    } catch {
      this.output = createSilentOutput()
    }
    return this.output
  }

  private schedule(output: Output, beat: number, time: number): void {
    const cues: Cue[] = []
    const step = beat < 0 ? null : (this.combo.steps[beat % STEP_COUNT] ?? null)
    if (step) cues.push({ kind: "hit", weapon: step, stance: this.combo.stance })
    if (beat < 0 || this.metronome) cues.push({ kind: "click", accent: beat % 4 === 0 })

    const cancels = cues.map((cue) => output.play(cue, time))
    this.pending.push({
      beat,
      time,
      cancel: () => {
        for (const cancel of cancels) cancel()
      },
    })
  }

  private announce(heard: number): void {
    while (this.pending[0] && this.pending[0].time <= heard) {
      const { beat } = this.pending[0]
      this.pending.shift()
      if (beat < 0) continue
      const step = this.combo.steps[beat % STEP_COUNT] ?? null
      for (const listener of this.beatListeners) listener(step)
    }
  }

  private publish(snapshot: PlayerSnapshot): void {
    if (snapshot.status === this.snapshot.status && snapshot.silent === this.snapshot.silent) return
    this.snapshot = snapshot
    for (const listener of this.listeners) listener()
  }
}
