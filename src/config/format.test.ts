import { expect, test } from "vitest"
import { formatClock, formatCount, formatDuration } from "./format.ts"

test("relógio: arredonda para cima e só chega a zero no fim", () => {
  expect(formatClock(180_000)).toBe("3:00")
  expect(formatClock(125_001)).toBe("2:06")
  expect(formatClock(1)).toBe("0:01")
  expect(formatClock(0)).toBe("0:00")
})

test("duração por extenso", () => {
  expect(formatDuration(19 * 60)).toBe("19 minutos")
  expect(formatDuration(60)).toBe("1 minuto")
  expect(formatDuration(18 * 60 + 45)).toBe("18 minutos e 45 segundos")
  expect(formatDuration(3600 + 300)).toBe("1 hora e 5 minutos")
  expect(formatDuration(0)).toBe("0 segundos")
})

test("número no formato brasileiro", () => {
  expect(formatCount(1234)).toBe("1.234")
})
