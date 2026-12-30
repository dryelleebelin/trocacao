import { createContext, use, type Dispatch } from "react"
import type { Combo } from "../domain/combo/combo.ts"
import type { ComboAction, ComboState } from "../features/compose/combo-state.ts"

type ComboContextValue = {
  readonly state: ComboState
  readonly combo: Combo
  readonly dispatch: Dispatch<ComboAction>
}

export const ComboContext = createContext<ComboContextValue | null>(null)

export function useCombo(): ComboContextValue {
  const value = use(ComboContext)
  if (!value) throw new Error("useCombo precisa do ComboProvider")
  return value
}
