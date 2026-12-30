import * as fc from "fast-check"
import { describe, expect, test } from "vitest"
import { Timeline } from "./timeline.ts"

describe("ritmo constante", () => {
  test("cada tempo cai no múltiplo exato, sem erro que se acumula", () => {
    const timeline = new Timeline({ time: 10, beat: 0, bpm: 160 })
    expect(timeline.timeOf(0)).toBe(10)
    expect(timeline.timeOf(320)).toBe(10 + 320 * 0.375)
  })

  test("beatAt é o inverso de timeOf", () => {
    const timeline = new Timeline({ time: 2, beat: -4, bpm: 96 })
    expect(timeline.beatAt(2)).toBe(-4)
    expect(timeline.beatAt(timeline.timeOf(5.5))).toBeCloseTo(5.5, 10)
  })
})

describe("mudança de ritmo", () => {
  test("começa depois do último tempo já agendado, que não sai do lugar", () => {
    const timeline = new Timeline({ time: 0, beat: 0, bpm: 60 })
    timeline.changeTempo(120, { now: 0.95, lastScheduled: 1 })
    expect(timeline.timeOf(1)).toBe(1)
    expect(timeline.timeOf(2)).toBe(1.5)
  })

  test("no meio de um tempo longo, continua de onde o compasso está", () => {
    const timeline = new Timeline({ time: 0, beat: 0, bpm: 60 })
    timeline.changeTempo(120, { now: 0.5, lastScheduled: 0 })
    expect(timeline.beatAt(0.5)).toBe(0.5)
    expect(timeline.timeOf(1)).toBe(0.75)
  })

  test("a posição nunca volta nem salta, com qualquer sequência de mudanças", async () => {
    const changes = fc.array(
      fc.record({
        wait: fc.double({ min: 0.001, max: 2, noNaN: true }),
        bpm: fc.integer({ min: 50, max: 160 }),
      }),
      { maxLength: 30 },
    )
    await fc.assert(
      fc.property(changes, (list) => {
        const timeline = new Timeline({ time: 0, beat: 0, bpm: 96 })
        let now = 0
        for (const { wait, bpm } of list) {
          now += wait
          const before = timeline.beatAt(now)
          timeline.changeTempo(bpm, { now, lastScheduled: Math.floor(before) })
          expect(timeline.beatAt(now)).toBeCloseTo(before, 9)
          expect(timeline.beatAt(now + 0.01)).toBeGreaterThan(before)
        }
      }),
    )
  })
})
