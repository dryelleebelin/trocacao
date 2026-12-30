import { useEffect, useRef, type RefObject } from "react"
import { brand } from "../config/brand.ts"

let firstPage = true

/**
 * Põe o nome da tela na aba e, ao trocar de tela, leva o foco ao título. Sem isso, o leitor de tela
 * não percebe que a página mudou. Use no `h1`, junto com `tabIndex={-1}`.
 */
export function usePageHeading(title: string): RefObject<HTMLHeadingElement | null> {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    document.title = title === "" ? brand.title : `${title} | ${brand.name}`
  }, [title])
  useEffect(() => {
    if (!firstPage) {
      ref.current?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
    return () => {
      firstPage = false
    }
  }, [])
  return ref
}
