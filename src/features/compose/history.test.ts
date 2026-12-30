import { expect, test } from "vitest"
import { HISTORY_LIMIT, createHistory, push, redo, undo } from "./history.ts"

test("desfaz e refaz na ordem", () => {
  let history = push(push(createHistory("a"), "b"), "c")
  history = undo(history)
  expect(history.present).toBe("b")
  history = undo(history)
  expect(history.present).toBe("a")
  history = redo(redo(history))
  expect(history.present).toBe("c")
})

test("nas pontas, desfazer e refazer não mudam nada", () => {
  const history = createHistory("a")
  expect(undo(history)).toBe(history)
  expect(redo(history)).toBe(history)
})

test("uma mudança nova descarta o que havia para refazer", () => {
  const history = push(undo(push(createHistory("a"), "b")), "c")
  expect(redo(history).present).toBe("c")
  expect(undo(history).present).toBe("a")
})

test("o que não muda não entra no histórico", () => {
  const history = createHistory("a")
  expect(push(history, "a")).toBe(history)
})

test("um gesto contínuo, como arrastar a régua, vira um passo só", () => {
  let history = push(createHistory(96), 97, "arraste-1")
  history = push(push(history, 98, "arraste-1"), 99, "arraste-1")
  expect(undo(history).present).toBe(96)
  history = push(history, 120, "arraste-2")
  expect(undo(history).present).toBe(99)
})

test("guarda um número limitado de passos", () => {
  let history = createHistory(0)
  for (let value = 1; value <= HISTORY_LIMIT + 50; value++) history = push(history, value)
  expect(history.past).toHaveLength(HISTORY_LIMIT)
})
