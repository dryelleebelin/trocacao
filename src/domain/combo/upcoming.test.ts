import { expect, test } from "vitest"
import { INITIAL_COMBO, emptyCombo } from "./combo.ts"
import { upcomingWeapon } from "./upcoming.ts"

const { steps } = INITIAL_COMBO

test("na contagem, o próximo é o primeiro golpe", () => {
  expect(upcomingWeapon(steps, -4)).toBe("jab")
  expect(upcomingWeapon(steps, -0.1)).toBe("jab")
})

test("durante um golpe, o próximo é o seguinte, pulando a pausa e dando a volta", () => {
  expect(upcomingWeapon(steps, 0.5)).toBe("cross")
  expect(upcomingWeapon(steps, 4.9)).toBe("jab")
  expect(upcomingWeapon(steps, 7)).toBe("jab")
  expect(upcomingWeapon(steps, 15.2)).toBe("jab")
  expect(upcomingWeapon(steps, 9)).toBe("kickL")
})

test("combo de um golpe só repete, e combo vazio não tem próximo", () => {
  const single = emptyCombo().steps.with(3, "kneeL")
  expect(upcomingWeapon(single, 3.5)).toBe("kneeL")
  expect(upcomingWeapon(emptyCombo().steps, 2)).toBeNull()
})
