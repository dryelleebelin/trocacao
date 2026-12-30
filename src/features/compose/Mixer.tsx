import { useId, useState } from "react"
import { player } from "../../app/player.ts"
import { stanceLabels } from "../../config/labels.ts"
import type { Stance } from "../../domain/combo/weapons.ts"
import { Switch } from "../../ui/Switch.tsx"
import styles from "./Mixer.module.css"

type MixerProps = {
  readonly stance: Stance
  readonly onStanceChange: (stance: Stance) => void
  readonly countIn: boolean
  readonly onCountInChange: (enabled: boolean) => void
}

const STANCES: readonly Stance[] = ["orthodox", "southpaw"]

export function Mixer({ stance, onStanceChange, countIn, onCountInChange }: MixerProps) {
  const id = useId()
  const [volume, setVolume] = useState(80)
  const [metronome, setMetronome] = useState(false)

  return (
    <section className={styles.mixer} aria-label="Base e som">
      <fieldset className={styles.stance}>
        <legend>Base</legend>
        {STANCES.map((option) => (
          <label key={option}>
            <input
              type="radio"
              name={`${id}-stance`}
              checked={stance === option}
              onChange={() => {
                onStanceChange(option)
              }}
            />
            <span>{stanceLabels[option]}</span>
          </label>
        ))}
      </fieldset>
      <Switch
        label="Metrônomo"
        checked={metronome}
        onChange={(enabled) => {
          setMetronome(enabled)
          player.setMetronome(enabled)
        }}
      />
      <Switch label="Contar quatro tempos antes" checked={countIn} onChange={onCountInChange} />
      <div className={styles.volume}>
        <label htmlFor={`${id}-volume`}>Volume</label>
        <input
          id={`${id}-volume`}
          type="range"
          min={0}
          max={100}
          value={volume}
          aria-valuetext={`${volume}%`}
          onChange={(event) => {
            const value = event.target.valueAsNumber
            setVolume(value)
            player.setVolume(value / 100)
          }}
        />
      </div>
      <p className={styles.disclaimer}>
        A regra do fluxo é uma orientação e não substitui o seu treinador.
      </p>
    </section>
  )
}
