import type { ComponentProps } from "react"
import { navigate } from "../app/router.ts"

type LinkProps = ComponentProps<"a"> & { readonly href: string }

/** Link de verdade: abrir em outra aba e copiar o endereço continuam funcionando. */
export const Link = ({ href, onClick, ...props }: LinkProps) => (
  <a
    href={href}
    onClick={(event) => {
      onClick?.(event)
      const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
      if (event.defaultPrevented || modified || event.button !== 0) return
      event.preventDefault()
      navigate(href)
    }}
    {...props}
  />
)
