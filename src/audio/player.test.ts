import { beforeEach, describe, expect, test, vi } from "vitest"
import { INITIAL_COMBO, type Combo } from "../domain/combo/combo.ts"
import type { Output } from "./output.ts"
import { Player } from "./player.ts"
import type { Cue } from "./synth.ts"

type Played = { cue: Cue; time: number; cancelled: boolean }

let time: number
let tick: () => void
let played: Played[]
let setRunning: (running: boolean) => void
let output: Output
let player: Player
let hidden: boolean

const advanceTo = (target: number) => {
  for (; time < target; time += 0.025) tick()
  time = target
  tick()
}
const hits = () => played.flatMap(({ cue }) => (cue.kind === "hit" ? [cue.weapon] : []))
const clicks = () => played.filter(({ cue }) => cue.kind === "click")

beforeEach(() => {
  time = 0
  hidden = false
  played = []
  tick = () => undefined
  output = {
    audible: true,
    now: () => time,
    heard: () => time,
    play: (cue, at) => {
      const entry = { cue, time: at, cancelled: false }
      played.push(entry)
      return () => {
        entry.cancelled = true
      }
    },
    setVolume: vi.fn(),
    resume: vi.fn(),
    onRunningChange: (listener) => {
      setRunning = listener
    },
  }
  player = new Player({
    openOutput: () => Promise.resolve(output),
    startTicker: (onTick) => {
      tick = onTick
      return () => {
        tick = () => undefined
      }
    },
    isHidden: () => hidden,
  })
  player.setCombo({ ...INITIAL_COMBO, bpm: 60 })
})

test("toca os golpes na ordem, pula a pausa e repete a sequência", async () => {
  await player.start({ countIn: false })
  advanceTo(8.5)
  expect(hits()).toEqual(["jab", "cross", "kickL", "cross", "kneeR", "jab", "kickR", "jab"])
})

describe("contagem", () => {
  test("bate quatro tempos antes do primeiro golpe", async () => {
    await player.start({ countIn: true })
    advanceTo(3.8)
    expect(clicks()).toHaveLength(4)
    expect(hits()).toEqual([])
    advanceTo(4.2)
    expect(hits()).toEqual(["jab"])
  })

  test("a posição é negativa durante a contagem e nula com tudo parado", async () => {
    expect(player.position()).toBeNull()
    await player.start({ countIn: true })
    advanceTo(1)
    expect(player.position()).toBeLessThan(0)
    advanceTo(5)
    expect(player.position()).toBeGreaterThan(0)
  })
})

test("o metrônomo marca todos os tempos, com acento no 1 e no 5", async () => {
  player.setMetronome(true)
  await player.start({ countIn: false })
  advanceTo(7.5)
  expect(clicks().map(({ cue }) => cue.kind === "click" && cue.accent)).toEqual([
    true,
    false,
    false,
    false,
    true,
    false,
    false,
    false,
  ])
})

test("parar cancela o que foi agendado e ainda não soou", async () => {
  await player.start({ countIn: false })
  advanceTo(1.05)
  expect(played).toHaveLength(2)
  player.stop()
  expect(played.map(({ cancelled }) => cancelled)).toEqual([false, true])
  expect(player.getSnapshot().status).toBe("stopped")
})

test("avisa cada tempo só quando ele soa", async () => {
  const beats: (string | null)[] = []
  player.onBeat((step) => beats.push(step))
  await player.start({ countIn: false })
  advanceTo(0.98)
  expect(beats).toEqual(["jab"])
  advanceTo(5.5)
  expect(beats).toEqual(["jab", "cross", "kickL", "cross", "kneeR", null])
})

test("a mudança feita na grade vale já na próxima volta", async () => {
  await player.start({ countIn: false })
  advanceTo(0.5)
  const changed: Combo = {
    ...INITIAL_COMBO,
    bpm: 60,
    steps: ["jab", "elbowR", null, null, null, null, null, null],
  }
  player.setCombo(changed)
  advanceTo(2.5)
  expect(hits()).toEqual(["jab", "elbowR"])
})

test("mudar o ritmo tocando mantém a ordem dos golpes", async () => {
  await player.start({ countIn: false })
  advanceTo(1.5)
  player.setCombo({ ...INITIAL_COMBO, bpm: 120 })
  advanceTo(3.2)
  expect(hits()).toEqual(["jab", "cross", "kickL", "cross", "kneeR"])
})

describe("interrupção", () => {
  test("uma ligação deixa o estado interrompido e o retorno do áudio retoma", async () => {
    await player.start({ countIn: false })
    setRunning(false)
    expect(player.getSnapshot().status).toBe("interrupted")
    player.resume()
    expect(output.resume).toHaveBeenCalled()
    setRunning(true)
    expect(player.getSnapshot().status).toBe("playing")
  })
})

describe("sem áudio", () => {
  test("se o navegador nega o som, o combo roda em silêncio e avisa", async () => {
    vi.useFakeTimers()
    const silent = new Player({
      openOutput: () => Promise.reject(new Error("negado")),
      startTicker: () => () => undefined,
      isHidden: () => false,
    })
    silent.setCombo(INITIAL_COMBO)
    await silent.start({ countIn: false })
    expect(silent.getSnapshot()).toEqual({ status: "playing", silent: true })
    expect(silent.position()).not.toBeNull()
    vi.useRealTimers()
  })
})

test("parar enquanto o áudio ainda abre não deixa nada tocando", async () => {
  const starting = player.start({ countIn: false })
  expect(player.getSnapshot().status).toBe("playing")
  player.stop()
  await starting
  advanceTo(2)
  expect(played).toEqual([])
  expect(player.getSnapshot().status).toBe("stopped")
})

test("em segundo plano, um travamento de 1 segundo não perde nenhum golpe", async () => {
  await player.start({ countIn: false })
  advanceTo(0.5)
  hidden = true
  tick()
  time = 1.6
  tick()
  advanceTo(4.5)
  expect(hits().slice(0, 5)).toEqual(["jab", "cross", "kickL", "cross", "kneeR"])
  expect(played.map(({ time: at }) => Math.round((at - 0.1) * 1000) / 1000).slice(0, 5)).toEqual([
    0, 1, 2, 3, 4,
  ])
})

test("um sinal soa sem o combo e não é cancelado quando ele para", async () => {
  await player.open()
  expect(player.getSnapshot().status).toBe("stopped")
  player.signal("bell", 3, 0.5)
  player.stop()
  expect(played.map(({ cue }) => cue)).toEqual(Array(3).fill({ kind: "signal", signal: "bell" }))
  expect((played[2]?.time ?? 0) - (played[0]?.time ?? 0)).toBeCloseTo(1)
  expect(played.every(({ cancelled }) => !cancelled)).toBe(true)
})
