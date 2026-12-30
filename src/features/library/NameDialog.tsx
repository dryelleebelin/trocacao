import { useState, type ReactNode } from "react"
import { NAME_LIMIT } from "../../storage/saved-combos.ts"
import { Button } from "../../ui/Button.tsx"
import { Dialog } from "../../ui/Dialog.tsx"
import { TextField } from "../../ui/TextField.tsx"
import styles from "./NameDialog.module.css"

type NameDialogProps = {
  readonly title: string
  readonly initialName: string
  readonly submitLabel: string
  readonly onSubmit: (name: string) => Promise<unknown>
  readonly onClose: () => void
  /** Segunda ação possível, que também usa o nome digitado. */
  readonly alternative?: {
    readonly label: string
    readonly run: (name: string) => Promise<unknown>
  }
  readonly children?: ReactNode
}

export function NameDialog({
  title,
  initialName,
  submitLabel,
  onSubmit,
  onClose,
  alternative,
  children,
}: NameDialogProps) {
  const [name, setName] = useState(initialName)
  const [state, setState] = useState<"idle" | "saving" | "failed">("idle")

  const run = async (action: (name: string) => Promise<unknown>) => {
    if (state === "saving") return
    setState("saving")
    try {
      await action(name)
      onClose()
    } catch {
      setState("failed")
    }
  }

  return (
    <Dialog title={title} onClose={onClose}>
      <form
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault()
          void run(onSubmit)
        }}
      >
        {children}
        <TextField
          label="Nome"
          name="combo-name"
          required
          autoFocus
          maxLength={NAME_LIMIT}
          value={name}
          // O nome já vem preenchido: digitar o substitui, e as setas o corrigem.
          onFocus={(event) => {
            event.target.select()
          }}
          onChange={(event) => {
            setName(event.target.value)
          }}
        />
        {state === "failed" && (
          <p role="alert">
            O aparelho não deixou guardar. Libere espaço ou saia da janela anônima e tente de novo.
          </p>
        )}
        <div className={styles.actions}>
          <Button tone="gold" type="submit">
            {submitLabel}
          </Button>
          {alternative && (
            <Button tone="cream" onClick={() => void run(alternative.run)}>
              {alternative.label}
            </Button>
          )}
          <Button tone="plain" onClick={onClose}>
            Cancelar
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
