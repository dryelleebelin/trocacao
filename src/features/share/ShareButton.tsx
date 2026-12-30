import { useState } from "react"
import type { Combo } from "../../domain/combo/combo.ts"
import { Button } from "../../ui/Button.tsx"
import { Dialog } from "../../ui/Dialog.tsx"
import { TextField } from "../../ui/TextField.tsx"
import { showToast } from "../../ui/toast.ts"
import { shareCombo, shareUrl } from "./share.ts"

type ShareButtonProps = {
  readonly combo: Combo
  readonly name?: string | undefined
  readonly disabled?: boolean
  readonly label?: string
}

export function ShareButton({ combo, name, disabled, label }: ShareButtonProps) {
  const [showingLink, setShowingLink] = useState(false)

  const share = async () => {
    const result = await shareCombo(combo, name)
    if (result === "copied") showToast("Link copiado.")
    if (result === "failed") setShowingLink(true)
  }

  return (
    <>
      <Button tone="plain" disabled={disabled} aria-label={label} onClick={() => void share()}>
        Compartilhar
      </Button>
      {showingLink && (
        <Dialog
          title="Copie o link do combo"
          onClose={() => {
            setShowingLink(false)
          }}
        >
          <TextField
            label="Link"
            readOnly
            value={shareUrl(combo)}
            onFocus={(event) => {
              event.target.select()
            }}
          />
          <Button
            tone="cream"
            onClick={() => {
              setShowingLink(false)
            }}
          >
            Fechar
          </Button>
        </Dialog>
      )}
    </>
  )
}
