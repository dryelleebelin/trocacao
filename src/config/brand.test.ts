import { expect, test } from "vitest"
import { brand } from "./brand.ts"

test("o nome da marca aparece sempre com acento", () => {
  expect(brand.name).toBe("Trocação")
  expect(brand.title).toContain(brand.name)
})
