import { describe, expect, test } from "vitest"
import { INITIAL_COMBO, emptyCombo } from "../../domain/combo/combo.ts"
import { analyze } from "../../domain/combo/flow.ts"
import { comboReducer, initialComboState, type ComboAction } from "./combo-state.ts"

const run = (...actions: ComboAction[]) =>
  actions.reduce(comboReducer, initialComboState(INITIAL_COMBO))
const stepsOf = (state: ReturnType<typeof run>) => state.history.present.combo.steps

test("tocar em uma casa põe o golpe, troca o que havia e, na segunda vez, tira", () => {
  const put = run({ type: "toggle", index: 5, weapon: "elbowR" })
  expect(stepsOf(put)[5]).toBe("elbowR")
  const swapped = comboReducer(put, { type: "toggle", index: 5, weapon: "kickL" })
  expect(stepsOf(swapped)[5]).toBe("kickL")
  expect(
    stepsOf(comboReducer(swapped, { type: "toggle", index: 5, weapon: "kickL" }))[5],
  ).toBeNull()
})

test("arrumar, completar e limpar podem ser desfeitos um a um", () => {
  let state = run({ type: "fix" }, { type: "complete" }, { type: "clear" })
  expect(analyze(state.history.present.combo).hits).toBe(0)
  state = comboReducer(state, { type: "undo" })
  expect(analyze(state.history.present.combo).hits).toBe(8)
  state = comboReducer(state, { type: "undo" })
  expect(analyze(state.history.present.combo).hits).toBe(7)
  state = comboReducer(state, { type: "undo" })
  expect(state.history.present.combo).toEqual(INITIAL_COMBO)
  expect(comboReducer(state, { type: "redo" }).history.present.combo.steps[4]).toBe("kneeL")
})

test("limpar mantém o ritmo e a base", () => {
  const state = run(
    { type: "bpm", bpm: 140 },
    { type: "stance", stance: "southpaw" },
    { type: "clear" },
  )
  expect(state.history.present.combo).toEqual({ ...emptyCombo(), bpm: 140, stance: "southpaw" })
})

test("o ritmo respeita os limites", () => {
  expect(run({ type: "bpm", bpm: 500 }).history.present.combo.bpm).toBe(160)
  expect(run({ type: "bpm", bpm: 3 }).history.present.combo.bpm).toBe(50)
})

describe("pausas que ficam", () => {
  const stuck = {
    ...emptyCombo(),
    steps: ["jab", null, "cross", "jab", "cross", "jab", "cross", "jab"] as const,
  }

  test("são lembradas depois de completar e esquecidas na próxima mudança", () => {
    const completed = run({ type: "load", combo: stuck }, { type: "complete" })
    expect(completed.keptRests).toEqual([2])
    expect(comboReducer(completed, { type: "toggle", index: 7, weapon: "jab" }).keptRests).toEqual(
      [],
    )
  })
})

test("sabe quais golpes mudaram de linha, para a grade mostrar o caminho", () => {
  expect(run({ type: "fix" }).moves).toEqual([{ index: 4, from: "kneeR", to: "kneeL" }])
  expect(run({ type: "fix" }, { type: "undo" }).moves).toEqual([
    { index: 4, from: "kneeL", to: "kneeR" },
  ])
  expect(run({ type: "toggle", index: 4, weapon: "jab" }).moves).toEqual([])
})

test("sabe qual golpe entrou em cada pausa, para o leitor de tela dizer", () => {
  expect(run({ type: "fix" }, { type: "complete" }).moves).toEqual([
    { index: 5, from: null, to: "elbowR" },
  ])
})

describe("vínculo com o combo guardado", () => {
  const savedIdOf = (state: ReturnType<typeof run>) => state.history.present.savedId

  test("continua ao editar e termina ao abrir outro combo", () => {
    const opened = run({ type: "load", combo: INITIAL_COMBO, savedId: "a" }, { type: "fix" })
    expect(savedIdOf(opened)).toBe("a")
    expect(savedIdOf(comboReducer(opened, { type: "load", combo: emptyCombo() }))).toBeNull()
  })

  test("desfazer depois de abrir outro combo volta ao vínculo certo", () => {
    const state = run(
      { type: "load", combo: INITIAL_COMBO, savedId: "a" },
      { type: "load", combo: emptyCombo(), savedId: "b" },
      { type: "undo" },
    )
    expect(savedIdOf(state)).toBe("a")
    expect(state.history.present.combo).toEqual(INITIAL_COMBO)
  })

  test("guardar não cria um passo para desfazer", () => {
    const state = run({ type: "fix" }, { type: "saved", savedId: "a" })
    expect(savedIdOf(state)).toBe("a")
    expect(state.history.past).toHaveLength(1)
  })
})
