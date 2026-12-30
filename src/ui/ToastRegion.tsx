import { useSyncExternalStore } from "react"
import { Button, IconButton } from "./Button.tsx"
import { CloseIcon } from "./icons.tsx"
import { dismissToast, toastStore } from "./toast.ts"
import styles from "./ToastRegion.module.css"

/** A região existe desde o início: leitor de tela só anuncia o que muda dentro dela. */
export function ToastRegion() {
  const toast = useSyncExternalStore(toastStore.subscribe, toastStore.getSnapshot)
  return (
    <div className={styles.region} role="status">
      {toast && (
        <div className={styles.toast} key={toast.id}>
          <p>{toast.message}</p>
          {toast.action && (
            <Button
              tone="gold"
              className={styles.action}
              onClick={() => {
                dismissToast()
                toast.action?.run()
              }}
            >
              {toast.action.label}
            </Button>
          )}
          <IconButton label="Fechar aviso" onClick={dismissToast}>
            <CloseIcon />
          </IconButton>
        </div>
      )}
    </div>
  )
}
