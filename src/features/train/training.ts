import type { Step } from "../../domain/combo/combo.ts"
import type { RoundsConfig } from "../../domain/rounds/config.ts"
import {
  advance,
  finish,
  pause,
  resume,
  skip,
  startWorkout,
  type Workout,
  type WorkoutEvent,
} from "../../domain/rounds/workout.ts"

/** O pedaço do player que o treino usa. */
export type TrainingPlayer = {
  open: () => Promise<void>
  start: (options: { countIn: boolean }) => Promise<void>
  stop: () => void
  signal: (signal: "bell" | "clapper", times: number, gapSeconds: number) => void
  onBeat: (listener: (step: Step) => void) => () => void
}

type TrainingOptions = {
  readonly player: TrainingPlayer
  readonly now: () => number
  readonly startTicker: (onTick: () => void) => () => void
  /** Pede a tela acesa. Devolve a função que a libera. */
  readonly keepAwake: () => () => void
}

export type TrainingSnapshot = { readonly workout: Workout; readonly hits: number }

/** Um sino que devia ter tocado há mais tempo que isto só confundiria. */
const STALE_MS = 1500

/** Liga o relógio dos rounds ao som e à tela. Vive fora do React: trocar de tela não o perde. */
export class Training {
  private readonly options: TrainingOptions
  private snapshot: TrainingSnapshot | null = null
  private countIn = true
  private hits = 0
  /** O som leva um instante para abrir, e um segundo toque nesse meio não pode começar de novo. */
  private opening = false
  private release: (() => void) | undefined
  private readonly listeners = new Set<() => void>()

  constructor(options: TrainingOptions) {
    this.options = options
    options.player.onBeat((step) => {
      if (step && this.snapshot?.workout.phase === "fight") this.hits++
    })
  }

  readonly getSnapshot = (): TrainingSnapshot | null => this.snapshot

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  /** Chame direto do toque: é quando o navegador libera o som. */
  async start(config: RoundsConfig, { countIn }: { countIn: boolean }): Promise<void> {
    if (this.opening) return
    this.countIn = countIn
    this.hits = 0
    await this.openSound()
    const now = this.options.now()
    this.run()
    this.apply(startWorkout(config, now), [{ type: "fight", at: now }])
  }

  pause(): void {
    if (!this.snapshot?.workout.clock.running) return
    const { workout } = this.snapshot
    if (workout.phase === "fight") this.options.player.stop()
    this.halt()
    this.publish(pause(workout, this.options.now()))
  }

  async resume(): Promise<void> {
    if (this.opening || !this.snapshot || this.snapshot.workout.clock.running) return
    await this.openSound()
    const workout = resume(this.snapshot.workout, this.options.now())
    this.run()
    this.publish(workout)
    if (workout.phase === "fight") this.play()
  }

  skip(): void {
    if (!this.snapshot) return
    const { workout, events } = skip(this.snapshot.workout, this.options.now())
    // Em pausa, só troca a fase: o som volta quando a pessoa continuar.
    if (workout.clock.running || workout.phase === "done") this.apply(workout, events)
    else this.publish(workout)
  }

  /** Encerra antes da hora e mostra o resumo. */
  finish(): void {
    if (!this.snapshot) return
    this.options.player.stop()
    this.halt()
    this.publish(finish(this.snapshot.workout, this.options.now()))
  }

  /** Fecha o resumo e volta aos ajustes. */
  close(): void {
    this.snapshot = null
    this.notify()
  }

  private async openSound(): Promise<void> {
    this.opening = true
    try {
      await this.options.player.open()
    } finally {
      this.opening = false
    }
  }

  private run(): void {
    this.halt()
    const stopTicker = this.options.startTicker(() => {
      this.tick()
    })
    const allowSleep = this.options.keepAwake()
    this.release = () => {
      stopTicker()
      allowSleep()
    }
  }

  private halt(): void {
    this.release?.()
    this.release = undefined
  }

  private tick(): void {
    if (!this.snapshot) return
    const { workout, events } = advance(this.snapshot.workout, this.options.now())
    if (events.length > 0) this.apply(workout, events)
  }

  private apply(workout: Workout, events: readonly WorkoutEvent[]): void {
    const { player, now } = this.options
    const fresh = events.filter(({ at }) => now() - at <= STALE_MS)
    const phaseChanged = events.some(({ type }) => type !== "warning")

    if (phaseChanged && this.snapshot?.workout.phase === "fight") player.stop()
    for (const { type } of fresh) {
      if (type === "warning") player.signal("clapper", 3, 0.18)
      else player.signal("bell", type === "fight" ? 1 : 3, 0.45)
    }
    this.publish(workout)
    if (phaseChanged && workout.phase === "fight") this.play()
    if (workout.phase === "done") this.halt()
  }

  private play(): void {
    void this.options.player.start({ countIn: this.countIn })
  }

  private publish(workout: Workout): void {
    this.snapshot = { workout, hits: this.hits }
    this.notify()
  }

  private notify(): void {
    for (const listener of this.listeners) listener()
  }
}
