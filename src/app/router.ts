import { useSyncExternalStore } from "react"

export const paths = { compose: "/", train: "/treinar", library: "/combos" } as const

const CHANGE = "trocacao:navigate"

const subscribe = (listener: () => void): (() => void) => {
  window.addEventListener("popstate", listener)
  window.addEventListener(CHANGE, listener)
  return () => {
    window.removeEventListener("popstate", listener)
    window.removeEventListener(CHANGE, listener)
  }
}

// "/combos/" e "/combos" são a mesma tela.
const currentPath = () => window.location.pathname.replace(/(?<=.)\/+$/, "")

/** Três telas não pedem uma biblioteca: o endereço é o estado, e o histórico é o do navegador. */
export const usePath = (): string => useSyncExternalStore(subscribe, currentPath)

export function navigate(path: string): void {
  if (path !== currentPath()) window.history.pushState(null, "", path)
  window.dispatchEvent(new Event(CHANGE))
}
