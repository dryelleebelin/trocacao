import { expect, test } from "vitest"
import { DEFAULT_ROUNDS, changeRounds, isRoundsConfig, totalSeconds } from "./config.ts"

test("começa com 5 rounds de 3 minutos e 1 de descanso, 19 minutos ao todo", () => {
  expect(DEFAULT_ROUNDS).toEqual({ rounds: 5, fightSeconds: 180, restSeconds: 60 })
  expect(totalSeconds(DEFAULT_ROUNDS)).toBe(19 * 60)
  expect(totalSeconds({ ...DEFAULT_ROUNDS, rounds: 1 })).toBe(180)
})

test.each([
  ["rounds", 1, 12],
  ["fightSeconds", 60, 300],
  ["restSeconds", 30, 120],
] as const)("%s vai de %d a %d", (key, min, max) => {
  expect(changeRounds(DEFAULT_ROUNDS, key, -100)[key]).toBe(min)
  expect(changeRounds(DEFAULT_ROUNDS, key, 100)[key]).toBe(max)
})

test("um passo muda 1 round, 30 segundos de luta ou 15 de descanso", () => {
  expect(changeRounds(DEFAULT_ROUNDS, "rounds", 1).rounds).toBe(6)
  expect(changeRounds(DEFAULT_ROUNDS, "fightSeconds", -1).fightSeconds).toBe(150)
  expect(changeRounds(DEFAULT_ROUNDS, "restSeconds", 1).restSeconds).toBe(75)
})

test("só aceita ajuste guardado que ainda vale", () => {
  expect(isRoundsConfig(DEFAULT_ROUNDS)).toBe(true)
  for (const invalid of [
    null,
    "5",
    {},
    { ...DEFAULT_ROUNDS, rounds: 13 },
    { ...DEFAULT_ROUNDS, rounds: 2.5 },
    { ...DEFAULT_ROUNDS, restSeconds: "60" },
  ]) {
    expect(isRoundsConfig(invalid)).toBe(false)
  }
})
