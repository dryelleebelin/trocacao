import { beforeEach, expect, test, vi } from "vitest"
import type { Step } from "../../domain/combo/combo.ts"
import type { RoundsConfig } from "../../domain/rounds/config.ts"
import { Training, type TrainingPlayer } from "./training.ts"

const config: RoundsConfig = { rounds: 2, fightSeconds: 60, restSeconds: 30 }

let now: number
let tick: () => void
let hit: (step: Step) => void
let log: string[]
let training: Training
let player: TrainingPlayer

const goTo = (seconds: number) => {
  now = seconds * 1000
  tick()
}

beforeEach(() => {
  now = 0
  log = []
  tick = () => undefined
  player = {
    open: () => Promise.resolve(),
    start: ({ countIn }) => {
      log.push(countIn ? "toca com contagem" : "toca")
      return Promise.resolve()
    },
    stop: () => {
      log.push("para")
    },
    signal: (signal, times) => {
      log.push(`${signal} ${times}`)
    },
    onBeat: (listener) => {
      hit = listener
      return () => undefined
    },
  }
  training = new Training({
    player,
    now: () => now,
    startTicker: (onTick) => {
      tick = onTick
      return () => {
        tick = () => undefined
      }
    },
    keepAwake: () => {
      log.push("tela acesa")
      return () => log.push("tela livre")
    },
  })
})

const phase = () => training.getSnapshot()?.workout.phase

test("um treino inteiro: sinos, avisos, combo só na luta e tela acesa até o fim", async () => {
  await training.start(config, { countIn: true })
  for (let second = 1; second <= 150; second++) goTo(second)
  expect(phase()).toBe("done")
  expect(log).toEqual([
    "tela acesa",
    "bell 1",
    "toca com contagem",
    "clapper 3",
    "para",
    "bell 3",
    "clapper 3",
    "bell 1",
    "toca com contagem",
    "clapper 3",
    "para",
    "bell 3",
    "tela livre",
  ])
})

test("pausa silencia e solta a tela; continuar volta a tocar", async () => {
  await training.start(config, { countIn: false })
  goTo(20)
  log.length = 0
  training.pause()
  goTo(500)
  expect(phase()).toBe("fight")
  await training.resume()
  expect(log).toEqual(["para", "tela livre", "tela acesa", "toca"])
  goTo(541)
  expect(phase()).toBe("rest")
})

test("continuar no descanso não toca o combo", async () => {
  await training.start(config, { countIn: false })
  goTo(65)
  training.pause()
  log.length = 0
  await training.resume()
  expect(log).toEqual(["tela acesa"])
})

test("depois de dormir, não toca os sinos que já passaram", async () => {
  await training.start(config, { countIn: false })
  log.length = 0
  goTo(100)
  // Acordou 10 s depois do segundo sino: o combo volta, e o sino antigo não.
  expect(training.getSnapshot()?.workout).toMatchObject({ phase: "fight", round: 2 })
  expect(log).toEqual(["para", "toca"])
})

test("conta os golpes tocados, sem as pausas, e resume ao encerrar", async () => {
  await training.start(config, { countIn: false })
  for (const step of ["jab", null, "cross", "kickL"] as const) hit(step)
  goTo(30)
  training.finish()
  expect(training.getSnapshot()).toMatchObject({ hits: 3, workout: { phase: "done", round: 1 } })
  expect(training.getSnapshot()?.workout.foughtBefore).toBe(30_000)
  training.close()
  expect(training.getSnapshot()).toBeNull()
})

test("pular a luta para o som e toca o sino; pular o descanso volta à luta", async () => {
  await training.start(config, { countIn: false })
  log.length = 0
  training.skip()
  expect(log).toEqual(["para", "bell 3"])
  training.skip()
  expect(log.slice(2)).toEqual(["bell 1", "toca"])
})

test("em pausa, pular não faz barulho", async () => {
  await training.start(config, { countIn: false })
  training.pause()
  log.length = 0
  training.skip()
  expect(log).toEqual([])
  expect(phase()).toBe("rest")
})

test("avisa a tela a cada mudança, e não a cada tique", async () => {
  await training.start(config, { countIn: false })
  const listener = vi.fn()
  training.subscribe(listener)
  goTo(1)
  goTo(2)
  expect(listener).not.toHaveBeenCalled()
  goTo(50)
  expect(listener).toHaveBeenCalledOnce()
})

test("um segundo toque em começar, com o som ainda abrindo, não recomeça nada", async () => {
  await Promise.all([
    training.start(config, { countIn: false }),
    training.start(config, { countIn: false }),
  ])
  expect(log).toEqual(["tela acesa", "bell 1", "toca"])
})
