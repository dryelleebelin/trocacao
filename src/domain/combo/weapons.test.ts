import { describe, expect, test } from "vitest"
import { WEAPONS, counterpartOf, isLead, sideOf, strikeOf } from "./weapons.ts"

const sides = (stance: "orthodox" | "southpaw") =>
  WEAPONS.map((weapon) => (sideOf(weapon, stance) === "left" ? "e" : "d")).join("")

describe("lados", () => {
  test("na base ortodoxa, seguem a tabela da especificação", () => {
    expect(sides("orthodox")).toBe("edededed")
  })

  test("na base canhota, só jab e direto trocam, porque os outros são lados reais do corpo", () => {
    expect(sides("southpaw")).toBe("deededed")
  })

  test("a mão da frente é a do jab nas duas bases", () => {
    expect(isLead("jab", "orthodox")).toBe(true)
    expect(isLead("jab", "southpaw")).toBe(true)
    expect(isLead("kickL", "orthodox")).toBe(true)
    expect(isLead("kickL", "southpaw")).toBe(false)
  })
})

test("o equivalente é o mesmo golpe, do outro lado, nas duas bases", () => {
  for (const weapon of WEAPONS) {
    const other = counterpartOf(weapon)
    expect(counterpartOf(other)).toBe(weapon)
    expect(strikeOf(other)).toBe(strikeOf(weapon))
    expect(sideOf(other, "orthodox")).not.toBe(sideOf(weapon, "orthodox"))
    expect(sideOf(other, "southpaw")).not.toBe(sideOf(weapon, "southpaw"))
  }
})
