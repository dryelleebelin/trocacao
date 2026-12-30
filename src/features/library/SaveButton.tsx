import { useState } from "react"
import { useCombo } from "../../app/combo-context.ts"
import { library, useLibrary } from "../../app/library.ts"
import { Button } from "../../ui/Button.tsx"
import { showToast } from "../../ui/toast.ts"
import { NameDialog } from "./NameDialog.tsx"
import { suggestName } from "./suggest-name.ts"

type SaveButtonProps = { readonly tone: "gold" | "cream" | "plain" }

export function SaveButton({ tone }: SaveButtonProps) {
  const { combo, savedId, dispatch, dismissArrival } = useCombo()
  const { status } = useLibrary()
  const [open, setOpen] = useState(false)
  const existing = library.find(savedId)
  const empty = combo.steps.every((step) => step === null)

  const save = async (name: string, id?: string) => {
    const saved = await library.save(name, combo, id)
    dispatch({ type: "saved", savedId: saved.id })
    dismissArrival()
    showToast(id === undefined ? `“${saved.name}” guardado.` : `“${saved.name}” atualizado.`)
  }

  return (
    <>
      <Button
        tone={tone}
        disabled={empty || status !== "ready"}
        onClick={() => {
          setOpen(true)
        }}
      >
        Guardar
      </Button>
      {open && (
        <NameDialog
          title="Guardar combo"
          initialName={existing?.name ?? suggestName(combo)}
          submitLabel={existing ? "Atualizar" : "Guardar"}
          onSubmit={(name) => save(name, existing?.id)}
          {...(existing && {
            alternative: { label: "Guardar como novo", run: (name: string) => save(name) },
          })}
          onClose={() => {
            setOpen(false)
          }}
        />
      )}
    </>
  )
}
