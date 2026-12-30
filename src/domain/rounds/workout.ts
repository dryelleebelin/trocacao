import type { RoundsConfig } from "./config.ts"

/**
 * O treino guarda a hora em que a fase acaba, e não uma contagem. Com a tela apagada ou a página
 * lenta, o tempo restante continua certo, porque sai da diferença para o relógio.
 */
type Clock =
  | { readonly running: true; readonly endsAt: number }
  | { readonly running: false; readonly remaining: number }

export type Workout = {
  readonly config: RoundsConfig
  readonly phase: "fight" | "rest" | "done"
  readonly round: number
  readonly clock: Clock
  /** Tempo lutado nos rounds que já acabaram, em ms. */
  readonly foughtBefore: number
  readonly warned: boolean
}

export type WorkoutEvent = {
  /** Começou a luta, o descanso ou o fim. `warning` são os últimos 10 segundos da fase. */
  readonly type: "fight" | "rest" | "done" | "warning"
  /** Hora em que devia acontecer: quem estava dormindo sabe que o sino já passou. */
  readonly at: number
}

export type WorkoutStep = {
  readonly workout: Workout
  readonly events: readonly WorkoutEvent[]
}

export const WARNING_MS = 10_000

export const startWorkout = (config: RoundsConfig, now: number): Workout => ({
  config,
  phase: "fight",
  round: 1,
  clock: { running: true, endsAt: now + config.fightSeconds * 1000 },
  foughtBefore: 0,
  warned: false,
})

export function remainingMs({ clock }: Workout, now: number): number {
  return Math.max(0, clock.running ? clock.endsAt - now : clock.remaining)
}

export function foughtMs(workout: Workout, now: number): number {
  if (workout.phase !== "fight") return workout.foughtBefore
  return workout.foughtBefore + workout.config.fightSeconds * 1000 - remainingMs(workout, now)
}

export const phaseMs = ({ phase, config }: Workout): number =>
  phase === "done" ? 0 : (phase === "fight" ? config.fightSeconds : config.restSeconds) * 1000

/** Leva o treino até agora e conta tudo o que aconteceu no caminho. */
export function advance(workout: Workout, now: number): WorkoutStep {
  const events: WorkoutEvent[] = []
  let current = workout
  while (current.phase !== "done" && current.clock.running) {
    const { endsAt } = current.clock
    if (!current.warned && now >= endsAt - WARNING_MS) {
      events.push({ type: "warning", at: endsAt - WARNING_MS })
      current = { ...current, warned: true }
    }
    if (now < endsAt) break
    current = nextPhase(current, endsAt)
    events.push({ type: current.phase, at: endsAt })
  }
  return { workout: current, events }
}

export function pause(workout: Workout, now: number): Workout {
  if (!workout.clock.running || workout.phase === "done") return workout
  return { ...workout, clock: { running: false, remaining: remainingMs(workout, now) } }
}

export function resume(workout: Workout, now: number): Workout {
  if (workout.clock.running || workout.phase === "done") return workout
  return { ...workout, clock: { running: true, endsAt: now + workout.clock.remaining } }
}

export function skip(workout: Workout, now: number): WorkoutStep {
  if (workout.phase === "done") return { workout, events: [] }
  const next = nextPhase(workout, now)
  return { workout: next, events: [{ type: next.phase, at: now }] }
}

export const finish = (workout: Workout, now: number): Workout =>
  workout.phase === "done" ? workout : close(workout, now)

/** A fase seguinte começa na hora marcada, e não na hora em que alguém percebeu. */
function nextPhase(workout: Workout, at: number): Workout {
  const { phase, round, config, clock } = workout
  if (phase === "fight" && round === config.rounds) return close(workout, at)

  const next: Workout = {
    ...workout,
    phase: phase === "fight" ? "rest" : "fight",
    round: phase === "fight" ? round : round + 1,
    foughtBefore: foughtMs(workout, at),
    warned: false,
  }
  const duration = phaseMs(next)
  return {
    ...next,
    clock: clock.running
      ? { running: true, endsAt: at + duration }
      : { running: false, remaining: duration },
  }
}

const close = (workout: Workout, at: number): Workout => ({
  ...workout,
  phase: "done",
  foughtBefore: foughtMs(workout, at),
  clock: { running: false, remaining: 0 },
})
