export type Toast = {
  readonly id: number
  readonly message: string
  readonly action?: { readonly label: string; readonly run: () => void }
}

const VISIBLE_MS = 5000

let current: Toast | null = null
let standing: Toast | null = null
let count = 0
let timer: ReturnType<typeof setTimeout> | undefined
const listeners = new Set<() => void>()

const set = (toast: Toast | null) => {
  clearTimeout(timer)
  current = toast
  notify()
}

const notify = () => {
  for (const listener of listeners) listener()
}

/** Um aviso por vez. O que tem ação, como desfazer, fica até a pessoa decidir. */
export function showToast(message: string, action?: Toast["action"]): void {
  set({ id: ++count, message, ...(action && { action }) })
  if (!action) timer = setTimeout(dismissToast, VISIBLE_MS)
}

/** Um recado que espera a vez: aparece quando não há outro aviso e volta depois dele. */
export function setStandingToast(toast: Omit<Toast, "id"> | null): void {
  standing = toast && { ...toast, id: ++count }
  notify()
}

export const dismissToast = (): void => {
  if (current === null) standing = null
  set(null)
}

export const toastStore = {
  getSnapshot: () => current ?? standing,
  subscribe: (listener: () => void) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
}
