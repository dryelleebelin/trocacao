import { useSyncExternalStore } from "react"

const query = matchMedia("(prefers-reduced-motion: reduce)")

export const prefersReducedMotion = (): boolean => query.matches

export const useReducedMotion = (): boolean =>
  useSyncExternalStore((onChange) => {
    query.addEventListener("change", onChange)
    return () => {
      query.removeEventListener("change", onChange)
    }
  }, prefersReducedMotion)
