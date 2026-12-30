import * as fc from "fast-check"
import { describe, expect, test } from "vitest"
import { Scheduler } from "./scheduler.ts"
import { Timeline } from "./timeline.ts"

function setup(bpm = 120, firstBeat = 0) {
  const timeline = new Timeline({ time: 0, beat: firstBeat, bpm })
  const played: { beat: number; time: number }[] = []
  const scheduler = new Scheduler({
    timeline,
    firstBeat,
    schedule: (beat, time) => played.push({ beat, time }),
  })
  return { timeline, played, scheduler }
}

test("agenda só o que cai nos próximos 100 ms", () => {
  const { played, scheduler } = setup()
  // Tiques no compasso normal, de 25 em 25 ms.
  for (let now = 0; now < 0.39; now += 0.025) scheduler.tick(now)
  expect(played).toHaveLength(1)
  scheduler.tick(0.401)
  expect(played[1]).toEqual({ beat: 1, time: 0.5 })
})

test("um tique atrasado, mas dentro da folga, não muda a hora de nenhum som", () => {
  const { played, scheduler } = setup(160)
  for (let now = 0; now < 120; now += 0.09) scheduler.tick(now)
  played.forEach(({ beat, time }) => {
    expect(time).toBe(beat * 0.375)
  })
  expect(played.length).toBeGreaterThanOrEqual(320)
})

describe("quando a página fica parada", () => {
  test("não despeja de uma vez os sons perdidos e segue no compasso", () => {
    const { played, scheduler } = setup()
    scheduler.tick(0)
    scheduler.tick(5.2)
    expect(played.map(({ beat }) => beat)).toEqual([0])
    scheduler.tick(5.45)
    expect(played.at(-1)).toEqual({ beat: 11, time: 5.5 })
    expect(scheduler.missed).toBe(10)
  })
})

test("mudar o ritmo tocando não pula nem repete tempo", async () => {
  const session = fc.array(
    fc.record({
      wait: fc.double({ min: 0.005, max: 0.09, noNaN: true }),
      bpm: fc.option(fc.integer({ min: 50, max: 160 }), { nil: undefined, freq: 3 }),
    }),
    { minLength: 50, maxLength: 200 },
  )
  await fc.assert(
    fc.property(session, (ticks) => {
      const { played, scheduler } = setup(96, -4)
      let now = 0
      scheduler.tick(now)
      for (const { wait, bpm } of ticks) {
        now += wait
        if (bpm !== undefined) scheduler.changeTempo(bpm, now)
        scheduler.tick(now)
      }
      expect(played.map(({ beat }) => beat)).toEqual(played.map((_, index) => index - 4))
      played.slice(1).forEach(({ time }, index) => {
        const gap = time - (played[index]?.time ?? 0)
        expect(gap).toBeGreaterThanOrEqual(60 / 160 - 1e-9)
        expect(gap).toBeLessThanOrEqual(60 / 50 + 1e-9)
      })
    }),
  )
})

test("depois de um tique atrasado, a janela cresce e a próxima parada não perde sons", () => {
  const { played, scheduler } = setup(160)
  scheduler.tick(0)
  scheduler.tick(0.09)
  scheduler.tick(0.115)
  // Uma parada de quase 400 ms, bem em cima do tempo 1, que cai em 0,375.
  scheduler.tick(0.5)
  expect(scheduler.missed).toBe(0)
  expect(played.map(({ beat }) => beat)).toContain(1)
})
