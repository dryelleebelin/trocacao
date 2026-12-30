import { useId, type ComponentProps } from "react"
import styles from "./TextField.module.css"

type TextFieldProps = Omit<ComponentProps<"input">, "id"> & { readonly label: string }

export function TextField({ label, ...props }: TextFieldProps) {
  const id = useId()
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <input id={id} type="text" autoComplete="off" {...props} />
    </div>
  )
}
