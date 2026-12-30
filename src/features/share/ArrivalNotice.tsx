import { useCombo } from "../../app/combo-context.ts"
import { Notice } from "../../ui/Notice.tsx"
import { SaveButton } from "../library/SaveButton.tsx"

/** Diz de onde veio o combo da tela quando o aplicativo abre por um link. */
export function ArrivalNotice() {
  const { arrival, dismissArrival } = useCombo()
  if (arrival === null) return null
  return (
    <Notice
      onDismiss={dismissArrival}
      actions={arrival === "received" && <SaveButton tone="gold" />}
    >
      {MESSAGES[arrival]}
    </Notice>
  )
}

const MESSAGES = {
  received: "Combo recebido por link. Toque, mude o que quiser e guarde se gostar.",
  malformed: "O link está cortado ou foi alterado. Este é o combo inicial. Peça o link de novo.",
  newer:
    "O link foi feito em uma versão mais nova. Este é o combo inicial. Atualize a página e abra o link outra vez.",
} as const
