import { INITIAL_COMBO } from "../../domain/combo/combo.ts"
import { decodeCombo, type LinkProblem } from "../../domain/combo/link.ts"
import {
  comboReducer,
  initialComboState,
  type ComboState,
  type Draft,
} from "../compose/combo-state.ts"

export const LINK_PARAM = "c"

/** Como o aplicativo abriu: por um link bom, por um com problema ou sem link. */
export type Arrival = "received" | LinkProblem | null

/** O combo do link entra por cima do rascunho, e desfazer traz o rascunho de volta. */
export function openApp(
  search: string,
  draft: Draft | null,
): { readonly state: ComboState; readonly arrival: Arrival } {
  const state = initialComboState(draft?.combo ?? INITIAL_COMBO, draft?.savedId)
  const code = new URLSearchParams(search).get(LINK_PARAM)
  if (code === null) return { state, arrival: null }

  const link = decodeCombo(code)
  const combo = link.ok ? link.combo : INITIAL_COMBO
  return {
    state: draft ? comboReducer(state, { type: "load", combo }) : initialComboState(combo),
    arrival: link.ok ? "received" : link.reason,
  }
}
