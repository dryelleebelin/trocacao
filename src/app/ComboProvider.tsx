import { useEffect, useReducer, type ReactNode } from "react"
import { INITIAL_COMBO } from "../domain/combo/combo.ts"
import { comboReducer, initialComboState } from "../features/compose/combo-state.ts"
import { ComboContext } from "./combo-context.ts"
import { player } from "./player.ts"

/** O combo aberto vale para todas as telas, e o player sempre toca o que está nele. */
export function ComboProvider({ children }: { readonly children: ReactNode }) {
  const [state, dispatch] = useReducer(comboReducer, INITIAL_COMBO, initialComboState)
  const combo = state.history.present

  useEffect(() => {
    player.setCombo(combo)
  }, [combo])

  return <ComboContext value={{ state, combo, dispatch }}>{children}</ComboContext>
}
