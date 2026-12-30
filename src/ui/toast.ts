export type Toast = {
  readonly id: number
  readonly message: string
  readonly action?: { readonly label: string; readonly run: () => void }
}

const VISIBLE_MS = 5000

let current: Toast | null = null
let count = 0
let timer: ReturnType<typeof setTimeout> | undefined
const listeners = new Set<() => void>()

const set = (toast: Toast | null) => {
  clearTimeout(timer)
  current = toast
  for (const listener of listeners) listener()
}

/** Um aviso por vez. O que tem ação, como desfazer, fica até a pessoa decidir. */
export function showToast(message: string, action?: Toast["action"]): void {
  set({ id: ++count, message, ...(action && { action }) })
  if (!action) timer = setTimeout(dismissToast, VISIBLE_MS)
}

export const dismissToast = (): void => {
  set(null)
}

export const toastStore = {
  getSnapshot: () => current,
  subscribe: (listener: () => void) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
}
