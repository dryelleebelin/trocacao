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
  | { readonly type: "load"; readonly combo: Combo; readonly savedId?: string }
  | { readonly type: "saved"; readonly savedId: string }
  | { readonly type: "fix" | "complete" | "clear" | "undo" | "redo" }

/**
 * O vínculo com o combo guardado anda junto no histórico. Se ficasse à parte, desfazer depois de
 * abrir outro combo faria "Atualizar" gravar por cima do errado.
 */
export type Draft = { readonly combo: Combo; readonly savedId: string | null }

export type Move = {
  readonly index: number
  /** Nulo quando o golpe entrou em uma pausa. */
  readonly from: Weapon | null
  readonly to: Weapon
}

export type ComboState = {
  readonly history: History<Draft>
  /** Pausas que "Completar" não pôde preencher, para a interface explicar. */
  readonly keptRests: readonly number[]
  /** Golpes que a última ação trocou ou pôs por conta própria. */
  readonly moves: readonly Move[]
}

export const initialComboState = (combo: Combo, savedId: string | null = null): ComboState => ({
  history: createHistory({ combo, savedId }),
  keptRests: [],
  moves: [],
})

export function comboReducer(state: ComboState, action: ComboAction): ComboState {
  const { history } = state
  const { combo, savedId } = history.present
  const edit = (next: Combo, gesture?: string): History<Draft> =>
    next === combo ? history : push(history, { combo: next, savedId }, gesture)
  const change = (next: Combo, gesture?: string): ComboState => ({
    history: edit(next, gesture),
    keptRests: [],
    moves: [],
  })
  const changeShowingMoves = (next: History<Draft>): ComboState => ({
    history: next,
    keptRests: [],
    moves: movesBetween(combo, next.present.combo),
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
      return changeShowingMoves(edit(switchStance(combo, action.stance)))
    case "load":
      return {
        history: push(history, { combo: action.combo, savedId: action.savedId ?? null }),
        keptRests: [],
        moves: [],
      }
    case "saved":
      return {
        ...state,
        history: { ...history, present: { combo, savedId: action.savedId } },
        moves: [],
      }
    case "clear":
      return change({ ...combo, steps: emptyCombo().steps })
    case "fix":
      return changeShowingMoves(edit(fixFlow(combo)))
    case "complete": {
      const { combo: completed, keptRests } = completeCombo(combo)
      const unchanged = keptRests.length === combo.steps.filter((step) => step === null).length
      return {
        ...change(unchanged ? combo : completed),
        keptRests,
        moves: completed.steps.flatMap((to, index) =>
          to && combo.steps[index] === null ? [{ index, from: null, to }] : [],
        ),
      }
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
