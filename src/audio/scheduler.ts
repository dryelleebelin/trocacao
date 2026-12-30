import type { Timeline } from "./timeline.ts"

/** Quanto do futuro fica agendado no relógio de áudio. Cobre atrasos de até 100 ms da página. */
export const LOOKAHEAD_SECONDS = 0.1

/**
 * Com a página oculta ninguém edita o combo, então dá para agendar bem mais à frente e
 * atravessar os freios que o navegador impõe em segundo plano.
 */
export const HIDDEN_LOOKAHEAD_SECONDS = 1.5

/** Um tique normal chega a cada 25 ms. Acima disto, a página está sofrendo. */
const SLOW_TICK_SECONDS = 0.05
const MAX_ADAPTED_LOOKAHEAD_SECONDS = 0.4
/** Uma parada longa é o aparelho dormindo, e não lentidão. */
const ASLEEP_SECONDS = 1

/** Um som até este tanto atrasado ainda toca. Além disso, soaria fora do compasso. */
const LATE_LIMIT_SECONDS = 0.03

type SchedulerOptions = {
  readonly timeline: Timeline
  readonly firstBeat: number
  readonly schedule: (beat: number, time: number) => void
}

/** Decide quais tempos agendar a cada tique. Não conhece som, tela nem temporizador. */
export class Scheduler {
  /** Tempos que passaram com a página parada, sem chance de tocar. */
  missed = 0
  private nextBeat: number
  private lastTick: number | undefined
  /** Cresce quando os tiques atrasam, para a próxima parada não engolir um som. */
  private adaptedLookahead = 0
  private readonly options: SchedulerOptions

  constructor(options: SchedulerOptions) {
    this.options = options
    this.nextBeat = options.firstBeat
  }

  tick(now: number, lookahead = LOOKAHEAD_SECONDS): void {
    const { timeline, schedule } = this.options
    this.adapt(now)
    const horizon = now + Math.max(lookahead, this.adaptedLookahead)
    for (;;) {
      const time = timeline.timeOf(this.nextBeat)
      if (time >= horizon) return
      if (time >= now - LATE_LIMIT_SECONDS) schedule(this.nextBeat, time)
      else this.missed++
      this.nextBeat++
    }
  }

  private adapt(now: number): void {
    const gap = now - (this.lastTick ?? now)
    this.lastTick = now
    if (gap <= SLOW_TICK_SECONDS || gap > ASLEEP_SECONDS) return
    this.adaptedLookahead = Math.min(
      MAX_ADAPTED_LOOKAHEAD_SECONDS,
      Math.max(this.adaptedLookahead, gap * 3),
    )
  }

  changeTempo(bpm: number, now: number): void {
    this.options.timeline.changeTempo(bpm, { now, lastScheduled: this.nextBeat - 1 })
  }
}
