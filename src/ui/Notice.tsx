import type { ReactNode } from "react"
import { IconButton } from "./Button.tsx"
import { CloseIcon } from "./icons.tsx"
import styles from "./Notice.module.css"

type NoticeProps = {
  readonly children: ReactNode
  readonly actions?: ReactNode
  readonly onDismiss: () => void
}

/** Faixa no alto da página, para o que a pessoa precisa ler antes de continuar. */
export const Notice = ({ children, actions, onDismiss }: NoticeProps) => (
  <div className={styles.notice} role="status">
    <p>{children}</p>
    {actions}
    <IconButton label="Fechar aviso" onClick={onDismiss}>
      <CloseIcon />
    </IconButton>
  </div>
)
