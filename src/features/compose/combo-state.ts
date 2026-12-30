import { clampBpm, emptyCombo, type Combo } from "../../domain/combo/combo.ts"
import { completeCombo } from "../../domain/combo/complete.ts"
import { fixFlow } from "../../domain/combo/fix.ts"
import { switchStance } from "../../domain/combo/mirror.ts"
import type { Stance, Weapon } from "../../domain/combo/weapons.ts"
import { createHistory, push, redo, undo, type History } from "./history.ts"

export type ComboAction =
  | { readonly type: "toggle"; readonly index: number; readonly weapon: Weapon }
  | { readonly type: "bpm"; readonly bpm: number; readonly gesture?: string | undefined }
  | { readonly type: "stance"; readonly stance: Stance }
  | { readonly type: "load"; readonly combo: Combo }
  | { readonly type: "fix" | "complete" | "clear" | "undo" | "redo" }

export type Move = { readonly index: number; readonly from: Weapon; readonly to: Weapon }

export type ComboState = {
  readonly history: History<Combo>
  /** Pausas que "Completar" não pôde preencher, para a interface explicar. */
  readonly keptRests: readonly number[]
  /** Golpes que a última ação trocou por conta própria. */
  readonly moves: readonly Move[]
}

export const initialComboState = (combo: Combo): ComboState => ({
  history: createHistory(combo),
  keptRests: [],
  moves: [],
})

export function comboReducer(state: ComboState, action: ComboAction): ComboState {
  const { history } = state
  const combo = history.present
  const change = (next: Combo, gesture?: string): ComboState => ({
    history: push(history, next, gesture),
    keptRests: [],
    moves: [],
  })
  const changeShowingMoves = (next: History<Combo>): ComboState => ({
    history: next,
    keptRests: [],
    moves: movesBetween(combo, next.present),
  })

  switch (action.type) {
    case "toggle": {
      const current = combo.steps[action.index]
      return change({
        ...combo,
        steps: combo.steps.with(action.index, current === action.weapon ? null : action.weapon),
      })
    }
    case "bpm": {
      const bpm = clampBpm(action.bpm)
      return bpm === combo.bpm ? state : change({ ...combo, bpm }, action.gesture)
    }
    case "stance":
      return changeShowingMoves(push(history, switchStance(combo, action.stance)))
    case "load":
      return change(action.combo)
    case "clear":
      return change({ ...combo, steps: emptyCombo().steps })
    case "fix":
      return changeShowingMoves(push(history, fixFlow(combo)))
    case "complete": {
      const { combo: completed, keptRests } = completeCombo(combo)
      const unchanged = keptRests.length === combo.steps.filter((step) => step === null).length
      return { ...change(unchanged ? combo : completed), keptRests }
    }
    case "undo":
      return changeShowingMoves(undo(history))
    case "redo":
      return changeShowingMoves(redo(history))
  }
}

const movesBetween = (before: Combo, after: Combo): Move[] =>
  after.steps.flatMap((to, index) => {
    const from = before.steps[index]
    return from && to && from !== to ? [{ index, from, to }] : []
  })
