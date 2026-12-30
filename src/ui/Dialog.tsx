import { useId, useLayoutEffect, useRef, type ReactNode } from "react"
import styles from "./Dialog.module.css"

type DialogProps = {
  readonly title: string
  readonly children: ReactNode
  readonly onClose: () => void
}

/** Monte para abrir. O elemento nativo cuida do foco preso, do Esc e de devolver o foco. */
export function Dialog({ title, children, onClose }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  // Fecha antes de sair da página: um diálogo já removido não devolve o foco ao botão que o abriu.
  useLayoutEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => {
      dialog?.close()
    }
  }, [])

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        // Só o fundo é o próprio elemento: o conteúdo cobre o resto.
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className={styles.content}>
        <h2 id={titleId}>{title}</h2>
        {children}
      </div>
    </dialog>
  )
}
