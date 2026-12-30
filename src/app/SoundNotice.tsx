import { useSyncExternalStore } from "react"
import { Button } from "../ui/Button.tsx"
import { player } from "./player.ts"
import styles from "./SoundNotice.module.css"

/** O que dizer quando o som para sem a pessoa pedir. Fica sobre o lutador. */
export function SoundNotice() {
  const { status, silent } = useSyncExternalStore(player.subscribe, player.getSnapshot)
  if (status === "interrupted") {
    return (
      <p className={styles.notice} role="alert">
        O som foi interrompido.
        <Button
          tone="gold"
          onClick={() => {
            player.resume()
          }}
        >
          Continuar
        </Button>
      </p>
    )
  }
  if (!silent) return null
  return (
    <p className={styles.notice} role="alert">
      O navegador não liberou o som. O combo segue em silêncio.
    </p>
  )
}
