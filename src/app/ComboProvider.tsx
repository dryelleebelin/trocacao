import { useEffect, useReducer, useState, type ReactNode } from "react"
import { comboReducer } from "../features/compose/combo-state.ts"
import { openApp } from "../features/share/arrival.ts"
import { ComboContext } from "./combo-context.ts"
import { readDraft, writeDraft } from "./draft.ts"
import { player } from "./player.ts"

/** O combo aberto vale para todas as telas, e o player sempre toca o que está nele. */
export function ComboProvider({ children }: { readonly children: ReactNode }) {
  const [opened] = useState(() => openApp(window.location.search, readDraft()))
  const [state, dispatch] = useReducer(comboReducer, opened.state)
  const [arrival, setArrival] = useState(opened.arrival)
  const draft = state.history.present

  // O endereço volta a ser curto: recarregar não pode desfazer o que a pessoa mudou depois.
  useEffect(() => {
    if (opened.arrival) window.history.replaceState(null, "", window.location.pathname)
  }, [opened])

  useEffect(() => {
    player.setCombo(draft.combo)
    writeDraft(draft)
  }, [draft])

  return (
    <ComboContext
      value={{
        state,
        combo: draft.combo,
        savedId: draft.savedId,
        dispatch,
        arrival,
        dismissArrival: () => {
          setArrival(null)
        },
      }}
    >
      {children}
    </ComboContext>
  )
}
