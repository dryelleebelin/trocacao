import * as fc from "fast-check"
import { describe, expect, test } from "vitest"
import { DEFAULT_ROUNDS, totalSeconds, type RoundsConfig } from "./config.ts"
import {
  advance,
  finish,
  foughtMs,
  pause,
  remainingMs,
  resume,
  skip,
  startWorkout,
  type WorkoutEvent,
} from "./workout.ts"

const START = 1_000_000
const config: RoundsConfig = { rounds: 2, fightSeconds: 60, restSeconds: 30 }
const at = (seconds: number) => START + seconds * 1000
const types = (events: readonly WorkoutEvent[]) => events.map(({ type }) => type)

test("começa lutando, com o tempo inteiro", () => {
  const workout = startWorkout(config, START)
  expect(workout).toMatchObject({ phase: "fight", round: 1 })
  expect(remainingMs(workout, START)).toBe(60_000)
  expect(remainingMs(workout, at(12.5))).toBe(47_500)
})

test("sino, descanso, sino e fim, cada um na hora certa", () => {
  const { workout, events } = advance(startWorkout(config, START), at(200))
  expect(events).toEqual([
    { type: "warning", at: at(50) },
    { type: "rest", at: at(60) },
    { type: "warning", at: at(80) },
    { type: "fight", at: at(90) },
    { type: "warning", at: at(140) },
    { type: "done", at: at(150) },
  ])
  expect(workout.phase).toBe("done")
  expect(foughtMs(workout, at(200))).toBe(120_000)
  expect(remainingMs(workout, at(200))).toBe(0)
})

test("o aviso dos 10 segundos sai uma vez só, mesmo com pausa no meio", () => {
  let { workout, events } = advance(startWorkout(config, START), at(51))
  expect(types(events)).toEqual(["warning"])
  workout = resume(pause(workout, at(51)), at(500))
  ;({ workout, events } = advance(workout, at(505)))
  expect(events).toEqual([])
  expect(remainingMs(workout, at(505))).toBe(4_000)
})

describe("pausa", () => {
  test("congela o tempo e continua de onde parou", () => {
    const paused = pause(startWorkout(config, START), at(20))
    expect(remainingMs(paused, at(1000))).toBe(40_000)
    expect(advance(paused, at(1000)).events).toEqual([])
    const resumed = resume(paused, at(1000))
    expect(remainingMs(resumed, at(1010))).toBe(30_000)
    expect(foughtMs(resumed, at(1010))).toBe(30_000)
  })

  test("pausar ou continuar duas vezes não muda nada", () => {
    const paused = pause(startWorkout(config, START), at(20))
    expect(pause(paused, at(30))).toBe(paused)
    const running = resume(paused, at(40))
    expect(resume(running, at(50))).toBe(running)
  })
})

describe("pular", () => {
  test("vai da luta para o descanso, dele para o próximo round e do último para o fim", () => {
    let result = skip(startWorkout(config, START), at(10))
    expect(result.workout).toMatchObject({ phase: "rest", round: 1 })
    expect(types(result.events)).toEqual(["rest"])
    result = skip(result.workout, at(15))
    expect(result.workout).toMatchObject({ phase: "fight", round: 2 })
    expect(remainingMs(result.workout, at(15))).toBe(60_000)
    result = skip(result.workout, at(20))
    expect(result.workout.phase).toBe("done")
    // Só conta a luta de verdade: 10 s do primeiro round e 5 s do segundo.
    expect(foughtMs(result.workout, at(99))).toBe(15_000)
  })

  test("em pausa, a próxima fase também começa pausada", () => {
    const { workout } = skip(pause(startWorkout(config, START), at(10)), at(100))
    expect(workout.phase).toBe("rest")
    expect(remainingMs(workout, at(500))).toBe(30_000)
  })
})

test("encerrar antes guarda o que foi feito", () => {
  const { workout } = advance(startWorkout(config, START), at(95))
  const ended = finish(workout, at(100))
  expect(ended).toMatchObject({ phase: "done", round: 2 })
  expect(foughtMs(ended, at(999))).toBe(70_000)
  expect(advance(ended, at(999))).toEqual({ workout: ended, events: [] })
})

const anyConfig = fc.record({
  rounds: fc.integer({ min: 1, max: 12 }),
  fightSeconds: fc.integer({ min: 2, max: 10 }).map((half) => half * 30),
  restSeconds: fc.integer({ min: 2, max: 8 }).map((quarter) => quarter * 15),
})

test("com a tela apagada por qualquer tempo, o treino fica igual ao de quem não dormiu", async () => {
  await fc.assert(
    fc.property(
      anyConfig,
      fc.array(fc.integer({ min: 1, max: 400_000 }), { maxLength: 12 }),
      (anyRounds, gaps) => {
        let now = START
        let stepped = startWorkout(anyRounds, START)
        const seen: WorkoutEvent[] = []
        for (const gap of gaps) {
          now += gap
          const result = advance(stepped, now)
          stepped = result.workout
          seen.push(...result.events)
        }
        expect({ workout: stepped, events: seen }).toEqual(
          advance(startWorkout(anyRounds, START), now),
        )
      },
    ),
  )
})

test("com qualquer sequência de pausas, dura o previsto mais o tempo parado", async () => {
  await fc.assert(
    fc.property(
      anyConfig,
      fc.array(fc.tuple(fc.nat({ max: 90_000 }), fc.nat({ max: 90_000 })), { maxLength: 8 }),
      (anyRounds, pauses) => {
        let now = START
        let stopped = 0
        let workout = startWorkout(anyRounds, START)
        for (const [run, rest] of pauses) {
          now += run
          workout = advance(workout, now).workout
          if (workout.phase === "done") return
          workout = resume(pause(workout, now), now + rest)
          now += rest
          stopped += rest
        }
        const { events } = advance(workout, now + 10_000_000)
        expect(events.at(-1)).toEqual({
          type: "done",
          at: START + totalSeconds(anyRounds) * 1000 + stopped,
        })
      },
    ),
  )
})

test("o padrão termina em 19 minutos", () => {
  const { events } = advance(startWorkout(DEFAULT_ROUNDS, START), START + 10_000_000)
  expect(events.at(-1)).toEqual({ type: "done", at: at(19 * 60) })
})
