import { useState } from "react"
import { useFrameLoop } from "../../ui/useFrameLoop.ts"
import styles from "./CountIn.module.css"

type CountInProps = {
  readonly playing: boolean
  readonly getPosition: () => number | null
}

/** Os quatro tempos antes do combo, no lugar onde a pessoa já está olhando. */
export function CountIn({ playing, getPosition }: CountInProps) {
  const [count, setCount] = useState<number | null>(null)

  useFrameLoop(playing, () => {
    const position = getPosition()
    // Repetir o mesmo valor não redesenha.
    setCount(position !== null && position < 0 ? Math.min(4, Math.floor(position) + 5) : null)
  })

  if (!playing || count === null || count < 1) return null
  return (
    <span className={styles.count} aria-hidden="true">
      {count}
    </span>
  )
}
