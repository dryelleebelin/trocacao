import type { ComponentProps, ReactNode } from "react"
import styles from "./Button.module.css"
import { cx } from "./cx.ts"

type ButtonProps = ComponentProps<"button"> & { readonly tone: "gold" | "cream" | "plain" }

export const Button = ({ tone, className, ...props }: ButtonProps) => (
  <button type="button" className={cx(styles.button, styles[tone], className)} {...props} />
)

type IconButtonProps = Omit<ComponentProps<"button">, "aria-label"> & {
  readonly label: string
  readonly children: ReactNode
}

export const IconButton = ({ label, className, ...props }: IconButtonProps) => (
  <button
    type="button"
    className={cx(styles.icon, className)}
    aria-label={label}
    title={label}
    {...props}
  />
)
