import { createContext, use, type Dispatch } from "react"
import type { Combo } from "../domain/combo/combo.ts"
import type { ComboAction, ComboState } from "../features/compose/combo-state.ts"
import type { Arrival } from "../features/share/arrival.ts"

type ComboContextValue = {
  readonly state: ComboState
  readonly combo: Combo
  /** O combo guardado que está aberto, se for um. */
  readonly savedId: string | null
  readonly dispatch: Dispatch<ComboAction>
  readonly arrival: Arrival
  readonly dismissArrival: () => void
}

export const ComboContext = createContext<ComboContextValue | null>(null)

export function useCombo(): ComboContextValue {
  const value = use(ComboContext)
  if (!value) throw new Error("useCombo precisa do ComboProvider")
  return value
}
