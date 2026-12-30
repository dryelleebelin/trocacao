import type { ReactNode, Ref } from "react"
import styles from "./MessagePage.module.css"

type MessagePageProps = {
  readonly header?: ReactNode
  readonly heading?: Ref<HTMLHeadingElement>
  readonly title: string
  readonly children: ReactNode
  readonly action: ReactNode
}

/** Tela de uma mensagem só: página não encontrada e erro. */
export const MessagePage = ({ header, heading, title, children, action }: MessagePageProps) => (
  <div className={styles.page}>
    {header}
    <h1 ref={heading} tabIndex={-1}>
      {title}
    </h1>
    <p>{children}</p>
    <div className={styles.actions}>{action}</div>
  </div>
)
