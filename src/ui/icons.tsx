import type { ReactNode } from "react"

/** Ícones próprios, de traço grosso para acompanhar as letras. Sempre decorativos. */
const Icon = ({ children }: { readonly children: ReactNode }) => (
  <svg
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {children}
  </svg>
)

export const UndoIcon = () => (
  <Icon>
    <path d="M9 5 4 10l5 5" />
    <path d="M5 10h9a5.5 5.5 0 0 1 0 11h-3" />
  </Icon>
)

export const RedoIcon = () => (
  <Icon>
    <path d="m15 5 5 5-5 5" />
    <path d="M19 10h-9a5.5 5.5 0 0 0 0 11h3" />
  </Icon>
)

export const MinusIcon = () => (
  <Icon>
    <path d="M5 12h14" />
  </Icon>
)

export const PlusIcon = () => (
  <Icon>
    <path d="M12 5v14M5 12h14" />
  </Icon>
)

export const CloseIcon = () => (
  <Icon>
    <path d="m6 6 12 12M18 6 6 18" />
  </Icon>
)
