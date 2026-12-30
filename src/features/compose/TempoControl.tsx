import { useId, useRef } from "react"
import { MAX_BPM, MIN_BPM } from "../../domain/combo/combo.ts"
import { Button, IconButton } from "../../ui/Button.tsx"
import { MinusIcon, PlusIcon } from "../../ui/icons.tsx"
import styles from "./TempoControl.module.css"
import { useTapTempo } from "./useTapTempo.ts"

type TempoControlProps = {
  readonly bpm: number
  /** `gesture` junta em um passo só do histórico as mudanças de um mesmo arraste. */
  readonly onChange: (bpm: number, gesture?: string) => void
}

export function TempoControl({ bpm, onChange }: TempoControlProps) {
  const id = useId()
  const gesture = useRef(0)
  const tap = useTapTempo((tapped) => {
    onChange(tapped, "tap")
  })

  return (
    <div className={styles.tempo}>
      <label className={styles.label} htmlFor={id}>
        Ritmo <output className={styles.value}>{bpm}</output>
      </label>
      <IconButton
        label="Diminuir o ritmo"
        disabled={bpm <= MIN_BPM}
        onClick={() => {
          onChange(bpm - 1)
        }}
      >
        <MinusIcon />
      </IconButton>
      <input
        id={id}
        type="range"
        min={MIN_BPM}
        max={MAX_BPM}
        value={bpm}
        aria-valuetext={`${bpm} batidas por minuto`}
        onPointerDown={() => {
          gesture.current++
        }}
        onKeyDown={() => {
          gesture.current++
        }}
        onChange={(event) => {
          onChange(event.target.valueAsNumber, `drag-${gesture.current}`)
        }}
      />
      <IconButton
        label="Aumentar o ritmo"
        disabled={bpm >= MAX_BPM}
        onClick={() => {
          onChange(bpm + 1)
        }}
      >
        <PlusIcon />
      </IconButton>
      <Button tone="plain" className={styles.tap} onClick={tap}>
        Bater o ritmo
      </Button>
    </div>
  )
}
