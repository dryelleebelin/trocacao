export type History<T> = {
  readonly past: readonly T[]
  readonly present: T
  readonly future: readonly T[]
  /** Identifica o gesto da última mudança, para juntar as que vêm do mesmo gesto. */
  readonly gesture: string | undefined
}

export const HISTORY_LIMIT = 100

export const createHistory = <T>(present: T): History<T> => ({
  past: [],
  present,
  future: [],
  gesture: undefined,
})

export function push<T>(history: History<T>, next: T, gesture?: string): History<T> {
  if (next === history.present) return history
  const continues = gesture !== undefined && gesture === history.gesture
  return {
    past: continues ? history.past : [...history.past, history.present].slice(-HISTORY_LIMIT),
    present: next,
    future: [],
    gesture,
  }
}

export function undo<T>(history: History<T>): History<T> {
  if (history.past.length === 0) return history
  return {
    past: history.past.slice(0, -1),
    present: history.past.at(-1) as T,
    future: [history.present, ...history.future],
    gesture: undefined,
  }
}

export function redo<T>(history: History<T>): History<T> {
  if (history.future.length === 0) return history
  return {
    past: [...history.past, history.present],
    present: history.future[0] as T,
    future: history.future.slice(1),
    gesture: undefined,
  }
}
